"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  detectTriggerToken,
  formulaProfiles,
  getMentionEntries,
  getSlashEntries,
  groupPopoverEntries,
  sampleAuditPrompts,
  type FormulaProfileId,
  type PopoverEntry,
} from "./catalog";
import { chatCopy } from "./chat-copy";
import { runChat } from "./client-transport";
import EvidenceCard from "./EvidenceCard";
import { buildLocalWidget, resolveChatIntent, type GenUiDescriptor, type GenUiWidgetKind, type ToolTraceRow } from "./gen-ui";
import GenUiCard from "./GenUiCard";
import type { ChatEvent, ChatMessage, Evidence, Locale } from "./protocol";
import VoiceControls from "./VoiceControls";
import styles from "./ChatPanel.module.css";

type ServerTrace = Extract<ChatEvent, { type: "trace" }>;
type ErrorKey = "unavailable" | "timeout" | "empty" | "malformed" | "unauthorized" | "limited" | "offline";

type Turn = {
  id: number;
  question: string;
  formulaLabel: string;
  answer: string;
  genUi?: GenUiDescriptor;
  localTraces: ToolTraceRow[];
  cards: Evidence[];
  traces: ServerTrace[];
  status: "pending" | "complete" | "stopped" | "error";
  error?: ErrorKey;
};

type ToolbarOverlay = "/" | "@" | "prompts" | "formula" | null;

const maxInput = 1800;

