import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { MAX_REVIEW_HISTORY_BYTES, MAX_REVIEW_HISTORY_EVENTS, ReviewRestoreError, restoreReviewHistory, serializeReviewHistory } from "./reviewRestore.ts";
import { applyReview, initialReviews, revertReview, reviewCsv, reviewJson } from "./reviews.ts";
import { fingerprintSource } from "./sourceFingerprint.ts";

const stamp = "2026-12-05T01:00:00.000Z";
const earlier = "2026-12-05T00:59:00.000Z";
const rows = [
  { id: "fiction-a", rawExtraction: "{}", disposition: "pay", fields: [] },
  { id: "fiction-b", rawExtraction: "{}", disposition: "", fields: [] },
  { id: "fiction-c", rawExtraction: "{}", disposition: "", fields: [] },
];
const csv = "id,extraction,disposition\r\nfiction-a,{},pay\r\nfiction-b,{},\r\nfiction-c,{},\r\n";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const hash = digest(csv);
const doc = (history) => JSON.stringify({ version: 2, sourceSha256: hash, history });
const apply = { id: rows[0].id, previous: "pay", next: "not_pay", reason: "Checked invoice", at: stamp, action: "apply" };
const revert = { ...apply, previous: "not_pay", next: "pay", action: "revert" };
const isIssue = (issue) => (error) => error instanceof ReviewRestoreError && error.issue === issue;

test("the browser fingerprint covers the original bytes, including BOM and line endings", async () => {
  for (const source of [csv, "\uFEFF" + csv, csv.replaceAll("\r\n", "\n")]) {
    const bytes = new TextEncoder().encode(source);
    assert.equal(await fingerprintSource(bytes.buffer), digest(bytes));
  }
});

test("a partial history survives a fresh session, including same-disposition edits, interleaving and a revert to blank", () => {
  let state = applyReview(initialReviews(), rows[0], "pay", " Confirmed original ", stamp);
  state = applyReview(state, rows[1], "not_pay", "Check amount", stamp);
  state = applyReview(state, rows[0], "not_pay", "Check tax", earlier);
  state = revertReview(state, rows[1], "Return to pending", earlier);
  const text = serializeReviewHistory(state, hash);
  const restored = restoreReviewHistory(text, hash, rows);
  assert.deepEqual(restored, state);
  assert.equal(restored.edits.size, 1);
  assert.equal(restored.history[0].reason, "Confirmed original");
  assert.equal(serializeReviewHistory(restored, hash), text);
  assert.throws(() => reviewCsv(rows, restored), /incomplete_dispositions/);
  const completed = applyReview(applyReview(restored, rows[1], "pay", "Checked", stamp), rows[2], "pay", "Checked", stamp);
  assert.match(reviewCsv(rows, completed), /fiction-c,\{\},pay\r\n$/);
  assert.deepEqual(restoreReviewHistory(doc([]), hash, rows), initialReviews());
});

test("only the exact original byte digest can restore a version 2 export; unbound version 1 is recognized", () => {
  const text = doc([apply, revert]);
  for (const other of [csv.replaceAll("\r\n", "\n"), "\uFEFF" + csv, csv.replace("fiction-a", "fiction-x")]) {
    assert.throws(() => restoreReviewHistory(text, digest(other), rows), isIssue("mismatch"));
  }
  assert.throws(() => restoreReviewHistory(reviewJson(initialReviews()), hash, rows), isIssue("legacy"));
  assert.throws(() => serializeReviewHistory(initialReviews(), hash.toUpperCase()), isIssue("invalid"));
});

test("rejects malformed files, version, digest, envelope shape and event schema", () => {
  const saved = { version: 2, sourceSha256: hash, history: [] };
  const badFiles = ["{", "null", "[]", ...[
    { ...saved, version: 3 }, { ...saved, sourceSha256: hash.toUpperCase() },
    { ...saved, extra: {} }, { ...saved, history: {} }, { version: 2, history: [] },
  ].map((value) => JSON.stringify(value))];
  for (const text of badFiles) assert.throws(() => restoreReviewHistory(text, hash, rows), isIssue("invalid"));
  assert.throws(() => restoreReviewHistory(doc([]), "short", rows), isIssue("invalid"));
  for (const event of [null, [], {}, { ...apply, extra: 1 }, { ...apply, id: "unknown" },
    { ...apply, id: 1 }, { ...apply, next: "" }, { ...apply, next: "approve" }, { ...apply, action: "clear" },
    { ...apply, reason: 1 }, { ...apply, reason: "" }, { ...apply, reason: "  " }, { ...apply, reason: " padded " },
    { ...apply, reason: "x".repeat(501) }, { ...apply, at: 0 }, { ...apply, at: "2026-02-30T00:00:00.000Z" },
    { ...apply, at: "2026-12-05" }, { ...apply, at: "invalid" }]) {
    assert.throws(() => restoreReviewHistory(doc([event]), hash, rows), isIssue("invalid"));
  }
  assert.equal(restoreReviewHistory(doc([{ ...apply, reason: "x".repeat(500) }]), hash, rows).history.length, 1);
});

test("checks every previous decision and permits reverts only to the imported value of an actively edited row", () => {
  for (const history of [
    [revert], [apply, revert, { ...revert, previous: "pay" }], [apply, apply],
    [apply, { ...revert, next: "not_pay" }], [{ ...apply, previous: "" }],
    [apply, { ...revert, id: rows[1].id, previous: "", next: "" }],
  ]) {
    assert.throws(() => restoreReviewHistory(doc(history), hash, rows), isIssue("invalid"));
  }
  const restored = restoreReviewHistory(doc([apply, revert]), hash, rows);
  assert.equal(restored.edits.size, 0);
  assert.deepEqual(restored.history, [apply, revert]);
});

test("limits imported event count and UTF-8 bytes while preserving export of longer histories", () => {
  const confirmed = { ...apply, next: "pay" };
  const atLimit = Array(MAX_REVIEW_HISTORY_EVENTS).fill(confirmed);
  assert.equal(restoreReviewHistory(doc(atLimit), hash, rows).history.length, atLimit.length);
  const overLimit = [...atLimit, confirmed];
  assert.throws(() => restoreReviewHistory(doc(overLimit), hash, rows), isIssue("invalid"));
  const archived = serializeReviewHistory({ ...initialReviews(), history: overLimit }, hash);
  assert.equal(JSON.parse(archived).history.length, overLimit.length);
  const multibyteHistory = Array(6_000).fill({ ...confirmed, reason: "€".repeat(500) });
  const text = doc(multibyteHistory);
  assert.ok(text.length < MAX_REVIEW_HISTORY_BYTES && Buffer.byteLength(text) > MAX_REVIEW_HISTORY_BYTES);
  assert.throws(() => restoreReviewHistory(text, hash, rows), isIssue("invalid"));
  const longArchive = serializeReviewHistory({ ...initialReviews(), history: multibyteHistory }, hash);
  assert.equal(JSON.parse(longArchive).history.length, multibyteHistory.length);
});
