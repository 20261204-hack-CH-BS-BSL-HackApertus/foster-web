"use client";

import { useState } from "react";
import type { Locale } from "@/features/shell/preferences";
import styles from "./deck.module.css";
import { FINE_TUNING_TECHNIQUES, fineTuningUiCopy } from "./finetuning-copy";

export const FINETUNING_INFOGRAPHIC_SRC = "/deck/llm-finetuning-15-techniques.jpg";

type FineTuningPanelProps = {
  locale: Locale;
  onClose: () => void;
};

export function FineTuningPanel({ locale, onClose }: FineTuningPanelProps) {
  const [tab, setTab] = useState<"matrix" | "infographic">("matrix");
  const copy = fineTuningUiCopy[locale];

  return (
    <section className={styles.fineTuningPanel} aria-labelledby="finetuning-panel-title">
      <div className={styles.fineTuningHeader}>
        <div className={styles.fineTuningIntro}>
          <h2 id="finetuning-panel-title" className={styles.fineTuningTitle}>
            {copy.panelTitle}
          </h2>
          <p className={styles.fineTuningSubtitle}>{copy.panelSubtitle}</p>
        </div>
        <div className={styles.fineTuningControls}>
          <div className={styles.videoTabs}>
            <button
              type="button"
              className={styles.videoTab}
              aria-pressed={tab === "matrix"}
              onClick={() => setTab("matrix")}
            >
              {copy.matrixTab}
            </button>
            <button
              type="button"
              className={styles.videoTab}
              aria-pressed={tab === "infographic"}
              onClick={() => setTab("infographic")}
            >
              {copy.infographicTab}
            </button>
          </div>
          <button
            type="button"
            className={styles.closePanel}
            onClick={onClose}
            aria-label={copy.closeButton}
            title={`${copy.closeButton} (Esc)`}
          >
            {copy.closeButton}
          </button>
        </div>
      </div>

      <div className={styles.fineTuningLegend}>
        <span className={styles.legendChip} data-kind="applied">
          <span className={styles.legendDot} aria-hidden="true" />
          {copy.fosterLegend}
        </span>
        <span className={styles.legendChip} data-kind="control">
          <span className={styles.legendDot} aria-hidden="true" />
          {copy.controlLegend}
        </span>
        <span className={styles.legendChip}>
          <strong className={styles.scopeTag}>{copy.frozenPrefix}</strong> {copy.frozenLegend}
        </span>
        <span className={styles.legendChip}>
          <strong className={styles.scopeTagTrain}>{copy.trainablePrefix}</strong> {copy.trainableLegend}
        </span>
      </div>

      {tab === "matrix" ? (
        <ul className={styles.techniqueGrid}>
          {FINE_TUNING_TECHNIQUES.map((tech) => (
            <li
              key={tech.id}
              className={styles.techniqueCard}
              data-status={tech.fosterStatus}
            >
              <div className={styles.techniqueTop}>
                <strong className={styles.techniqueName}>{tech.name}</strong>
                <span className={styles.categoryBadge} data-category={tech.category}>
                  {tech.category}
                </span>
              </div>
              <div className={styles.scopeRow}>
                <span>
                  <span className={styles.scopeTag}>{copy.frozenPrefix}</span> {tech.frozen}
                </span>
                <span>
                  <span className={styles.scopeTagTrain}>{copy.trainablePrefix}</span> {tech.trainable}
                </span>
              </div>
              <p className={styles.techniqueDesc}>{tech.mechanism[locale]}</p>
              {tech.fosterNote && (
                <div className={styles.fosterBadge} data-status={tech.fosterStatus}>
                  {tech.fosterNote[locale]}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <figure className={styles.infographicFrame}>
          {/* biome-ignore lint/performance/noImgElement: static presentation infographic in standalone deck */}
          <img
            src={FINETUNING_INFOGRAPHIC_SRC}
            alt={copy.imageAlt}
            className={styles.infographicImg}
          />
          <figcaption className={styles.visualCaption}>{copy.imageCaption}</figcaption>
        </figure>
      )}
    </section>
  );
}
