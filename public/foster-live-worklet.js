/* Receives mono floats at the AudioContext's negotiated 16 kHz. No output is written. */
class FosterLiveRecorder extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { framesPerChunk, maxSamples, quietSamples, maxOutstanding } = options.processorOptions;
    this.framesPerChunk = framesPerChunk;
    this.maxSamples = maxSamples;
    this.quietSamples = quietSamples;
    this.maxOutstanding = maxOutstanding;
    this.total = 0;
    this.quiet = 0;
    this.outstanding = 0;
    this.used = 0;
    this.done = false;
    this.pcm = new DataView(new ArrayBuffer(framesPerChunk * 2));
    this.port.onmessage = ({ data }) => {
      if (data === "ack") this.outstanding = Math.max(0, this.outstanding - 1);
      if (data === "stop") this.finish();
    };
  }

  flush() {
    if (this.used === 0) return;
    const buffer = this.used === this.framesPerChunk
      ? this.pcm.buffer : this.pcm.buffer.slice(0, this.used * 2);
    this.port.postMessage(buffer, [buffer]);
    this.outstanding++;
    this.used = 0;
    this.pcm = new DataView(new ArrayBuffer(this.framesPerChunk * 2));
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.flush();
    this.pcm = null;
    this.port.postMessage("end");
  }

  process(inputs) {
    if (this.done) return false;
    const samples = inputs[0]?.[0];
    if (!samples?.length) return true;
    const count = Math.min(samples.length, this.maxSamples - this.total);
    let energy = 0;
    for (let index = 0; index < count; index++) {
      const value = Math.max(-1, Math.min(1, samples[index]));
      this.pcm.setInt16(this.used * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
      energy += value * value;
      this.used++;
      if (this.used === this.framesPerChunk) {
        if (this.outstanding >= this.maxOutstanding) {
          this.done = true;
          this.pcm = null;
          this.port.postMessage("overload");
          return false;
        }
        this.flush();
      }
    }
    this.total += count;
    this.quiet = energy / count < 0.0001 ? this.quiet + count : 0;
    if (this.total === this.maxSamples || this.quiet >= this.quietSamples) this.finish();
    return !this.done;
  }
}
registerProcessor("foster-live-pcm", FosterLiveRecorder);
