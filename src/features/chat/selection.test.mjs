import assert from "node:assert/strict";
import test from "node:test";
import organizerT4 from "../../../public/evidence/decision-controls/organizer-t4.json" with { type: "json" };
import { organizerT4Card } from "./evidence-copy.ts";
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
  ]) {
    assert.deepEqual(selectEvidence([{ role: "user", content: question }]), { topic, view });
  }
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

test("evidence events accept the eight published sources and reject substitutions", () => {
  function evidenceEvent(url) {
    return { type: "evidence", evidence: { id: "control", kind: "benchmark", title: "Measured", rows: [], source: { title: "Open", url }, note: "Test" } };
  }
  const sources = [
    "/evidence/598c1a8/dataset.json", "/evidence/598c1a8/text-cases.json",
    "/evidence/598c1a8/pdf-cases.json", "/evidence/598c1a8/grounding.json",
    "/evidence/decision-controls/native.json", "/evidence/decision-controls/hosted.json",
    "/evidence/decision-controls/organizer-t4.json",
    "/evidence/organizer-preparation/manifest.json",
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
