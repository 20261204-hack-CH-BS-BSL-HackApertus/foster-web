import "server-only";
import hosted from "../../../public/evidence/decision-controls/hosted.json";
import native from "../../../public/evidence/decision-controls/native.json";
import t4 from "../../../public/evidence/decision-controls/organizer-t4.json";
import preparation from "../../../public/evidence/organizer-preparation/manifest.json";
import { preparationCopy } from "../dashboard/training/preparation-copy";
import { evidenceCopy, organizerT4Card } from "./evidence-copy";
import type { Evidence, Locale } from "./protocol";

export type Study = "hosted" | "native" | "paired" | "h200-paired" | "organizer-t4" | "preparation";

const copy = {
  en: ["Correct decisions", "HTTPS response · median / p95", "Correct holds / correct pays", "Two models each answered the same 16 team-authored text cases. This measures decisions, independently of PDF extraction or the Kaggle score.", "Foster-One trained on 32 team-authored cases and was evaluated on 16 cases from four other issuers. The adapter corrected two baseline predictions and regressed on one."],
  es: ["Decisiones correctas", "Respuesta HTTPS · mediana / p95", "Retenciones correctas / pagos correctos", "Ambos modelos respondieron a los mismos 16 casos de texto del equipo. Se midieron las decisiones, independientemente de la extracción de PDF o la puntuación de Kaggle.", "Foster-One se entrenó con 32 casos del equipo y se evaluó con 16 casos de otros cuatro emisores. El adaptador corrigió dos predicciones y falló en otra que antes era correcta."],
  de: ["Korrekte Entscheidungen", "HTTPS-Antwort · Median / p95", "Korrekt zurückgehalten / korrekt bezahlt", "Beide Modelle bearbeiteten dieselben 16 Textbeispiele des Teams. Gemessen wurde die Entscheidung unabhängig von der PDF-Extraktion und der Kaggle-Wertung.", "Foster-One wurde mit 32 Beispielen des Teams trainiert und an 16 Fällen von vier anderen Ausstellern geprüft. Der Adapter korrigierte zwei Vorhersagen und verschlechterte eine zuvor richtige."],
  fr: ["Décisions correctes", "Réponse HTTPS · médiane / p95", "Retenues correctes / paiements corrects", "Les deux modèles ont traité les 16 mêmes cas textuels de l’équipe. Cette mesure porte sur les décisions, indépendamment de l’extraction de PDF et du score Kaggle.", "Foster-One a été entraîné sur 32 cas de l’équipe, puis évalué sur 16 cas de quatre autres émetteurs. L’adaptateur a corrigé deux prédictions et introduit une erreur."],
  it: ["Decisioni corrette", "Risposta HTTPS · mediana / p95", "Sospensioni corrette / pagamenti corretti", "Entrambi i modelli hanno risposto agli stessi 16 casi testuali del team. Si misurano le decisioni indipendentemente dall’estrazione PDF e dal punteggio Kaggle.", "Foster-One è stato addestrato su 32 casi creati dal team e valutato su 16 casi di quattro emittenti diversi. L’adattatore ha corretto due previsioni e introdotto un errore."],
} as const;