const workspaceUiCopy: Record<Locale, {
  eyebrow: string;
  subtitle: string;
  session: string;
  voiceLive: string;
  voiceReady: string;
  newThread: string;
  sampleBtn: string;
  slashBtn: string;
  mentionBtn: string;
  formulaBtn: string;
  sampleHeader: string;
  formulaHeader: string;
  quickCommands: string;
  quickMentions: string;
  verifiedTrace: string;
  serverTrace: string;
}> = {
  en: {
    eyebrow: "SOVEREIGN AI WORKSPACE · APERTUS v1.5",
    subtitle: "Inspect Kaggle waves, verify synthetic Swiss & EU invoices against Elsinore SQLite, or run instant /commands.",
    session: "Session",
    voiceLive: "Live Audio · Nemotron-3",
    voiceReady: "Voice & Diarization Ready",
    newThread: "New thread",
    sampleBtn: "Insert audit prompt",
    slashBtn: "Slash commands (/)",
    mentionBtn: "Mention model or case (@)",
    formulaBtn: "Select formula or model",
    sampleHeader: "SAMPLE AUDIT PROMPTS",
    formulaHeader: "ACTIVE FORMULA & MODEL",
    quickCommands: "Instant Generative UI Commands",
    quickMentions: "Ground with Sovereign Mentions",
    verifiedTrace: "Verified provenance step",
    serverTrace: "Keera / CSCS runtime trace",
  },
  es: {
    eyebrow: "ESPACIO IA SOBERANO · APERTUS v1.5",
    subtitle: "Inspecciona las olas de Kaggle, audita facturas sintéticas frente a Elsinore SQLite o ejecuta comandos / al instante.",
    session: "Sesión",
    voiceLive: "Audio en vivo · Nemotron-3",
    voiceReady: "Voz y diarización listas",
    newThread: "Nuevo hilo",
    sampleBtn: "Insertar consulta de auditoría",
    slashBtn: "Comandos (/)",
    mentionBtn: "Mencionar modelo o caso (@)",
    formulaBtn: "Elegir fórmula o modelo",
    sampleHeader: "CONSULTAS DE AUDITORÍA DE EJEMPLO",
    formulaHeader: "FÓRMULA Y MODELO ACTIVOS",
    quickCommands: "Comandos con interfaz generativa",
    quickMentions: "Anclar con menciones verificadas",
    verifiedTrace: "Paso de trazabilidad verificado",
    serverTrace: "Traza de ejecución Keera / CSCS",
  },
  de: {
    eyebrow: "SOUVERÄNER KI-ARBEITSBEREICH · APERTUS v1.5",
    subtitle: "Kaggle-Wellen prüfen, Rechnungen gegen Elsinore SQLite validieren oder direkte /-Befehle ausführen.",
    session: "Sitzung",
    voiceLive: "Live-Audio · Nemotron-3",
    voiceReady: "Sprache & Diarisierung bereit",
    newThread: "Neuer Thread",
    sampleBtn: "Beispiel-Prüffrage einfügen",
    slashBtn: "Slash-Befehle (/)",
    mentionBtn: "Modell oder Fall erwähnen (@)",
    formulaBtn: "Formel oder Modell wählen",
    sampleHeader: "BEISPIEL-PRÜFFRAGEN",
    formulaHeader: "AKTIVE FORMEL & MODELL",
    quickCommands: "Direkte Generative-UI-Befehle",
    quickMentions: "Mit Nachweisen verknüpfen",
    verifiedTrace: "Verifizierter Prüfschritt",
    serverTrace: "Keera / CSCS Laufzeitprotokoll",
  },
  fr: {
    eyebrow: "ESPACE IA SOUVERAIN · APERTUS v1.5",
    subtitle: "Inspectez les vagues Kaggle, vérifiez les factures face à Elsinore SQLite ou lancez les commandes / instantanées.",
    session: "Session",
    voiceLive: "Audio en direct · Nemotron-3",
    voiceReady: "Voix & diarisation prêtes",
    newThread: "Nouveau fil",
    sampleBtn: "Insérer une question d’audit",
    slashBtn: "Commandes (/)",
    mentionBtn: "Mentionner un modèle ou cas (@)",
    formulaBtn: "Choisir la formule ou le modèle",
    sampleHeader: "EXEMPLES DE REQUÊTES D’AUDIT",
    formulaHeader: "FORMULE & MODÈLE ACTIFS",
    quickCommands: "Commandes Generative UI instantanées",
    quickMentions: "Ancrer sur les sources souveraines",
    verifiedTrace: "Étape de provenance vérifiée",
    serverTrace: "Trace d’exécution Keera / CSCS",
  },
  it: {
    eyebrow: "SPAZIO IA SOVRANO · APERTUS v1.5",
    subtitle: "Esamina le ondate Kaggle, verifica le fatture su Elsinore SQLite o esegui i comandi / istantanei.",
    session: "Sessione",
    voiceLive: "Audio live · Nemotron-3",
    voiceReady: "Voce e diarizzazione pronte",
    newThread: "Nuova conversazione",
    sampleBtn: "Inserisci domanda di verifica",
    slashBtn: "Comandi (/)",
    mentionBtn: "Menziona modello o caso (@)",
    formulaBtn: "Seleziona formula o modello",
    sampleHeader: "ESEMPI DI VERIFICA",
    formulaHeader: "FORMULA E MODELLO ATTIVI",
    quickCommands: "Comandi Generative UI istantanei",
    quickMentions: "Ancora alle fonti sovrane",
    verifiedTrace: "Passaggio di provenienza verificato",
    serverTrace: "Traccia di esecuzione Keera / CSCS",
  },
};

function history(turns: Turn[], question: string): ChatMessage[] {
  const result: ChatMessage[] = [{ role: "user", content: question.slice(0, maxInput) }];
  let length = result[0].content.length;
  for (const turn of turns.slice().reverse()) {
    const previous = turn.question.slice(0, maxInput);
    const answer = turn.answer.slice(0, maxInput);
    if (!answer) {
      if (result[0].role === "user" && previous.length + result[0].content.length + 2 <= maxInput && length + previous.length + 2 <= 9600) {
        result[0] = { role: "user", content: `${previous}\n\n${result[0].content}` };
        length += previous.length + 2;
      }
      continue;
    }
    if (result.length + 2 > 12 || length + previous.length + answer.length > 9600) break;
    result.unshift({ role: "user", content: previous }, { role: "assistant", content: answer });
    length += previous.length + answer.length;
  }
  return result;
}

