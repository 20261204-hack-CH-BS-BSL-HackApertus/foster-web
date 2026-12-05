import assert from "node:assert/strict";
import test from "node:test";
import { formatBBoxLabel, PROVENANCE_CASES, provenanceCopy } from "./provenance-cases.ts";
import {
  DECISION_BENCHMARK,
  evaluateFormulaState,
  formulaStudioCopy,
  INFRASTRUCTURE_LAYERS,
  KAGGLE_TRAJECTORY,
  OBSERVED_PRESETS,
  PARADIGM_CARDS,
} from "./formula-engine.ts";

const LOCALES = ["en", "es", "de", "fr", "it"];

test("provenance inspector preloads 4 synthetic Swiss/EU cases with all 12 grounded leaves in 5 locales", () => {
  assert.equal(PROVENANCE_CASES.length, 4);
  const expectedDispositions = ["DO_NOT_PAY", "DO_NOT_PAY", "DO_NOT_PAY", "PAY"];
  PROVENANCE_CASES.forEach((item, index) => {
    assert.equal(item.disposition, expectedDispositions[index]);
    assert.equal(item.fields.length, 12);
    for (const locale of LOCALES) {
      assert.ok(item.title[locale].length > 5);
      assert.ok(item.trapSummary[locale].length > 15);
      assert.ok(provenanceCopy[locale].title.length > 5);
    }
    for (const field of item.fields) {
      assert.match(formatBBoxLabel(field.bbox), /^p\.1 \[0\.\d{2}, 0\.\d{2}, 0\.\d{2}, 0\.\d{2}\]$/);
    }
  });
});

test("formula presets expose only their recorded submission or synthetic cohort", () => {
  const ranked = evaluateFormulaState("dual-sovereign", "r01-r28", "wave3-calibrated");
  assert.equal(ranked.kind, "ranked");
  assert.deepEqual([ranked.row.submissionId, ranked.row.publicScore, ranked.row.privateScore, ranked.rank],
    ["59392959", 0.85627, 0.81619, "8/8"]);
  assert.equal(ranked.source, "/evidence/kaggle/wave-provenance.json");
  assert.equal("extractionScore" in ranked.row || "decisionScore" in ranked.row, false);

  const synthetic = evaluateFormulaState("apertus-8b", "foster-one", "unchecked");
  assert.deepEqual(synthetic, { kind: "controls", correct: 11, total: 16, loss: 3.684232234954834,
    balancedAccuracy: 0.6875, parameters: 4097, source: "/evidence/decision-controls/native.json" });
  const nf4 = evaluateFormulaState("apertus-8b", "t4-nf4-qlora", "unchecked");
  assert.deepEqual(nf4, { kind: "controls", correct: 8, total: 16, loss: null,
    balancedAccuracy: 0.5, parameters: 4097, source: "/evidence/decision-controls/organizer-t4.json" });

  const wave13 = evaluateFormulaState("apertus-8b", "h200-xielu-lora", "wave3-calibrated");
  assert.equal(wave13.kind, "practice");
  assert.deepEqual([wave13.row.submissionId, wave13.row.publicScore, wave13.row.privateScore],
    ["59400031", 0.99900, 0.99676]);
  assert.equal(wave13.source, "/evidence/kaggle/wave-provenance.json");
  assert.ok(OBSERVED_PRESETS.some(p => p.id === "wave13-practice" && p.era === "practice"));

  const measuredKeys = new Set([
    "dual-sovereign/r01-r28/wave3-calibrated", "dual-sovereign/r01-r28/wave1-uncalibrated",
    "apertus-8b/h200-xielu-lora/wave3-calibrated",
    "apertus-8b/zero-shot/unchecked", "apertus-8b/foster-one/unchecked", "apertus-8b/t4-nf4-qlora/unchecked",
  ]);
  for (const backbone of ["apertus-8b", "apertus-70b", "dual-sovereign"]) {
    for (const adaptation of ["zero-shot", "r01-r28", "foster-one", "h200-xielu-lora", "t4-nf4-qlora"]) {
      for (const veto of ["unchecked", "wave1-uncalibrated", "wave3-calibrated"]) {
        const state = evaluateFormulaState(backbone, adaptation, veto);
        const key = [backbone, adaptation, veto].join("/");
        if (measuredKeys.has(key)) assert.notEqual(state.kind, "unmeasured", key);
        else assert.deepEqual(state, { kind: "unmeasured" }, key);
      }
    }
  }
});

test("trajectory preserves qualifying and practice score pairs and separate first-phase deltas", () => {
  const onTime = KAGGLE_TRAJECTORY.filter(row => row.era === "official");
  const practice = KAGGLE_TRAJECTORY.filter(row => row.era === "late-ablation");
  assert.equal(onTime.length, 5);
  assert.equal(practice.length, 12);
  assert.equal(onTime[0].deltaPublic, "—");
  assert.equal(practice[0].deltaPublic, "—");
  assert.deepEqual(KAGGLE_TRAJECTORY.map(row => [row.submissionId, row.publicScore, row.privateScore]), [
    ["59378143", 0.32604, 0.32226], ["59392546", 0.35982, 0.35618], ["59392746", 0.43988, 0.44130],
    ["59392881", 0.63997, 0.68690], ["59392959", 0.85627, 0.81619], ["59393458", 0.84930, 0.86168],
    ["59393460", 0.77179, 0.74717], ["59393653", 0.87798, 0.80076], ["59393722", 0.87339, 0.85453],
    ["59395156", 0.90239, 0.86772], ["59395282", 0.90347, 0.86807], ["59396973", 0.93204, 0.92843],
    ["59397129", 0.94626, 0.92237], ["59397139", 0.96192, 0.93551], ["59397929", 0.97534, 0.96742],
    ["59399743", 0.99784, 0.99138], ["59400031", 0.99900, 0.99676],
  ]);
});

test("formula studio offers five method references, synthetic controls and nine stack layers in five locales", () => {
  assert.equal(PARADIGM_CARDS.length, 5);
  assert.equal(DECISION_BENCHMARK.length, 5);
  assert.equal(INFRASTRUCTURE_LAYERS.length, 9);
  for (const locale of LOCALES) {
    assert.ok(formulaStudioCopy[locale].title.length > 5);
    for (const layer of INFRASTRUCTURE_LAYERS) {
      assert.ok(layer.title[locale].length > 3);
      assert.ok(layer.summary[locale].length > 10);
    }
  }
});
