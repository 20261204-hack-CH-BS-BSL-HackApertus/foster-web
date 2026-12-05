"use client";

import { useEffect, useRef, useState } from "react";
import AzureRealtimeVoice from "./AzureRealtimeVoice";
import ClipDiarization from "./ClipDiarization";
import LiveSpeakers from "./LiveSpeakers";

type Locale = "en" | "es" | "de" | "fr" | "it";
type MicState = "ready" | "checking" | "install" | "installing" | "listening" | "muting" | "unavailable";
type VoiceStatus = "unsupported" | "denied" | "failed" | "silent" | "speakingError";
type RecognitionOptions = { langs: string[]; processLocally: true };
type Results = ArrayLike<{ isFinal: boolean; 0?: { transcript: string } }>;

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  processLocally: boolean;
  onresult: ((event: { results: Results }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
interface RecognitionSource {
  new(): Recognition;
  available?(options: RecognitionOptions): Promise<string>;
  install?(options: RecognitionOptions): Promise<boolean>;
}

const copy = {
  en: { lang: "en-US", mic: "Dictate", mute: "Mute microphone", install: "Download speech language", busy: "Preparing…", read: "Read answer aloud", stop: "Stop reading", listening: "Listening on this device…", unsupported: "On-device dictation is unavailable for this language. You can type your message.", denied: "Allow microphone access in your browser to dictate.", failed: "The microphone or language pack could not start. Try again.", silent: "No speech detected. Try again.", speakingError: "This device could not read the answer aloud." },
  es: { lang: "es-ES", mic: "Dictar", mute: "Silenciar micrófono", install: "Descargar idioma de dictado", busy: "Preparando…", read: "Leer respuesta en voz alta", stop: "Detener lectura", listening: "Escuchando en este dispositivo…", unsupported: "El dictado local no está disponible para este idioma. Puedes escribir tu mensaje.", denied: "Permite el acceso al micrófono en el navegador para dictar.", failed: "No se pudo iniciar el micrófono o el paquete de idioma. Vuelve a intentarlo.", silent: "No se ha detectado voz. Vuelve a intentarlo.", speakingError: "Este dispositivo no ha podido leer la respuesta en voz alta." },
  de: { lang: "de-DE", mic: "Diktieren", mute: "Mikrofon stummschalten", install: "Diktiersprache herunterladen", busy: "Wird vorbereitet…", read: "Antwort vorlesen", stop: "Vorlesen beenden", listening: "Dieses Gerät hört zu…", unsupported: "Lokales Diktieren ist für diese Sprache nicht verfügbar. Du kannst deine Nachricht eingeben.", denied: "Erlaube den Mikrofonzugriff im Browser, um zu diktieren.", failed: "Mikrofon oder Sprachpaket konnte nicht gestartet werden. Versuche es erneut.", silent: "Keine Sprache erkannt. Versuche es erneut.", speakingError: "Dieses Gerät konnte die Antwort nicht vorlesen." },
  fr: { lang: "fr-FR", mic: "Dicter", mute: "Couper le micro", install: "Télécharger la langue de dictée", busy: "Préparation…", read: "Lire la réponse à voix haute", stop: "Arrêter la lecture", listening: "Écoute sur cet appareil…", unsupported: "La dictée locale est indisponible pour cette langue. Vous pouvez saisir votre message.", denied: "Autorisez le micro dans votre navigateur pour dicter.", failed: "Le micro ou le module de langue n’a pas pu démarrer. Réessayez.", silent: "Aucune parole détectée. Réessayez.", speakingError: "Cet appareil n’a pas pu lire la réponse à voix haute." },
  it: { lang: "it-IT", mic: "Detta", mute: "Disattiva microfono", install: "Scarica la lingua di dettatura", busy: "Preparazione…", read: "Leggi la risposta ad alta voce", stop: "Interrompi la lettura", listening: "In ascolto su questo dispositivo…", unsupported: "La dettatura locale non è disponibile per questa lingua. Puoi scrivere il messaggio.", denied: "Consenti l’accesso al microfono nel browser per dettare.", failed: "Impossibile avviare il microfono o il pacchetto lingua. Riprova.", silent: "Nessuna voce rilevata. Riprova.", speakingError: "Questo dispositivo non è riuscito a leggere la risposta ad alta voce." },
};

function localRecognizer(): RecognitionSource | undefined {
  const browser = window as Window & {
    SpeechRecognition?: RecognitionSource;
    webkitSpeechRecognition?: RecognitionSource;
  };
  const source = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  if (window.isSecureContext && source && "processLocally" in source.prototype) return source;
}

export interface VoiceControlsProps {
  locale: string;
  answer: string;
  onTranscript: (text: string) => void;
  onInterim?: (text: string) => void;
  onActivityChange?: (active: boolean) => void;
}

export default function VoiceControls({ locale, answer, onTranscript, onInterim, onActivityChange }: VoiceControlsProps) {
  const labels = copy[locale as Locale] ?? copy.en;
  const [mic, setMic] = useState<MicState>("ready");
  const [status, setStatus] = useState<VoiceStatus>();
  const [speaking, setSpeaking] = useState(false);
  const [clipRecording, setClipRecording] = useState(false);
  const [rtcRecording, setRtcRecording] = useState(false);
  const [liveRecording, setLiveRecording] = useState(false);
  const [canRequestDictation, setCanRequestDictation] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const recorder = useRef<Recognition | null>(null);
  const playback = useRef<SpeechSynthesisUtterance | null>(null);
  const generation = useRef(0);
  const callbacks = useRef({ onTranscript, onInterim });

  useEffect(() => { callbacks.current = { onTranscript, onInterim }; }, [onTranscript, onInterim]);
  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => {
      const local = synth?.getVoices().filter((v) => v.localService) ?? [];
      const language = labels.lang.split("-")[0];
      setVoice(local.find((v) => v.lang.toLowerCase() === labels.lang.toLowerCase())
        ?? local.find((v) => v.lang.toLowerCase().split("-")[0] === language));
    };
    refresh();
    synth?.addEventListener("voiceschanged", refresh);
    const supported = Boolean(localRecognizer());
    setCanRequestDictation(supported);
    setMic(supported ? "ready" : "unavailable");
    setStatus(supported ? undefined : "unsupported");
    setSpeaking(false);
    return () => {
      generation.current++;
      const current = recorder.current;
      recorder.current = null;
      current?.abort();
      if (playback.current) {
        playback.current = null;
        synth?.cancel();
      }
      callbacks.current.onInterim?.("");
      synth?.removeEventListener("voiceschanged", refresh);
    };
  }, [labels.lang]);

  function listen(source: RecognitionSource, continuous = false) {
    const recognition = new source();
    recognition.processLocally = true;
    recognition.lang = labels.lang;
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recorder.current = recognition;
    let delivered = 0;
    recognition.onresult = ({ results }) => {
      if (recorder.current !== recognition) return;
      const all = Array.from(results);
      const finalized = all.filter((item) => item.isFinal);
      const text = finalized.slice(delivered).map((item) => item[0]?.transcript.trim()).filter(Boolean).join(" ");
      delivered = finalized.length;
      if (text) callbacks.current.onTranscript(text);
      const interim = all.filter((item) => !item.isFinal).map((item) => item[0]?.transcript).join(" ").trim();
      callbacks.current.onInterim?.(interim);
    };
    recognition.onerror = ({ error }) => {
      if (recorder.current !== recognition || error === "aborted") return;
      const issues: Record<string, VoiceStatus> = {
        "not-allowed": "denied", "service-not-allowed": "denied", "no-speech": "silent", "language-not-supported": "unsupported",
      };
      setStatus(issues[error] ?? "failed");
    };
    recognition.onend = () => {
      if (recorder.current !== recognition) return;
      recorder.current = null;
      callbacks.current.onInterim?.("");
      setMic("ready");
    };
    recognition.start();
    setMic("listening");
  }

  async function prepareDictation(attempt = ++generation.current) {
    const source = localRecognizer();
    if (!source || recorder.current) return false;
    setStatus(undefined);
    setMic("checking");
    try {
      const availability = await source.available?.({ langs: [labels.lang], processLocally: true });
      if (attempt !== generation.current) return false;
      if (source.install && (availability === "downloadable" || availability === "downloading")) {
        setMic("install");
        return false;
      }
      if (availability && availability !== "available") {
        setMic("unavailable"); setStatus("unsupported");
        return false;
      }
      setMic("ready");
      return true;
    } catch {
      if (attempt === generation.current) { setStatus("failed"); setMic("ready"); }
      return false;
    }
  }

  async function toggleMic() {
    if (recorder.current) {
      setMic("muting");
      recorder.current.stop();
      return;
    }
    const source = localRecognizer();
    if (!source) return;
    const attempt = ++generation.current;
    const options: RecognitionOptions = { langs: [labels.lang], processLocally: true };
    setStatus(undefined);
    try {
      if (mic === "install") {
        setMic("installing");
        const installed = await source.install?.(options);
        if (attempt !== generation.current) return;
        setMic(installed ? "ready" : "install");
        if (!installed) setStatus("failed");
        return;
      }
      if (!await prepareDictation(attempt)) return;
      if (playback.current) { window.speechSynthesis.cancel(); playback.current = null; setSpeaking(false); }
      listen(source);
    } catch {
      if (attempt !== generation.current) return;
      recorder.current = null;
      setStatus("failed");
      setMic("ready");
    }
  }

  function togglePlayback() {
    const synth = window.speechSynthesis;
    if (playback.current) {
      playback.current = null;
      synth.cancel();
      setSpeaking(false);
      return;
    }
    if (!voice || !answer.trim()) return;
    const utterance = new SpeechSynthesisUtterance(answer);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    playback.current = utterance;
    utterance.onend = () => {
      if (playback.current !== utterance) return;
      playback.current = null;
      setSpeaking(false);
    };
    utterance.onerror = () => {
      if (playback.current !== utterance) return;
      playback.current = null;
      setStatus("speakingError");
      setSpeaking(false);
    };
    setStatus(undefined);
    setSpeaking(true);
    synth.speak(utterance);
  }

  const recording = mic === "listening" || mic === "muting";
  const busy = mic === "checking" || mic === "installing" || mic === "muting";
  const anyVoiceActive = recording || speaking || clipRecording || rtcRecording || liveRecording;
  useEffect(() => {
    onActivityChange?.(anyVoiceActive);
  }, [anyVoiceActive, onActivityChange]);
  const micLabel = recording ? labels.mute : mic === "install" ? labels.install : busy ? labels.busy : labels.mic;
  return (
    <div className="chat-voice-controls">
      <button type="button" onClick={toggleMic} title={micLabel} aria-pressed={recording} disabled={rtcRecording || liveRecording || clipRecording || busy || mic === "unavailable"}>{micLabel}</button>
      {voice && (answer.trim() || speaking) && (
        <button type="button" onClick={togglePlayback} title={speaking ? labels.stop : labels.read}
          aria-pressed={speaking} disabled={rtcRecording || liveRecording || recording || clipRecording}>{speaking ? labels.stop : labels.read}</button>
      )}
      <small role="status">{status ? labels[status] : recording ? labels.listening : ""}</small>
      <ClipDiarization locale={locale} micBusy={rtcRecording || liveRecording || busy || recording || speaking} onMicBusy={setClipRecording} />
      <LiveSpeakers key={locale} locale={locale} disabled={rtcRecording || clipRecording || busy || recording || speaking}
        onBusy={setLiveRecording} allowDictation={canRequestDictation} prepareDictation={prepareDictation}
        onTranscript={onTranscript} onInterim={onInterim}
        startDictation={() => {
          const source = localRecognizer();
          if (!source || recorder.current) return;
          try { listen(source, true); }
          catch { recorder.current = null; setStatus("failed"); setMic("ready"); }
        }}
        stopDictation={(discardInterim) => {
          const recognition = recorder.current;
          if (!recognition) return;
          if (discardInterim) {
            recorder.current = null;
            recognition.abort();
            callbacks.current.onInterim?.("");
            setMic("ready");
          } else {
            recognition.stop();
          }
        }} />
      <AzureRealtimeVoice key={`rtc-${locale}`} locale={Object.hasOwn(copy, locale) ? locale as Locale : "en"}
        disabled={clipRecording || liveRecording || busy || recording || speaking}
        onBusy={setRtcRecording} onTranscript={onTranscript} onInterim={onInterim} />
    </div>
  );
}