function errorKey(code: string): ErrorKey {
  switch (code) {
    case "http_401": case "http_403": return "unauthorized";
    case "http_429": return "limited";
    case "provider_timeout": case "http_504": return "timeout";
    case "empty_answer": return "empty";
    case "invalid_response": case "invalid_stream": case "http_400": return "malformed";
    case "provider_unavailable": case "http_502": case "http_503": return "unavailable";
    default: return "offline";
  }
}

function receive(turn: Turn, event: ChatEvent): Turn {
  if (turn.status !== "pending") return turn;
  switch (event.type) {
    case "trace":
      return { ...turn, traces: [...turn.traces, event] };
    case "evidence":
      return { ...turn, cards: [...turn.cards.filter((card) => card.id !== event.evidence.id), event.evidence] };
    case "text":
      return { ...turn, answer: turn.answer + event.text };
    case "error":
      if (event.code === "cancelled") return { ...turn, status: "stopped" };
      if (turn.genUi) return { ...turn, status: "complete" };
      return { ...turn, status: "error", error: errorKey(event.code) };
    case "done":
      return { ...turn, status: "complete" };
  }
}

function renderHighlightedQuestion(text: string) {
  const parts = text.split(/(\s+)/);
  return parts.map((part, idx) => {
    if (/^[@/][a-z0-9-]+$/i.test(part)) {
      return <span key={`${idx}-${part}`} className={styles.tokenBadge}>{part}</span>;
    }
    return part;
  });
}

