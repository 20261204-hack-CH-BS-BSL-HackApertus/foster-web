"use client";

import { useEffect, useRef, useState } from "react";
import { recordClip } from "./clip-audio";
import styles from "./ClipDiarization.module.css";

const text = {
  en: {
    title: "Identify speaker turns", info: "Record up to 30 seconds. Recording stops after 5 seconds of silence. Choose Send to process the clip in Foster’s private Azure service. Speaker numbers apply only to this recording.",
    start: "Record a clip", waiting: "Waiting for microphone…", stop: "Finish recording", discard: "Discard", send: "Send clip to Azure", busy: "Analyzing speakers…", ready: "Clip ready", speaker: "Speaker", count: "Speakers detected", empty: "No speech detected in this clip.", denied: "Allow microphone access in your browser to record.", error: "Could not record audio. Check your microphone and browser.", failed: "Speaker analysis is unavailable. You can retry or discard this clip.", unavailable: "This browser cannot record a speaker clip.", throttle: "The service is busy. Try again shortly.", signedOut: "Sign in again to analyze a clip.",
  },
  es: {
    title: "Distinguir turnos de voz", info: "Graba hasta 30 segundos. La grabación termina tras 5 segundos de silencio. Pulsa Enviar para procesar el audio en el servicio privado de Foster en Azure. Los números de hablante solo se aplican a esta grabación.",
    start: "Grabar audio", waiting: "Esperando al micrófono…", stop: "Finalizar grabación", discard: "Descartar", send: "Enviar audio a Azure", busy: "Analizando voces…", ready: "Audio listo", speaker: "Hablante", count: "Hablantes detectados", empty: "No se ha detectado voz en este audio.", denied: "Permite el acceso al micrófono en el navegador para grabar.", error: "No se pudo grabar. Comprueba el micrófono y el navegador.", failed: "El análisis de voz no está disponible. Puedes reintentar o descartar el audio.", unavailable: "Este navegador no permite grabar el audio.", throttle: "El servicio está ocupado. Vuelve a intentarlo en unos instantes.", signedOut: "Vuelve a iniciar sesión para analizar el audio.",
  },
  de: {
    title: "Sprecherwechsel erkennen", info: "Nimm bis zu 30 Sekunden auf. Nach 5 Sekunden Stille endet die Aufnahme. Mit Senden lässt du den Clip privat im Azure-Dienst von Foster verarbeiten. Die Sprechernummern gelten nur für diese Aufnahme.",
    start: "Clip aufnehmen", waiting: "Warte auf Mikrofon…", stop: "Aufnahme beenden", discard: "Verwerfen", send: "Clip an Azure senden", busy: "Stimmen werden analysiert…", ready: "Clip bereit", speaker: "Sprecher", count: "Erkannte Sprecher", empty: "In diesem Clip wurde keine Sprache erkannt.", denied: "Erlaube im Browser den Mikrofonzugriff für die Aufnahme.", error: "Aufnahme fehlgeschlagen. Prüfe Mikrofon und Browser.", failed: "Die Sprecheranalyse ist derzeit nicht verfügbar. Versuche es erneut oder verwirf den Clip.", unavailable: "Dieser Browser unterstützt keine Sprachaufnahme.", throttle: "Der Dienst ist ausgelastet. Versuche es gleich erneut.", signedOut: "Melde dich erneut an, um einen Clip zu analysieren.",
  },
  fr: {
    title: "Distinguer les prises de parole", info: "Enregistrez jusqu’à 30 secondes. L’enregistrement s’arrête après 5 secondes de silence. Choisissez Envoyer pour traiter l’audio dans le service Azure privé de Foster. Les numéros des voix s’appliquent uniquement à cet enregistrement.",
    start: "Enregistrer un extrait", waiting: "En attente du micro…", stop: "Terminer l’enregistrement", discard: "Supprimer", send: "Envoyer l’extrait à Azure", busy: "Analyse des voix…", ready: "Extrait prêt", speaker: "Voix", count: "Voix détectées", empty: "Aucune parole détectée dans cet extrait.", denied: "Autorisez l’accès au micro dans votre navigateur pour enregistrer.", error: "Échec de l’enregistrement. Vérifiez votre micro et votre navigateur.", failed: "L’analyse des voix est indisponible. Réessayez ou supprimez l’extrait.", unavailable: "Ce navigateur ne permet pas d’enregistrer un extrait.", throttle: "Le service est occupé. Réessayez dans un instant.", signedOut: "Reconnectez-vous pour analyser un extrait.",
  },
  it: {
    title: "Distingui i turni di parola", info: "Registra fino a 30 secondi. La registrazione si interrompe dopo 5 secondi di silenzio. Scegli Invia per elaborare la clip nel servizio Azure privato di Foster. I numeri dei parlanti valgono solo per questa registrazione.",
    start: "Registra una clip", waiting: "In attesa del microfono…", stop: "Termina registrazione", discard: "Scarta", send: "Invia la clip ad Azure", busy: "Analisi delle voci…", ready: "Clip pronta", speaker: "Parlante", count: "Parlanti rilevati", empty: "Nessuna voce rilevata in questa clip.", denied: "Consenti l’accesso al microfono nel browser per registrare.", error: "Registrazione non riuscita. Controlla microfono e browser.", failed: "L’analisi delle voci non è disponibile. Riprova o scarta la clip.", unavailable: "Questo browser non consente di registrare una clip.", throttle: "Il servizio è occupato. Riprova tra poco.", signedOut: "Accedi di nuovo per analizzare una clip.",
  },
};

