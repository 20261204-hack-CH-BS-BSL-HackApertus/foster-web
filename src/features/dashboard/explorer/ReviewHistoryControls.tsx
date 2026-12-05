"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Invoice } from "./corpus";
import { explorerCopy } from "./explorerCopy";
import { reviewHistoryCopy } from "./reviewHistoryCopy";
import { ReviewRestoreError, restoreReviewFile } from "./reviewRestore";
import type { ReviewEvent, ReviewState } from "./reviews";
import styles from "./CorpusExplorerStyles.module.css";

interface ReviewHistoryControlsProps {
  rows: Invoice[];
  sourceSha256: string | null;
  locale: keyof typeof reviewHistoryCopy;
  onRestore: (state: ReviewState) => void;
  hasHistory: boolean;
}

type Feedback = "reading" | "restored" | Exclude<ReviewRestoreError["issue"], "stale">;

export function ReviewHistoryControls({ rows, sourceSha256, locale, onRestore, hasHistory }: ReviewHistoryControlsProps) {
  const labels = reviewHistoryCopy[locale];
  const hintId = useId();
  const request = useRef({ version: 0 });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const disabled = hasHistory || !sourceSha256;

  useLayoutEffect(() => {
    const pending = request.current;
    return () => { pending.version++; };
  }, [sourceSha256, hasHistory]);

  async function select(file: File) {
    if (hasHistory || !sourceSha256) return;
    const version = ++request.current.version;
    const isCurrent = () => request.current.version === version;
    setFeedback("reading");
    let restored: ReviewState;
    try {
      restored = await restoreReviewFile(file, sourceSha256, rows, isCurrent);
    } catch (error) {
      if (!isCurrent()) return;
      const issue = error instanceof ReviewRestoreError ? error.issue : "read";
      if (issue !== "stale") setFeedback(issue);
      return;
    }
    if (!isCurrent()) return;
    onRestore(restored);
    setFeedback("restored");
  }

  const hint = !sourceSha256 ? labels.fingerprintUnavailable : hasHistory ? labels.active : labels.help;
  const issue = feedback && feedback !== "reading" && feedback !== "restored" ? feedback : null;
  return <div>
    <p id={hintId}>{hint}</p>
    <div className={styles.actions}>
      <label className={styles.fileButton}>{labels.choose}
        <input type="file" accept=".json,application/json" disabled={disabled} aria-describedby={hintId} onChange={e => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (file) void select(file);
        }} />
      </label>
    </div>
    <div role="status">
      {feedback === "restored" && <p>{labels.restored}</p>}
      {feedback === "reading" && !disabled && <p>{labels.reading}</p>}
    </div>
    {issue && !disabled && <p role="alert">{labels[issue]} {labels.unchanged}</p>}
  </div>;
}

export function InvoiceReviewHistory({ history, locale }: {
  history: readonly ReviewEvent[];
  locale: keyof typeof reviewHistoryCopy;
}) {
  const [open, setOpen] = useState(false);
  if (!history.length) return null;
  const labels = explorerCopy[locale];
  return <details open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{reviewHistoryCopy[locale].invoiceHistory}</summary>
    {open && <ol>
      {history.map((event, index) => <li key={`${event.id}:${event.at}:${index}`}>
        <div><time dateTime={event.at}>{event.at}</time> · {event.action === "revert" ? labels.reverted : reviewHistoryCopy[locale].applied}</div>
        <div>{labels[event.previous || "unassigned"]} → {labels[event.next || "unassigned"]}</div>
        <bdi>{event.reason}</bdi>
      </li>)}
    </ol>}
  </details>;
}
