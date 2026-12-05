import assert from "node:assert/strict";
import test from "node:test";
import {
  detectTriggerToken,
  formulaProfiles,
  getMentionEntries,
  getSlashEntries,
  groupPopoverEntries,
} from "./catalog.ts";
import { buildLocalWidget, resolveChatIntent } from "./gen-ui.ts";
import standings from "../../../public/evidence/kaggle/submissions.json" with { type: "json" };
import methods from "../../../public/evidence/kaggle/wave-provenance.json" with { type: "json" };

const locales = ["en", "es", "de", "fr", "it"];

test("slash and mention catalogs populate all five locales with grouped sections", () => {
  for (const locale of locales) {
    const slashes = getSlashEntries(locale);
    assert.deepEqual(slashes.map((s) => s.token), [
      "/status",
      "/waves",
      "/formula",
      "/cases",
      "/benchmark",
      "/dataset",
      "/clear",
    ]);
    const slashGroups = groupPopoverEntries(slashes);
    assert.equal(slashGroups.length, 3);

    const mentions = getMentionEntries(locale);
    assert.ok(mentions.some((m) => m.token === "@wave3-top1"));
    assert.ok(mentions.some((m) => m.token === "@foster-one"));
    assert.ok(mentions.some((m) => m.token === "@apertus-70b"));
    assert.ok(mentions.some((m) => m.token === "@elsinore-sqlite"));
    assert.ok(mentions.some((m) => m.token === "@dataset-400"));
    assert.ok(mentions.some((m) => m.token === "@nemotron-diarization"));
    assert.equal(formulaProfiles[locale].length, 3);
  }
});

test("detectTriggerToken extracts slash and mention tokens only at word boundaries", () => {
  assert.deepEqual(detectTriggerToken("/wa", 3), {
    kind: "/",
    token: "/wa",
    query: "wa",
    start: 0,
    end: 3,
  });
  assert.deepEqual(detectTriggerToken("Compare @foster-one with ", 19), {
    kind: "@",
    token: "@foster-one",
    query: "foster-one",
    start: 8,
    end: 19,
  });
  assert.equal(detectTriggerToken("https://example.org/waves", 25), null);
  assert.equal(detectTriggerToken("email@domain", 12), null);
});

test("resolveChatIntent handles local GenUI commands, /clear, and augmented prompts", () => {
  assert.deepEqual(resolveChatIntent("/clear", "en", "wave3-dual"), { kind: "clear" });
  assert.deepEqual(resolveChatIntent("/waves", "fr", "wave3-dual"), { kind: "local", widget: "waves" });
  assert.deepEqual(resolveChatIntent("/status", "de", "foster-one"), { kind: "local", widget: "status" });

  const augmented = resolveChatIntent("Explain @wave3-top1 calibration", "en", "foster-one");
  assert.equal(augmented?.kind, "augmented");
  if (augmented?.kind === "augmented") {
    assert.equal(augmented.widget, "waves");
    assert.match(augmented.prompt, /Foster-One/);
  }
});

test("each prepared widget returns its references without claiming timed tool execution", () => {
  const kinds = ["status", "waves", "formula", "cases", "benchmark", "dataset"];
  for (const locale of locales) {
    for (const kind of kinds) {
      const built = buildLocalWidget(kind, locale, {
        sessionId: "fst-test-01",
        formulaId: "wave3-dual",
        voiceActive: true,
        turnCount: 3,
        contextChars: 420,
      });
      assert.equal(built.descriptor.kind, kind);
      assert.ok(built.descriptor.metrics.length >= 3);
      assert.ok(built.traces.length >= 1);
      for (const trace of built.traces) {
        assert.equal(trace.status, "reference");
        assert.equal(trace.durationMs, undefined);
      }
      assert.ok(built.answer.length > 20);
    }
  }
});

test("the wave chart separates all official and late receipts and shows each board’s actual best", () => {
  for (const locale of locales) {
    const { descriptor, traces } = buildLocalWidget("waves", locale, {
      sessionId: "test", formulaId: "wave3-dual", voiceActive: false, turnCount: 0, contextChars: 0,
    });
    const scores = row => [row.ref, row.publicScore.toFixed(5), row.privateScore.toFixed(5)];
    const expected = row => [String(row.ref), row.public_score, row.private_score];
    assert.deepEqual(descriptor.waves.filter(row => row.official).map(scores), standings.submissions.map(expected));
    assert.deepEqual(descriptor.waves.filter(row => !row.official).map(scores), methods.practice.map(expected));
    assert.deepEqual(descriptor.metrics.map(metric => metric.value), ["0.85627", "0.81619", "0.99900", "0.99676"]);
    assert.deepEqual(descriptor.metrics.map(metric => metric.sub), ["#59392959 · 8/8", "#59392959 · 8/8", "#59400031", "#59400031"]);
    for (const entry of [...methods.on_time, ...methods.practice]) {
      assert.equal(descriptor.waves.find(point => point.ref === String(entry.ref)).shaShort, entry.team_csv_sha256?.slice(0, 12));
    }
    assert.ok(traces.some(trace => trace.sourcePath === methods.archived_standings_url && trace.sha256 === methods.archived_standings_sha256));
    assert.ok(descriptor.links.some(link => link.href === "/evidence/kaggle/wave-provenance.json"));
  }
});
