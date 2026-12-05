import assert from "node:assert/strict";
import test from "node:test";
import organizerT4 from "../../../public/evidence/decision-controls/organizer-t4.json" with { type: "json" };
import organizerPdf from "../../../public/evidence/organizer-pdf/score.json" with { type: "json" };
import supplierAssessment from "../../../public/evidence/supplier-holdout/assessment.json" with { type: "json" };
import { supplierAssessmentCard } from "./supplier-evidence.ts";
import kaggle from "../../../public/evidence/kaggle/public-score.json" with { type: "json" };
import { kaggleHistoryCard, officialPdfCard, organizerT4Card, publicScoreCard } from "./evidence-copy.ts";
import { kaggleMethodName, kaggleResults } from "../dashboard/kaggle-results.ts";
import { kaggleLinks } from "./kaggle-links.ts";
import { isChatEvent, isEvidenceSource } from "./protocol.ts";
import { selectEvidence } from "./selection.ts";

test("questions in all supported locales select their measured sources", () => {
  for (const [question, topic, view] of [
    ["Which PDF was wrongly held?", "benchmark", "pdf"],
    ["¿Cuál es la precisión de localización?", "benchmark", "grounding"],
    ["Wie viele Beispiele enthält die Validierung?", "dataset", "preparation"],
    ["Comparer Gemini Decision 1 et Carbon", "benchmark", "hosted"],
    ["Come si comporta Foster-One su H200?", "benchmark", "native"],
    ["Compare Apertus, Foster-One and Gemini on the same cases", "benchmark", "paired"],
    ["Compare H200 and Gemini", "benchmark", "h200-paired"],
    ["Compare T4 and H200", "benchmark", "paired"],
    ["What are the T4 false holds?", "benchmark", "organizer-t4"],
    ["¿Qué resultados obtuvo la Tesla T4?", "benchmark", "organizer-t4"],
    ["Wie gut waren die Entscheidungen auf der Tesla T4?", "benchmark", "organizer-t4"],
    ["Quels résultats sur la Tesla T4 en validation ?", "benchmark", "organizer-t4"],
    ["Quante decisioni erano corrette con NF4?", "benchmark", "organizer-t4"],
    ["What is the official scorer result on the eight labeled organizer PDFs?", "benchmark", "organizer-pdf"],
    ["¿Cómo puntuó el evaluador oficial los PDF etiquetados?", "benchmark", "organizer-pdf"],
    ["Wie lautet die offizielle Auswertung der acht Veranstalter-PDFs?", "benchmark", "organizer-pdf"],
    ["Quel est le score des PDF annotés de l’organisateur ?", "benchmark", "organizer-pdf"],
    ["Qual è il punteggio sui PDF etichettati dell’organizzatore?", "benchmark", "organizer-pdf"],
    ["Did the baseline or challenger do better on the 24-supplier PDF holdout? Was this a second Kaggle submission?", "benchmark", "supplier-holdout"],
    ["¿Qué mostró la ablación de los PDF de 24 proveedores?", "benchmark", "supplier-holdout"],
    ["Wie änderten sich die Ergebnisse im erneuten Lauf mit den 24 Lieferanten?", "benchmark", "supplier-holdout"],
    ["Pourquoi le test prospectif sur vingt-quatre fournisseurs reste-t-il non concluant ?", "benchmark", "supplier-holdout"],
    ["Confronta la variante candidata con la baseline sui PDF di 24 fornitori", "benchmark", "supplier-holdout"],
    ["How did the PDF challenger perform?", "benchmark", "supplier-holdout"],
    ["Quelle est la conclusion de la nouvelle exécution sur les PDF ?", "benchmark", "supplier-holdout"],
    ["How many suppliers are in the dataset?", "dataset", undefined],
    ["What was our competition score?", "benchmark", "kaggle-public"],
    ["What is our publicly recorded Kaggle score and rank?", "benchmark", "kaggle-public"],
    ["List the Kaggle submissions", "benchmark", "kaggle-public"],
    ["¿Cuáles son los envíos a Kaggle?", "benchmark", "kaggle-public"],
    ["Welche Einreichungen gab es bei Kaggle?", "benchmark", "kaggle-public"],
    ["Quelles sont nos soumissions Kaggle ?", "benchmark", "kaggle-public"],
    ["Quali sono gli invii a Kaggle?", "benchmark", "kaggle-public"],
    ["What did the H200 adapter do for our Kaggle project?", "benchmark", "native"],
    ["Compara Kaggle con los ocho PDF etiquetados del organizador", "benchmark", "kaggle-comparison"],
    ["Wann wurde unser Kaggle-Rang abgerufen?", "benchmark", "kaggle-public"],
    ["Comparez le classement public Kaggle et les huit PDF annotés de l’organisateur", "benchmark", "kaggle-comparison"],
    ["Qual è il punteggio nella classifica pubblica della nostra squadra?", "benchmark", "kaggle-public"],
    ["Compare the public Kaggle score with the rerun of the eight labeled organizer PDFs", "benchmark", "kaggle-comparison"],
    ["What did the rerun of the eight labeled organizer PDFs show?", "benchmark", "organizer-pdf"],
    ["Compare our Kaggle public score with the eight controls", "benchmark", "kaggle-comparison"],
    ["/benchmark", "benchmark", "organizer-pdf"],
    ["What happened on the two team-authored PDF invoices?", "benchmark", "pdf"],
  ]) {
    assert.deepEqual(selectEvidence([{ role: "user", content: question }]), view ? { topic, view } : { topic });
  }
  assert.deepEqual(selectEvidence([{ role: "user", content: "24-supplier holdout" }, { role: "user", content: "Why was that inconclusive?" }]), { topic: "benchmark", view: "supplier-holdout" });
  assert.deepEqual(selectEvidence([{ role: "user", content: "Gemini" }, { role: "user", content: "What was the result?" }]), { topic: "benchmark", view: "hosted" });
});

