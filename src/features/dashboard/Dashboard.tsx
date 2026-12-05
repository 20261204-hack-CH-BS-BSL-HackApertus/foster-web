"use client";

import Link from "next/link";
import { lazy, Suspense, useState } from "react";
import { usePreferences } from "@/features/shell/preferences";
import LiveReview from "@/features/review/LiveReview";
import DocumentProvenanceStudio from "@/features/studio/DocumentProvenanceStudio";
import { FormulaStudio, InfrastructureStudio } from "@/features/studio/FormulaStudio";
import { studioNavCopy } from "./copy";
import { dashboardCopy } from "./dashboard-copy";
import { dataset } from "./data";
import ArchitecturePanel from "./architecture/ArchitecturePanel";
import { experiments, type Experiment } from "./experiments";
import CorpusExplorer from "./explorer/CorpusExplorer";
import invoices from "../../../public/evidence/598c1a8/pdf-cases.json";
import TrainingPanel from "./training/TrainingPanel";
import KaggleLeaderboard from "./KaggleLeaderboard";
import kaggleScore from "../../../public/evidence/kaggle/public-score.json";
import styles from "./Dashboard.module.css";

type Locale = keyof typeof dashboardCopy;
type Filter = Experiment["kind"] | "all";
const sectors: Filter[] = ["all", ...new Set(experiments.map((experiment) => experiment.kind))];
const experimentDetails = new Map([
  ["supplier-extraction-holdout", lazy(() => import("./SupplierHoldoutDetails"))],
  ["native-70b-decisions", lazy(() => import("./Native70bDetails"))],
  ["native-70b-historical24", lazy(() => import("./Historical70bDetails"))],
  ["foster-one-focused32", lazy(() => import("./FosterOneHistoricalDetails"))],
  ["three-method-37-status", lazy(() => import("./ThreeMethodStatusDetails"))],
]);

function Dataset({ locale }: { locale: Locale }) {
  const t = dashboardCopy[locale];
  const figures = [
    { amount: dataset.training, text: t.train, tip: t.trainSummary },
    { amount: dataset.test, text: t.test, tip: t.privateSet },
    { amount: dataset.languages.length, text: t.languages, tip: t.languageSummary },
  ];

  return (
    <section className={styles.block} id="dataset" aria-labelledby="dataset-title">
      <div className={styles.sectionHead}>
        <div><p className={styles.eyebrow}>{t.organizations}</p><h2 id="dataset-title">{t.dataset}</h2></div>
        <a className={styles.source} href={dataset.source}>{t.source} ↗</a>
      </div>
      <dl className={styles.figures}>{figures.map(({ amount, text, tip }) => (
        <div key={text} title={tip}><dt>{text}</dt><dd>{amount}</dd></div>
      ))}</dl>
      <div className={styles.datasetDetails}>
        <div>
          <h3>{t.classDistribution}</h3>
          <meter min={0} max={dataset.training} value={dataset.pay} aria-label={t.paid} />
          <div className={styles.legend}><span><i />{t.paid} <b>{dataset.pay}</b></span><span>{t.held} <b>{dataset.hold}</b></span></div>
        </div>
        <div>
          <h3>{t.currency}</h3>
          <meter min={0} max={dataset.training} value={dataset.chf} aria-label="CHF" />
          <div className={styles.legend}><span><i />CHF <b>{dataset.chf}</b></span><span>EUR <b>{dataset.eur}</b></span></div>
        </div>
      </div>
      <p className={styles.languages}>{dataset.languages.map((language) => language.toUpperCase()).join(" · ")}</p>
    </section>
  );
}

