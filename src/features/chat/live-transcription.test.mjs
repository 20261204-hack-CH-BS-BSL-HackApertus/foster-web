import assert from "node:assert/strict";
import test from "node:test";
import { LiveTranscription } from "./live-transcription.ts";

const empty = new Uint8Array(0);
const pcm = (milliseconds, byte = 1) => new Uint8Array(milliseconds * 32).fill(byte);
const signal = () => new AbortController().signal;

test("previews can change before a pause while confirmed words stay in the final draft", async () => {
  const decodes = [];
  const outputs = ["Read the bill", "Read the invoice.", "Read it", "Read it again."];
  const draft = new LiveTranscription(async (snapshot, _signal, commit) => {
    decodes.push({ bytes: snapshot.byteLength, commit });
    return outputs.shift();
  });
  const recording = signal();
  assert.equal(await draft.feed(pcm(1000), false, recording), undefined);
  assert.deepEqual(await draft.feed(pcm(1000), false, recording), { status: "interim", text: "Read the bill" });
  assert.deepEqual(await draft.feed(pcm(400, 0), false, recording), { status: "interim", text: "Read the invoice." });
  assert.equal(await draft.feed(pcm(1000), false, recording), undefined);
  assert.deepEqual(await draft.feed(pcm(1000), false, recording), { status: "interim", text: "Read the invoice. Read it" });
  assert.deepEqual(await draft.feed(empty, true, recording), { status: "final", text: "Read the invoice. Read it again." });
  assert.deepEqual(decodes, [
    { bytes: 64_000, commit: false }, { bytes: 76_800, commit: true },
    { bytes: 64_000, commit: false }, { bytes: 64_000, commit: true },
  ]);
});

test("digital silence leaves the final draft empty and makes no decoder calls", async () => {
  let calls = 0;
  const draft = new LiveTranscription(async () => { calls++; return "invented words"; });
  const recording = signal();
  for (let second = 0; second < 9; second++) {
    assert.equal(await draft.feed(pcm(1000, 0), false, recording), undefined);
  }
  assert.deepEqual(await draft.feed(empty, true, recording), { status: "final", text: "" });
  assert.equal(calls, 0);
});

test("cancelling the in-flight decoder clears its PCM snapshot and drops the draft", async () => {
  const controller = new AbortController();
  let snapshot;
  const started = Promise.withResolvers();
  let calls = 0;
  const draft = new LiveTranscription((pcm, received) => {
    calls++;
    snapshot = pcm;
    started.resolve(received);
    return new Promise((_resolve, reject) => {
      received.addEventListener("abort", () => reject(received.reason), { once: true });
    });
  });
  const pending = draft.feed(pcm(100), true, controller.signal);
  assert.equal(await started.promise, controller.signal);
  assert.equal(snapshot.byteLength, 6400);
  assert.ok(snapshot.subarray(0, 3200).every((byte) => byte === 1));
  assert.ok(snapshot.subarray(3200).every((byte) => byte === 0));
  controller.abort();
  draft.dispose();
  assert.deepEqual(await pending, { status: "error" });
  assert.ok(snapshot.every((byte) => byte === 0));
  assert.equal(await draft.feed(pcm(1000), false, signal()), undefined);
  assert.deepEqual(await draft.feed(empty, true, signal()), { status: "error" });
  assert.equal(calls, 1);
});
