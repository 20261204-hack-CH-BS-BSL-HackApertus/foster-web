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
  OBSERVED_PRESETS,
  PARADIGM_CARDS,
  type VetoLayerId,
} from "./formula-engine";
import styles from "./FormulaStudio.module.css";

const BACKBONES: Array<{ id: BackboneId; label: string }> = [
  { id: "apertus-8b", label: "Apertus v1.5 8B" },
  { id: "apertus-70b", label: "Apertus v1.5 70B" },
  { id: "dual-sovereign", label: "Dual Sovereign (8B + 70B)" },
];

const ADAPTATIONS: AdaptationId[] = ["zero-shot", "r01-r28", "foster-one", "h200-xielu-lora", "t4-nf4-qlora"];
const VETO_LAYERS: VetoLayerId[] = ["unchecked", "wave1-uncalibrated", "wave3-calibrated"];

export function FormulaStudio({ locale }: { locale: Locale }) {
  const t = formulaStudioCopy[locale];
  const [backbone, setBackbone] = useState<BackboneId>("dual-sovereign");
  const [adaptation, setAdaptation] = useState<AdaptationId>("r01-r28");
  const [veto, setVeto] = useState<VetoLayerId>("wave3-calibrated");

  const state = evaluateFormulaState(backbone, adaptation, veto);
  const submission = state.kind === "ranked" || state.kind === "recorded" || state.kind === "practice" ? state.row : undefined;
  const badge = state.kind === "ranked"
    ? t.teamBest
    : state.kind === "recorded"
      ? t.onTime
      : state.kind === "practice"
        ? t.practicePresetBadge
        : state.kind === "controls"
          ? t.controls
          : t.custom;
  const note = state.kind === "practice"
    ? t.practicePresetNote
    : submission
      ? t.recordedPreset
      : state.kind === "unmeasured"
        ? t.customPreset
        : adaptation === "t4-nf4-qlora"
          ? t.nf4Preset
          : t.controlPreset;
  const localNumber = new Intl.NumberFormat(locale);
  const metric = (id: string, label: string, value: string) => (
    <div className={styles.kpiCard} data-formula-metric={id}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );

  return (
    <section className={styles.studio} aria-labelledby="formula-studio-heading">
      <div>
        <p className={styles.eyebrow}>{t.eyebrow}</p>
        <h2 id="formula-studio-heading" className={styles.title}>
          {t.title}
        </h2>
        <p className={styles.subtitle}>{t.subtitle}</p>
      </div>

      {/* Observed Presets Bar (Official Pre-Deadline, Post-Deadline Practice Wave 13 Master, Controlled Studies) */}
      <fieldset className={styles.selectorGroup} aria-label={t.staticControls}>
        <p className={styles.groupLabel}>{t.staticControls}</p>
        <div className={styles.badgeRow}>
          {OBSERVED_PRESETS.map((preset) => {
            const active = backbone === preset.backbone && adaptation === preset.adaptation && veto === preset.veto;
            return (
              <button
                key={preset.id}
                data-formula-preset={preset.id}
                data-formula-preset-era={preset.era}
                type="button"
                className={styles.optBtn}
                aria-pressed={active}
                onClick={() => {
                  setBackbone(preset.backbone);
                  setAdaptation(preset.adaptation);
                  setVeto(preset.veto);
                }}
              >
                {preset.label[locale]}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Interactive 3-Axis Formula Composer */}
      <div className={styles.composerGrid}>
        <fieldset className={styles.selectorGroup} aria-label={t.backboneLabel}>
          <p className={styles.groupLabel}>{t.backboneLabel}</p>
          {BACKBONES.map((item) => (
            <button
              key={item.id}
              data-formula-choice={item.id}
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
          {ADAPTATIONS.map((id) => (
            <button
              key={id}
              data-formula-choice={id}
              type="button"
              className={styles.optBtn}
              aria-pressed={adaptation === id}
              onClick={() => setAdaptation(id)}
            >
              {t.methodLabels[id]}
            </button>
          ))}
        </fieldset>

        <fieldset className={styles.selectorGroup} aria-label={t.vetoLabel}>
          <p className={styles.groupLabel}>{t.vetoLabel}</p>
          {VETO_LAYERS.map((id) => (
            <button
              key={id}
              data-formula-choice={id}
              type="button"
              className={styles.optBtn}
              aria-pressed={veto === id}
              onClick={() => setVeto(id)}
            >
              {t.methodLabels[id]}
            </button>
          ))}
        </fieldset>
      </div>

      {/* Symbolic Formula + KPIs + Interactive SVG Architecture / Latent Residual Diagram */}
      <div className={styles.formulaShowcase} aria-live="polite" data-formula-result={state.kind}>
        <div className={styles.equationCol}>
          <div className={styles.badgeRow}>
            <span className={styles.measuredPill}>{badge}{submission && ` · #${submission.submissionId}`}</span>
          </div>
          <pre className={styles.equationBox}>{state.kind === "controls"
            ? "z = z_base + s · (wᵀ h + b)"
            : `P = E × B
E = ${t.extraction}
B = ${t.decision}`}</pre>
          <div className={styles.kpiGrid}>
            {submission && <>
              {metric("public", t.publicMetric, submission.publicScore.toFixed(5))}
              {metric("private", t.privateMetric, submission.privateScore?.toFixed(5) ?? "—")}
            </>}
            {state.kind === "ranked" && state.rank && metric("rank", t.rank, state.rank)}
            {state.kind === "controls" && <>
              {metric("correct", t.caseCount, `${state.correct} / ${state.total}`)}
              {metric("loss", t.loss, state.loss === null ? t.unknown
                : new Intl.NumberFormat(locale, { maximumFractionDigits: 4, minimumFractionDigits: 4 }).format(state.loss))}
              {metric("parameters", t.controlParams, localNumber.format(state.parameters))}
            </>}
          </div>
          <p className={styles.guardrailText}>{note}</p>
          {state.kind !== "unmeasured" && <a className={styles.layerLink} href={state.source}>{t.source} ↗</a>}
        </div>

        <div className={styles.diagramBox}>
          <svg
            className={styles.archSvg}
            viewBox="0 0 420 220"
            role="img"
            aria-label={t.diagram}
          >
            <title>{t.diagram}</title>
            <rect x="10" y="18" width="112" height="54" rx="10" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.6" />
            <text x="20" y="41" fill="var(--text)" fontSize="11" fontWeight="700">
              {state.kind === "controls" ? t.controls : "OCR ⊕ QR"}
            </text>
            <text x="20" y="58" fill="var(--muted)" fontSize="9.5" data-formula-component="extraction">
              <title>{`${t.extraction} · ${t.unknown}`}</title>E = —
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
              h_last
            </text>
            <text x="20" y="137" fill="var(--muted)" fontSize="9.5">
              {backbone === "dual-sovereign" ? "8B + 70B" : backbone.toUpperCase()}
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
                      ? "NF4 · rank 1"
                      : "z_base Logits"}
            </text>
            <text x="164" y="137" fill="var(--muted)" fontSize="9.5" data-formula-component="decision">
              <title>{t.decision}</title>B = {state.kind === "controls" ? localNumber.format(state.balancedAccuracy) : "—"}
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
              {veto === "unchecked" ? "—" : "SQL · VAT · QR"}
            </text>
            <text x="164" y="58" fill="var(--muted)" fontSize="9.5">
              {veto === "wave3-calibrated" ? "Wave 3 · 14" : veto === "wave1-uncalibrated" ? "Wave 1 · 14" : "—"}
            </text>

            <rect x="302" y="54" width="108" height="68" rx="12" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2.2" />
            <text x="314" y="79" fill="var(--muted)" fontSize="9.5" fontWeight="700">
              {state.kind === "controls" ? t.controls : "E × B"}
            </text>
            <text x="314" y="104" fill="var(--accent)" fontSize="16" fontWeight="800">
              {state.kind === "controls" ? `${state.correct}/${state.total}` : submission?.publicScore.toFixed(5) ?? "—"}
            </text>

            <path d="M 122 45 L 154 45 M 122 125 L 154 125 M 272 45 L 302 76 M 272 125 L 302 98" stroke="var(--accent)" strokeWidth="1.8" fill="none" />
            <rect x="10" y="176" width="400" height="12" rx="6" fill="var(--bg)" stroke="var(--soft-border)" />
            {submission && <rect x="10" y="176" width={Math.round(submission.publicScore * 400)} height="12" rx="6" fill="var(--accent)" />}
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
              {[0.3, 0.55, 0.8, 1.0].map((tick) => {
                const y = 152 - ((tick - 0.25) / 0.78) * 124;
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
                const x = 48 + idx * (592 / (KAGGLE_TRAJECTORY.length - 1));
                const pubH = ((row.publicScore - 0.25) / 0.78) * 124;
                const pubY = 152 - pubH;
                const isLate = row.era === "late-ablation";
                const shortStage = row.stage.replace(/^Baseline /, "B").replace(/^Wave /, "W").replace(/ Master$/, "*");
                const showScore = row.id === "baseline-a" || row.id === "wave-3" || row.submissionId === "59396973" || row.submissionId === "59400031";
                return (
                  <g key={row.id}>
                    <rect
                      x={x}
                      y={pubY}
                      width={row.privateScore !== null ? "10" : "18"}
                      height={pubH}
                      rx="3"
                      fill={isLate ? "var(--warm)" : "var(--accent)"}
                    />
                    {row.privateScore !== null && (
                      <rect
                        x={x + 12}
                        y={152 - ((row.privateScore - 0.25) / 0.78) * 124}
                        width="10"
                        height={((row.privateScore - 0.25) / 0.78) * 124}
                        rx="3"
                        fill="var(--text)"
                        opacity="0.55"
                      />
                    )}
                    {showScore && (
                      <text x={x + 11} y={pubY - 5} fill="var(--text)" fontSize="8.5" fontWeight="700" textAnchor="middle">
                        {row.publicScore.toFixed(3)}
                      </text>
                    )}
                    <text x={x + 11} y="170" fill="var(--muted)" fontSize="8.5" textAnchor="middle">
                      {shortStage}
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
                  <tr key={row.id} data-formula-entry={row.submissionId} data-formula-phase={row.era === "official" ? "on-time" : "practice"} className={row.id === "wave-3" || row.submissionId === "59400031" ? styles.rowHighlight : undefined}>
                    <td data-label={t.colStage}>
                      {row.stage}
                      <span className={styles.lateBadge}>{row.era === "late-ablation" ? t.practice : t.onTime}</span>
                    </td>
                    <td data-label={t.colSubId}>#{row.submissionId}</td>
                    <td data-label={t.colMethod}>{row.method[locale]}</td>
                    <td data-formula-score="public" data-label={t.colPublic} className={styles.numCell}>{row.publicScore.toFixed(5)}</td>
                    <td data-formula-score="private" data-label={t.colPrivate} className={styles.numCell}>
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
            {t.source} ↗
          </a>
        </article>
      </div>
    </section>
  );
}