test("T4 cards present both cohorts and the observed payment tradeoff in every locale", () => {
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const card = organizerT4Card(locale, organizerT4);
    assert.equal(card.id, "organizer-t4");
    assert.equal(card.source.url, "/evidence/decision-controls/organizer-t4.json");
    assert.deepEqual(card.rows.map(row => row.value), ["9/16 → 8/16", "1/8 → 0/8", "8/8 → 8/8", "18/32 → 17/32", "2/16 → 7/16", "16/16 → 10/16"]);
    assert.ok(card.rows.every(row => row.label.length > 0));
    assert.equal(isChatEvent({ type: "evidence", evidence: card }), true);
  }
});

test("official scorer cards preserve the denominator, decision errors and scored product in five languages", () => {
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const card = officialPdfCard(locale, organizerPdf);
    const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 });
    assert.equal(card.id, "organizer-pdf");
    assert.equal(card.source.url, "/evidence/organizer-pdf/score.json");
    assert.deepEqual(card.rows.map(row => row.value), [
      "8", format.format(0.614423076923077), format.format(0.5), format.format(0.3072115384615385),
      "4 / 4", "0 / 8", "0/4 · 4/4",
    ]);
    assert.match(card.note, /Kaggle/);
    assert.equal(isChatEvent({ type: "evidence", evidence: card }), true);
  }
});

