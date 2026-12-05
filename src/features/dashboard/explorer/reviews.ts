import type { Disposition, Invoice } from "./corpus";

export interface ReviewEvent {
  id: string;
  previous: Disposition;
  next: Disposition;
  reason: string;
  at: string;
  action: "apply" | "revert";
}

export interface ReviewState {
  edits: Map<string, Disposition>;
  history: ReviewEvent[];
}

export function initialReviews(): ReviewState {
  return { edits: new Map(), history: [] };
}

function recordReview(
  state: ReviewState,
  row: Invoice,
  next: Disposition,
  reason: string,
  at: string,
  action: ReviewEvent["action"],
): ReviewState {
  const note = reason.trim();
  if (!note) throw new Error("missing_review_reason");
  const previous = state.edits.get(row.id) ?? row.disposition;
  const edits = new Map(state.edits);
  if (action === "apply") edits.set(row.id, next);
  else edits.delete(row.id);
  const event = { id: row.id, previous, next, reason: note, at, action };
  return { edits, history: [...state.history, event] };
}

export function applyReview(state: ReviewState, row: Invoice, next: Disposition, reason: string, at: string): ReviewState {
  if (next !== "pay" && next !== "not_pay") throw new Error("invalid_review_decision");
  return recordReview(state, row, next, reason, at, "apply");
}

export function revertReview(state: ReviewState, row: Invoice, reason: string, at: string): ReviewState {
  if (!state.edits.has(row.id)) return state;
  return recordReview(state, row, row.disposition, reason, at, "revert");
}

function csvCell(text: string): string {
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function reviewCsv(rows: Invoice[], state: ReviewState): string {
  const records = ["id,extraction,disposition"];
  for (const row of rows) {
    const effective = state.edits.get(row.id) ?? row.disposition;
    if (!effective) throw new Error("incomplete_dispositions");
    records.push([row.id, row.rawExtraction, effective].map(csvCell).join(","));
  }
  return records.join("\r\n") + "\r\n";
}

export function reviewJson(state: ReviewState): string {
  return JSON.stringify({ version: 1, history: state.history }, null, 2) + "\n";
}
