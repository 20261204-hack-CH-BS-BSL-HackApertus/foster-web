"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Invoice } from "./corpus";
import type { explorerCopy } from "./explorerCopy";
import type { LocationLabels } from "./fieldLocationCopy";
import { MAX_LOCATION_BYTES, parseFieldLocations, type PageLocations } from "./fieldLocations";
import { MAX_SOURCE_BYTES, validateSource } from "./localSource";
import { fingerprintSource } from "./sourceFingerprint";
import { PageRaster } from "./PageRaster";
import styles from "./CorpusExplorerStyles.module.css";

type Labels = (typeof explorerCopy)[keyof typeof explorerCopy];
type SourceIssue = "sourceName" | "sourceType" | "sourceSize" | "sourceRead";

export function SourcePreview({ row, labels, decision, locations }: {
  row: Invoice; labels: Labels; decision: string; locations: LocationLabels;
}) {
  const previewId = useId();
  const preview = useRef<HTMLDivElement>(null);
  const active = useRef({ url: "", sourceRequest: 0, mapRequest: 0 });
  const [source, setSource] = useState<{ url: string; name: string; pdf: boolean; hash: string | null } | null>(null);
  const [issue, setIssue] = useState<SourceIssue | null>(null);
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState<PageLocations[]>([]);
  const [mapIssue, setMapIssue] = useState<"invalid" | "mismatch" | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [field, setField] = useState("");
  const page = pages.find((item) => item.page === pageNumber);
  const region = page?.regions.find((item) => item.path === field);
  const mappedPaths = new Set(pages.flatMap((item) => item.regions.map((entry) => entry.path)));
  const fieldPages = pages.filter((item) => item.regions.some((entry) => entry.path === field));

  useEffect(() => {
    const handle = active.current;
    return () => {
      handle.sourceRequest++; handle.mapRequest++;
      if (handle.url) URL.revokeObjectURL(handle.url);
    };
  }, []);

  function resetMap() {
    active.current.mapRequest++;
    setPages([]); setMapIssue(null); setField(""); setPageNumber(1);
  }

  function release() {
    active.current.sourceRequest++;
    if (active.current.url) URL.revokeObjectURL(active.current.url);
    active.current.url = "";
    setSource(null); setIssue(null); setLoading(false);
    resetMap();
  }

  async function select(file: File) {
    release();
    const request = active.current.sourceRequest;
    setLoading(true);
    try {
      if (file.size > MAX_SOURCE_BYTES) throw new Error("sourceSize");
      const bytes = await file.arrayBuffer();
      const type = validateSource(row.id, file.name, file.size, new Uint8Array(bytes, 0, Math.min(8, file.size)));
      const hash = await fingerprintSource(bytes);
      if (active.current.sourceRequest !== request) return;
      const url = URL.createObjectURL(file.slice(0, file.size, type));
      active.current.url = url;
      setSource({ name: file.name, url, pdf: type === "application/pdf", hash });
    } catch (error) {
      if (active.current.sourceRequest !== request) return;
      const message = error instanceof Error ? error.message : "";
      setIssue(message === "sourceName" || message === "sourceType" || message === "sourceSize" ? message : "sourceRead");
    } finally {
      if (active.current.sourceRequest === request) setLoading(false);
    }
  }

  async function attachMap(file: File) {
    resetMap();
    const request = active.current.mapRequest;
    if (!source?.hash) return;
    try {
      if (file.size > MAX_LOCATION_BYTES) throw new Error("invalid");
      const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      const parsed = parseFieldLocations(text, {
        id: row.id, fields: row.fields, sourceSha256: source.hash, pdf: source.pdf,
      });
      if (request !== active.current.mapRequest) return;
      setPages(parsed); setPageNumber(parsed[0].page);
    } catch (error) {
      if (request === active.current.mapRequest) {
        setMapIssue(error instanceof Error && error.message === "mismatch" ? "mismatch" : "invalid");
      }
    }
  }

  function selectField(path: string) {
    const firstPage = pages.find((item) => item.regions.some((entry) => entry.path === path));
    if (!firstPage) return;
    setField(path);
    if (!page?.regions.some((entry) => entry.path === path)) setPageNumber(firstPage.page);
    requestAnimationFrame(() => preview.current?.scrollIntoView({ block: "nearest" }));
  }

  return <>
    <article className={styles.inspector}>
      <h4>{row.id}</h4>
      <p>{labels.decision} · {decision}</p>
      {row.fields.length ? <table>
        <thead><tr><th scope="col">{labels.fields}</th><th scope="col">{labels.value}</th></tr></thead>
        <tbody>{row.fields.map(({ path, value }) => <tr key={path}><th scope="row">
          {mappedPaths.has(path) ? <button type="button" aria-pressed={field === path} aria-controls={previewId}
            onClick={() => selectField(path)}><code>{path}</code></button> : <code title={pages.length ? locations.unmapped : undefined}>{path}</code>}
        </th><td><bdi>{value}</bdi></td></tr>)}</tbody>
      </table> : <p>{labels.fields} · {labels.absent}</p>}
      {pages.length > 0 && <p>{locations.fieldsHelp}</p>}
    </article>
    <section className={styles.source} aria-label={labels.sourceTitle}>
      <h4>{labels.sourceTitle}</h4>
      <p>{labels.sourceHelp}</p>
      <div className={styles.actions}>
        <label className={styles.fileButton}>{labels.sourceChoose}
          <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            if (file) void select(file);
          }} />
        </label>
        {(source || loading || issue) && <button type="button" onClick={release}>{labels.sourceRemove}</button>}
      </div>
      {loading && <p role="status">{labels.busy}</p>}
      {issue && <p role="alert">{labels[issue]}</p>}
      {source && <div className={styles.sourceFile}>
        <p><bdi>{source.name}</bdi></p>
        {source.pdf && <a href={source.url} target="_blank" rel="noopener noreferrer">{labels.sourceOpen} ↗</a>}
        {source.hash ? <>
          <p>{locations.help}</p>
          <label className={styles.fileButton}>{locations.choose}
            <input type="file" accept=".json,application/json" onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (file) void attachMap(file);
            }} />
          </label>
        </> : <p>{locations.hashUnavailable}</p>}
        {mapIssue && <p role="alert">{locations[mapIssue]}</p>}
        {source.pdf && pages.length > 0 && <div className={styles.controls}>
          <label>{locations.choosePage}<select value={pageNumber} onChange={(event) => {
            const next = Number(event.currentTarget.value);
            setPageNumber(next);
            if (!fieldPages.some((item) => item.page === next)) setField("");
          }}>
            {pages.map((item) => <option key={item.page} value={item.page}>{locations.page} {item.page}</option>)}
          </select></label>
        </div>}
        <div id={previewId} ref={preview}>
        {region && <p role="status">{locations.selected} · <code>{region.path}</code> · {locations.page} {pageNumber}
          {fieldPages.length > 1 && <> · {locations.pages} {fieldPages.map((item) => item.page).join(", ")}</>}
        </p>}
        {(!source.pdf || page) && <PageRaster key={source.url + ":" + (page?.imageSha256 ?? "") + ":" + pageNumber}
          sourceUrl={source.pdf ? null : source.url} page={page} region={region} locations={locations}
          alt={labels.sourcePreview + " · " + row.id} readError={labels.sourceRead} />}
        </div>
      </div>}
    </section>
  </>;
}
