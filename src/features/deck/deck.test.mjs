import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import nextConfig from "../../../next.config.ts";
import submissions from "../../../public/evidence/kaggle/submissions.json" with { type: "json" };
import { englishDeck } from "./content.ts";
import { FINE_TUNING_TECHNIQUES, fineTuningUiCopy } from "./finetuning-copy.ts";
import { localizedDecks } from "./translations.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const allDecks = {
  en: englishDeck,
  ...localizedDecks,
};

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

test("slide 5 reports verified final Kaggle standings (0.85627 public / 0.81619 private / 200) across all five locales", () => {
  assert.equal(submissions.public_leaderboard.score, "0.85627");
  assert.equal(submissions.private_leaderboard.score, "0.81619");

  for (const [locale, deck] of Object.entries(allDecks)) {
    const slide5 = deck.slides[4];
    assert.deepEqual(
      slide5.items.map((item) => item.value),
      ["0.85627", "0.81619", "200"],
      `${locale} slide 5 items must match official standings`,
    );
    for (const milestone of ["0.32604", "0.35982", "0.43988", "0.63997", "0.85627", "0.81619", "59392959"]) {
      assert.ok(
        slide5.body.includes(milestone) || slide5.note.includes(milestone),
        `${locale} slide 5 must include milestone ${milestone}`,
      );
    }
    assert.match(slide5.note, /2026-12-05T13:29:36Z/);
    assert.match(slide5.note, /13:30:00Z/);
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

  for (const token of ["var(--accent)", "var(--surface)", "var(--raised)", "var(--border)", "var(--text)", "var(--muted)", "var(--warm)"]) {
    assert.ok(visualSource.includes(token), `SlideVisual should use token ${token}`);
  }
  for (const datum of ["SPC-0200", "322", "78", "644", "4,096 + 1", "16/16", "11/16", "10/16", "8/16", "4/4", "0.85627", "0.81619"]) {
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
