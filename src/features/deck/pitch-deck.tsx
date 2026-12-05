"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePreferences } from "@/features/shell/preferences";
import { kaggleResults, waveProvenance, waveProvenanceUrl } from "../dashboard/kaggle-results";
import { englishDeck } from "./content";
import styles from "./deck.module.css";
import { FineTuningPanel } from "./FineTuningPanel";
import { fineTuningUiCopy } from "./finetuning-copy";
import { currentResultSlide } from "./result-slide";
import { SlideVisual } from "./SlideVisual";
import { localizedDecks } from "./translations";

export const VIMEO_EMBED_URL = "https://player.vimeo.com/video/1252913348?dnt=1&title=0&byline=0&portrait=0";
export const VIMEO_CANONICAL_URL = "https://vimeo.com/1252913348";
export const LOCAL_DEMO_URL = "/demo/foster-demo.mp4";

const sponsorBrief = "https://github.com/HackApertus/basel-artificialy/blob/78fedf6778571e2060b3d35bcb26f5ce3eb8d0e4/challenge_description.md";
const evidenceRoot = "/deck/202612051000/evidence";
const sources = [
  sponsorBrief,
  `${evidenceRoot}?experiment=dataset`,
  `${evidenceRoot}?experiment=decisions`,
  "/evidence/organizer-pdf/score.json",
  waveProvenance.archived_standings_url,
];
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

function readFullscreen() {
  return typeof document !== "undefined" && document.fullscreenElement !== null;
}

function observeFullscreen(change: () => void) {
  document.addEventListener("fullscreenchange", change);
  return () => document.removeEventListener("fullscreenchange", change);
}

function activate(index: number) {
  if (index >= 0 && index < slideCount) {
    window.location.hash = `slide-${index + 1}`;
  }
}

async function toggleDocumentFullscreen() {
  if (typeof document === "undefined") return;
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (typeof document.documentElement.requestFullscreen === "function") {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // Fullscreen requests can reject when disallowed by browser policy.
  }
}

