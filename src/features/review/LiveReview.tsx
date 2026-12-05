"use client";

import { useState } from "react";
import type { Locale } from "@/features/shell/preferences";
import fixtures from "../../../public/evidence/598c1a8/text-cases.json";
import { reviewCopy, type ReviewCopy } from "./copy";
import { useReview, type Outcome, type ReviewEvent } from "./use-review";
import styles from "./LiveReview.module.css";

type Fixture = (typeof fixtures.cases)[number];
const source = "/evidence/598c1a8/text-cases.json";

function HistoryEntry({ event, locale, labels }: {
  event: ReviewEvent; locale: Locale; labels: ReviewCopy;
}) {
  const action = event.action;
  let title: string, detail: string;
  if (action.type === "propose") {
    title = [labels.proposed, action.disposition === "pay" ? labels.pay : labels.notPay].join(" · ");
    detail = action.evidence;
  } else if (action.type === "verify") {
    title = action.outcome === "accepted" ? labels.accepted : labels.revisionRequested;
    detail = action.note;
  } else {
    title = labels.steered;
    detail = action.note;
  }
  const at = new Date(event.recorded_at_ms);
  return <li>
    <p className={styles.eventMeta}>
      <span>{labels.revision} {event.revision}</span><span>{labels[event.actor]}</span>
      <time dateTime={at.toISOString()}>{new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "medium" }).format(at)}</time>
    </p>
    <strong>{title}</strong>
    {action.type === "verify" && <span className={styles.reference}> · {labels.proposed} #{action.proposal_revision}</span>}
    {detail && <p className={styles.eventText}>{detail}</p>}
    <details><summary>{labels.eventId}</summary><code>{event.event_id}</code></details>
  </li>;
}

function CaseReview({ fixture, locale }: { fixture: Fixture; locale: Locale }) {
  const labels = reviewCopy[locale];
  const work = useReview(fixture.id);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const proposal = work.events.findLast(event => event.action.type === "propose");
  const verified = proposal && work.events.some(event =>
    event.action.type === "verify" && event.action.proposal_revision === proposal.revision);
  const canVerify = proposal?.actor === "agent" && !verified;
  const active = work.ready && !work.busy && work.issue !== "expired" && work.issue !== "limit";
  const amount = new Intl.NumberFormat(locale, { style: "currency", currency: fixture.register.currency });

  async function submit(action: "proposal" | "note" | Outcome) {
    setSaved(false);
    const text = note.trim();
    let complete: boolean;
    if (action === "proposal") complete = await work.propose(locale);
    else if (action === "note") complete = await work.steer(text);
    else if (proposal) complete = await work.verify(action, text, proposal.revision);
    else return;
    if (complete && action !== "proposal") setNote(previous => previous.trim() === text ? "" : previous);
    setSaved(complete);
  }

  return <div className={styles.case}>
    <div className={styles.evidence}>
      <div><h3>{labels.page}</h3><p lang={fixture.language}>{fixture.page}</p></div>
      <div><h3>{labels.register}</h3>
        <dl>{[
          [labels.account, fixture.register.account],
          [labels.total, amount.format(fixture.register.order)],
          [labels.previousPayment, fixture.register.paid ? labels.yes : labels.no],
        ].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>
    <div className={styles.toolbar}>
      <span role="status" data-live={work.connection === "live"}>{labels[work.connection]}</span>
      <button type="button" onClick={work.refresh} disabled={work.busy}>{labels.refresh}</button>
    </div>
    {work.issue && <p role="alert" className={styles.error}>{labels[work.issue]}</p>}
    <div className={styles.controls}>
      <button type="button" className={styles.primary} onClick={() => void submit("proposal")} disabled={!active}>{labels.request}</button>
      <label>{labels.note}
        <textarea rows={2} maxLength={1000} value={note} onChange={event => { setSaved(false); setNote(event.target.value); }} />
      </label>
      <div className={styles.buttons}>
        <button type="button" disabled={!active || !note.trim()} onClick={() => void submit("note")}>{labels.send}</button>
        {canVerify && <>
          <button type="button" disabled={!active} onClick={() => void submit("accepted")}>{labels.accept}</button>
          <button type="button" disabled={!active} onClick={() => void submit("needs_revision")}>{labels.revise}</button>
        </>}
      </div>
      <output aria-live="polite">{work.busy ? labels.working : saved && !work.issue ? labels.saved : ""}</output>
    </div>
    <div className={styles.history}>
      <h3>{labels.history}</h3>
      {work.events.length
        ? <ol reversed>{work.events.slice().reverse().map(event =>
          <HistoryEntry key={event.event_id} event={event} labels={labels} locale={locale} />)}</ol>
        : work.ready && <p>{labels.empty}</p>}
    </div>
  </div>;
}

export default function LiveReview({ locale }: { locale: Locale }) {
  const labels = reviewCopy[locale];
  const [caseId, setCaseId] = useState("en-account");
  const selected = fixtures.cases.find(row => row.id === caseId)!;
  const [open, setOpen] = useState(false);
  return <details className={styles.panel} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><h2>{labels.title}</h2></summary>
    {open && <>
      <p>{labels.description}</p>
      <div className={styles.selector}>
        <label>{labels.caseLabel}
          <select value={caseId} onChange={event => setCaseId(event.target.value)}>
            {fixtures.cases.map(fixture => <option key={fixture.id} value={fixture.id}>{fixture.truth.number} · {fixture.language.toUpperCase()}</option>)}
          </select>
        </label>
        <a href={source}>{labels.source}</a>
      </div>
      <CaseReview key={selected.id} fixture={selected} locale={locale} />
    </>}
  </details>;
}
