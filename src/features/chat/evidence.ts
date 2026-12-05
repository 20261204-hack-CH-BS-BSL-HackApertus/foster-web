import "server-only";

import dataset from "../../../public/evidence/598c1a8/dataset.json";
import grounding from "../../../public/evidence/598c1a8/grounding.json";
import pdf from "../../../public/evidence/598c1a8/pdf-cases.json";
import textCases from "../../../public/evidence/598c1a8/text-cases.json";
import officialPdf from "../../../public/evidence/organizer-pdf/score.json";
import { kaggleMethodName, kaggleResults, waveProvenance } from "../dashboard/kaggle-results";
import { evidenceCopy, imageEvidenceCopy, officialPdfCard, kaggleHistoryCard } from "./evidence-copy";
import { kaggleLinks } from "./kaggle-links";
import type { Evidence, Locale } from "./protocol";
import { studyEvidence, type Study } from "./study-evidence";

const receiptRoot = "/evidence/598c1a8";
const row = (label: string, value: number | string) => ({ label, value: String(value) });

type ImageBenchmark = "pdf" | "grounding";
export type EvidenceView = ImageBenchmark | Study | "organizer-pdf" | "kaggle-public" | "kaggle-comparison" | "supplier-holdout";

function imageBenchmark(view: ImageBenchmark, locale: Locale): Evidence {
  const c = imageEvidenceCopy[locale];
  const labels = evidenceCopy[locale];
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
  if (view === "grounding") {
    return {
      id: "grounding", kind: "benchmark", title: c.grounding, note: c.groundingNote,
      rows: [
        row(c.pages, grounding.pages), row(c.visible, `${grounding.visible} / ${grounding.blank} / ${grounding.redacted}`),
        row(c.hits, `${grounding.positive_matches_iou_075}/${grounding.visible}`),
        row(c.falseBoxes, grounding.false_boxes_on_negative_pages),
        row(c.time, `${number.format(grounding.warm_completion_p50_ms)} / ${number.format(grounding.warm_completion_p95_ms)} ms`),
      ],
      source: { title: labels.source, url: `${receiptRoot}/grounding.json` },
    };
  }
  const disposition = (value: string) => value === "pay" ? labels.pay : labels.hold;
  return {
    id: "pdf", kind: "benchmark", title: c.pdf, note: c.pdfNote,
    rows: pdf.cases.flatMap(item => {
      const caseTitle = item.case === "authored-raster-invoice-v1" ? c.absent : c.printed;
      return [
        row(`${caseTitle} · ${c.exact}`, `${item.exact_leaf_fields}/${item.total_leaf_fields}`),
        row(`${caseTitle} · ${c.expected} / ${c.predicted}`, `${disposition(item.expected_disposition)} / ${disposition(item.predicted_disposition)}`),
        row(`${caseTitle} · ${c.elapsed}`, `${number.format(item.elapsed_s)} s`),
      ];
    }),
    source: { title: labels.source, url: `${receiptRoot}/pdf-cases.json` },
  };
}

export async function lookupEvidence(topic: Evidence["kind"], locale: Locale, caseId?: string, view?: EvidenceView): Promise<Evidence> {
  const c = evidenceCopy[locale];
  if (!c || (caseId !== undefined && topic !== "case")) {
    throw new RangeError("Invalid evidence request.");
  }
  if (view === "preparation" && topic === "dataset") return studyEvidence(view, locale);
  if (view === "supplier-holdout" && topic === "benchmark") {
    const [{ supplierAssessmentCard }, { default: assessment }] = await Promise.all([
      import("./supplier-evidence"),
      import("../../../public/evidence/supplier-holdout/assessment.json"),
    ]);
    return supplierAssessmentCard(locale, assessment);
  }
  if ((view === "kaggle-public" || view === "kaggle-comparison") && topic === "benchmark") {
    const links = kaggleLinks[locale];
    const card = kaggleHistoryCard(locale, kaggleResults, method => kaggleMethodName(locale, method), links.original, view === "kaggle-comparison" ? officialPdf : undefined);
    const ranked = kaggleResults.submissions.find(entry => entry.ref === kaggleResults.ranked_submission_ref);
    if (ranked) card.rows.push({ label: links.ranked, value: `#${ranked.ref} · ${kaggleMethodName(locale, ranked.method)}` });
    const audit = waveProvenance.retained_csv_audit;
    card.note += ` ${links.scope(waveProvenance.observed_utc, waveProvenance.practice.length)} ${links.audit(audit.observed_utc, audit.matched_refs.length)}`;
    return card;
  }
  if (view === "organizer-pdf" && topic === "benchmark") return officialPdfCard(locale, officialPdf);
  if ((view === "native" || view === "hosted" || view === "paired" || view === "h200-paired" || view === "organizer-t4") && topic === "benchmark") return studyEvidence(view, locale);
  if (view === "pdf" || view === "grounding") {
    if (topic === "benchmark") return imageBenchmark(view, locale);
  }
  if (view !== undefined) throw new RangeError("Unknown evidence view for this topic.");
  const source = (file: string) => ({ title: c.source, url: `${receiptRoot}/${file}.json` });
  if (topic === "dataset") {
    return {
      id: "dataset", kind: topic, title: c.dataset,
      rows: [
        row(c.training, dataset.training), row(c.test, dataset.test),
        row(c.trainPay, `${dataset.pay} / ${dataset.hold}`),
        row(c.currencies, `${dataset.chf} / ${dataset.eur}`),
        row(c.languages, dataset.languages.map(language => language.toUpperCase()).join(" · ")),
        row(c.vendors, dataset.vendors), row(c.blacklist, dataset.blacklist), row(c.paidInvoices, dataset.priorPayments),
      ],
      source: source("dataset"), note: c.datasetNote,
    };
  }
  if (topic === "benchmark") {
    const { joint, extract } = textCases.paired_scores;
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
    const seconds = new Intl.NumberFormat(locale, { maximumFractionDigits: 3, minimumFractionDigits: 3 });
    const cases = [ [c.joint, joint], [c.separated, extract] ] as const;
    return {
      id: "benchmark", kind: topic, title: c.benchmark,
      rows: cases.flatMap(([method, result]) => [
        row(`${method} · ${c.exact}`, `${result.all_exact}/${result.cases}`),
        row(`${method} · ${c.balanced}`, percent.format(result.balanced_accuracy)),
        row(`${method} · ${c.median}`, `${seconds.format(result.median_generation_s)} s`),
      ]),
      source: source("text-cases"), note: c.benchmarkNote,
    };
  }
  if (topic !== "case") throw new RangeError("Unknown evidence topic.");
  if (caseId === undefined) {
    return {
      id: "cases", kind: topic, title: c.caseIndex,
      rows: textCases.cases.map(item => row(item.id, item.truth.number)),
      source: source("text-cases"), note: c.indexNote,
    };
  }
  const item = textCases.cases.find(entry => entry.id === caseId);
  if (!item) throw new RangeError("Unknown synthetic invoice case.");
  const money = (value: number, currency: string) =>
    new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "code" }).format(value);
  return {
    id: item.id, kind: topic, title: `${c.case} · ${item.truth.number}`,
    rows: [
      row(c.page, item.page), row(c.printed, item.truth.account ?? c.absent),
      row(c.registered, item.register.account), row(c.total, money(item.truth.total, item.truth.currency)),
      row(c.order, money(item.register.order, item.register.currency)),
      row(c.paid, item.register.paid ? c.yes : c.no),
      row(c.expected, item.truth.disposition === "pay" ? c.pay : c.hold),
    ],
    source: source("text-cases"), note: c.caseNote,
  };
}
