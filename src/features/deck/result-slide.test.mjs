import assert from "node:assert/strict";
import test from "node:test";
import { currentResultSlide } from "./result-slide.ts";

const publicBoard = { score: "0.32604", rank: 8, ranked_teams: 8, tied: false, observed_utc: "2026-12-05T13:20:00Z" };
const results = { public_leaderboard: publicBoard, private_leaderboard: null, submissions: [] };

test("pitch keeps the archived fifth slide when the public result is unchanged", () => {
  assert.equal(currentResultSlide("en", results), null);
  const lower = { ref: 2, public_score: "0.2", private_score: null };
  assert.equal(currentResultSlide("en", { ...results, submissions: [lower] }), null);
  assert.equal(currentResultSlide("en", { ...results, public_leaderboard: { ...publicBoard, rank: null, ranked_teams: null, tied: null } }), null);
});

test("pitch reads a changed team score from the public board and preserves a missing rank", () => {
  const changed = { ...publicBoard, score: "0.48", rank: null, tied: null };
  const slide = currentResultSlide("en", { ...results, public_leaderboard: changed, submissions: [{ ref: 3, public_score: "0.1" }] });
  assert.deepEqual(slide.items.map(item => item.value), ["0.48", "—", "1"]);
  assert.equal(slide.items[1].label, "Public rank");
  assert.match(slide.note, /2026-12-05 13:20:00 UTC/);
  assert.match(slide.note, /has not reported/);
});

test("pitch recognises rank, field-size and tie changes independently", () => {
  const rankChanged = currentResultSlide("en", { ...results, public_leaderboard: { ...publicBoard, rank: 7, ranked_teams: null } });
  assert.equal(rankChanged.items[1].value, "7");
  const fieldChanged = currentResultSlide("en", { ...results, public_leaderboard: { ...publicBoard, ranked_teams: 9 } });
  assert.equal(fieldChanged.items[1].value, "8/9");
  const tieChanged = currentResultSlide("en", { ...results, public_leaderboard: { ...publicBoard, tied: true } });
  assert.equal(tieChanged.items[1].label, "Public rank (tied)");
});

test("pitch separates private and public results in five languages", () => {
  const final = { ...publicBoard, score: "0.41", rank: 6, tied: true, observed_utc: "2026-12-05T13:40:00Z" };
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const slide = currentResultSlide(locale, { ...results, private_leaderboard: final });
    assert.deepEqual(slide.items.map(item => item.value), ["0.32604", "0.41", "6/8"]);
    assert.match(slide.items[2].label, /\(.+\)/);
    assert.match(slide.note, /2026-12-05 13:40:00 UTC/);
  }
  const unknown = currentResultSlide("en", { ...results, private_leaderboard: { ...final, rank: null, tied: null } });
  assert.deepEqual(unknown.items[2], { label: "Final rank", value: "—" });
});

test("pitch attributes a uniquely matching unverified team entry without guessing its method", () => {
  const final = { ...publicBoard, score: "0.41" };
  const unknown = { ref: 901, method: "unverifiedTeam", private_score: "0.41000" };
  const known = { ref: 902, method: "focused8", private_score: "0.3" };
  const board = { ...results, private_leaderboard: final };
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const slide = currentResultSlide(locale, { ...board, submissions: [known, unknown] });
    assert.match(slide.note, /901/);
    assert.doesNotMatch(slide.note, /902|Apertus|Foster-One/);
  }
  const tied = currentResultSlide("en", { ...board, submissions: [unknown, { ...known, private_score: "0.41" }] });
  assert.doesNotMatch(tied.note, /901|902/);
  const knownBest = currentResultSlide("en", { ...board, submissions: [{ ...known, private_score: "0.41" }] });
  assert.doesNotMatch(knownBest.note, /unverified|901|902/);
});