export function PitchDeck() {
  const { locale } = usePreferences();
  const { slides: deckSlides, controls, visuals } = locale === "en" ? englishDeck : localizedDecks[locale];
  const current = currentResultSlide(locale, kaggleResults, waveProvenance.competition_close_utc);
  const slides = current ? [...deckSlides.slice(0, -1), current] : deckSlides;
  const index = useSyncExternalStore(observeSlide, readSlide, () => 0);
  const isFullscreen = useSyncExternalStore(observeFullscreen, readFullscreen, () => false);
  const [slide1VideoOpen, setSlide1VideoOpen] = useState(true);
  const [pinnedVideoOpen, setPinnedVideoOpen] = useState(false);
  const [fineTuningOpen, setFineTuningOpen] = useState(false);
  const [videoSource, setVideoSource] = useState<"vimeo" | "local">("vimeo");
  const [captionTrackUrl, setCaptionTrackUrl] = useState<string | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  const ftCopy = fineTuningUiCopy[locale];
  const openingCaption = slides[0].body;
  const controlsCaption = slides[3].body;
  const resultCaption = current
    ? [current.title, ...current.items.map(item => `${item.label} ${item.value}`)].join(". ")
    : slides[4].title;

  useEffect(() => {
    if (videoSource !== "local") return;
    const vtt = [
      "WEBVTT",
      "",
      "00:00.000 --> 00:20.000",
      openingCaption,
      "",
      "00:20.000 --> 00:40.000",
      controlsCaption,
      "",
      "00:40.000 --> 01:05.000",
      resultCaption,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
    setCaptionTrackUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [videoSource, openingCaption, controlsCaption, resultCaption]);

  const isVideoOpen = index === 0 ? slide1VideoOpen : pinnedVideoOpen;
  const fullscreenLabel = isFullscreen ? controls.exitFullscreen : controls.enterFullscreen;

  function handleVideoToggle() {
    if (index === 0) {
      const nextOpen = !slide1VideoOpen;
      setSlide1VideoOpen(nextOpen);
      if (!nextOpen) setPinnedVideoOpen(false);
    } else {
      setPinnedVideoOpen((open) => !open);
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.defaultPrevented) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable=true], [role=slider]")) return;

      if (event.key === "Escape" && fineTuningOpen) {
        event.preventDefault();
        setFineTuningOpen(false);
        return;
      }

      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        void toggleDocumentFullscreen();
        return;
      }

      if (event.shiftKey) return;
      const destinations: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: slideCount - 1 };
      const next = destinations[event.key];
      if (next !== undefined) {
        event.preventDefault();
        activate(next);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, fineTuningOpen]);

  return (
    <main id="main" className={styles.deck} lang={locale}>
      <header className={styles.bar}>
        <span className={styles.event}>HackApertus Basel <span>·</span> Artificialy</span>
        <div className={styles.headerActions}>
          <button
            className={styles.methodsToggle}
            type="button"
            aria-pressed={fineTuningOpen}
            aria-label={ftCopy.headerButton}
            title={ftCopy.headerButton}
            onClick={() => setFineTuningOpen((open) => !open)}
          >
            <svg className={styles.buttonIcon} aria-hidden="true" viewBox="0 0 20 20">
              <rect x="2.5" y="3" width="6" height="6" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <rect x="11.5" y="3" width="6" height="6" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <rect x="2.5" y="11" width="6" height="6" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <rect x="11.5" y="11" width="6" height="6" rx="1.2" fill="currentColor" />
            </svg>
            <span>{ftCopy.headerButton}</span>
          </button>
          <button
            className={styles.videoToggle}
            type="button"
            aria-pressed={isVideoOpen}
            aria-label={controls.demo}
            title={controls.demo}
            onClick={handleVideoToggle}
          >
            <svg className={styles.buttonIcon} aria-hidden="true" viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M8.4 7.1L13.4 10L8.4 12.9V7.1Z" fill="currentColor" />
            </svg>
            <span>{controls.demo}</span>
          </button>
          <button
            className={styles.fullscreen}
            type="button"
            aria-pressed={isFullscreen}
            aria-label={fullscreenLabel}
            title={`${fullscreenLabel} (F)`}
            onClick={() => { void toggleDocumentFullscreen(); }}
          >
            <svg className={styles.buttonIcon} aria-hidden="true" viewBox="0 0 20 20">
              {isFullscreen ? (
                <path
                  d="M7.5 3.5V7.5H3.5M12.5 3.5V7.5H16.5M16.5 12.5H12.5V16.5M3.5 12.5H7.5V16.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M3.5 7.5V3.5H7.5M12.5 3.5H16.5V7.5M16.5 12.5V16.5H12.5M7.5 16.5H3.5V12.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
            <span>{fullscreenLabel}</span>
          </button>
          <button className={styles.print} type="button" onClick={() => window.print()} title={controls.print}>
            {controls.print}
          </button>
        </div>
      </header>
      <div
        className={styles.stage}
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
        }}
      >
        <div className={styles.live} aria-live="polite" aria-atomic="true">
          {controls.slide} {index + 1} / {slideCount}. {slides[index].title}
        </div>
        {fineTuningOpen && (
          <FineTuningPanel locale={locale} onClose={() => setFineTuningOpen(false)} />
        )}
        {slides.map((slide, i) => {
          const active = index === i;
          const attributed = i === slideCount - 1 && current?.waveProvenance ? current : null;
          return (
            <article className={styles.slide} key={slide.short} data-active={active} aria-labelledby={`pitch-title-${i}`}>
              <div className={styles.narrative}>
                <div className={styles.eyebrow}><span aria-hidden="true" />{slide.short}</div>
                <h1 id={`pitch-title-${i}`}>{slide.title}</h1>
                <p className={styles.intro}>{slide.body}</p>
                <dl className={styles.metrics}>
                  {slide.items.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
                {i === 2 && (
                  <div className={styles.slideCallout}>
                    <button
                      type="button"
                      className={styles.slideMethodsBtn}
                      aria-pressed={fineTuningOpen}
                      onClick={() => setFineTuningOpen((open) => !open)}
                    >
                      <span>{ftCopy.slide3Trigger}</span>
                      <span aria-hidden="true">{fineTuningOpen ? "↑" : "↗"}</span>
                    </button>
                  </div>
                )}
                <footer className={styles.note}>
                  <p>{slide.note}</p>
                  {attributed && (
                    <a href={waveProvenanceUrl} target="_blank" rel="noopener noreferrer">
                      {attributed.sourceLabels.method}<span aria-hidden="true"> ↗</span>
                    </a>
                  )}
                  <a href={sources[i]} target="_blank" rel="noopener noreferrer">
                    {attributed ? attributed.sourceLabels.standings : controls.source}<span aria-hidden="true"> ↗</span>
                  </a>
                </footer>
              </div>

              <div className={styles.visualColumn}>
                {active && isVideoOpen && (
                  <aside className={styles.videoCard} aria-label={controls.videoHeading}>
                    <div className={styles.videoHeader}>
                      <div className={styles.videoTabs}>
                        <button
                          type="button"
                          className={styles.videoTab}
                          aria-pressed={videoSource === "vimeo"}
                          onClick={() => setVideoSource("vimeo")}
                        >
                          {controls.vimeoTab}
                        </button>
                        <button
                          type="button"
                          className={styles.videoTab}
                          aria-pressed={videoSource === "local"}
                          onClick={() => setVideoSource("local")}
                        >
                          {controls.localTab}
                        </button>
                      </div>
                      <a
                        className={styles.vimeoLink}
                        href={VIMEO_CANONICAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={controls.openVimeoTitle}
                      >
                        vimeo.com/1252913348<span aria-hidden="true"> ↗</span>
                      </a>
                    </div>
                    <div className={styles.videoFrame}>
                      {videoSource === "vimeo" ? (
                        <iframe
                          className={styles.videoMedia}
                          src={VIMEO_EMBED_URL}
                          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                          allowFullScreen
                          title={controls.vimeoTitle}
                          loading="lazy"
                        />
                      ) : (
                        <video
                          className={styles.videoMedia}
                          src={LOCAL_DEMO_URL}
                          controls
                          preload="metadata"
                          aria-label={controls.localVideoTitle}
                        >
                          <track
                            kind="captions"
                            src={captionTrackUrl}
                            srcLang={locale}
                            label={controls.localVideoTitle}
                            default
                          />
                        </video>
                      )}
                    </div>
                  </aside>
                )}
                <SlideVisual slideIndex={i} visuals={visuals} />
              </div>
            </article>
          );
        })}
      </div>
      <nav className={styles.navigation} aria-label={controls.contents}>
        <ol className={styles.steps}>
          {slides.map((slide, i) => (
            <li key={slide.short}>
              <a
                href={`#slide-${i + 1}`}
                aria-current={index === i ? "step" : undefined}
                aria-label={`${controls.slide} ${i + 1} · ${slide.short}`}
                title={slide.short}
              >
                <span>{i + 1}</span>
              </a>
            </li>
          ))}
        </ol>
        <div className={styles.buttons}>
          <button type="button" disabled={index === 0} onClick={() => activate(index - 1)} aria-label={controls.previous} title={controls.previous}>
            <span aria-hidden="true">←</span>
          </button>
          {index + 1 === slideCount ? (
            <Link className={styles.final} href="/workspace">{controls.openWorkspace}<span aria-hidden="true"> →</span></Link>
          ) : (
            <button className={styles.forward} type="button" onClick={() => activate(index + 1)}>
              {controls.next}<span aria-hidden="true"> →</span>
            </button>
          )}
        </div>
      </nav>
    </main>
  );
}