type Turn = { speaker: string; start_ms: number; end_ms: number };
type Analysis = { duration_ms: number; speakers: number; turns: Turn[] };
type Phase = "idle" | "permission" | "recording" | "ready" | "sending" | "result";
type ErrorKey = "denied" | "error" | "failed" | "throttle" | "signedOut";

function isAnalysis(result: unknown): result is Analysis {
  if (!result || typeof result !== "object") return false;
  return "speakers" in result && typeof result.speakers === "number"
    && "duration_ms" in result && typeof result.duration_ms === "number"
    && "turns" in result && Array.isArray(result.turns) && result.turns.every((turn) =>
      turn && typeof turn.speaker === "string" && /^speaker_[0-7]$/.test(turn.speaker)
      && Number.isInteger(turn.start_ms) && Number.isInteger(turn.end_ms));
}

interface ClipProps { locale: string; micBusy: boolean; onMicBusy: (busy: boolean) => void }

export default function ClipDiarization({ locale, micBusy, onMicBusy }: ClipProps) {
  const label = text[locale as keyof typeof text] ?? text.en;
  const [available, setAvailable] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<ErrorKey>();
  const [clip, setClip] = useState<Blob | null>(null);
  const [result, setResult] = useState<Analysis>();
  const controller = useRef<AbortController | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const format = new Intl.NumberFormat(locale in text ? locale : "en", { maximumFractionDigits: 1 });
  const localCapture = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia
    && typeof AudioWorkletNode !== "undefined";

  useEffect(() => {
    const check = new AbortController();
    fetch("/api/diarize", { signal: check.signal, cache: "no-store" })
      .then(async (reply) => reply.ok && (await reply.json()).available === true)
      .then((ok) => { if (!check.signal.aborted) setAvailable(ok); })
      .catch(() => { if (!check.signal.aborted) setAvailable(false); });
    return () => { check.abort(); controller.current?.abort(); };
  }, []);

  function discard() {
    controller.current?.abort();
    controller.current = null;
    stop.current = null;
    onMicBusy(false);
    setClip(null);
    setError(undefined);
    setResult(undefined);
    setPhase("idle");
  }

  async function record() {
    if (micBusy || phase !== "idle") return;
    discard();
    const attempt = new AbortController();
    controller.current = attempt;
    setPhase("permission");
    onMicBusy(true);
    try {
      const capture = await recordClip(attempt.signal, () => {
        if (!attempt.signal.aborted) setPhase("recording");
      });
      stop.current = capture.stop;
      const wav = await capture.finished;
      if (attempt.signal.aborted) return;
      setClip(wav);
      setPhase("ready");
    } catch (issue) {
      if (attempt.signal.aborted) return;
      setError(issue instanceof DOMException && issue.name === "NotAllowedError" ? "denied" : "error");
      setPhase("idle");
    } finally {
      if (controller.current === attempt && !attempt.signal.aborted) {
        controller.current = null;
        stop.current = null;
        onMicBusy(false);
      }
    }
  }

  async function send() {
    if (!clip || phase !== "ready") return;
    const attempt = new AbortController();
    controller.current = attempt;
    setPhase("sending");
    setError(undefined);
    try {
      const response = await fetch("/api/diarize", {
        method: "POST", headers: { "Content-Type": "audio/wav" }, body: clip, signal: attempt.signal,
        cache: "no-store",
      });
      if (!response.ok) {
        if (!attempt.signal.aborted) {
          setPhase("ready");
          setError(response.status === 429 ? "throttle" : response.status === 401 ? "signedOut" : "failed");
        }
        return;
      }
      const data: unknown = await response.json();
      if (!isAnalysis(data)) throw new Error("Invalid turn list");
      if (attempt.signal.aborted) return;
      setClip(null);
      setResult(data);
      setPhase("result");
    } catch {
      if (!attempt.signal.aborted) { setPhase("ready"); setError("failed"); }
    } finally {
      if (controller.current === attempt) controller.current = null;
    }
  }

  if (!available) return null;
  return (
    <details className={styles.clip} onToggle={(event) => { if (!event.currentTarget.open) discard(); }}>
      <summary>{label.title}</summary>
      <p>{label.info}</p>
      <div className={styles.actions}>
        {phase === "idle" && <button type="button" disabled={!localCapture || micBusy} onClick={record}>{label.start}</button>}
        {phase === "recording" && <button type="button" onClick={() => stop.current?.()}>{label.stop}</button>}
        {phase === "ready" && <button type="button" onClick={send}>{label.send}</button>}
        {phase !== "idle" && <button type="button" onClick={discard}>{label.discard}</button>}
      </div>
      <span role="status">{error ? label[error] : !localCapture ? label.unavailable
        : phase === "sending" ? label.busy : phase === "permission" ? label.waiting
        : phase === "ready" && clip ? `${label.ready} · ${format.format((clip.size - 44) / 32000)} s`
        : result ? `${label.count} · ${result.speakers}` : ""}</span>
      {result?.turns.length === 0 && <p>{label.empty}</p>}
      {result && result.turns.length > 0 && (
        <ul className={styles.turns}>
          {result.turns.map((turn, index) => (
            <li key={`${turn.speaker}-${turn.start_ms}-${turn.end_ms}-${index}`}>
              {label.speaker} {Number(turn.speaker.slice(-1)) + 1}<span>{format.format(turn.start_ms / 1000)}–{format.format(turn.end_ms / 1000)} s</span>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
