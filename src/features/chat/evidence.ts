import "server-only";

import dataset from "../../../public/evidence/598c1a8/dataset.json";
import textCases from "../../../public/evidence/598c1a8/text-cases.json";
import { evidenceCopy } from "./evidence-copy";
import type { Evidence, Locale } from "./protocol";

const receiptRoot = "/evidence/598c1a8";
const row = (label: string, value: number | string) => ({ label, value: String(value) });

export function lookupEvidence(topic: Evidence["kind"], locale: Locale, caseId?: string): Evidence {
  const c = evidenceCopy[locale];
  if (!c || (caseId !== undefined && topic !== "case")) {
    throw new RangeError("Invalid evidence request.");
  }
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
