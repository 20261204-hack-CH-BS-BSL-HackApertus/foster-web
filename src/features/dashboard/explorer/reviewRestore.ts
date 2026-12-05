import type { Disposition, Invoice } from "./corpus";
import type { ReviewState } from "./reviews";

export const MAX_REVIEW_HISTORY_BYTES = 8 * 1024 * 1024;
const chunkBytes = 64 * 1024;
const maxLineBytes = 16 * 1024;
const sha256Pattern = /^[0-9a-f]{64}$/;
const archiveHeader = /^\{"version":2,"sourceSha256":"([0-9a-f]{64})","history":\[$/;

type RestoreIssue = "legacy" | "mismatch" | "invalid" | "read" | "stale";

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

function* reviewHistoryParts(state: ReviewState, sourceSha256: string): Generator<string> {
  if (!sha256Pattern.test(sourceSha256)) throw new ReviewRestoreError("invalid");
  let part = '{"version":2,"sourceSha256":"' + sourceSha256 + '","history":[\n';
  let size = part.length;
  const encoder = new TextEncoder();
  for (let i = 0; i < state.history.length; i++) {
    const line = JSON.stringify(state.history[i]) + (i + 1 < state.history.length ? ",\n" : "\n");
    const length = encoder.encode(line).byteLength;
    if (size + length > chunkBytes) {
      yield part;
      part = "";
      size = 0;
    }
    part += line;
    size += length;
  }
  yield part;
  yield "]}\n";
}

export function createReviewHistoryBlob(state: ReviewState, sourceSha256: string): Blob {
  const parts: Blob[] = [];
  for (const text of reviewHistoryParts(state, sourceSha256)) parts.push(new Blob([text]));
  return new Blob(parts, { type: "application/json" });
}

export function serializeReviewHistory(state: ReviewState, sourceSha256: string): string {
  return Array.from(reviewHistoryParts(state, sourceSha256)).join("");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 27) return false;
  const stamp = Date.parse(value);
  return Number.isFinite(stamp) && new Date(stamp).toISOString() === value;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ReviewRestoreError("invalid");
  }
}

function checkSource(savedHash: unknown, sourceSha256: string) {
  if (typeof savedHash !== "string" || !sha256Pattern.test(savedHash) || !sha256Pattern.test(sourceSha256)) {
    throw new ReviewRestoreError("invalid");
  }
  if (savedHash !== sourceSha256) throw new ReviewRestoreError("mismatch");
}

function appendEvent(restored: ReviewState, byId: ReadonlyMap<string, Invoice>, item: unknown) {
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

export function restoreReviewHistory(text: string, sourceSha256: string, rows: readonly Invoice[]): ReviewState {
  checkTextSize(text);
  const saved = parseJson(text);
  if (isRecord(saved) && saved.version === 1) throw new ReviewRestoreError("legacy");
  if (!isRecord(saved) || saved.version !== 2 || Object.keys(saved).length !== 3 || !Array.isArray(saved.history)) {
    throw new ReviewRestoreError("invalid");
  }
  checkSource(saved.sourceSha256, sourceSha256);
  const byId = new Map(rows.map((row) => [row.id, row]));
  const restored: ReviewState = { edits: new Map(), history: [] };
  for (const item of saved.history) appendEvent(restored, byId, item);
  return restored;
}

function checkCurrent(isCurrent?: () => boolean) {
  if (isCurrent && !isCurrent()) throw new ReviewRestoreError("stale");
}

async function readBytes(file: Blob, start: number, end: number, isCurrent?: () => boolean): Promise<Uint8Array> {
  checkCurrent(isCurrent);
  let bytes: Uint8Array;
  try {
    const part = start === 0 && end === file.size ? file : file.slice(start, end);
    bytes = new Uint8Array(await part.arrayBuffer());
  } catch {
    checkCurrent(isCurrent);
    throw new ReviewRestoreError("read");
  }
  if (bytes.length !== end - start) {
    checkCurrent(isCurrent);
    throw new ReviewRestoreError("read");
  }
  return bytes;
}

function decode(decoder: TextDecoder, bytes: Uint8Array, stream = false): string {
  try {
    return decoder.decode(bytes, { stream });
  } catch {
    throw new ReviewRestoreError("invalid");
  }
}

export async function restoreReviewFile(
  file: Blob, sourceSha256: string, rows: readonly Invoice[], isCurrent?: () => boolean,
): Promise<ReviewState> {
  if (file.size <= MAX_REVIEW_HISTORY_BYTES) {
    const bytes = await readBytes(file, 0, file.size, isCurrent);
    checkCurrent(isCurrent);
    return restoreReviewHistory(decode(new TextDecoder("utf-8", { fatal: true }), bytes), sourceSha256, rows);
  }

  const byId = new Map(rows.map((row) => [row.id, row]));
  const restored: ReviewState = { edits: new Map(), history: [] };
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  let phase: "header" | "first" | "next" | "last" | "closed" = "header";
  let line = "";
  let lineBytes = 0;

  // An LF byte never occurs in the middle of a UTF-8 character. Count bytes
  // before buffering each line, and keep a partial character across slices.
  for (let start = 0; start < file.size; start += chunkBytes) {
    const bytes = await readBytes(file, start, Math.min(start + chunkBytes, file.size), isCurrent);
    checkCurrent(isCurrent);
    if (start === 0) {
      const prefix = new TextDecoder().decode(bytes.subarray(0, 512));
      if (/^\s*\{\s*"version"\s*:\s*1\s*[,}]/.test(prefix)) throw new ReviewRestoreError("legacy");
    }
    let cursor = 0;
    while (cursor < bytes.length) {
      const newline = bytes.indexOf(10, cursor);
      const end = newline === -1 ? bytes.length : newline;
      lineBytes += end - cursor;
      if (lineBytes > maxLineBytes) throw new ReviewRestoreError("invalid");
      line += decode(decoder, bytes.subarray(cursor, end), newline === -1);
      if (newline === -1) break;

      if (phase === "header") {
        const match = archiveHeader.exec(line);
        if (!match) throw new ReviewRestoreError("invalid");
        checkSource(match[1], sourceSha256);
        phase = "first";
      } else if (line === "]}" && (phase === "first" || phase === "last")) {
        phase = "closed";
      } else if (phase === "first" || phase === "next") {
        const comma = line.endsWith(",");
        appendEvent(restored, byId, parseJson(comma ? line.slice(0, -1) : line));
        phase = comma ? "next" : "last";
      } else {
        throw new ReviewRestoreError("invalid");
      }
      line = "";
      lineBytes = 0;
      cursor = end + 1;
    }
  }
  if (phase !== "closed" || lineBytes !== 0) throw new ReviewRestoreError("invalid");
  checkCurrent(isCurrent);
  return restored;
}
