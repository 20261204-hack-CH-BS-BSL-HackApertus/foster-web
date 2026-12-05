"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { chatCopy } from "./chat-copy";
import { runChat } from "./client-transport";
import EvidenceCard from "./EvidenceCard";
import type { ChatEvent, ChatMessage, Evidence, Locale } from "./protocol";
import VoiceControls from "./VoiceControls";
import styles from "./ChatPanel.module.css";

type Trace = Extract<ChatEvent, { type: "trace" }>;
type ErrorKey = "unavailable" | "timeout" | "empty" | "malformed" | "unauthorized" | "limited" | "offline";
type Turn = {
  id: number; question: string; answer: string; cards: Evidence[]; traces: Trace[];
  status: "pending" | "complete" | "stopped" | "error"; error?: ErrorKey;
};
const caseIds = ["en-match", "en-account", "de-match", "de-paid", "fr-match", "fr-total", "it-match", "it-absent"];
const commands = ["dataset", "benchmark", "cases"] as const;
const maxInput = 1800;

function history(turns: Turn[], question: string): ChatMessage[] {
  // Keep completed pairs intact and prioritize the newest question within the API budget.
  const result: ChatMessage[] = [{ role: "user", content: question }];
  let length = question.length;
  for (const turn of turns.slice().reverse()) {
    const previous = turn.question;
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
    case "trace": return { ...turn, traces: [...turn.traces, event] };
    case "evidence": return { ...turn, cards: [...turn.cards.filter(card => card.id !== event.evidence.id), event.evidence] };
    case "text": return { ...turn, answer: turn.answer + event.text };
    case "error": return event.code === "cancelled" ? { ...turn, status: "stopped" } : { ...turn, status: "error", error: errorKey(event.code) };
    case "done": return { ...turn, status: "complete" };
  }
}