export function studyEvidence(view: Study, locale: Locale): Evidence {
  const [correct, latency, classes, hostedNote, nativeNote] = copy[locale];
  const source = (url: string) => ({ title: evidenceCopy[locale].source, url });
  const row = (label: string, value: string | number) => ({ label, value: String(value) });
  if (view === "organizer-t4") return organizerT4Card(locale, t4);
  if (view === "paired" || view === "h200-paired") {
    if (native.cohort_sha256 !== hosted.cohort_sha256 || native.cohort_sha256 !== t4.synthetic_controls.cohort_sha256) {
      throw new RangeError("Model cohorts do not match.");
    }
    const controls = [
      ["Apertus 8B · H200 BF16", native.model_scores.apertus_bf16.correct, native.model_scores.apertus_bf16.n],
      ["Foster-One · H200 BF16", native.model_scores.foster_one.correct, native.model_scores.foster_one.n],
      ["Apertus 8B · T4 NF4", t4.synthetic_controls.base.correct, t4.synthetic_controls.base.cases],
      ["Foster-One · T4 NF4", t4.synthetic_controls.foster_one.correct, t4.synthetic_controls.foster_one.cases],
      ["Gemini 4 Carbon", hosted.model_scores.gemini_4_carbon.correct, hosted.model_scores.gemini_4_carbon.cases],
      ["Gemini Decision 1", hosted.model_scores.gemini_decision_1.correct, hosted.model_scores.gemini_decision_1.cases],
    ] as const;
    const notes = {
      en: "Six runs used the same sixteen team-authored text cases with eight payable and eight held invoices. The H200 and T4 adapters were fitted on different training data. Scores measure payment decisions on this cohort.",
      es: "Las seis ejecuciones usaron los mismos dieciséis casos de texto del equipo, con ocho pagos y ocho retenciones. Los adaptadores H200 y T4 se ajustaron con datos diferentes. Las cifras miden las decisiones en estos casos.",
      de: "Alle sechs Läufe nutzten dieselben sechzehn Textfälle des Teams mit acht zahlbaren und acht zurückzuhaltenden Rechnungen. Die Adapter für H200 und T4 wurden mit unterschiedlichen Trainingsdaten angepasst. Gemessen wurden die Zahlungsentscheidungen.",
      fr: "Les six essais ont utilisé les seize mêmes cas textuels de l’équipe, avec huit paiements et huit retenues. Les adaptateurs H200 et T4 ont été ajustés sur des données différentes. Les scores mesurent les décisions pour ces cas.",
      it: "Le sei esecuzioni hanno usato gli stessi sedici casi testuali del team, con otto pagamenti e otto sospensioni. Gli adattatori H200 e T4 sono stati addestrati su dati diversi. I punteggi misurano le decisioni su questi casi.",
    };
    return {
      id: view, kind: "benchmark", title: "Apertus / Foster-One / Gemini",
      rows: controls.filter(([name]) => view === "paired" || !name.includes("T4")).map(([name, score, total]) => row(`${name} · ${correct}`, `${score}/${total}`)),
      note: view === "paired" ? notes[locale] : nativeNote,
      source: source(view === "paired" ? "/evidence/decision-controls/organizer-t4.json" : "/evidence/decision-controls/native.json"),
    };
  }
  if (view === "preparation") {
    const t = preparationCopy[locale];
    const split = `${t.train} / ${t.validation}`;
    return {
      id: view, kind: "dataset", title: t.title,
      rows: [
        row(t.original, preparation.source_invoices),
        row(split, `${preparation.split_invoices.train} / ${preparation.split_invoices.validation}`),
        row(`${t.groups} · ${split}`, `${preparation.split_issuer_groups.train} / ${preparation.split_issuer_groups.validation}`),
        row(t.overlap, `${preparation.issuer_overlap} / ${preparation.printed_name_overlap} / ${preparation.printed_uid_overlap}`),
        row(`${t.prepared} · ${split}`, `${preparation.prepared_examples.train} / ${preparation.prepared_examples.validation}`),
        row(t.missing, preparation.review_queue_items),
      ],
      note: `${preparation.augmentation_examples} ${t.augmentation}`, source: source("/evidence/organizer-preparation/manifest.json"),
    };
  }
  if (view === "native") {
    const models = [["Apertus BF16", native.model_scores.apertus_bf16], ["Foster-One", native.model_scores.foster_one]] as const;
    return {
      id: view, kind: "benchmark", title: `Apertus 8B / Foster-One · ${native.checkpoint.device}`,
      rows: models.flatMap(([name, item]) => [
        row(`${name} · ${correct}`, `${item.correct}/${item.n}`),
        row(`${name} · ${classes}`, `${item.by_class.hold.correct}/${item.by_class.hold.count} · ${item.by_class.pay.correct}/${item.by_class.pay.count}`),
      ]),
      note: nativeNote, source: source("/evidence/decision-controls/native.json"),
    };
  }
  const controls = [["Gemini 4 Carbon", "gemini_4_carbon"], ["Gemini Decision 1", "gemini_decision_1"]] as const;
  const seconds = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
  return {
    id: view, kind: "benchmark", title: "Gemini 4 Carbon / Gemini Decision 1",
    rows: controls.flatMap(([name, id]) => {
      const model = hosted.model_scores[id];
      const timing = hosted.timings[id];
      return [
        row(`${name} · ${correct}`, `${model.correct}/${model.cases}`),
        row(`${name} · ${latency}`, `${seconds.format(timing.median_s)} / ${seconds.format(timing.p95_nearest_rank_s)} s`),
      ];
    }),
    note: hostedNote, source: source("/evidence/decision-controls/hosted.json"),
  };
}
