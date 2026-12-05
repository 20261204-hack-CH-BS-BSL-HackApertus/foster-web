"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { GenUiDescriptor } from "./gen-ui";
import styles from "./GenUiCard.module.css";

export default function GenUiCard({ descriptor, preparedLabel }: { descriptor: GenUiDescriptor; preparedLabel: string }) {
  const uid = useId();
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(0);
  const activeCase = descriptor.cases?.[selectedCaseIndex];

  const renderWaveChart = () => {
    const waves = descriptor.waves;
    if (!waves?.length) return null;
    const headings = descriptor.waveHeadings ?? {
      ref: "Ref", wave: "Wave", public: "Public", private: "Private", checksum: "Team CSV SHA-256",
      official: "On time", practice: "Late practice",
    };
    const width = 560;
    const height = 148;
    const padX = 28;
    const padY = 20;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;
    const xAt = (index: number) => padX + (index / Math.max(1, waves.length - 1)) * plotW;
    const yAt = (score: number) => padY + (1 - (score - 0.25) / 0.78) * plotH;
    const practiceStart = waves.findIndex((w) => !w.official);
    const cutoff = practiceStart < 0 ? waves.length : practiceStart;
    const deadlineX = practiceStart > 0 ? (xAt(practiceStart - 1) + xAt(practiceStart)) / 2 : null;
    const scorePath = (score: "publicScore" | "privateScore", start: number, end: number) =>
      waves.slice(start, end).map((w, i) => `${i === 0 ? "M" : "L"}${xAt(start + i).toFixed(1)},${yAt(w[score]).toFixed(1)}`).join(" ");

    return (
      <div className={styles.waveWrap}>
        <svg role="img" aria-labelledby={`${uid}-wave-title`} viewBox={`0 0 ${width} ${height}`} className={styles.waveSvg}>
          <title id={`${uid}-wave-title`}>{descriptor.title}</title>
          <line x1={padX} y1={yAt(0.85627)} x2={width - padX} y2={yAt(0.85627)} className={styles.gridLine} />
          <line x1={padX} y1={yAt(0.5)} x2={width - padX} y2={yAt(0.5)} className={styles.gridLine} />
          {deadlineX !== null && (
            <>
              <line x1={deadlineX} y1={10} x2={deadlineX} y2={height - 14} className={styles.deadlineLine} />
              <text x={deadlineX - 6} y={16} textAnchor="end" className={styles.deadlineLabel}>13:30 UTC</text>
            </>
          )}
          <path d={scorePath("privateScore", 0, cutoff)} className={styles.privStroke} />
          <path d={scorePath("privateScore", cutoff, waves.length)} className={styles.privStroke} />
          <path d={scorePath("publicScore", 0, cutoff)} className={styles.pubStroke} />
          <path d={scorePath("publicScore", cutoff, waves.length)} className={styles.lateStroke} />
          {waves.map((point, index) => (
            <g key={point.ref}>
              <circle
                cx={xAt(index)}
                cy={yAt(point.publicScore)}
                r={point.ref === "59392959" ? 5 : 3.5}
                className={point.official ? styles.pubDot : styles.lateDot}
              />
              {(index === 0 || point.ref === "59392959" || index === waves.length - 1) && (
                <text
                  x={xAt(index)}
                  y={yAt(point.publicScore) - 8}
                  textAnchor={index === 0 ? "start" : index === waves.length - 1 ? "end" : "middle"}
                  className={styles.dotLabel}
                >
                  {point.publicScore.toFixed(5)}
                </text>
              )}
            </g>
          ))}
        </svg>
        <section aria-label={descriptor.title} className={styles.tableRegion}>
          <table className={styles.waveTable}>
            <thead>
              <tr>
                <th scope="col">{headings.ref}</th>
                <th scope="col">{headings.wave}</th>
                <th scope="col">{headings.public}</th>
                <th scope="col">{headings.private}</th>
                <th scope="col">{headings.checksum}</th>
              </tr>
            </thead>
            <tbody>
              {waves.map((row) => (
                <tr key={row.ref} data-official={row.official ? "true" : "false"}>
                  <th scope="row">#{row.ref}</th>
                  <td>{row.label} · {row.official ? headings.official : headings.practice}</td>
                  <td className={styles.num}>{row.publicScore.toFixed(5)}</td>
                  <td className={styles.num}>{row.privateScore.toFixed(5)}</td>
                  <td className={styles.mono}>{row.shaShort ? `${row.shaShort}…` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    );
  };

  return (
    <section className={styles.widget} aria-labelledby={`${uid}-heading`} data-source="prepared">
      <header className={styles.head}>
        <span className={styles.eyebrow}>{preparedLabel} · {descriptor.eyebrow}</span>
        <h3 id={`${uid}-heading`} className={styles.heading}>{descriptor.title}</h3>
        <p className={styles.summary}>{descriptor.summary}</p>
      </header>

      {descriptor.formulaBlock && (
        <pre className={styles.formulaBox}><code>{descriptor.formulaBlock}</code></pre>
      )}

      <dl className={styles.metrics}>
        {descriptor.metrics.map((metric) => (
          <div key={metric.label} className={styles.metricCard} data-tone={metric.tone ?? "neutral"}>
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
            {metric.sub && <span className={styles.metricSub}>{metric.sub}</span>}
          </div>
        ))}
      </dl>

      {renderWaveChart()}

      {descriptor.bars && (
        <ul className={styles.bars}>
          {descriptor.bars.map((bar) => (
            <li key={bar.label} className={styles.barRow}>
              <div className={styles.barMeta}>
                <span className={styles.barTitle}>{bar.label}</span>
                <strong className={styles.barScore}>{bar.scoreLabel}</strong>
              </div>
              <div className={styles.barTrack} aria-hidden="true">
                <span
                  className={styles.barFill}
                  data-tone={bar.tone}
                  style={{ inlineSize: `${Math.max(6, Math.round(bar.ratio * 100))}%` }}
                />
              </div>
              <small className={styles.barDetail}>{bar.detail}</small>
            </li>
          ))}
        </ul>
      )}

      {descriptor.cases && activeCase && (
        <div className={styles.caseExplorer}>
          <fieldset className={styles.caseTabs} aria-label={descriptor.title}>
            {descriptor.cases.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={idx === selectedCaseIndex}
                className={styles.caseTab}
                onClick={() => setSelectedCaseIndex(idx)}
              >
                <span>{item.invoiceNo}</span>
                <b data-disposition={item.disposition}>{item.disposition}</b>
              </button>
            ))}
          </fieldset>
          <div className={styles.caseDetail}>
            <div className={styles.caseBanner} data-disposition={activeCase.disposition}>
              <div>
                <strong>{activeCase.supplier}</strong>
                <span> · {activeCase.total}</span>
              </div>
              <span className={styles.dispositionBadge} data-disposition={activeCase.disposition}>
                {activeCase.disposition}
              </span>
            </div>
            <p className={styles.ruleNote}>{activeCase.ruleSummary}</p>
            <div className={styles.fieldRows}>
              {activeCase.fields.map((f) => (
                <div key={f.field} className={styles.fieldItem}>
                  <div>
                    <code className={styles.fieldName}>{f.field}</code>
                    <span className={styles.fieldBbox}>{f.bbox}</span>
                  </div>
                  <div className={styles.fieldRight}>
                    <span className={styles.fieldVal}>{f.value}</span>
                    <span className={styles.certainty} data-certainty={f.certainty.split(" ")[0]}>{f.certainty}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className={styles.links}>
        {descriptor.links.map((link) => (
          link.external ? (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={styles.linkPill}>
              {link.label} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link key={link.href} href={link.href} className={styles.linkPill}>
              {link.label} <span aria-hidden="true">→</span>
            </Link>
          )
        ))}
      </footer>
    </section>
  );
}
