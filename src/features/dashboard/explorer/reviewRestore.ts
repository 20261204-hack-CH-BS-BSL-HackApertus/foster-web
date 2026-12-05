import type { Disposition, Invoice } from "./corpus";
import type { ReviewState } from "./reviews";

export const MAX_REVIEW_HISTORY_BYTES = 8 * 1024 * 1024;
export const MAX_REVIEW_HISTORY_EVENTS = 10_000;
const sha256Pattern = /^[0-9a-f]{64}$/;

type RestoreIssue = "legacy" | "mismatch" | "invalid";

export class ReviewRestoreError extends Error {
  readonly issue: RestoreIssue;

  constructor(issue: RestoreIssue) {
    super(issue);
    this.issue = issue;
  }
}

function checkTextSize(text: string) {
  if (text.length > MAX_REVIEW_HISTORY_BYTES || new TextEncoder().encode(text).byteLength > MAX_REVIEW_HISTORY_BYTES) {
    throw new ReviewRestoreError("invalid");
  }
}

export function serializeReviewHistory(state: ReviewState, sourceSha256: string): string {
  if (!sha256Pattern.test(sourceSha256)) throw new ReviewRestoreError("invalid");
  return JSON.stringify({ version: 2, sourceSha256, history: state.history }, null, 2) + "\n";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 27) return false;
  const stamp = Date.parse(value);
  return Number.isFinite(stamp) && new Date(stamp).toISOString() === value;
}

export function restoreReviewHistory(text: string, sourceSha256: string, rows: readonly Invoice[]): ReviewState {
  checkTextSize(text);
  let saved: unknown;
  try {
    saved = JSON.parse(text);
  } catch {
    throw new ReviewRestoreError("invalid");
  }
  if (isRecord(saved) && saved.version === 1) throw new ReviewRestoreError("legacy");
  if (!isRecord(saved) || saved.version !== 2 || Object.keys(saved).length !== 3 ||
      typeof saved.sourceSha256 !== "string" || !sha256Pattern.test(saved.sourceSha256) ||
      !sha256Pattern.test(sourceSha256) || !Array.isArray(saved.history) ||
      saved.history.length > MAX_REVIEW_HISTORY_EVENTS) {
    throw new ReviewRestoreError("invalid");
  }
  if (saved.sourceSha256 !== sourceSha256) throw new ReviewRestoreError("mismatch");

  const byId = new Map(rows.map((row) => [row.id, row]));
  const restored: ReviewState = { edits: new Map(), history: [] };
  for (const item of saved.history) {
    if (!isRecord(item) || Object.keys(item).length !== 6 || typeof item.id !== "string" ||
        typeof item.reason !== "string" || !item.reason.length || item.reason.length > 500 ||
        item.reason !== item.reason.trim() || !isTimestamp(item.at)) {
      throw new ReviewRestoreError("invalid");
    }
    const row = byId.get(item.id);
    if (!row) throw new ReviewRestoreError("invalid");
    const previous = restored.edits.get(row.id) ?? row.disposition;
    const action = item.action;
    if (item.previous !== previous || (action !== "apply" && action !== "revert")) {
      throw new ReviewRestoreError("invalid");
    }
    let next: Disposition;
    if (action === "apply") {
      if (item.next !== "pay" && item.next !== "not_pay") throw new ReviewRestoreError("invalid");
      next = item.next;
      restored.edits.set(row.id, next);
    } else {
      if (!restored.edits.has(row.id) || item.next !== row.disposition) throw new ReviewRestoreError("invalid");
      next = row.disposition;
      restored.edits.delete(row.id);
    }
    restored.history.push({ id: row.id, previous, next, reason: item.reason, at: item.at, action });
  }
  return restored;
}
