import assert from "node:assert/strict";
import test from "node:test";
import { applyReview, initialReviews, revertReview, reviewCsv, reviewJson } from "./reviews.ts";

const stamp = "2026-12-05T01:00:00.000Z";
const row = { id: "sample-1", rawExtraction: '{\n"name":"A, B", "count":1.00\n}', disposition: "pay", fields: [] };

test("reviews retain the previous effective decision and leave the input untouched", () => {
  const start = initialReviews();
  const first = applyReview(start, row, "not_pay", " invoice differs ", stamp);
  const second = applyReview(first, row, "pay", "confirmed", stamp);
  assert.equal(start.edits.size, 0);
  assert.deepEqual(first.history[0], {
    id: row.id, previous: "pay", next: "not_pay", reason: "invoice differs", at: stamp, action: "apply",
  });
  assert.equal(second.history[1].previous, "not_pay");
  const reverted = revertReview(second, row, "restore import", stamp);
  assert.equal(reverted.edits.size, 0);
  assert.equal(reverted.history.at(-1).action, "revert");
  assert.equal(reverted.history.at(-1).next, "pay");
  assert.equal(first.edits.get(row.id), "not_pay");
  assert.deepEqual(JSON.parse(reviewJson(reverted)).history, reverted.history);
  assert.deepEqual(JSON.parse(reviewJson(initialReviews())).history, []);
});

test("CSV renders original extraction including original formatting and escaped id", () => {
  const quoted = { ...row, id: 'a,b"c' };
  const state = applyReview(initialReviews(), quoted, "not_pay", "verify", stamp);
  const expected = 'id,extraction,disposition\r\n"a,b""c","{\n""name"":""A, B"", ""count"":1.00\n}",not_pay\r\n';
  assert.equal(reviewCsv([quoted], state), expected);
});

test("an imported blank decision blocks export until reviewed and blocks again after revert", () => {
  const pending = { ...row, id: "sample-2", disposition: "" };
  const start = initialReviews();
  assert.throws(() => reviewCsv([row, pending], start), /incomplete/);
  const applied = applyReview(start, pending, "not_pay", "hold", stamp);
  assert.match(reviewCsv([row, pending], applied), /not_pay\r\n$/);
  const reverted = revertReview(applied, pending, "reset", stamp);
  assert.throws(() => reviewCsv([row, pending], reverted), /incomplete/);
});

test("apply rejects blank reasons and unassigned decisions; revert of untouched row is idle", () => {
  const start = initialReviews();
  assert.throws(() => applyReview(start, row, "pay", "  ", stamp), /reason/);
  assert.throws(() => applyReview(start, row, "", "empty", stamp), /decision/);
  assert.equal(revertReview(start, row, "", stamp), start);
  const applied = applyReview(start, row, "pay", "confirmed original", stamp);
  assert.throws(() => revertReview(applied, row, "  ", stamp), /reason/);
});
