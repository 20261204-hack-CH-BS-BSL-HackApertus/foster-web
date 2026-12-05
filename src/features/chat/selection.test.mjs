import assert from "node:assert/strict";
import test from "node:test";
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
  ]) {
    assert.deepEqual(selectEvidence([{ role: "user", content: question }]), { topic, view });
  }
  assert.deepEqual(selectEvidence([{ role: "user", content: "Gemini" }, { role: "user", content: "What was the result?" }]), { topic: "benchmark", view: "hosted" });
});

test("evidence events accept the seven published sources and reject substitutions", () => {
  function evidenceEvent(url) {
    return { type: "evidence", evidence: { id: "control", kind: "benchmark", title: "Measured", rows: [], source: { title: "Open", url }, note: "Test" } };
  }
  const sources = [
    "/evidence/598c1a8/dataset.json", "/evidence/598c1a8/text-cases.json",
    "/evidence/598c1a8/pdf-cases.json", "/evidence/598c1a8/grounding.json",
    "/evidence/decision-controls/native.json", "/evidence/decision-controls/hosted.json",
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
