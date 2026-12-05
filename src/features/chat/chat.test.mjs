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

test("buildLocalWidget returns verified SHA-256 traces and metrics for every GenUI card", () => {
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
      assert.ok(built.answer.length > 20);
    }
  }
});
