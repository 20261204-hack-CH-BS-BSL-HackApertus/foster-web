const SAMPLE_RATE = 16_000;
const CAPTURE_SECONDS = 30;
const MAX_OUTSTANDING = 3;
const SEND_TIMEOUT_MS = 10_000;

export async function openLiveCapture(signal: AbortSignal, onChunk: (pcm: ArrayBuffer) => Promise<void>) {
  signal.throwIfAborted();
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) {
    throw new Error("Live microphone capture is unavailable");
  }

  // The browser resamples the device input into this graph before the worklet reads it.
  const context = new AudioContext({ sampleRate: SAMPLE_RATE });
  let media: MediaStream | undefined;
  let input: MediaStreamAudioSourceNode | undefined;
  let node: AudioWorkletNode | undefined;
  let captureTimer: number | undefined;
  let sendTimer: number | undefined;
  let settled = false;
  let stopping = false;
  let ended = false;
  let sending = false;
  const waiting: ArrayBuffer[] = [];
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const finished = new Promise<void>((ok, fail) => { resolve = ok; reject = fail; });
  void finished.catch(() => undefined);

  function releaseDevice() {
    clearTimeout(captureTimer);
    if (node) {
      node.onprocessorerror = null;
      node.port.onmessage = null;
      node.port.close();
      node.disconnect();
      node = undefined;
    }
    input?.disconnect();
    input = undefined;
    media?.getTracks().forEach((track) => track.stop());
    media = undefined;
    if (context.state !== "closed") void context.close().catch(() => undefined);
  }

  function finish(error?: unknown) {
    if (settled) return;
    settled = true;
    releaseDevice();
    clearTimeout(sendTimer);
    waiting.length = 0;
    signal.removeEventListener("abort", abort);
    if (error !== undefined) reject(error);
    else resolve();
  }

  function abort() { finish(new DOMException("Capture discarded", "AbortError")); }

  function pump() {
    if (sending || settled) return;
    const chunk = waiting.shift();
    if (!chunk) {
      if (ended) finish();
      return;
    }
    sending = true;
    sendTimer = window.setTimeout(() => finish(new Error("Audio relay timed out")), SEND_TIMEOUT_MS);
    void Promise.resolve().then(() => settled ? undefined : onChunk(chunk)).then(() => {
      if (settled) return;
      clearTimeout(sendTimer);
      sending = false;
      node?.port.postMessage("ack");
      pump();
    }, (reason: unknown) => finish(reason ?? new Error("Audio relay failed")));
  }

  function receive({ data }: MessageEvent<unknown>) {
    if (settled) return;
    if (data === "end") {
      ended = true;
      releaseDevice();
      pump();
    } else if (data instanceof ArrayBuffer && data.byteLength > 0 && data.byteLength <= SAMPLE_RATE * 2
      && data.byteLength % 2 === 0
      // Only the final frame can be short. Reserve space so stop can drain it even while the relay is busy.
      && waiting.length + Number(sending) < MAX_OUTSTANDING + Number(data.byteLength < SAMPLE_RATE * 2)) {
      waiting.push(data);
      pump();
    } else {
      finish(new Error("Audio relay could not keep up with the microphone"));
    }
  }

  function stop() {
    if (settled || stopping || ended) return;
    stopping = true;
    node?.port.postMessage("stop");
    clearTimeout(captureTimer);
    captureTimer = window.setTimeout(() => finish(new Error("Audio capture stalled")), 1000);
  }

  function setMuted(muted: boolean) {
    if (settled || stopping || ended) return;
    for (const track of media?.getAudioTracks() ?? []) track.enabled = !muted;
    node?.port.postMessage(muted ? "mute" : "unmute");
  }

  signal.addEventListener("abort", abort, { once: true });
  captureTimer = window.setTimeout(() => finish(new Error("Microphone setup timed out")), 30_000);
  try {
    if (context.sampleRate !== SAMPLE_RATE) throw new Error("Device cannot capture 16 kHz audio");
    const acquired = navigator.mediaDevices.getUserMedia({ audio: { channelCount: { ideal: 1 } }, video: false })
      .then((stream) => {
        if (settled) {
          stream.getTracks().forEach((track) => track.stop());
          throw new DOMException("Capture discarded", "AbortError");
        }
        media = stream;
        return stream;
      });
    const prepared = Promise.all([acquired, context.resume(), context.audioWorklet.addModule("/foster-live-worklet.js")]);
    const [stream] = await Promise.race([prepared, finished.then((): never => { throw new Error("Microphone unavailable"); })]);
    signal.throwIfAborted();
    input = context.createMediaStreamSource(stream);
    node = new AudioWorkletNode(context, "foster-live-pcm", {
      channelCount: 1, channelCountMode: "explicit", channelInterpretation: "speakers",
      numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1],
      processorOptions: {
        framesPerChunk: SAMPLE_RATE, maxSamples: SAMPLE_RATE * CAPTURE_SECONDS,
        quietSamples: SAMPLE_RATE * 5, maxOutstanding: MAX_OUTSTANDING,
      },
    });
    node.port.onmessage = receive;
    node.onprocessorerror = () => finish(new Error("Audio worklet failed"));
    for (const track of stream.getAudioTracks()) track.addEventListener("ended", stop, { once: true });
    input.connect(node);
    node.connect(context.destination);
    clearTimeout(captureTimer);
    captureTimer = window.setTimeout(stop, CAPTURE_SECONDS * 1000);
    return { stop, setMuted, finished };
  } catch (reason) {
    finish(reason);
    throw reason;
  }
}
