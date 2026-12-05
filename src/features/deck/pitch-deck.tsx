"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePreferences } from "@/features/shell/preferences";
import { englishDeck } from "./content";
import { localizedDecks } from "./translations";
import { kaggleResults, waveProvenanceUrl } from "../dashboard/kaggle-results";
import { currentResultSlide } from "./result-slide";
import styles from "./deck.module.css";

const sponsorBrief = "https://github.com/HackApertus/basel-artificialy/blob/78fedf6778571e2060b3d35bcb26f5ce3eb8d0e4/challenge_description.md";
const evidenceRoot = "/deck/202612051000/evidence";
const sources = [sponsorBrief, evidenceRoot + "?experiment=dataset", evidenceRoot + "?experiment=decisions", "/evidence/organizer-pdf/score.json", "/evidence/kaggle/public-score.json"];
const slideCount = englishDeck.slides.length;

function readSlide() {
  const match = /^#slide-([1-9][0-9]*)$/.exec(window.location.hash);
  if (!match) return 0;
  const index = Number(match[1]) - 1;
  return index < slideCount ? index : 0;
}

function observeSlide(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

function activate(index: number) {
  if (index >= 0 && index < slideCount) {
    window.location.hash = "slide-" + (index + 1);
  }
}

export function PitchDeck() {
  const { locale } = usePreferences();
  const { slides: archivedSlides, controls } = locale === "en" ? englishDeck : localizedDecks[locale];
  const current = currentResultSlide(locale, kaggleResults);
  const resultSource = current?.waveProvenance ? waveProvenanceUrl : "/evidence/kaggle/submissions.json";
  const slides = current ? [...archivedSlides.slice(0, -1), current] : archivedSlides;
  const index = useSyncExternalStore(observeSlide, readSlide, () => 0);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing || event.defaultPrevented) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable=true], [role=slider]")) return;
      const destinations: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: slideCount - 1 };
      const next = destinations[event.key];
      if (next !== undefined) {
        event.preventDefault();
        activate(next);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index]);

  return (
    <main id="main" className={styles.deck} lang={locale}>
      <header className={styles.bar}>
        <span className={styles.event}>HackApertus Basel <span>·</span> Artificialy</span>
        <a href="/demo/foster-demo.mp4" className={styles.demo}>{controls.demo}</a>
        <button className={styles.print} type="button" onClick={() => window.print()}>{controls.print}</button>
      </header>
      <div className={styles.stage}
        onTouchStart={(event) => {
          if (event.touches.length !== 1) { start.current = null; return; }
          const touch = event.touches[0];
          start.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={(event) => {
          const first = start.current;
          start.current = null;
          const last = event.changedTouches[0];
          if (!first || !last || event.touches.length > 0) return;
          const dx = last.clientX - first.x;
          if (Math.abs(dx) > 64 && Math.abs(dx) > 2 * Math.abs(last.clientY - first.y)) activate(index + (dx < 0 ? 1 : -1));
        }}>
        <div className={styles.live} aria-live="polite" aria-atomic="true">{controls.slide} {index + 1} / {slideCount}. {slides[index].title}</div>
        {slides.map((slide, i) => (
          <article className={styles.slide} key={slide.short} data-active={index === i} aria-labelledby={"pitch-title-" + i}>
            <div className={styles.eyebrow}><span aria-hidden="true" />{slide.short}</div>
            <h1 id={"pitch-title-" + i}>{slide.title}</h1>
            <p className={styles.intro}>{slide.body}</p>
            <dl className={styles.metrics}>{slide.items.map((item) => (
              <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
            ))}</dl>
            <footer className={styles.note}>
              <p>{slide.note}</p>
              <a href={current && i === slideCount - 1 ? resultSource : sources[i]} target="_blank" rel="noopener noreferrer">{controls.source}<span aria-hidden="true"> ↗</span></a>
            </footer>
          </article>
        ))}
      </div>
      <nav className={styles.navigation} aria-label={controls.contents}>
        <ol className={styles.steps}>{slides.map((slide, i) => (
          <li key={slide.short}><a href={"#slide-" + (i + 1)} aria-current={index === i ? "step" : undefined} aria-label={controls.slide + " " + (i + 1) + " · " + slide.short} title={slide.short}><span>{i + 1}</span></a></li>
        ))}</ol>
        <div className={styles.buttons}>
          <button type="button" disabled={index === 0} onClick={() => activate(index - 1)} aria-label={controls.previous} title={controls.previous}><span aria-hidden="true">←</span></button>
          {index + 1 === slideCount ?
            <Link className={styles.final} href="/workspace">{controls.openWorkspace}<span aria-hidden="true"> →</span></Link> :
            <button className={styles.forward} type="button" onClick={() => activate(index + 1)}>{controls.next}<span aria-hidden="true"> →</span></button>}
        </div>
      </nav>
    </main>
  );
}
