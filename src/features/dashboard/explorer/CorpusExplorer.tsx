"use client";

import { useId, useMemo, useRef, useState } from "react";
import { CorpusError, MAX_FILE_BYTES, parseCorpus, type Disposition, type Invoice } from "./corpus";
import { explorerCopy } from "./explorerCopy";
import { InvoiceReviewHistory, ReviewHistoryControls } from "./ReviewHistoryControls";
import { serializeReviewHistory } from "./reviewRestore";
import { fingerprintSource } from "./sourceFingerprint";
import { downloadFile, ReviewForm } from "./ReviewForm";
import { SourcePreview } from "./SourcePreview";
import { initialReviews, reviewCsv, reviewJson } from "./reviews";
import styles from "./CorpusExplorerStyles.module.css";

const PAGE_SIZE = 12;
type Locale = keyof typeof explorerCopy;
type Labels = (typeof explorerCopy)[Locale];
type LoadError = { key: CorpusError["issue"] | "read"; row?: number };
type DecisionFilter = "all" | Disposition;

function decisionLabel(labels: Labels, disposition: Disposition) {
  return disposition ? labels[disposition] : labels.unassigned;
}

function Inspector({ row, labels, disposition }: { row: Invoice; labels: Labels; disposition: Disposition }) {
  return (
    <article className={styles.inspector}>
      <h4>{row.id}</h4>
      <p>{labels.decision} · {decisionLabel(labels, disposition)}</p>
      {row.fields.length ? (
        <table>
          <thead><tr><th scope="col">{labels.fields}</th><th scope="col">{labels.value}</th></tr></thead>
          <tbody>{row.fields.map(({ path, value }) => (
            <tr key={path}><th scope="row"><code>{path}</code></th><td><bdi>{value}</bdi></td></tr>
          ))}</tbody>
        </table>
      ) : <p>{labels.fields} · {labels.absent}</p>}
    </article>
  );
}

function InvoiceList({ rows, labels, locale, sourceSha256 }: {
  rows: Invoice[]; labels: Labels; locale: Locale; sourceSha256: string | null;
}) {
  const [review, setReview] = useState(initialReviews);
  const [query, setQuery] = useState("");
  const [decision, setDecision] = useState<DecisionFilter>("all");
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
  const needle = query.trim().toLowerCase();
  const matched = useMemo(() => rows.filter((row) => (
    (decision === "all" || (review.edits.get(row.id) ?? row.disposition) === decision) &&
    (!needle || row.id.toLowerCase().includes(needle) || row.fields.some(
      ({ path, value }) => path.toLowerCase().includes(needle) || value.toLowerCase().includes(needle)))
  )), [rows, decision, needle, review.edits]);
  const activePage = Math.min(page, Math.max(0, Math.ceil(matched.length / PAGE_SIZE) - 1));
  const visible = matched.slice(activePage * PAGE_SIZE, (activePage + 1) * PAGE_SIZE);
  const ready = rows.length > 0 && rows.every((row) => review.edits.get(row.id) || row.disposition);
  const current = visible.find((row) => row.id === selected) ?? visible[0];

  return (
    <>
      <div className={styles.controls}>
        <label>{labels.search}<input type="search" value={query} onChange={(e) => {
          setQuery(e.target.value); setPage(0);
        }} /></label>
        <label>{labels.decision}<select value={decision} onChange={(e) => {
          setDecision(e.target.value as DecisionFilter); setPage(0);
        }}>
          <option value="all">{labels.all}</option>
          <option value="pay">{labels.pay}</option><option value="not_pay">{labels.not_pay}</option>
          <option value="">{labels.unassigned}</option>
        </select></label>
      </div>
      <p className={styles.results} role="status">{labels.results} · {matched.length} / {rows.length}</p>
      <div className={styles.actions}>
        <button type="button" disabled={!ready} onClick={() => downloadFile(
          reviewCsv(rows, review), "reviewed-invoices.csv", "text/csv;charset=utf-8"
        )}>{labels.download}</button>
        <button type="button" disabled={!review.history.length} onClick={() => downloadFile(
          sourceSha256 ? serializeReviewHistory(review, sourceSha256) : reviewJson(review),
          "invoice-review-history.json", "application/json"
        )}>{labels.history}</button>
        <span role="status">{labels.reviewed} · {review.edits.size}</span>
      </div>
      <ReviewHistoryControls rows={rows} sourceSha256={sourceSha256} locale={locale} hasHistory={review.history.length > 0}
        onRestore={(restored) => setReview((current) => current.history.length ? current : restored)} />
      {!ready && rows.length > 0 && <p>{labels.incomplete}</p>}
      {current ? <div className={styles.grid}>
        <div className={styles.list}>
          {visible.map((row) => (
            <button type="button" key={row.id} onClick={() => setSelected(row.id)}
              aria-pressed={row.id === current.id} className={styles.row}>
              <bdi>{row.id}</bdi><small>{decisionLabel(labels, review.edits.get(row.id) ?? row.disposition)}</small>
            </button>
          ))}
          {matched.length > PAGE_SIZE && <div className={styles.pager}>
            <button type="button" title={labels.prev} aria-label={labels.prev} disabled={!activePage}
              onClick={() => setPage(activePage - 1)}>←</button>
            <span>{activePage + 1} / {Math.ceil(matched.length / PAGE_SIZE)}</span>
            <button type="button" title={labels.next} aria-label={labels.next}
              disabled={(activePage + 1) * PAGE_SIZE >= matched.length} onClick={() => setPage(activePage + 1)}>→</button>
          </div>}
        </div>
        <div>
          <Inspector row={current} labels={labels} disposition={review.edits.get(current.id) ?? current.disposition} />
          <SourcePreview key={current.id} id={current.id} labels={labels} />
          <ReviewForm key={current.id + ":" + (review.edits.get(current.id) ?? current.disposition)}
            row={current} labels={labels} state={review} setState={setReview} />
          <InvoiceReviewHistory history={review.history.filter((event) => event.id === current.id)} locale={locale} />
        </div>
      </div> : <p>{labels.empty}</p>}
    </>
  );
}

