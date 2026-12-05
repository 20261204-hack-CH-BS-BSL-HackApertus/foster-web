/* AudioWorkletGlobalScope, served by the app from its own origin. */
class FosterClipRecorder extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Float32Array(Math.ceil(sampleRate * 30));
    this.length = 0;
    this.quiet = 0;
    this.done = false;
    this.port.onmessage = (event) => {
      if (event.data === "finish") this.finish();
    };
  }

  finish() {
    if (this.done) return;
    this.done = true;
    const clip = this.samples.slice(0, this.length);
    this.port.postMessage(clip.buffer, [clip.buffer]);
    this.samples = null;
  }

  process(inputs) {
    if (this.done) return false;
    const frames = inputs[0]?.[0];
    if (!frames?.length) return true;
    const count = Math.min(frames.length, this.samples.length - this.length);
    this.samples.set(frames.subarray(0, count), this.length);
    this.length += count;
    let energy = 0;
    for (let index = 0; index < count; index++) energy += frames[index] * frames[index];
    this.quiet = energy / count < 0.0001 ? this.quiet + count : 0;
    if (this.length === this.samples.length || this.quiet >= 5 * sampleRate) this.finish();
    return !this.done;
  }
}
registerProcessor("foster-clip", FosterClipRecorder);