test("public leaderboard and labeled control projections preserve independent measures and provenance", () => {
  assert.match(kaggle.public_score, /^\d+(?:\.\d+)?$/);
  assert.equal(kaggle.scope, "kaggle-public-leaderboard");
  assert(kaggle.rank == null || (Number.isInteger(kaggle.rank) && kaggle.rank > 0));
  if (kaggle.tied === true) assert(kaggle.rank > 0);
  if (kaggle.ranked_teams !== undefined) assert(Number.isInteger(kaggle.ranked_teams) && kaggle.ranked_teams >= (kaggle.rank ?? 1));
  assert.match(kaggle.observed_utc, /Z$/);
  assert(Number.isFinite(Date.parse(kaggle.observed_utc)));
  const leaderboard = new URL(kaggle.leaderboard_url);
  assert.equal(leaderboard.protocol, "https:");
  assert(["www.kaggle.com", "kaggle.com"].includes(leaderboard.hostname));
  assert.equal(leaderboard.href, "https://www.kaggle.com/competitions/hackapertus-artificialy/leaderboard");
  assert.match(leaderboard.pathname, /^\/competitions\/[^/]+\/leaderboard\/?$/);
  if (kaggle.labeled_controls_url !== undefined) assert.equal(kaggle.labeled_controls_url, "/evidence/organizer-pdf/score.json");
  const predictions = {
    en: ["Labeled PDFs · predicted payments", "Labeled PDFs · predicted holds", "held 8 of 8", "4 matched"],
    es: ["PDF etiquetados · pagos autorizados por el modelo", "PDF etiquetados · pagos retenidos por el modelo", "retuvo 8 de 8", "4 debían"],
    de: ["Beschriftete PDFs · vom Modell freigegeben", "Beschriftete PDFs · vom Modell zurückgehalten", "hielt 8 von 8 zurück", "Bei 4"],
    fr: ["PDF annotés · paiements autorisés par le modèle", "PDF annotés · paiements retenus par le modèle", "a retenu 8 paiements sur 8", "4 devaient"],
    it: ["PDF etichettati · pagamenti autorizzati dal modello", "PDF etichettati · pagamenti sospesi dal modello", "ne ha sospesi 8 su 8", "4 richiedevano"],
  };
  for (const locale of ["en","es","de","fr","it"]) {
    const single = publicScoreCard(locale, kaggle);
    const paired = publicScoreCard(locale, kaggle, organizerPdf);
    assert.equal(single.id, "kaggle-public");
    assert.equal(paired.id, "kaggle-comparison");
    for (const card of [single, paired]) {
      assert.equal(card.source.url, "/evidence/kaggle/public-score.json");
      assert.equal(isChatEvent({type:"evidence",evidence:card}), true);
      assert.deepEqual(card.rows.slice(0,2).map(row => row.value), [kaggle.team,kaggle.public_score]);
      assert.equal(card.rows[3].value, kaggle.observed_utc);
      if (kaggle.rank == null) assert(!/^\d+$/.test(card.rows[2].value));
      else assert.equal(card.rows[2].value, kaggle.ranked_teams == null ? String(kaggle.rank) : `${kaggle.rank} / ${kaggle.ranked_teams}`);
    }
    assert.equal(single.rows.length, 4);
    assert.deepEqual(paired.rows.slice(4).map(row => row.value), ["8", new Intl.NumberFormat(locale, { maximumFractionDigits:6 }).format(organizerPdf.metrics.product), "0 / 8", "8 / 8"]);
    const [paid, held, heldClaim, correctlyHeld] = predictions[locale];
    assert.deepEqual(paired.rows.slice(-2), [{label:paid,value:"0 / 8"}, {label:held,value:"8 / 8"}]);
    assert(paired.note.includes(heldClaim) && paired.note.includes(correctlyHeld));
    assert.equal(single.rows.some(row => row.label === paid || row.label === held), false);
  }
});

test("Kaggle history keeps dated team standings, individual scores and original labeled controls distinct", () => {
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const name = method => kaggleMethodName(locale, method);
    const card = kaggleHistoryCard(locale, kaggleResults, name, kaggleLinks[locale].original, organizerPdf);
    assert.equal(isChatEvent({ type: "evidence", evidence: card }), true);
    assert.equal(card.source.url, "/evidence/kaggle/public-score.json");
    assert.equal(card.source.title, kaggleLinks[locale].original);
    assert.equal(card.rows[1].value, kaggleResults.public_leaderboard.score);
    assert.equal(card.rows[3].value, kaggleResults.public_leaderboard.observed_utc);
    assert.deepEqual(card.rows.slice(6, 8).map(row => row.value), ["0 / 8", "8 / 8"]);
    for (const entry of kaggleResults.submissions) {
      assert(card.rows.some(row => row.label.includes(`#${entry.ref} · ${name(entry.method)}`) && (entry.public_score == null || row.value === entry.public_score)));
    }
  }

  const board = { score: "0.80000", rank: 2, ranked_teams: 7, tied: false, observed_utc: "2024-01-01T10:00:00Z" };
  const final = { score: "0.60000", rank: 4, ranked_teams: 7, tied: true, observed_utc: "2024-01-02T10:00:00Z" };
  const fixture = { team: "Fictional", public_leaderboard: board, private_leaderboard: final, submissions: [
    { ref: 1, method: "A", public_score: "0.80000", private_score: "0.60000" },
    { ref: 2, method: "B", public_score: "0.70000", private_score: null },
  ] };
  const card = kaggleHistoryCard("en", fixture, method => method, "Original receipt");
  assert.equal(isChatEvent({ type: "evidence", evidence: card }), true);
  assert.deepEqual(card.rows.map(row => row.value), [
    "Fictional", "0.80000", "2 / 7", board.observed_utc, "0.60000", "4 / 7 · Kaggle reports a tied rank.", final.observed_utc,
    "0.80000", "0.60000", "0.70000",
  ]);
  assert.equal(card.rows.filter(row => row.label.includes("#2")).length, 1);
  const pendingFixture = { ...fixture, private_leaderboard: null, submissions: fixture.submissions.map(entry => ({ ...entry, private_score: null })) };
  const pending = kaggleHistoryCard("en", pendingFixture, method => method, "Original receipt");
  assert.equal(pending.rows[4].value, "Unavailable in the receipt");
});