export default function ChatPanel({ locale }: { locale: Locale }) {
  const copy = chatCopy[locale];
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [interim, setInterim] = useState("");
  const [choice, setChoice] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const active = useRef<{ id: number; controller: AbortController } | null>(null);
  const nextId = useRef(0);
  const ui = useId();
  const pending = turns.some(turn => turn.status === "pending");
  const latestAnswer = turns.slice().reverse().find(turn => turn.status === "complete" && turn.answer)?.answer ?? "";
  const token = !dismissed && draft.slice(0, cursor).match(/(?:^|\s)([@/][a-z-]*)$/i)?.[1];
  const choices = !token ? [] : (token[0] === "/" ? commands.map(value => `/${value}`) : caseIds.map(value => `@${value}`)).filter(value => value.startsWith(token.toLowerCase()));
  const index = Math.min(choice, Math.max(0, choices.length - 1));
  useEffect(() => () => { const run = active.current; active.current = null; run?.controller.abort(); }, []);

  function update(id: number, change: (turn: Turn) => Turn) {
    setTurns(previous => previous.map(turn => turn.id === id ? change(turn) : turn));
  }
  function stop() {
    const run = active.current;
    if (!run) return;
    active.current = null;
    run.controller.abort();
    update(run.id, turn => turn.status === "pending" ? { ...turn, status: "stopped" } : turn);
  }
  async function send() {
    const question = draft.trim();
    if (!question || question.length > maxInput) return;
    stop();
    const id = ++nextId.current;
    const controller = new AbortController();
    active.current = { id, controller };
    setTurns(previous => [...previous, { id, question, answer: "", cards: [], traces: [], status: "pending" }]);
    setDraft(""); setCursor(0); setDismissed(false); setInterim("");
    try {
      await runChat({ locale, messages: history(turns, question) }, controller.signal, event => {
        if (active.current?.id === id) update(id, turn => receive(turn, event));
      });
      if (active.current?.id === id) update(id, turn => turn.status === "pending" ? { ...turn, status: "error", error: "offline" } : turn);
    } catch (error) {
      if (!controller.signal.aborted && active.current?.id === id) update(id, turn => ({ ...turn, status: "error", error: errorKey(error instanceof Error ? error.message : "") }));
    } finally {
      if (active.current?.id === id) active.current = null;
    }
  }
  function insert(text: string, replaceToken = false) {
    const field = input.current;
    if (!field) return;
    const start = replaceToken && token ? cursor - token.length : field.selectionStart;
    const end = replaceToken ? cursor : field.selectionEnd;
    const before = draft.slice(0, start);
    const addition = `${before && !/\s$/.test(before) ? " " : ""}${text} `;
    if (draft.length - (end - start) + addition.length > maxInput) return;
    setDraft(before + addition + draft.slice(end));
    const position = before.length + addition.length;
    setChoice(0); setCursor(position); setDismissed(false);
    requestAnimationFrame(() => { field.focus(); field.setSelectionRange(position, position); });
  }
  function keys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (choices.length) {
      if (event.key === "Escape") { event.preventDefault(); setDismissed(true); return; }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault(); setChoice((index + (event.key === "ArrowDown" ? 1 : choices.length - 1)) % choices.length); return;
      }
      if ((event.key === "Enter" && !event.shiftKey) || (event.key === "Tab" && !event.shiftKey)) {
        event.preventDefault(); insert(choices[index], true); return;
      }
    }
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); }
  }
  const appendSpeech = useCallback((text: string) => {
    setDraft(value => `${value}${value && !/\s$/.test(value) ? " " : ""}${text}`.slice(0, maxInput));
    setInterim(""); setDismissed(true);
    input.current?.focus();
  }, []);
  return <section className={styles.panel} aria-labelledby={`${ui}-title`}>
    <h1 id={`${ui}-title`} className={styles.title}>{copy.title}</h1>
    {!turns.length && <div className={styles.shortcuts}>{commands.map(command => <button type="button" key={command} className={styles.chip} title={`/${command}`} onClick={() => insert(`/${command}`)}>{copy[command]}</button>)}</div>}
    <div className={styles.thread}>{turns.map(turn => <article key={turn.id} className={styles.turn}>
      <p className={styles.question}><span className={styles.speaker}>{copy.you}</span>{turn.question}</p>
      <div className={styles.response}>
        <span className={styles.speaker}>Foster</span>
        {turn.cards.map(card => <EvidenceCard key={card.id} evidence={card} locale={locale} />)}
        {turn.answer && <p className={styles.answer}>{turn.answer}</p>}
        {turn.traces.length > 0 && <details className={styles.trace}><summary>{copy.trace} ({turn.traces.length})</summary><ol className={styles.traceList}>{turn.traces.map((trace, i) => <li key={`${trace.at}-${i}`}><time className={styles.timing} dateTime={trace.at}>{new Date(trace.at).toLocaleTimeString(locale)}</time> · {copy[trace.step]} · {copy[trace.state]}</li>)}</ol></details>}
        <div role="status" aria-live="polite">
          {turn.status === "pending" && <p className={styles.indicator}>{copy.waiting}</p>}
          {turn.status === "stopped" && <p className={styles.notice}>{copy.cancelled}</p>}
          {turn.error && <p className={styles.error}>{turn.answer && `${copy.partial}. `}{copy[turn.error]} {turn.error === "unauthorized" && <a href="/">{copy.relogin}</a>}</p>}
        </div>
      </div>
    </article>)}</div>
    <form className={styles.composer} onSubmit={event => { event.preventDefault(); void send(); }}>
      <label htmlFor={`${ui}-text`} className={styles.speaker}>{copy.title}</label>
      <textarea id={`${ui}-text`} className={styles.field} ref={input} value={draft} rows={3} maxLength={maxInput} placeholder={copy.placeholder} aria-describedby={`${ui}-hint ${ui}-privacy`} aria-autocomplete="list" aria-controls={choices.length ? `${ui}-menu` : undefined} aria-activedescendant={choices.length ? `${ui}-choice-${index}` : undefined} onChange={event => { setDraft(event.target.value); setCursor(event.target.selectionStart); setDismissed(false); setChoice(0); }} onSelect={event => setCursor(event.currentTarget.selectionStart)} onKeyDown={keys} />
      {choices.length > 0 && <ul className={styles.menu} id={`${ui}-menu`} role="listbox" aria-label={copy.suggestions}>{choices.map((value, i) => <li key={value} role="presentation"><button role="option" aria-selected={i === index} id={`${ui}-choice-${i}`} type="button" className={`${styles.option} ${i === index ? styles.activeOption : ""}`} onClick={() => insert(value, true)}>{value}{value.startsWith("/") ? ` · ${copy[value.slice(1) as typeof commands[number]]}` : ""}</button></li>)}</ul>}
      <p className={styles.notice} id={`${ui}-hint`}>{copy.hint}</p>
      {interim && <p className={styles.interim}>{copy.interim} · {interim}</p>}
      <VoiceControls locale={locale} onTranscript={appendSpeech} onInterim={setInterim} answer={latestAnswer} />
      <p className={styles.notice} id={`${ui}-privacy`}>{copy.privacy}</p>
      <div className={styles.actions}><button type="submit" className={styles.send} disabled={!draft.trim()}>{pending ? copy.steer : copy.send}</button>{pending && <button type="button" className={styles.stop} onClick={stop}>{copy.stop}</button>}</div>
    </form>
  </section>;
}
