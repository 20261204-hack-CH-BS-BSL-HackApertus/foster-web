import assert from "node:assert/strict";
import test from "node:test";
import { formatBBoxLabel, PROVENANCE_CASES, provenanceCopy } from "./provenance-cases.ts";
import {
  DECISION_BENCHMARK,
  evaluateFormulaState,
  formulaStudioCopy,
  INFRASTRUCTURE_LAYERS,
  KAGGLE_TRAJECTORY,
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

test("formula composer, Kaggle trajectory, and 9-layer sovereign stack preserve verified scores", () => {
  const wave3 = evaluateFormulaState("dual-sovereign", "r01-r28", "wave3-calibrated");
  assert.equal(wave3.publicScore, "0.85627");
  assert.equal(wave3.privateScore, "0.81619");

  const lateLora = evaluateFormulaState("apertus-8b", "h200-xielu-lora", "wave3-calibrated");
  assert.equal(lateLora.publicScore, "0.87798");

  const fosterOne = evaluateFormulaState("apertus-8b", "foster-one", "unchecked");
  assert.ok(fosterOne.paramOverhead.includes("4,097"));

  assert.equal(PARADIGM_CARDS.length, 5);
  assert.equal(KAGGLE_TRAJECTORY.length, 8);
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