export default function CorpusExplorer({ locale }: { locale: Locale }) {
  const labels = explorerCopy[locale];
  const titleId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const version = useRef(0);
  const [dataset, setDataset] = useState<{
    rows: Invoice[]; name: string; version: number; sourceSha256: string | null;
  } | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  const [busy, setBusy] = useState(false);
  async function load(file?: File) {
    if (!file) return;
    const current = ++version.current;
    setBusy(true); setError(null); setDataset(null);
    try {
      if (file.size > MAX_FILE_BYTES) throw new CorpusError("size");
      const buffer = await file.arrayBuffer();
      if (version.current !== current) return;
      const rows = parseCorpus(new TextDecoder("utf-8", { fatal: true }).decode(buffer));
      const sourceSha256 = await fingerprintSource(buffer);
      if (version.current === current) setDataset({ rows, name: file.name, version: current, sourceSha256 });
    } catch (cause) {
      if (version.current === current) {
        setError(cause instanceof CorpusError ? { key: cause.issue, row: cause.row } : { key: "read" });
      }
    } finally {
      if (version.current === current) setBusy(false);
    }
  }
  function clear() {
    version.current++;
    if (fileInput.current) fileInput.current.value = "";
    setDataset(null); setError(null); setBusy(false);
  }

  return (
    <section className={styles.explorer} aria-labelledby={titleId}>
      <h3 id={titleId}>{labels.title}</h3>
      <p>{labels.intro}</p>
      <div className={styles.actions}>
        <label className={styles.fileButton}>{labels.choose}
          <input ref={fileInput} type="file" accept=".csv,text/csv" onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          void load(file);
          }} />
        </label>
        {(dataset || busy || error) && <button type="button" onClick={clear}>{labels.clear}</button>}
      </div>
      <p className={styles.actions}>
        <a href="/examples/invoice-explorer/invoice.csv" download="invoice.csv">{labels.sampleCsv}</a>
        <a href="/examples/invoice-explorer/invoice.png" download="invoice.png">{labels.sampleImage}</a>
      </p>
      {busy && <p role="status">{labels.busy}</p>}
      {error && <p role="alert">{labels[error.key]} {error.row && <b>#{error.row}</b>}</p>}
      {dataset && <><p className={styles.filename}><bdi>{dataset.name}</bdi></p>
        <InvoiceList key={dataset.version} rows={dataset.rows} labels={labels} locale={locale}
          sourceSha256={dataset.sourceSha256} /></>}
    </section>
  );
}
