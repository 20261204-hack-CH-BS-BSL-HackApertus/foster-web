import assert from "node:assert/strict";
import test from "node:test";
import { appendConfirmedFrames } from "./live-timeline.ts";

const frame = (...slots) => Array.from({ length: 8 }, (_, slot) => slots.includes(slot) ? 0.5 : 0.49);
const packet = (start_ms, activity, final = false) => ({ start_ms, frame_ms: 10, activity, final, next_seq: 1 });

test("keeps anonymous slots continuous across windows and preserves simultaneous speakers", () => {
  const empty = { confirmed: 0, turns: [] };
  const first = appendConfirmedFrames(empty, packet(0, [frame(2), frame(2, 4)]));
  const next = appendConfirmedFrames(first, packet(20, [frame(2, 4), frame(4), frame(), frame(2)], true));
  assert.deepEqual(first.turns, [{ slot: 2, start: 0, end: 20 }, { slot: 4, start: 10, end: 20 }]);
  assert.deepEqual(next, { confirmed: 60, turns: [
    { slot: 2, start: 0, end: 30 }, { slot: 4, start: 10, end: 40 }, { slot: 2, start: 50, end: 60 },
  ] });
});

test("leaves future audio pending until model frames arrive and rejects a skipped or replayed window", () => {
  const empty = { confirmed: 0, turns: [] };
  assert.deepEqual(appendConfirmedFrames(empty, packet(0, [])), empty);
  const first = appendConfirmedFrames(empty, packet(0, [frame()]));
  assert.deepEqual(first, { confirmed: 10, turns: [] });
  assert.throws(() => appendConfirmedFrames(first, packet(0, [frame(1)])), /discontinuity/);
  assert.throws(() => appendConfirmedFrames(first, packet(20, [frame(1)])), /discontinuity/);
});
