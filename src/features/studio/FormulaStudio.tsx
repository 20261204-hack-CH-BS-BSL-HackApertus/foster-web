"use client";

import { useState } from "react";
import type { Locale } from "@/features/shell/preferences";
import {
  type AdaptationId,
  type BackboneId,
  DECISION_BENCHMARK,
  evaluateFormulaState,
  formulaStudioCopy,
  INFRASTRUCTURE_LAYERS,
  KAGGLE_TRAJECTORY,
  PARADIGM_CARDS,
  type VetoLayerId,
} from "./formula-engine";
import styles from "./FormulaStudio.module.css";

const BACKBONES: Array<{ id: BackboneId; label: string }> = [
  { id: "apertus-8b", label: "Apertus v1.5 8B" },
  { id: "apertus-70b", label: "Apertus v1.5 70B" },
  { id: "dual-sovereign", label: "Dual Sovereign (8B + 70B)" },
];

const ADAPTATIONS: Array<{ id: AdaptationId; label: string }> = [
  { id: "zero-shot", label: "Base Zero-Shot" },
  { id: "r01-r28", label: "Focused OCR + R01–R28 Repairs" },
  { id: "foster-one", label: "Foster-One Residual Head (4,097p BF16)" },
  { id: "h200-xielu-lora", label: "H200 BF16 6-Module xIELU LoRA (r=32, α=64)" },
  { id: "t4-nf4-qlora", label: "Tesla T4 NF4 QLoRA (Negative Control)" },
];

const VETO_LAYERS: Array<{ id: VetoLayerId; label: string }> = [
  { id: "unchecked", label: "Unchecked LLM Output" },
  { id: "wave1-uncalibrated", label: "Uncalibrated 14-Veto (Wave 1)" },
  { id: "wave3-calibrated", label: "Calibrated CH-VAT + Elsinore SQLite + INV (Wave 3)" },
];

