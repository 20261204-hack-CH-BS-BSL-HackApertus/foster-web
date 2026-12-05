import type { Locale } from "./protocol";

interface SpeakerSocket {
  send(pcm: ArrayBuffer, final: boolean, sequence: number): Promise<unknown>;
  close(): void;
}

export function openSpeakerSocket(signal: AbortSignal, failure: (status: number) => Error, language?: Locale): Promise<SpeakerSocket | null> {
  signal.throwIfAborted();
  if (typeof WebSocket === "undefined") return Promise.resolve(null);
  const url = new URL("/api/diarize/live/socket", window.location.origin);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return new Promise((resolve, reject) => {
    let socket: WebSocket;
    try { socket = new WebSocket(url); } catch { resolve(null); return; }
    let stage: "handshake" | "starting" | "active" | "closed" = "handshake";
    let response: { resolve: (frames: unknown) => void; reject: (reason: unknown) => void; final: boolean } | null = null;
    let timeout = setTimeout(() => finish(failure(504)), 4000);

    function detach() {
      stage = "closed";
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      socket.onmessage = null;
      socket.onclose = null;
      socket.onerror = null;
      socket.close();
    }
    function finish(error: unknown, allowFallback = true) {
      if (stage === "closed") return;
      const previous = stage;
      detach();
      if (response) { response.reject(error); response = null; }
      if (previous === "handshake" && allowFallback) resolve(null);
      else reject(error);
    }
    function cancel() {
      if (stage === "active" && socket.readyState === WebSocket.OPEN) {
        try { socket.send(JSON.stringify({ type: "abort" })); } catch { /* Closing the socket also cancels the upstream. */ }
      }
      finish(signal.reason ?? new DOMException("Speaker stream closed", "AbortError"), false);
    }
    function startDeadline() {
      clearTimeout(timeout);
      timeout = setTimeout(() => finish(failure(504)), 30_000);
    }
    function send(pcm: ArrayBuffer, final: boolean, sequence: number): Promise<unknown> {
      if (stage !== "active" || response) return Promise.reject(failure(409));
      return new Promise((ok, fail) => {
        response = { resolve: ok, reject: fail, final };
        const packet = new Uint8Array(5 + pcm.byteLength);
        new DataView(packet.buffer).setUint32(0, sequence, false);
        packet[4] = final ? 1 : 0;
        packet.set(new Uint8Array(pcm), 5);
        startDeadline();
        try { socket.send(packet); } catch { finish(failure(0)); }
      });
    }
    socket.onerror = socket.onclose = () => finish(failure(0));
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) { cancel(); return; }
    socket.onmessage = ({ data }) => {
      try {
        if (typeof data !== "string" || data.length > 768 * 1024) throw failure(0);
        const packet: unknown = JSON.parse(data);
        if (!packet || typeof packet !== "object" || !("type" in packet)) throw failure(0);
        if (packet.type === "error" && "status" in packet && typeof packet.status === "number" &&
            Number.isInteger(packet.status) && packet.status >= 400 && packet.status <= 599) {
          finish(failure(packet.status), false);
          return;
        }
        if (stage === "handshake" && packet.type === "ready") {
          // From this send onwards even a missing reply may have opened a model session.
          stage = "starting";
          startDeadline();
          socket.send(JSON.stringify({ type: "start", language }));
          return;
        }
        if (stage === "starting" && packet.type === "opened" && "next_seq" in packet && packet.next_seq === 0) {
          clearTimeout(timeout);
          stage = "active";
          resolve({ send, close: cancel });
          return;
        }
        if (stage !== "active" || !response || packet.type !== "frames" || !("frames" in packet)) throw failure(0);
        const receipt = response;
        response = null;
        clearTimeout(timeout);
        if (receipt.final) detach();
        receipt.resolve(packet.frames);
      } catch (error) { finish(error); }
    };
  });
}