function Pipeline({ locale }: { locale: Locale }) {
  const t = dashboardCopy[locale];
  const [stage, setStage] = useState(0);
  const [selected, setSelected] = useState(0);
  const row = invoices.cases[selected];
  const label = (decision: string) => decision === "pay" ? t.decisions.pay : t.decisions.not_pay;
  const receipt = experiments.find((entry) => entry.id === "absent-supplier-id")?.source;
  const caseLabels = ["absent-supplier-id", "printed-supplier-id"].map((id) =>
    experiments.find((entry) => entry.id === id)!.title[locale]);
  const facts = [
    [[t.documentId, row.case], ["SHA-256", row.pdf_sha256], [t.pages, String(row.pdf_sources.length)]],
    [[t.exactFields, `${row.exact_non_null_fields}/${row.expected_non_null_fields}`], [t.fieldPaths, row.mismatched_fields.join(", ") || "—"], [t.guard, row.supplier_uid_evidence.reason]],
    [[t.vendors, String(row.ledger_checks.vendor_match_count)], [t.blacklist, row.ledger_checks.blacklist_match ? t.yes : t.no], [t.priorPayments, row.ledger_checks.paid_before_invoice_issue ? t.yes : t.no]],
    [[t.expected, label(row.expected_disposition)], [t.observed, label(row.predicted_disposition)], [t.modelCalls, String(row.generation.calls)], [t.warmDuration, `${new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(row.elapsed_s)} s`]],
  ];
  return (
    <section className={styles.block} id="pipeline" aria-labelledby="pipeline-title">
      <div className={styles.sectionHead}>
        <div><p className={styles.eyebrow}>{t.nativeInvoices}</p><h2 id="pipeline-title">{t.pipeline}</h2></div>
        {receipt && <a className={styles.source} href={receipt}>{t.receipt} ↗</a>}
      </div>
      <label className={styles.selectLabel}>{t.sample}
        <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
          {invoices.cases.map((item, index) => <option key={item.case} value={index}>{caseLabels[index]}</option>)}
        </select>
      </label>
      <div className={styles.stages} role="group" aria-label={t.pipeline}>{t.stages.map((name, index) => (
        <button type="button" key={name} aria-pressed={stage === index} onClick={() => setStage(index)} title={t.stageDescriptions[index]}>{name}</button>
      ))}</div>
      <article className={styles.trace} aria-live="polite">
        <h3>{t.stages[stage]}</h3><p>{t.stageDescriptions[stage]}</p>
        <dl>{facts[stage].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </article>
    </section>
  );
}

function ExperimentRow({ item, locale }: { item: Experiment; locale: Locale }) {
  const t = dashboardCopy[locale];
  const [open, setOpen] = useState(false);
  const Detail = experimentDetails.get(item.id);
  const resultLabel = typeof item.result === "string" ? item.result : item.result[locale];
  return (
    <li data-experiment={item.id}>
      <details onToggle={Detail ? (event) => setOpen(event.currentTarget.open) : undefined}>
        <summary title={t.seeDetails}><span>{item.title[locale]}</span><b>{item.kind === "pending" ? t.pending : resultLabel}</b></summary>
        <p>{item.detail[locale]}</p>
        {open && Detail && <Suspense fallback={null}><Detail locale={locale} /></Suspense>}
        {item.source && <a className={styles.source} href={item.source}>{t.source} ↗</a>}
      </details>
    </li>
  );
}

function Experiments({ locale }: { locale: Locale }) {
  const t = dashboardCopy[locale];
  const [filter, setFilter] = useState<Filter>("all");
  const visible = experiments.filter((entry) => filter === "all" || entry.kind === filter);
  return (
    <section className={styles.block} id="experiments" aria-labelledby="experiments-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>{t.compare}</p><h2 id="experiments-title">{t.experiments}</h2></div></div>
      <div className={styles.filters} role="group" aria-label={t.selectExperiment}>{sectors.map((key) => (
        <button key={key} type="button" aria-pressed={key === filter} onClick={() => setFilter(key)}>{t[key]}</button>
      ))}</div>
      <p className={styles.count} aria-live="polite">{t.filtered} · {visible.length} / {experiments.length}</p>
      <ul className={styles.experiments}>{visible.map((item) => (
        <ExperimentRow key={item.id} item={item} locale={locale} />
      ))}</ul>
      <aside className={styles.scoring}><h3>{t.scoreTitle}</h3><p>{t.scoreDescription} {t.noScore}</p></aside>
      <KaggleLeaderboard locale={locale} receipt={kaggleScore} />
    </section>
  );
}

export default function Dashboard() {
  const { locale } = usePreferences();
  const t = dashboardCopy[locale];
  const s = studioNavCopy[locale];
  return (
    <main className={styles.dashboard} id="main" tabIndex={-1}>
      <header className={styles.heading}>
        <div><p className={styles.eyebrow}>{t.challenge}</p><h1>{t.title}</h1><p>{t.subtitle}</p></div>
        <nav aria-label={t.title}><Link className={styles.cta} href="/chat">{t.chat} ↗</Link><Link href="/deck/202612051000">{t.deck}</Link></nav>
      </header>
      <nav className={styles.sections} aria-label={t.inspection}>
        <a href="#dataset">{t.dataset}</a>
        <a href="#provenance">{s.provenance}</a>
        <a href="#explorer">{t.inspection}</a>
        <a href="#live-review">{s.liveReview}</a>
        <a href="#formula-studio">{s.formulaStudio}</a>
        <a href="#experiments">{t.experiments}</a>
        <a href="#infrastructure">{s.infrastructure}</a>
      </nav>
      <div className={styles.primary}><Dataset locale={locale} /><Pipeline locale={locale} /></div>
      <div className={styles.block} id="provenance"><DocumentProvenanceStudio locale={locale} /></div>
      <div className={styles.block} id="explorer"><CorpusExplorer locale={locale} /></div>
      <div className={styles.block} id="live-review"><span id="review" /><LiveReview locale={locale} /></div>
      <div className={styles.block} id="formula-studio"><FormulaStudio locale={locale} /></div>
      <Experiments locale={locale} />
      <div className={styles.block} id="training"><TrainingPanel locale={locale} /></div>
      <div className={styles.block} id="infrastructure"><InfrastructureStudio locale={locale} /></div>
      <div className={styles.block} id="architecture"><ArchitecturePanel locale={locale} /></div>
    </main>
  );
}
