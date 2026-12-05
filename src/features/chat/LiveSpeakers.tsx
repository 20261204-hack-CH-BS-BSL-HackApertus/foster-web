"use client";

import { useEffect, useRef, useState } from "react";
import { openLiveCapture } from "./live-capture";
import { liveCopy } from "./live-speaker-copy";
import { appendConfirmedFrames, type SpeakerTimeline } from "./live-timeline";
import { hasLiveSpeakers, openSpeakerStream, SpeakerStreamError } from "./live-transport";
import styles from "./ClipDiarization.module.css";

type Phase = "idle" | "connecting" | "streaming" | "finishing" | "done";
type Failure = "busy" | "failed" | "denied" | "backpressure" | "unsupported";
const empty = (): SpeakerTimeline => ({ confirmed: 0, turns: [] });

function describeFailure(error: unknown): Failure {
  if (error instanceof DOMException && error.name === "NotAllowedError") return "denied";
  if (error instanceof SpeakerStreamError && error.status === 429) return "busy";
  if (error instanceof Error && /could not keep up|relay timed out/.test(error.message)) return "backpressure";
  if (error instanceof Error && /16 kHz|unavailable|NotSupported/.test(error.message)) return "unsupported";
  return "failed";
}

interface Props {
  locale: string;
  disabled: boolean;
  onBusy: (busy: boolean) => void;
  allowDictation: boolean;
  prepareDictation: () => Promise<boolean>;
  startDictation: () => void;
  stopDictation: (discardInterim?: boolean) => void;
}