test("supplier holdout cards show observed gains and failed release criteria separately in each language", () => {
  assert.equal(supplierAssessment.assessment.outcome, "inconclusive");
  assert.equal(supplierAssessment.assessment.bootstrap_replicates, 0);
  assert.equal(supplierAssessment.assessment.submitted_to_kaggle, false);
  const decisions = {en:["Inconclusive","No"],es:["No concluyente","No"],de:["Nicht eindeutig","Nein"],fr:["Non concluant","Non"],it:["Inconcludente","No"]};
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const card = supplierAssessmentCard(locale, supplierAssessment);
    const number = new Intl.NumberFormat(locale, {maximumFractionDigits:8});
    const pair = (baseline, challenger) => `${number.format(baseline)} → ${number.format(challenger)}`;
    assert.equal(card.id, "supplier-holdout");
    assert.equal(card.kind, "benchmark");
    assert.equal(card.source.url, "/evidence/supplier-holdout/assessment.json");
    assert.equal(isChatEvent({type:"evidence", evidence:card}), true);
    assert.deepEqual(card.rows.slice(1,-1).map(row => row.value), [
      "24 / 24", "3 / 21", pair(0.7060897435897436, 0.7493589743589744), pair(0.5, 0.5),
      pair(0.3530448717948718, 0.3746794871794872), `${number.format(0.021634615384615363)} / ${number.format(0.025)}`,
      "0 / 24 → 0 / 24", "24 / 24 → 24 / 24", "0 → 6", "0 → 1", "13 → 18", "3 / 5", "0",
    ]);
    assert.equal(new Set(card.rows.map(row => row.label)).size, card.rows.length);
    assert.match(card.rows.at(-1).label, /Kaggle/i);
    assert(card.note.length > 40);
    assert.deepEqual([card.rows[0].value,card.rows.at(-1).value], decisions[locale]);
  }

});

test("evidence events accept the eleven published sources and reject substitutions", () => {
  function evidenceEvent(url) {
    return { type: "evidence", evidence: { id: "control", kind: "benchmark", title: "Measured", rows: [], source: { title: "Open", url }, note: "Test" } };
  }
  const sources = [
    "/evidence/598c1a8/dataset.json", "/evidence/598c1a8/text-cases.json",
    "/evidence/598c1a8/pdf-cases.json", "/evidence/598c1a8/grounding.json",
    "/evidence/decision-controls/native.json", "/evidence/decision-controls/hosted.json",
    "/evidence/decision-controls/organizer-t4.json",
    "/evidence/organizer-preparation/manifest.json",
    "/evidence/organizer-pdf/score.json", "/evidence/kaggle/public-score.json",
    "/evidence/supplier-holdout/assessment.json",
  ];
  for (const url of sources) {
    assert.equal(isEvidenceSource(url), true);
    assert.equal(isChatEvent(evidenceEvent(url)), true);
  }
  for (const url of ["//external.example/hosted.json", "/evidence/decision-controls/../other.json", "/evidence/unknown/file.json", "/evidence/598c1a8/dataset.json?redirect=away", "javascript:alert(1)"]) {
    assert.equal(isEvidenceSource(url), false);
    assert.equal(isChatEvent(evidenceEvent(url)), false);
  }
});
