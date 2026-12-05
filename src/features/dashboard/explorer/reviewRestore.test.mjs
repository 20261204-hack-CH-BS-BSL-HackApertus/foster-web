import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { createReviewHistoryBlob, ReviewRestoreError, restoreReviewFile, restoreReviewHistory, serializeReviewHistory } from "./reviewRestore.ts";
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

test("restores a full 10,000-invoice corpus after a second decision on the first invoice", async () => {
  const corpus = Array.from({ length: 10_000 }, (_, index) => ({
    id: "invoice-" + index, rawExtraction: "{}", disposition: index % 2 === 0 ? "pay" : "", fields: [],
  }));
  const original = "id,extraction,disposition\r\n" + corpus.map((row) => row.id + ",{}," + row.disposition + "\r\n").join("");
  const source = digest(original);
  const history = corpus.map((row) => ({
    id: row.id, previous: row.disposition, next: "not_pay", reason: "Needs receipt", at: stamp, action: "apply",
  }));
  history.push({ id: corpus[0].id, previous: "not_pay", next: "pay", reason: "Receipt found", at: stamp, action: "apply" });
  const edits = new Map(corpus.map((row) => [row.id, "not_pay"]));
  edits.set(corpus[0].id, "pay");
  const state = { history, edits };
  const archive = serializeReviewHistory(state, source);
  const restored = await restoreReviewFile(new Blob([archive]), source, corpus);
  assert.equal(restored.history.length, 10_001);
  assert.deepEqual(restored, state);
  assert.equal(serializeReviewHistory(restored, source), archive);
  assert.equal(reviewCsv(corpus, restored), reviewCsv(corpus, state));

  const undone = revertReview(restored, corpus[1], "Restore pending invoice", stamp);
  assert.equal(undone.edits.size, 9_999);
  assert.equal(undone.edits.has(corpus[1].id), false);
  assert.equal(undone.history.at(-1).next, "");
  assert.throws(() => reviewCsv(corpus, undone), /incomplete_dispositions/);
  assert.equal(restored.edits.get(corpus[1].id), "not_pay");
  assert.equal(corpus[1].disposition, "");
});

const chunkSize = 64 * 1024;
const previousByteLimit = 8 * 1024 * 1024;

class SlicedFile extends Blob {
  reads = [];

  async arrayBuffer() {
    assert.fail("A large history must be read in slices");
  }

  slice(start, end) {
    assert.ok(end > start && end - start <= chunkSize, "expected a bounded slice");
    this.reads.push([start, end]);
    return super.slice(start, end);
  }
}

function largeReviewState() {
  const event = { ...apply, next: "pay", reason: "€".repeat(500) };
  const edits = new Map([[event.id, event.next]]);
  return { edits, history: Array(6_000).fill(event) };
}

test("streams every byte of a large multilingual export and preserves the complete event history", async () => {
  const state = largeReviewState();
  const file = new SlicedFile([createReviewHistoryBlob(state, hash)]);
  assert.ok(file.size > previousByteLimit);
  const restored = await restoreReviewFile(file, hash, rows);
  assert.deepEqual(restored, state);
  assert.equal(serializeReviewHistory(restored, hash), serializeReviewHistory(state, hash));
  assert.equal(file.reads.length, Math.ceil(file.size / chunkSize));
  for (const [index, [start, end]] of file.reads.entries()) {
    assert.equal(start, index * chunkSize);
    assert.equal(end, Math.min(start + chunkSize, file.size));
  }
});

test("rejects a corrupt large archive even after valid events without changing the source rows", async () => {
  const state = largeReviewState();
  const original = createReviewHistoryBlob(state, hash);
  const snapshot = structuredClone(rows);
  const last = state.history.at(-1);
  const lastLine = JSON.stringify(last) + "\n]}\n";
  assert.equal(await original.slice(-Buffer.byteLength(lastLine)).text(), lastLine);
  const beforeLast = original.slice(0, original.size - Buffer.byteLength(lastLine));
  const badEvent = JSON.stringify({ ...last, previous: "not_pay" });
  const badFiles = [
    new Blob([beforeLast, badEvent, "\n]}\n"]),
    new Blob([original.slice(0, -4), ",\n]}\n"]),
    original.slice(1),
    original.slice(0, -3),
  ];
  for (const file of badFiles) {
    assert.ok(file.size > previousByteLimit);
    await assert.rejects(restoreReviewFile(file, hash, rows), isIssue("invalid"));
    assert.deepEqual(rows, snapshot);
  }
});

test("reads earlier pretty-printed version 2 blobs and reports legacy, mismatch, and invalid UTF-8 separately", async () => {
  const history = [apply, revert];
  const state = { edits: new Map(), history };
  const smallBlob = createReviewHistoryBlob(state, hash);
  assert.equal(smallBlob.type, "application/json");
  const exported = await smallBlob.text();
  assert.equal(exported, serializeReviewHistory(state, hash));
  assert.deepEqual(JSON.parse(exported), { version: 2, sourceSha256: hash, history });
  const pretty = JSON.stringify({ version: 2, sourceSha256: hash, history }, null, 2) + "\n";
  assert.deepEqual(await restoreReviewFile(new Blob([pretty]), hash, rows), state);
  await assert.rejects(restoreReviewFile(new Blob([pretty]), digest(csv + "\n"), rows), isIssue("mismatch"));
  await assert.rejects(restoreReviewFile(new Blob([reviewJson(initialReviews())]), hash, rows), isIssue("legacy"));
  const [before, after] = doc([{ ...apply, reason: "PLACEHOLDER" }]).split("PLACEHOLDER");
  await assert.rejects(restoreReviewFile(new Blob([before, Uint8Array.of(0xff), after]), hash, rows), isIssue("invalid"));
});

test("distinguishes failed file reads from a selection that became stale during a read", async () => {
  class UnreadableFile extends Blob {
    async arrayBuffer() { throw new Error("unreadable"); }
  }
  await assert.rejects(restoreReviewFile(new UnreadableFile([doc([])]), hash, rows), isIssue("read"));
  let current = true;
  class ReplacedFile extends Blob {
    async arrayBuffer() {
      current = false;
      return super.arrayBuffer();
    }
  }
  await assert.rejects(restoreReviewFile(new ReplacedFile([doc([])]), hash, rows, () => current), isIssue("stale"));
});
