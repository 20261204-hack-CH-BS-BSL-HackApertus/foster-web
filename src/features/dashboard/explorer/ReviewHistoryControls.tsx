"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Invoice } from "./corpus";
import { explorerCopy } from "./explorerCopy";
import { reviewHistoryCopy } from "./reviewHistoryCopy";
import { MAX_REVIEW_HISTORY_BYTES, ReviewRestoreError, restoreReviewHistory } from "./reviewRestore";
import type { ReviewEvent, ReviewState } from "./reviews";
import styles from "./CorpusExplorerStyles.module.css";

interface ReviewHistoryControlsProps {
  rows: Invoice[];
  sourceSha256: string | null;
  locale: keyof typeof reviewHistoryCopy;
  onRestore: (state: ReviewState) => void;
  hasHistory: boolean;
}

type Feedback = "reading" | "restored" | "size" | "read" | ReviewRestoreError["issue"];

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
    if (file.size > MAX_REVIEW_HISTORY_BYTES) { setFeedback("size"); return; }
    setFeedback("reading");
    let bytes: ArrayBuffer;
    try {
      bytes = await file.arrayBuffer();
    } catch {
      if (request.current.version === version) setFeedback("read");
      return;
    }
    if (request.current.version !== version) return;
    if (bytes.byteLength > MAX_REVIEW_HISTORY_BYTES) { setFeedback("size"); return; }
    let restored: ReviewState;
    try {
      const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      restored = restoreReviewHistory(json, sourceSha256, rows);
    } catch (error) {
      setFeedback(error instanceof ReviewRestoreError ? error.issue : "invalid");
      return;
    }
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
  if (!history.length) return null;
  const labels = explorerCopy[locale];
  return <details>
    <summary>{reviewHistoryCopy[locale].invoiceHistory}</summary>
    <ol>
      {history.map((event, index) => <li key={`${event.id}:${event.at}:${index}`}>
        <div><time dateTime={event.at}>{event.at}</time> · {event.action === "revert" ? labels.reverted : reviewHistoryCopy[locale].applied}</div>
        <div>{labels[event.previous || "unassigned"]} → {labels[event.next || "unassigned"]}</div>
        <bdi>{event.reason}</bdi>
      </li>)}
    </ol>
  </details>;
}