export default function LiveSpeakers({ locale, disabled, onBusy, allowDictation, prepareDictation, startDictation, stopDictation }: Props) {
  const copy = liveCopy[locale as keyof typeof liveCopy] ?? liveCopy.en;
  const [available, setAvailable] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<Failure>();
  const [dictate, setDictate] = useState(false);
  const [muted, setMuted] = useState(false);
  const [sent, setSent] = useState(0);
  const [timeline, setTimeline] = useState<SpeakerTimeline>(empty);
  const controller = useRef<AbortController | null>(null);
  const capture = useRef<Awaited<ReturnType<typeof openLiveCapture>> | null>(null);
  const stopWords = useRef<Props["stopDictation"] | null>(null);
  const busyChanged = useRef(onBusy);
  useEffect(() => { busyChanged.current = onBusy; }, [onBusy]);
  useEffect(() => {
    const probe = new AbortController();
    let requesting = false;
    let retry: number | undefined;
    async function check(allowColdStartRetry = false) {
      if (requesting || probe.signal.aborted || controller.current) return;
      requesting = true;
      const ok = await hasLiveSpeakers(probe.signal);
      requesting = false;
      if (probe.signal.aborted || controller.current) return;
      setAvailable(ok);
      if (ok) clearTimeout(retry);
      if (!ok && allowColdStartRetry) retry = window.setTimeout(() => { void check(); }, 10_000);
    }
    function refresh() { if (!controller.current) void check(); }
    void check(true);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      probe.abort();
      clearTimeout(retry);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      controller.current?.abort();
      controller.current = null;
      stopWords.current?.(true);
      stopWords.current = null;
      busyChanged.current(false);
    };
  }, []);

  const active = phase === "streaming" || phase === "connecting" || phase === "finishing";
  const supported = typeof window !== "undefined" && window.isSecureContext
    && !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== "undefined";

  function cancel() {
    controller.current?.abort();
    controller.current = null;
    capture.current = null;
    stopWords.current?.(true);
    stopWords.current = null;
    onBusy(false);
    setMuted(false);
    setPhase("idle"); setError(undefined); setSent(0); setTimeline(empty());
  }

  function toggleMute() {
    if (phase !== "streaming" || !capture.current) return;
    const next = !muted;
    capture.current.setMuted(next);
    setMuted(next);
    if (next) {
      stopWords.current?.(true);
      stopWords.current = null;
    } else if (dictate && allowDictation) {
      stopWords.current = stopDictation;
      startDictation();
    }
  }

  async function start() {
    if (controller.current || disabled || !supported) return;
    const attempt = new AbortController();
    const { signal } = attempt;
    controller.current = attempt;
    let clock = 0;
    let current = empty();
    let stream: Awaited<ReturnType<typeof openSpeakerStream>> | undefined;
    function publish(packet: Parameters<typeof appendConfirmedFrames>[1]) {
      signal.throwIfAborted();
      current = appendConfirmedFrames(current, packet);
      setTimeline(current);
    }
    setPhase("connecting"); setMuted(false); setSent(0); setTimeline(current); setError(undefined); onBusy(true);
    try {
      const opening = openSpeakerStream(signal).then((session) => { stream = session; return session; });
      const microphone = openLiveCapture(signal, async (pcm) => {
        clock += pcm.byteLength / 32;
        setSent(clock);
        const remote = await opening;
        signal.throwIfAborted();
        publish(await remote.send(pcm));
      });
      const [device, remote] = await Promise.all([microphone, opening]);
      signal.throwIfAborted();
      capture.current = device;
      if (dictate && allowDictation) { stopWords.current = stopDictation; startDictation(); }
      setPhase("streaming");
      await device.finished;
      signal.throwIfAborted();
      stopWords.current?.(); stopWords.current = null;
      setPhase("finishing");
      publish(await remote.send(new ArrayBuffer(0), true));
      setPhase("done");
    } catch (problem) {
      if (!signal.aborted) { setError(describeFailure(problem)); setPhase("idle"); }
    } finally {
      attempt.abort();
      stream?.close();
      if (controller.current === attempt) {
        controller.current = null;
        capture.current = null;
        stopWords.current?.(true);
        stopWords.current = null;
        onBusy(false);
      }
    }
  }

  if (!available && !active && phase !== "done") return null;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const seconds = (ms: number) => `${format.format(ms / 1000)} s`;
  return (
    <details data-live-speakers className={styles.clip} onToggle={(event) => { if (!event.currentTarget.open) cancel(); }}>
      <summary>{copy.title}</summary>
      <p>{copy.consent}</p>
      {allowDictation && !active && <label><input type="checkbox" checked={dictate} disabled={disabled}
        onChange={(event) => {
          if (event.currentTarget.checked) void prepareDictation().then(setDictate);
          else setDictate(false);
        }} /> {copy.dictation}</label>}
      <div className={styles.actions}>
        {!active && <button type="button" onClick={start} disabled={disabled || !supported}>{copy.start}</button>}
        {phase === "streaming" && <>
          <button type="button" aria-pressed={muted} onClick={toggleMute}>{muted ? copy.unmute : copy.mute}</button>
          <button type="button" onClick={() => { setPhase("finishing"); capture.current?.stop(); }}>{copy.finish}</button>
        </>}
        {active && <button type="button" onClick={cancel}>{copy.cancel}</button>}
        {phase === "done" && <button type="button" onClick={cancel}>{copy.reset}</button>}
      </div>
      <p role="status">{error ? copy[error] : !supported ? copy.unsupported : phase === "idle" ? "" :
        phase === "streaming" && muted ? copy.muted : copy[phase]}</p>
      {(timeline.confirmed > 0 || sent > 0) && <p data-confirmed-ms={timeline.confirmed} data-received-ms={Math.round(sent)}>
        {copy.confirmed} · {seconds(timeline.confirmed)}
        {active && sent > timeline.confirmed && <> · {copy.pending} · {seconds(sent - timeline.confirmed)}</>}
      </p>}
      {phase === "done" && timeline.turns.length === 0 && <p>{copy.noSpeech}</p>}
      {timeline.turns.length > 0 && <ul className={styles.turns}>
        {timeline.turns.map((turn) => (
          <li key={`${turn.slot}-${turn.start}`} data-speaker-interval data-slot={turn.slot}
            data-start-ms={turn.start} data-end-ms={turn.end}>
            {copy.speaker} {turn.slot + 1}<span>{seconds(turn.start)} – {seconds(turn.end)}</span>
          </li>
        ))}
      </ul>}
    </details>
  );
}
