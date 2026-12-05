import assert from "node:assert/strict";
import test from "node:test";
import { isReviewEvent } from "./review-event.ts";

const event = {
  event_id: "test-2", revision: 2, recorded_at_ms: 1765000000000, actor: "operator",
  action: { type: "verify", proposal_revision: 1, outcome: "accepted", note: "" },
};

test("accepts published wire actions and an optional empty verification note", () => {
  for (const action of [
    { type: "propose", disposition: "not_pay", evidence: "Page 1\nCHF 21.60" },
    { type: "steer", note: "¿Qué figura en la factura?" },
    event.action,
    { ...event.action, outcome: "needs_revision" },
  ]) assert.equal(isReviewEvent({ ...event, action }), true);
});

test("rejects malformed timestamps, revisions, verification targets and envelope shapes", () => {
  for (const patch of [
    { revision: 0 }, { revision: 513 }, { revision: 1.1 },
    { recorded_at_ms: 8_640_000_000_000_001 }, { recorded_at_ms: null },
    { actor: "browser" }, { event_id: "id\nother" }, { decision: {} },
    { action: { ...event.action, proposal_revision: 2 } },
    { action: { ...event.action, outcome: "unknown" } },
  ]) assert.equal(isReviewEvent({ ...event, ...patch }), false);
});

test("enforces visible text and the same UTF-8 byte boundary as the Rust service", () => {
  const steering = (note) => ({ ...event, action: { type: "steer", note } });
  assert.equal(isReviewEvent(steering("á".repeat(2048))), true);
  for (const note of ["á".repeat(2049), "\0", "\u0085", "\t "]) {
    assert.equal(isReviewEvent(steering(note)), false);
  }
});