export default function ChatPanel({ locale }: { locale: Locale }) {
  const copy = chatCopy[locale];
  const uiText = workspaceUiCopy[locale];
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [interim, setInterim] = useState("");
  const [choice, setChoice] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [formulaId, setFormulaId] = useState<FormulaProfileId>("wave3-dual");
  const [overlay, setOverlay] = useState<ToolbarOverlay>(null);
  const [voiceActive, setVoiceActive] = useState(false);
  const [threadSeed, setThreadSeed] = useState(1);

  const input = useRef<HTMLTextAreaElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const streamEndRef = useRef<HTMLDivElement>(null);
  const active = useRef<{ id: number; controller: AbortController } | null>(null);
  const nextId = useRef(0);
  const ui = useId();

  const sessionCode = useMemo(() => {
    const clean = ui.replace(/[^a-z0-9]/gi, "").slice(0, 4) || "8b70";
    return `fst-${clean}-${String(threadSeed).padStart(2, "0")}`;
  }, [ui, threadSeed]);

  const profiles = formulaProfiles[locale];
  const activeProfile = profiles.find((p) => p.id === formulaId) ?? profiles[0];
  const pending = turns.some((turn) => turn.status === "pending");
  const latestAnswer = turns.slice().reverse().find((turn) => turn.status === "complete" && turn.answer)?.answer ?? "";
  const contextChars = useMemo(
    () => turns.reduce((acc, t) => acc + t.question.length + t.answer.length, 0),
    [turns],
  );

  const detectedToken = !dismissed ? detectTriggerToken(draft, cursor) : null;
  const activePopoverKind: "/" | "@" | null = detectedToken?.kind ?? (overlay === "/" || overlay === "@" ? overlay : null);
  const popoverEntries: PopoverEntry[] = useMemo(() => {
    if (!activePopoverKind) return [];
    const query = detectedToken?.kind === activePopoverKind ? detectedToken.query : "";
    return activePopoverKind === "/" ? getSlashEntries(locale, query) : getMentionEntries(locale, query);
  }, [activePopoverKind, detectedToken, locale]);

  const groupedPopover = useMemo(() => groupPopoverEntries(popoverEntries), [popoverEntries]);
  const index = Math.min(choice, Math.max(0, popoverEntries.length - 1));

  useEffect(() => () => {
    const run = active.current;
    active.current = null;
    run?.controller.abort();
  }, []);

  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.dataset.chars = String(draft.length);
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 54), 184)}px`;
  }, [draft]);

  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (!composerRef.current) return;
      if (event.target instanceof Node && !composerRef.current.contains(event.target)) {
        setOverlay(null);
        setDismissed(true);
      }
    }
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  function update(id: number, change: (turn: Turn) => Turn) {
    setTurns((previous) => previous.map((turn) => (turn.id === id ? change(turn) : turn)));
  }

  function stop() {
    const run = active.current;
    if (!run) return;
    active.current = null;
    run.controller.abort();
    update(run.id, (turn) => (turn.status === "pending" ? { ...turn, status: "stopped" } : turn));
  }

  function clearThread() {
    stop();
    setTurns([]);
    setDraft("");
    setInterim("");
    setOverlay(null);
    setDismissed(false);
    setThreadSeed((n) => n + 1);
    input.current?.focus();
  }

  function runLocalSlashWidget(widget: GenUiWidgetKind, questionLabel = `/${widget}`) {
    stop();
    const id = ++nextId.current;
    const built = buildLocalWidget(widget, locale, {
      sessionId: sessionCode,
      formulaId,
      voiceActive,
      turnCount: turns.length + 1,
      contextChars,
    });
    setTurns((previous) => [
      ...previous,
      {
        id,
        question: questionLabel,
        formulaLabel: activeProfile.shortLabel,
        answer: built.answer,
        genUi: built.descriptor,
        localTraces: built.traces,
        cards: [],
        traces: [],
        status: "complete",
      },
    ]);
    setDraft("");
    setCursor(0);
    setOverlay(null);
    setDismissed(false);
    setInterim("");
    requestAnimationFrame(() => streamEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }

  async function send(explicitText?: string) {
    const raw = (explicitText ?? draft).trim();
    if (!raw || raw.length > maxInput) return;

    const intent = resolveChatIntent(raw, locale, formulaId);
    if (!intent) return;
    if (intent.kind === "clear") {
      clearThread();
      return;
    }
    if (intent.kind === "local") {
      runLocalSlashWidget(intent.widget, raw);
      return;
    }

    stop();
    const id = ++nextId.current;
    const controller = new AbortController();
    active.current = { id, controller };

    const attached = intent.widget
      ? buildLocalWidget(intent.widget, locale, {
          sessionId: sessionCode,
          formulaId,
          voiceActive,
          turnCount: turns.length + 1,
          contextChars,
        })
      : undefined;

    setTurns((previous) => [
      ...previous,
      {
        id,
        question: intent.displayQuestion,
        formulaLabel: activeProfile.shortLabel,
        answer: "",
        genUi: attached?.descriptor,
        localTraces: attached?.traces ?? [],
        cards: [],
        traces: [],
        status: "pending",
      },
    ]);
    setDraft("");
    setCursor(0);
    setOverlay(null);
    setDismissed(false);
    setInterim("");

    try {
      await runChat({ locale, messages: history(turns, intent.prompt) }, controller.signal, (event) => {
        if (active.current?.id === id) update(id, (turn) => receive(turn, event));
      });
      if (active.current?.id === id) {
        update(id, (turn) => {
          if (turn.status !== "pending") return turn;
          if (turn.genUi) return { ...turn, answer: turn.answer || attached?.answer || "", status: "complete" };
          return { ...turn, status: "error", error: "offline" };
        });
      }
    } catch (error) {
      if (!controller.signal.aborted && active.current?.id === id) {
        update(id, (turn) => {
          if (turn.genUi) return { ...turn, answer: turn.answer || attached?.answer || "", status: "complete" };
          return { ...turn, status: "error", error: errorKey(error instanceof Error ? error.message : "") };
        });
      }
    } finally {
      if (active.current?.id === id) active.current = null;
    }
  }

  function applyPopoverEntry(entry: PopoverEntry) {
    if (entry.kind === "/" && entry.executeImmediately && (!draft.trim() || draft.trim() === detectedToken?.token)) {
      if (entry.id === "clear") {
        clearThread();
        return;
      }
      runLocalSlashWidget(entry.id as GenUiWidgetKind, entry.token);
      return;
    }

    const field = input.current;
    const replaceRange = detectedToken && detectedToken.kind === entry.kind;
    const start = replaceRange ? detectedToken.start : (field?.selectionStart ?? draft.length);
    const end = replaceRange ? detectedToken.end : (field?.selectionEnd ?? draft.length);
    const before = draft.slice(0, start);
    const addition = `${before && !/\s$/.test(before) ? " " : ""}${entry.token} `;
    if (draft.length - (end - start) + addition.length > maxInput) return;
    const nextDraft = before + addition + draft.slice(end);
    const position = before.length + addition.length;
    setDraft(nextDraft);
    setChoice(0);
    setCursor(position);
    setOverlay(null);
    setDismissed(false);
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(position, position);
    });
  }

  function keys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (popoverEntries.length > 0) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOverlay(null);
        setDismissed(true);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setChoice((index + (event.key === "ArrowDown" ? 1 : popoverEntries.length - 1)) % popoverEntries.length);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        setChoice(0);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        setChoice(popoverEntries.length - 1);
        return;
      }
      if ((event.key === "Enter" && !event.shiftKey) || (event.key === "Tab" && !event.shiftKey)) {
        event.preventDefault();
        applyPopoverEntry(popoverEntries[index]);
        return;
      }
    } else if (overlay && event.key === "Escape") {
      event.preventDefault();
      setOverlay(null);
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  }

  const appendSpeech = useCallback((text: string) => {
    setDraft((value) => `${value}${value && !/\s$/.test(value) ? " " : ""}${text}`.slice(0, maxInput));
    setInterim("");
    setOverlay(null);
    setDismissed(true);
    input.current?.focus();
  }, []);

  const hasDraft = Boolean(draft.trim());
  const quickSlashList = useMemo(() => getSlashEntries(locale).filter((item) => item.id !== "clear"), [locale]);
  const quickMentions = useMemo(() => getMentionEntries(locale).slice(0, 6), [locale]);

  return (
    <section className={styles.workspace} aria-labelledby={`${ui}-title`}>
      <div className={styles.column}>
        <header className={styles.statusHeader}>
          <div className={styles.statusLeft}>
            <span className={styles.sessionPill} title={`${uiText.session} #${sessionCode}`}>
              <i className={styles.liveDot} aria-hidden="true" />
              <span>{uiText.session}</span>
              <code>#{sessionCode}</code>
            </span>
            <button
              type="button"
              className={styles.headerModelPill}
              onClick={() => {
                setDismissed(true);
                setOverlay((prev) => (prev === "formula" ? null : "formula"));
              }}
              title={uiText.formulaBtn}
            >
              <span>{activeProfile.shortLabel}</span>
              <b className={styles.modelMetric}>{activeProfile.badge}</b>
            </button>
            <span className={styles.voiceBadge} data-active={voiceActive ? "true" : "false"}>
              <span aria-hidden="true">◉</span>
              {voiceActive ? uiText.voiceLive : uiText.voiceReady}
            </span>
          </div>
          <div className={styles.statusRight}>
            <button
              type="button"
              className={styles.clearButton}
              onClick={clearThread}
              disabled={!turns.length && !hasDraft}
            >
              <span aria-hidden="true">↺</span> {uiText.newThread}
            </button>
          </div>
        </header>

        <div className={styles.stream}>
          {!turns.length && (
            <div className={styles.emptyHero}>
              <div className={styles.heroHeader}>
                <p className={styles.eyebrow}>{uiText.eyebrow}</p>
                <h1 id={`${ui}-title`} className={styles.title}>{copy.title}</h1>
                <p className={styles.subtitle}>{uiText.subtitle}</p>
              </div>

              <div className={styles.quickSection}>
                <h2 className={styles.quickHeading}>{uiText.quickCommands}</h2>
                <div className={styles.commandGrid}>
                  {quickSlashList.map((entry) => (
                    <button
                      type="button"
                      key={entry.id}
                      className={styles.commandCard}
                      onClick={() => runLocalSlashWidget(entry.id as GenUiWidgetKind, entry.token)}
                    >
                      <div className={styles.commandCardTop}>
                        <code className={styles.commandToken}>{entry.title}</code>
                        <span className={styles.commandPill}>{entry.pill}</span>
                      </div>
                      <span className={styles.commandDesc}>{entry.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.quickSection}>
                <h2 className={styles.quickHeading}>{uiText.quickMentions}</h2>
                <div className={styles.mentionStrip}>
                  {quickMentions.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={styles.mentionChip}
                      onClick={() => applyPopoverEntry(item)}
                      title={item.description}
                    >
                      <code>{item.title}</code>
                      <span>{item.pill}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {turns.length > 0 && <h1 id={`${ui}-title`} className={styles.srOnly}>{copy.title}</h1>}

          <div className={styles.thread}>
            {turns.map((turn) => {
              const totalTraceCount = turn.localTraces.length + turn.traces.length;
              return (
                <article key={turn.id} className={styles.turn}>
                  <div className={styles.userRow}>
                    <div className={styles.questionBubble}>
                      <span className={styles.speakerMeta}>{copy.you}</span>
                      <p className={styles.questionText}>{renderHighlightedQuestion(turn.question)}</p>
                    </div>
                  </div>

                  <div className={styles.assistantRow}>
                    <div className={styles.assistantHeader}>
                      <span className={styles.assistantAvatar} aria-hidden="true" />
                      <strong className={styles.assistantName}>Foster</strong>
                      <span className={styles.turnFormulaTag}>{turn.formulaLabel}</span>
                    </div>

                    {totalTraceCount > 0 && (
                      <div className={styles.traceStack}>
                        {turn.localTraces.map((step) => (
                          <details key={step.id} className={styles.traceItem}>
                            <summary className={styles.traceSummary}>
                              <span className={styles.traceLabel}>{step.label}</span>
                              <span className={styles.traceDuration}>{step.durationMs} ms</span>
                            </summary>
                            <div className={styles.traceBody}>
                              <p>{step.detail}</p>
                              <div className={styles.traceMetaRow}>
                                <code>{step.sourcePath}</code>
                                {step.sha256 && <code>SHA-256: {step.sha256.slice(0, 16)}…</code>}
                              </div>
                            </div>
                          </details>
                        ))}

                        {turn.traces.length > 0 && (
                          <details className={styles.traceItem}>
                            <summary className={styles.traceSummary}>
                              <span className={styles.traceLabel}>
                                {copy.trace} · {turn.traces.map((t) => `${copy[t.step]} (${copy[t.state]})`).join(" → ")}
                              </span>
                              <span className={styles.traceDuration}>{turn.traces.length}</span>
                            </summary>
                            <div className={styles.traceBody}>
                              <ol className={styles.serverTraceList}>
                                {turn.traces.map((trace, i) => (
                                  <li key={`${trace.at}-${i}`}>
                                    <time className={styles.timing} dateTime={trace.at}>
                                      {new Date(trace.at).toLocaleTimeString(locale)}
                                    </time>{" "}
                                    · {copy[trace.step]} · {copy[trace.state]}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </details>
                        )}
                      </div>
                    )}

                    {turn.genUi && <GenUiCard descriptor={turn.genUi} />}

                    {turn.cards.map((card) => (
                      <EvidenceCard key={card.id} evidence={card} locale={locale} />
                    ))}

                    {turn.answer && <p className={styles.answer}>{turn.answer}</p>}

                    <output aria-live="polite">
                      {turn.status === "pending" && <p className={styles.indicator}>{copy.waiting}</p>}
                      {turn.status === "stopped" && <p className={styles.notice}>{copy.cancelled}</p>}
                      {turn.error && (
                        <p className={styles.error}>
                          {turn.answer && `${copy.partial}. `}
                          {copy[turn.error]}{" "}
                          {turn.error === "unauthorized" && <a href="/">{copy.relogin}</a>}
                        </p>
                      )}
                    </output>
                  </div>
                </article>
              );
            })}
            <div ref={streamEndRef} />
          </div>
        </div>

        <form
          ref={composerRef}
          className={styles.composerDock}
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          {popoverEntries.length > 0 && (
            <div
              className={styles.floatingPopover}
              id={`${ui}-menu`}
              role="listbox"
              aria-label={copy.suggestions}
            >
              {groupedPopover.map((group) => (
                <div key={group.section} className={styles.popoverGroup}>
                  <div className={styles.popoverSectionHeader}>{group.section}</div>
                  {group.items.map((item) => {
                    const selected = item.flatIndex === index;
                    return (
                      <button
                        key={item.token}
                        id={`${ui}-choice-${item.flatIndex}`}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`${styles.popoverItem} ${selected ? styles.popoverItemActive : ""}`}
                        onMouseEnter={() => setChoice(item.flatIndex)}
                        onClick={() => applyPopoverEntry(item)}
                      >
                        <div className={styles.popoverItemMain}>
                          <code className={styles.popoverTitle}>{item.title}</code>
                          <span className={styles.popoverDesc}>{item.description}</span>
                        </div>
                        <span className={styles.popoverPill}>{item.pill}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {popoverEntries.length === 0 && overlay === "prompts" && (
            <section className={styles.floatingPopover} aria-label={uiText.sampleHeader}>
              <div className={styles.popoverSectionHeader}>{uiText.sampleHeader}</div>
              {sampleAuditPrompts[locale].map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className={styles.popoverItem}
                  onClick={() => {
                    setDraft(sample.prompt);
                    setCursor(sample.prompt.length);
                    setOverlay(null);
                    setDismissed(true);
                    requestAnimationFrame(() => input.current?.focus());
                  }}
                >
                  <div className={styles.popoverItemMain}>
                    <span className={styles.popoverPromptLabel}>{sample.label}</span>
                    <span className={styles.popoverDesc}>{sample.prompt}</span>
                  </div>
                  <span className={styles.popoverPill}>{sample.tag}</span>
                </button>
              ))}
            </section>
          )}

          {popoverEntries.length === 0 && overlay === "formula" && (
            <section className={styles.floatingPopover} aria-label={uiText.formulaHeader}>
              <div className={styles.popoverSectionHeader}>{uiText.formulaHeader}</div>
              {profiles.map((profile) => {
                const checked = profile.id === formulaId;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    aria-pressed={checked}
                    className={`${styles.popoverItem} ${checked ? styles.popoverItemActive : ""}`}
                    onClick={() => {
                      setFormulaId(profile.id);
                      setOverlay(null);
                      input.current?.focus();
                    }}
                  >
                    <div className={styles.popoverItemMain}>
                      <span className={styles.popoverPromptLabel}>
                        {checked ? "✓ " : ""}{profile.title}
                      </span>
                      <span className={styles.popoverDesc}>{profile.subtitle}</span>
                    </div>
                    <span className={styles.popoverPill}>{profile.badge}</span>
                  </button>
                );
              })}
            </section>
          )}

          <div className={styles.capsule}>
            <label htmlFor={`${ui}-text`} className={styles.srOnly}>{copy.title}</label>
            <textarea
              id={`${ui}-text`}
              className={styles.field}
              ref={input}
              value={draft}
              rows={2}
              maxLength={maxInput}
              placeholder={copy.placeholder}
              aria-describedby={`${ui}-hint ${ui}-privacy`}
              aria-autocomplete="list"
              aria-controls={popoverEntries.length ? `${ui}-menu` : undefined}
              aria-activedescendant={popoverEntries.length ? `${ui}-choice-${index}` : undefined}
              onChange={(event) => {
                setDraft(event.target.value);
                setCursor(event.target.selectionStart);
                setDismissed(false);
                setOverlay(null);
                setChoice(0);
              }}
              onSelect={(event) => setCursor(event.currentTarget.selectionStart)}
              onKeyDown={keys}
            />

            {interim && (
              <output className={styles.interimBanner}>
                <span className={styles.liveDot} aria-hidden="true" />
                {copy.interim} · {interim}
              </output>
            )}

            <div className={styles.capsuleControls}>
              <div className={styles.leftCluster}>
                <button
                  type="button"
                  className={styles.toolIconBtn}
                  aria-label={uiText.sampleBtn}
                  aria-expanded={overlay === "prompts"}
                  title={uiText.sampleBtn}
                  onClick={() => {
                    setDismissed(true);
                    setOverlay((prev) => (prev === "prompts" ? null : "prompts"));
                  }}
                >
                  +
                </button>
                <button
                  type="button"
                  className={styles.toolIconBtn}
                  aria-label={uiText.slashBtn}
                  aria-expanded={activePopoverKind === "/"}
                  title={uiText.slashBtn}
                  onClick={() => {
                    setChoice(0);
                    if (activePopoverKind === "/") {
                      setOverlay(null);
                      setDismissed(true);
                    } else {
                      setDismissed(true);
                      setOverlay("/");
                    }
                  }}
                >
                  /
                </button>
                <button
                  type="button"
                  className={styles.toolIconBtn}
                  aria-label={uiText.mentionBtn}
                  aria-expanded={activePopoverKind === "@"}
                  title={uiText.mentionBtn}
                  onClick={() => {
                    setChoice(0);
                    if (activePopoverKind === "@") {
                      setOverlay(null);
                      setDismissed(true);
                    } else {
                      setDismissed(true);
                      setOverlay("@");
                    }
                  }}
                >
                  @
                </button>
                <button
                  type="button"
                  className={styles.formulaSelectorPill}
                  aria-expanded={overlay === "formula"}
                  title={uiText.formulaBtn}
                  onClick={() => {
                    setDismissed(true);
                    setOverlay((prev) => (prev === "formula" ? null : "formula"));
                  }}
                >
                  <span className={styles.formulaDot} aria-hidden="true" />
                  <span className={styles.formulaText}>{activeProfile.shortLabel}</span>
                  <span aria-hidden="true" className={styles.chevron}>▾</span>
                </button>
              </div>

              <div className={styles.rightCluster}>
                <VoiceControls
                  locale={locale}
                  onTranscript={appendSpeech}
                  onInterim={setInterim}
                  onActivityChange={setVoiceActive}
                  answer={latestAnswer}
                />

                {pending && hasDraft && (
                  <button
                    type="button"
                    className={styles.stopCircle}
                    onClick={stop}
                    aria-label={copy.stop}
                    title={copy.stop}
                  >
                    ■
                  </button>
                )}

                {pending && !hasDraft ? (
                  <button
                    type="button"
                    className={styles.stopCirclePrimary}
                    onClick={stop}
                    aria-label={copy.stop}
                    title={copy.stop}
                  >
                    ■
                  </button>
                ) : (
                  <button
                    type="submit"
                    className={styles.primaryCircle}
                    disabled={!hasDraft}
                    aria-label={pending ? copy.steer : copy.send}
                    title={pending ? copy.steer : copy.send}
                  >
                    <span aria-hidden="true">{pending ? "↳" : "↑"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className={styles.footerMeta}>
            <p className={styles.notice} id={`${ui}-hint`}>{copy.hint}</p>
            <p className={styles.privacyNote} id={`${ui}-privacy`}>{copy.privacy}</p>
          </div>
        </form>
      </div>
    </section>
  );
}
