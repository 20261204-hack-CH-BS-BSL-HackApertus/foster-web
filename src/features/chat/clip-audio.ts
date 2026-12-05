const OUTPUT_RATE = 16000;
const MAX_SECONDS = 30;

function encodeWav(pcm: Float32Array): Blob {
  const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const tag = (offset: number, name: string) => {
    for (let index = 0; index < name.length; index++) view.setUint8(offset + index, name.charCodeAt(index));
  };
  tag(0, "RIFF"); view.setUint32(4, view.byteLength - 8, true); tag(8, "WAVE");
  tag(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, OUTPUT_RATE, true);
  view.setUint32(28, OUTPUT_RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  tag(36, "data"); view.setUint32(40, pcm.length * 2, true);
  for (let index = 0; index < pcm.length; index++) {
    const value = Math.max(-1, Math.min(1, pcm[index]));
    view.setInt16(44 + index * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}

async function convert(samples: Float32Array<ArrayBuffer>, inputRate: number): Promise<Blob> {
  if (!samples.length || samples.length > inputRate * MAX_SECONDS) throw new Error("Invalid clip duration");
  if (inputRate === OUTPUT_RATE) return encodeWav(samples);
  const length = Math.max(1, Math.floor(samples.length * OUTPUT_RATE / inputRate));
  const offline = new OfflineAudioContext(1, length, OUTPUT_RATE);
  const source = offline.createBufferSource();
  const input = offline.createBuffer(1, samples.length, inputRate);
  input.copyToChannel(samples, 0);
  source.buffer = input;
  source.connect(offline.destination);
  source.start();
  const audio = await offline.startRendering();
  return encodeWav(audio.getChannelData(0));
}

export async function recordClip(signal: AbortSignal, onReady: () => void) {
  signal.throwIfAborted();
  // Resume during the click before the browser interrupts user activation for permission.
  const context = new AudioContext();
  let media: MediaStream | undefined;
  let node: AudioWorkletNode | undefined;
  let input: MediaStreamAudioSourceNode | undefined;
  let timer: number | undefined;
  let stallTimer: number | undefined;
  let released = false;
  let resolve!: (clip: Blob) => void;
  let reject!: (error: unknown) => void;
  const finished = new Promise<Blob>((ok, fail) => { resolve = ok; reject = fail; });
  // A permission denial can happen before the caller receives this promise.
  void finished.catch(() => undefined);

  function cleanup() {
    if (released) return;
    released = true;
    clearTimeout(timer);
    clearTimeout(stallTimer);
    if (node) {
      node.port.onmessage = null;
      node.port.close();
      node.disconnect();
    }
    input?.disconnect();
    media?.getTracks().forEach((track) => track.stop());
    void context.close().catch(() => undefined);
    signal.removeEventListener("abort", abort);
  }
  function fail(reason: unknown) { cleanup(); reject(reason); }
  function abort() { fail(new DOMException("Clip discarded", "AbortError")); }
  function stop() {
    if (released || stallTimer !== undefined) return;
    node?.port.postMessage("finish");
    stallTimer = window.setTimeout(() => fail(new Error("Audio processing stalled")), 1000);
  }
  signal.addEventListener("abort", abort, { once: true });
  timer = window.setTimeout(() => fail(new Error("Microphone setup timed out")), 30000);
  try {
    const acquired = navigator.mediaDevices.getUserMedia({ audio: { channelCount: { ideal: 1 } }, video: false })
      .then((stream) => {
        if (released) {
          stream.getTracks().forEach((track) => track.stop());
          throw new DOMException("Clip discarded", "AbortError");
        }
        media = stream;
        return stream;
      });
    const prepared = Promise.all([acquired, context.resume(), context.audioWorklet.addModule("/foster-capture-worklet.js")]);
    const [stream] = await Promise.race([prepared, finished.then((): never => { throw new Error("Recording already ended"); })]);
    signal.throwIfAborted();
    if (released) throw new Error("Microphone unavailable");
    input = context.createMediaStreamSource(stream);
    node = new AudioWorkletNode(context, "foster-clip", {
      channelCount: 1, channelCountMode: "explicit", channelInterpretation: "speakers",
      numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1],
    });
    const inputRate = context.sampleRate;
    node.onprocessorerror = () => fail(new Error("Audio worklet failed"));
    node.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
      cleanup();
      if (signal.aborted || !(event.data instanceof ArrayBuffer)) {
        reject(new Error("Invalid audio"));
        return;
      }
      void convert(new Float32Array(event.data), inputRate).then((wav) => {
        if (signal.aborted) reject(new DOMException("Clip discarded", "AbortError"));
        else resolve(wav);
      }, reject);
    };
    stream.getAudioTracks().forEach((track) => track.addEventListener("ended", stop, { once: true }));
    input.connect(node);
    // The processor writes no output samples. Its silent output keeps the graph rendering.
    node.connect(context.destination);
    clearTimeout(timer);
    timer = window.setTimeout(stop, MAX_SECONDS * 1000);
    onReady();
    return { stop, finished };
  } catch (reason) {
    fail(reason);
    throw reason;
  }
}
