"use client";

import { useId, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Disposition, Invoice } from "./corpus";
import type { explorerCopy } from "./explorerCopy";
import { applyReview, revertReview, type ReviewState } from "./reviews";
import styles from "./CorpusExplorerStyles.module.css";

type Labels = (typeof explorerCopy)[keyof typeof explorerCopy];

export function ReviewForm({ row, labels, state, setState }: {
  row: Invoice; labels: Labels; state: ReviewState; setState: Dispatch<SetStateAction<ReviewState>>;
}) {
  const current = state.edits.get(row.id) ?? row.disposition;
  const [decision, setDecision] = useState<Disposition>(current);
  const [reason, setReason] = useState("");
  const [missingReason, setMissingReason] = useState(false);
  const errorId = useId();
  function update(revert: boolean) {
    if (!reason.trim()) { setMissingReason(true); return; }
    const at = new Date().toISOString();
    setState((previous) => revert
      ? revertReview(previous, row, reason, at)
      : applyReview(previous, row, decision, reason, at));
    setReason("");
    setMissingReason(false);
  }
  return <fieldset className={styles.review}>
    <legend>{labels.review}</legend>
    <p>{labels.original} · {row.disposition ? labels[row.disposition] : labels.unassigned}</p>
    <label>{labels.decision}
      <select value={decision} onChange={(e) => setDecision(e.target.value as Disposition)}>
        {!decision && <option value="">{labels.unassigned}</option>}
        <option value="pay">{labels.pay}</option><option value="not_pay">{labels.not_pay}</option>
      </select>
    </label>
    <label>{labels.reason}
      <textarea value={reason} maxLength={500} onChange={(e) => {
        setReason(e.target.value); setMissingReason(false);
      }} aria-invalid={missingReason} aria-describedby={missingReason ? errorId : undefined} />
    </label>
    {missingReason && <span id={errorId} role="alert">{labels.noReason}</span>}
    <div className={styles.actions}>
      <button type="button" disabled={!decision} onClick={() => update(false)}>{labels.apply}</button>
      <button type="button" disabled={!state.edits.has(row.id)} onClick={() => update(true)}>{labels.revert}</button>
    </div>
  </fieldset>;
}

export function downloadFile(data: string | Blob, name: string, type: string) {
  const url = URL.createObjectURL(typeof data === "string" ? new Blob([data], { type }) : data);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
