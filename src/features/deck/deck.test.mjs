import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import nextConfig from "../../../next.config.ts";
import { kaggleResults, waveProvenance } from "../dashboard/kaggle-results.ts";
import { englishDeck } from "./content.ts";
import { FINE_TUNING_TECHNIQUES, fineTuningUiCopy } from "./finetuning-copy.ts";
import { currentResultSlide } from "./result-slide.ts";
import { localizedDecks } from "./translations.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const allDecks = {
  en: englishDeck,
  ...localizedDecks,
};

test("the server renders a complete SVG tooltip for each official submission", async () => {
  const visualUrl = new URL("./SlideVisual.tsx", import.meta.url);
  const cssUrl = new URL("./deck.module.css", import.meta.url);
  const loader = registerHooks({
    load(url, context, nextLoad) {
      if (url === cssUrl.href) return { format: "module", source: "export default {};", shortCircuit: true };
      if (url !== visualUrl.href) return nextLoad(url, context);
      const { outputText } = ts.transpileModule(readFileSync(visualUrl, "utf8"), {
        fileName: "SlideVisual.tsx",
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    },
  });
  try {
    const { SlideVisual } = await import(visualUrl.href);
    const svg = renderToStaticMarkup(createElement(SlideVisual, { slideIndex: 4, visuals: englishDeck.visuals }));
    const titles = [...svg.matchAll(/<title>([^<]*)<\/title>/g)].map(match => match[1]);
    const { publicLegend, privateLegend } = englishDeck.visuals.slide5;
    assert.deepEqual(titles, kaggleResults.submissions.map(entry =>
      `#${entry.ref} · ${entry.submitted_utc.split("T")[1]} · ${publicLegend} ${entry.public_score} · ${privateLegend} ${entry.private_score}`));
    assert.ok(svg.includes('data-practice-peak-ref="59400031"'));
    assert.ok(svg.includes("0.99900"));
    assert.ok(svg.includes("0.99676"));
  } finally {
    loader.deregister();
  }
});

test("all five locales provide complete controls, fullscreen labels, and five slides", () => {
  const locales = ["en", "es", "de", "fr", "it"];
  assert.deepEqual(Object.keys(allDecks), locales);

  for (const locale of locales) {
    const deck = allDecks[locale];
    assert.equal(deck.slides.length, 5, `${locale} must define 5 slides`);
    assert.ok(deck.controls.enterFullscreen.length > 0, `${locale} enterFullscreen required`);
    assert.ok(deck.controls.exitFullscreen.length > 0, `${locale} exitFullscreen required`);
    assert.notEqual(deck.controls.enterFullscreen, deck.controls.exitFullscreen);
    assert.ok(deck.controls.demo.length > 0, `${locale} pitch video label required`);
    assert.ok(deck.controls.vimeoTab.includes("Vimeo"), `${locale} vimeoTab must mention Vimeo`);
    assert.ok(deck.controls.localTab.length > 0, `${locale} localTab required`);
    assert.ok(deck.controls.vimeoTitle.length > 0, `${locale} vimeoTitle required`);
    assert.ok(deck.controls.localVideoTitle.length > 0, `${locale} localVideoTitle required`);
  }
});

test("pitch evidence preserves the archived five-entry score history and exact cutoff", () => {
  const archivedBytes = readFileSync(path.join(dir, "../../../public/evidence/kaggle/submissions.json"));
  const archivedDigest = createHash("sha256").update(archivedBytes).digest("hex");
  assert.equal(archivedDigest, "4634b6ff98b8399187a2bbce27d32bdf66f41733ddc0fb5e2a0f4d957b323d9f");
  assert.equal(waveProvenance.archived_standings_sha256, archivedDigest);
  const receipt = JSON.parse(readFileSync(path.join(dir, "../../../public/evidence/kaggle/wave-receipt.json"), "utf8"));
  const provenanceBytes = readFileSync(path.join(dir, "../../../public/evidence/kaggle/wave-provenance.json"));
  const provenanceDigest = createHash("sha256").update(provenanceBytes).digest("hex");
  assert.equal(receipt.wave_provenance.sha256, provenanceDigest);
  assert.equal(receipt.wave_provenance.observed_utc, waveProvenance.observed_utc);
  assert.equal(waveProvenance.practice.length, 12);
  assert.deepEqual(kaggleResults.submissions.map(entry => [entry.ref, entry.public_score, entry.private_score]), [
    [59378143, "0.32604", "0.32226"],
    [59392546, "0.35982", "0.35618"],
    [59392746, "0.43988", "0.44130"],
    [59392881, "0.63997", "0.68690"],
    [59392959, "0.85627", "0.81619"],
  ]);
  assert.equal(kaggleResults.ranked_submission_ref, 59392959);
  const ranked = kaggleResults.submissions.find(entry => entry.ref === kaggleResults.ranked_submission_ref);
  assert.equal(ranked.submitted_utc, "2026-12-05T13:29:36.513Z");
  assert.equal(waveProvenance.competition_close_utc, "2026-12-05T13:30:00Z");
  assert.equal(Date.parse(waveProvenance.competition_close_utc) - Date.parse(ranked.submitted_utc), 23_487);
  assert.equal(waveProvenance.ranked_submission_seconds_before_close, 23.487);
});

test("slide 5 reports both Kaggle scores, final rank and ranked reference in five locales", () => {
  assert.equal(kaggleResults.private_leaderboard.observed_utc, "2026-12-05T13:31:41Z");
  for (const [locale, deck] of Object.entries(allDecks)) {
    const current = currentResultSlide(locale, kaggleResults, waveProvenance.competition_close_utc);
    assert.equal(current.waveProvenance, true);
    for (const slide of [current, deck.slides[4]]) {
      assert.deepEqual(slide.items.map(item => item.value), ["0.85627", "0.81619", "8/8"]);
      assert.match(slide.note, /59392959/);
      assert.match(slide.note, /13:29:36\.513/);
      assert.match(slide.note, /13:31:41/);
      assert.match(slide.note, /23[.,]487/);
    }
    assert.match(deck.slides[4].note, /2026-12-05T13:29:36\.513Z/);
    assert.match(deck.slides[4].note, /13:30:00Z/);
    assert.match(deck.visuals.slide5.rankedEntry, /59392959/);
    assert.match(deck.visuals.slide5.rankedEntry, /8\s*\/\s*8|8th of 8/);
    for (const entry of kaggleResults.submissions) {
      assert.ok(deck.visuals.slide5.ariaLabel.replaceAll(",", ".").includes(entry.public_score));
    }
  }
});

test("all five locales provide accessible aria-labels and captions for all five slide diagrams", () => {
  const slideKeys = ["slide1", "slide2", "slide3", "slide4", "slide5"];

  for (const [locale, deck] of Object.entries(allDecks)) {
    for (const key of slideKeys) {
      const visual = deck.visuals[key];
      assert.ok(visual, `${locale} missing ${key} visual copy`);
      assert.ok(visual.ariaLabel.length >= 40, `${locale} ${key} ariaLabel must be descriptive`);
      assert.ok(visual.caption.length >= 20, `${locale} ${key} caption must be descriptive`);
    }
    assert.equal(deck.visuals.slide5.stepLabels.length, 5);
    assert.match(deck.visuals.slide1.qrBadge, /SPC-0200/);
  }
});

test("SlideVisual renders five accessible inline SVG diagrams using design tokens", () => {
  const visualSource = readFileSync(path.join(dir, "SlideVisual.tsx"), "utf8");
  const svgMatches = visualSource.match(/<svg\b/g) ?? [];
  const roleImgMatches = visualSource.match(/role="img"/g) ?? [];
  const ariaLabelMatches = visualSource.match(/aria-label=\{v\.ariaLabel\}/g) ?? [];

  assert.equal(svgMatches.length, 5, "SlideVisual must contain 5 distinct <svg> diagrams");
  assert.equal(roleImgMatches.length, 5, "All 5 <svg> diagrams must declare role='img'");
  assert.equal(ariaLabelMatches.length, 5, "All 5 <svg> diagrams must bind localized aria-label");
  assert.ok(visualSource.includes("evidence/kaggle/submissions.json"));
  assert.ok(visualSource.includes("data-submission-ref"));

  for (const token of ["var(--accent)", "var(--surface)", "var(--raised)", "var(--border)", "var(--text)", "var(--muted)", "var(--warm)"]) {
    assert.ok(visualSource.includes(token), `SlideVisual should use token ${token}`);
  }
  for (const datum of ["322", "78", "644", "4,096 + 1", "16/16", "11/16", "10/16", "8/16", "4/4"]) {
    assert.ok(visualSource.includes(datum), `SlideVisual must display verified figure ${datum}`);
  }
});

test("pitch deck embeds Vimeo video, local walkthrough fallback, fullscreen controls, and print isolation", () => {
  const deckSource = readFileSync(path.join(dir, "pitch-deck.tsx"), "utf8");
  const cssSource = readFileSync(path.join(dir, "deck.module.css"), "utf8");

  assert.ok(deckSource.includes("https://player.vimeo.com/video/1252913348?dnt=1&title=0&byline=0&portrait=0"));
  assert.ok(deckSource.includes("https://vimeo.com/1252913348"));
  assert.ok(deckSource.includes("/demo/foster-demo.mp4"));
  assert.ok(deckSource.includes("requestFullscreen"));
  assert.ok(deckSource.includes("exitFullscreen"));
  assert.ok(deckSource.includes("fullscreenchange"));
  assert.ok(deckSource.includes('event.key === "f" || event.key === "F"'));
  assert.ok(cssSource.includes("@media print"));
  assert.ok(cssSource.includes(".videoCard"));
});

test("CSP and Next.js COEP headers permit the Vimeo player on /deck while preserving require-corp elsewhere", async () => {
  const proxySource = readFileSync(path.join(dir, "../../proxy.ts"), "utf8");
  assert.ok(proxySource.includes("frame-src 'self' https://player.vimeo.com"));
  assert.ok(!proxySource.includes("unsafe-inline"));
  assert.ok(!proxySource.includes("unsafe-eval"));

  const headerRules = await nextConfig.headers();
  const rootIdx = headerRules.findIndex((rule) => rule.source === "/:path*");
  const deckIdx = headerRules.findIndex((rule) => rule.source === "/deck/:path*");

  assert.ok(rootIdx >= 0, "Global /:path* header rule must exist");
  assert.ok(deckIdx > rootIdx, "/deck/:path* COEP override must come after /:path*");

  const rootCoep = headerRules[rootIdx].headers.find((h) => h.key === "Cross-Origin-Embedder-Policy");
  const deckCoep = headerRules[deckIdx].headers.find((h) => h.key === "Cross-Origin-Embedder-Policy");

  assert.equal(rootCoep?.value, "require-corp");
  assert.equal(deckCoep?.value, "unsafe-none");
});

test("15 LLM Fine-Tuning Techniques matrix and reference infographic are complete across all five locales", () => {
  assert.equal(FINE_TUNING_TECHNIQUES.length, 15);
  const expectedNames = [
    "LoRA",
    "QLoRA",
    "Prefix Tuning",
    "Adapter Tuning",
    "Instruction Tuning",
    "P-Tuning",
    "BitFit",
    "Soft Prompts",
    "RLHF",
    "RLAIF",
    "DPO",
    "GRPO",
    "RLVR",
    "Multi-Task Tuning",
    "Federated Tuning",
  ];
  assert.deepEqual(
    FINE_TUNING_TECHNIQUES.map((t) => t.name),
    expectedNames,
  );

  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const ui = fineTuningUiCopy[locale];
    assert.ok(ui.headerButton.length > 0);
    assert.ok(ui.slide3Trigger.length > 0);
    for (const tech of FINE_TUNING_TECHNIQUES) {
      assert.ok(tech.mechanism[locale].length > 15, `${locale} ${tech.id} mechanism missing`);
      if (tech.fosterNote) {
        assert.ok(tech.fosterNote[locale].length > 10, `${locale} ${tech.id} fosterNote missing`);
      }
    }
  }

  const panelSource = readFileSync(path.join(dir, "FineTuningPanel.tsx"), "utf8");
  const deckSource = readFileSync(path.join(dir, "pitch-deck.tsx"), "utf8");
  assert.ok(panelSource.includes("/deck/llm-finetuning-15-techniques.jpg"));
  assert.ok(deckSource.includes("FineTuningPanel"));
});

test("fine-tuning matrix distinguishes measured adapter controls from reported practice", () => {
  const applied = FINE_TUNING_TECHNIQUES.filter(tech => tech.fosterStatus === "applied");
  const practice = FINE_TUNING_TECHNIQUES.filter(tech => tech.fosterStatus === "reported");
  assert.deepEqual(applied.map(tech => tech.id), ["adapter-tuning"]);
  assert.deepEqual(practice.map(tech => tech.id), ["lora"]);
  assert.equal(FINE_TUNING_TECHNIQUES.filter(tech => tech.fosterStatus === "reference").length, 13);
  assert.ok(practice[0].sources.includes("waves"));
  const practiceRefs = [59393458, 59396973, 59400031];
  const expected = practiceRefs.flatMap(ref => {
    const row = waveProvenance.practice.find(entry => entry.ref === ref);
    return [row.public_score, row.private_score, `#${ref}`];
  });
  for (const locale of Object.keys(allDecks)) {
    const note = practice[0].fosterNote[locale].replaceAll(",", ".");
    assert.deepEqual(note.match(/0\.\d{5}|#\d{8}/g), expected, `${locale} LoRA practice scores must match their references`);
  }
});