export function FormulaStudio({ locale }: { locale: Locale }) {
  const t = formulaStudioCopy[locale];
  const [backbone, setBackbone] = useState<BackboneId>("dual-sovereign");
  const [adaptation, setAdaptation] = useState<AdaptationId>("r01-r28");
  const [veto, setVeto] = useState<VetoLayerId>("wave3-calibrated");

  const state = evaluateFormulaState(backbone, adaptation, veto);

  return (
    <section className={styles.studio} aria-labelledby="formula-studio-heading">
      <div>
        <p className={styles.eyebrow}>{t.eyebrow}</p>
        <h2 id="formula-studio-heading" className={styles.title}>
          {t.title}
        </h2>
        <p className={styles.subtitle}>{t.subtitle}</p>
      </div>

      {/* Interactive 3-Axis Formula Composer */}
      <div className={styles.composerGrid}>
        <fieldset className={styles.selectorGroup} aria-label={t.backboneLabel}>
          <p className={styles.groupLabel}>{t.backboneLabel}</p>
          {BACKBONES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.optBtn}
              aria-pressed={backbone === item.id}
              onClick={() => setBackbone(item.id)}
            >
              {item.label}
            </button>
          ))}
        </fieldset>

        <fieldset className={styles.selectorGroup} aria-label={t.adaptationLabel}>
          <p className={styles.groupLabel}>{t.adaptationLabel}</p>
          {ADAPTATIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.optBtn}
              aria-pressed={adaptation === item.id}
              onClick={() => setAdaptation(item.id)}
            >
              {item.label}
            </button>
          ))}
        </fieldset>

        <fieldset className={styles.selectorGroup} aria-label={t.vetoLabel}>
          <p className={styles.groupLabel}>{t.vetoLabel}</p>
          {VETO_LAYERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.optBtn}
              aria-pressed={veto === item.id}
              onClick={() => setVeto(item.id)}
            >
              {item.label}
            </button>
          ))}
        </fieldset>
      </div>

      {/* Symbolic Formula + KPIs + Interactive SVG Architecture / Latent Residual Diagram */}
      <div className={styles.formulaShowcase} aria-live="polite">
        <div className={styles.equationCol}>
          <div className={styles.badgeRow}>
            <span className={styles.measuredPill}>{state.measuredBadge}</span>
          </div>
          <pre className={styles.equationBox}>{state.symbolicFormula}</pre>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCard}>
              <span>{t.publicMetric}</span>
              <strong>{state.publicScore}</strong>
            </div>
            <div className={styles.kpiCard}>
              <span>{t.privateMetric}</span>
              <strong>{state.privateScore}</strong>
            </div>
            <div className={styles.kpiCard}>
              <span>{t.benchMetric}</span>
              <strong>{state.controlBench}</strong>
            </div>
            <div className={styles.kpiCard}>
              <span>{t.paramsMetric}</span>
              <strong>{state.paramOverhead}</strong>
            </div>
          </div>
          <p className={styles.guardrailText}>{state.guardrailNote}</p>
        </div>

        <div className={styles.diagramBox}>
          <svg
            className={styles.archSvg}
            viewBox="0 0 420 220"
            role="img"
            aria-label="Latent residual and multiplicative scorer diagram"
          >
            <title>Latent residual and multiplicative scorer diagram</title>
            <rect x="10" y="18" width="112" height="54" rx="10" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.6" />
            <text x="20" y="41" fill="var(--text)" fontSize="11" fontWeight="700">
              OCR ⊕ SPC-0200
            </text>
            <text x="20" y="58" fill="var(--muted)" fontSize="9.5">
              F1 ≈ {state.extractionScore.toFixed(3)}
            </text>

            <rect
              x="10"
              y="96"
              width="112"
              height="58"
              rx="10"
              fill="var(--bg)"
              stroke={adaptation === "t4-nf4-qlora" ? "var(--danger)" : "var(--accent)"}
              strokeWidth="1.6"
            />
            <text x="20" y="119" fill="var(--text)" fontSize="11" fontWeight="700">
              h_last (d=4096)
            </text>
            <text x="20" y="137" fill="var(--muted)" fontSize="9.5">
              {backbone === "dual-sovereign" ? "8B + 70B BF16" : backbone.toUpperCase()}
            </text>

            <rect
              x="154"
              y="96"
              width="118"
              height="58"
              rx="10"
              fill="var(--bg)"
              stroke={adaptation === "t4-nf4-qlora" ? "var(--danger)" : "var(--warm)"}
              strokeWidth="1.6"
            />
            <text x="164" y="119" fill="var(--text)" fontSize="10.5" fontWeight="700">
              {adaptation === "foster-one"
                ? "s·(wᵀh_last + b)"
                : adaptation === "h200-xielu-lora"
                  ? "ΔW LoRA r=32"
                  : adaptation === "r01-r28"
                    ? "R01–R28 Repairs"
                    : adaptation === "t4-nf4-qlora"
                      ? "NF4 4-bit Cliff"
                      : "z_base Logits"}
            </text>
            <text x="164" y="137" fill="var(--muted)" fontSize="9.5">
              BalAcc ≈ {state.decisionScore.toFixed(3)}
            </text>

            <rect
              x="154"
              y="18"
              width="118"
              height="54"
              rx="10"
              fill="var(--bg)"
              stroke={veto === "unchecked" ? "var(--border)" : "var(--accent)"}
              strokeWidth="1.6"
            />
            <text x="164" y="41" fill="var(--text)" fontSize="10.5" fontWeight="700">
              elsinore.sqlite
            </text>
            <text x="164" y="58" fill="var(--muted)" fontSize="9.5">
              {veto === "wave3-calibrated" ? "14 Calibrated Vetoes" : veto === "wave1-uncalibrated" ? "14 Raw Vetoes" : "Bypassed"}
            </text>

            <rect x="302" y="54" width="108" height="68" rx="12" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2.2" />
            <text x="314" y="79" fill="var(--muted)" fontSize="9.5" fontWeight="700">
              F1 × BalAcc
            </text>
            <text x="314" y="104" fill="var(--accent)" fontSize="16" fontWeight="800">
              {state.productScore.toFixed(4)}
            </text>

            <path d="M 122 45 L 154 45 M 122 125 L 154 125 M 272 45 L 302 76 M 272 125 L 302 98" stroke="var(--accent)" strokeWidth="1.8" fill="none" />
            <rect x="10" y="176" width="400" height="12" rx="6" fill="var(--bg)" stroke="var(--soft-border)" />
            <rect x="10" y="176" width={Math.max(24, Math.round(state.productScore * 400))} height="12" rx="6" fill="var(--accent)" />
          </svg>
        </div>
      </div>

      {/* SFT / DPO / KTO / ORPO / GRPO Tradeoff Reference Cards */}
      <div className={styles.paradigmSection}>
        <h3 className={styles.subHeading}>{t.paradigmsTitle}</h3>
        <div className={styles.paradigmGrid}>
          {PARADIGM_CARDS.map((card) => (
            <article key={card.id} className={styles.paradigmCard}>
              <div className={styles.paradigmTop}>
                <span className={styles.paradigmId}>{card.id}</span>
                <span className={styles.paradigmVerdict}>{card.verdict[locale]}</span>
              </div>
              <p>{card.rationale[locale]}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Visual Charts + Accessible @container Responsive Tables */}
      <div className={styles.analyticsGrid}>
        {/* Chart 1 + Table: Complete Kaggle Trajectory */}
        <div className={styles.chartBlock}>
          <h3 id="kaggle-traj-heading" className={styles.subHeading}>
            {t.trajTitle}
          </h3>
          <div className={styles.chartSvgWrap}>
            <svg className={styles.chartSvg} viewBox="0 0 680 185" role="img" aria-labelledby="kaggle-traj-heading">
              <title>{t.trajTitle}</title>
              {[0.3, 0.5, 0.7, 0.9].map((tick) => {
                const y = 152 - ((tick - 0.25) / 0.7) * 124;
                return (
                  <g key={tick}>
                    <line x1="44" y1={y} x2="660" y2={y} stroke="var(--soft-border)" strokeDasharray="3 3" />
                    <text x="8" y={y + 4} fill="var(--muted)" fontSize="10">
                      {tick.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {KAGGLE_TRAJECTORY.map((row, idx) => {
                const x = 62 + idx * 82;
                const pubH = ((row.publicScore - 0.25) / 0.7) * 124;
                const pubY = 152 - pubH;
                const isLate = row.era === "late-ablation";
                return (
                  <g key={row.id}>
                    <rect
                      x={x}
                      y={pubY}
                      width={row.privateScore !== null ? "20" : "32"}
                      height={pubH}
                      rx="4"
                      fill={isLate ? "var(--warm)" : "var(--accent)"}
                    />
                    {row.privateScore !== null && (
                      <rect
                        x={x + 23}
                        y={152 - ((row.privateScore - 0.25) / 0.7) * 124}
                        width="20"
                        height={((row.privateScore - 0.25) / 0.7) * 124}
                        rx="4"
                        fill="var(--text)"
                        opacity="0.55"
                      />
                    )}
                    <text x={x} y={pubY - 6} fill="var(--text)" fontSize="9.5" fontWeight="700">
                      {row.publicScore.toFixed(3)}
                    </text>
                    <text x={x} y="170" fill="var(--muted)" fontSize="9.5">
                      {row.stage.replace(" · Official #1", "")}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <section className={styles.tableRegion} aria-labelledby="kaggle-traj-heading">
            <table className={styles.dataTable}>
              <caption>{t.trajTableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.colStage}</th>
                  <th scope="col">{t.colSubId}</th>
                  <th scope="col">{t.colMethod}</th>
                  <th scope="col" className={styles.numCell}>{t.colPublic}</th>
                  <th scope="col" className={styles.numCell}>{t.colPrivate}</th>
                  <th scope="col" className={styles.numCell}>{t.colDelta}</th>
                </tr>
              </thead>
              <tbody>
                {KAGGLE_TRAJECTORY.map((row) => (
                  <tr key={row.id} className={row.id === "wave-3" ? styles.rowHighlight : undefined}>
                    <td data-label={t.colStage}>
                      {row.stage}
                      {row.era === "late-ablation" && <span className={styles.lateBadge}>Post-deadline</span>}
                    </td>
                    <td data-label={t.colSubId}>#{row.submissionId}</td>
                    <td data-label={t.colMethod}>{row.method[locale]}</td>
                    <td data-label={t.colPublic} className={styles.numCell}>{row.publicScore.toFixed(5)}</td>
                    <td data-label={t.colPrivate} className={styles.numCell}>
                      {row.privateScore !== null ? row.privateScore.toFixed(5) : "—"}
                    </td>
                    <td data-label={t.colDelta} className={styles.numCell}>{row.deltaPublic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        {/* Chart 2 + Table: Controlled 16-Case Benchmark + 400-PDF Split */}
        <div className={styles.chartBlock}>
          <h3 id="decision-bench-heading" className={styles.subHeading}>
            {t.benchTitle}
          </h3>
          <div className={styles.chartSvgWrap}>
            <svg className={styles.chartSvg} viewBox="0 0 660 165" role="img" aria-labelledby="decision-bench-heading">
              <title>{t.benchTitle}</title>
              {DECISION_BENCHMARK.map((row, idx) => {
                const y = 14 + idx * 30;
                const barW = Math.round((row.correct / row.total) * 350);
                const fill =
                  row.tier === "negative"
                    ? "var(--danger)"
                    : row.tier === "sovereign"
                      ? "var(--accent)"
                      : "var(--muted)";
                return (
                  <g key={row.id}>
                    <text x="6" y={y + 14} fill="var(--text)" fontSize="10.5" fontWeight="650">
                      {row.model}
                    </text>
                    <rect x="235" y={y + 2} width="350" height="16" rx="8" fill="var(--bg)" />
                    <rect x="235" y={y + 2} width={barW} height="16" rx="8" fill={fill} />
                    <text x="595" y={y + 14} fill="var(--text)" fontSize="10.5" fontWeight="700">
                      {row.correct}/{row.total}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <section className={styles.tableRegion} aria-labelledby="decision-bench-heading">
            <table className={styles.dataTable}>
              <caption>{t.benchTableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.colModel}</th>
                  <th scope="col">{t.colPrecision}</th>
                  <th scope="col" className={styles.numCell}>{t.colAcc}</th>
                  <th scope="col">{t.colDetail}</th>
                </tr>
              </thead>
              <tbody>
                {DECISION_BENCHMARK.map((row) => (
                  <tr key={row.id} className={row.id === "foster-one" ? styles.rowHighlight : undefined}>
                    <td data-label={t.colModel}>{row.model}</td>
                    <td data-label={t.colPrecision}>{row.precision}</td>
                    <td data-label={t.colAcc} className={styles.numCell}>
                      {row.correct} / {row.total}
                    </td>
                    <td data-label={t.colDetail}>{row.bceOrNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <div className={styles.splitCard}>
            <strong>{t.splitTitle}</strong>
            <div className={styles.splitBar}>
              <div className={styles.splitTrain} />
              <div className={styles.splitVal} />
            </div>
            <div className={styles.splitLegend}>
              <span>
                <b>322 Raw → 644 Augmented Train</b> (112 supplier groups · 2× evidence order)
              </span>
              <span>
                <b>78 Untouched Validation</b> (21 disjoint supplier groups · 0 shared UIDs)
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InfrastructureStudio({ locale }: { locale: Locale }) {
  const t = formulaStudioCopy[locale];
  const [selectedCode, setSelectedCode] = useState("L4");
  const active =
    INFRASTRUCTURE_LAYERS.find((layer) => layer.code === selectedCode) ?? INFRASTRUCTURE_LAYERS[3];

  return (
    <section className={styles.studio} aria-labelledby="infra-studio-heading">
      <div>
        <p className={styles.eyebrow}>{t.infraEyebrow}</p>
        <h2 id="infra-studio-heading" className={styles.title}>
          {t.infraTitle}
        </h2>
        <p className={styles.subtitle}>{t.infraSubtitle}</p>
      </div>

      <div className={styles.infraGrid}>
        <fieldset className={styles.layerStack} aria-label={t.infraTitle}>
          {INFRASTRUCTURE_LAYERS.map((layer) => (
            <button
              key={layer.code}
              type="button"
              className={styles.layerBtn}
              aria-pressed={layer.code === active.code}
              onClick={() => setSelectedCode(layer.code)}
            >
              <span className={styles.layerCode}>{layer.code}</span>
              <span className={styles.layerTitle}>{layer.title[locale]}</span>
            </button>
          ))}
        </fieldset>

        <article className={styles.layerDetail} aria-live="polite">
          <span className={styles.measuredPill}>
            LAYER {active.layer} / 9 · {active.code}
          </span>
          <h3 className={styles.title}>{active.title[locale]}</h3>
          <p className={styles.layerStackSpec}>{active.stack}</p>
          <p className={styles.layerSummary}>{active.summary[locale]}</p>
          <a className={styles.layerLink} href={active.artifact}>
            Inspect Verified Artifact ({active.artifact}) ↗
          </a>
        </article>
      </div>
    </section>
  );
}
