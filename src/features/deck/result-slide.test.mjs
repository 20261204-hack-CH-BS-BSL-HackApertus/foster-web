import assert from "node:assert/strict";
import test from "node:test";
import { kaggleResults, withWaveAttribution } from "../dashboard/kaggle-results.ts";
import { currentResultSlide } from "./result-slide.ts";

const publicBoard = { score: "0.32604", rank: 8, ranked_teams: 8, tied: false, observed_utc: "2026-12-05T13:20:00Z" };
const results = { public_leaderboard: publicBoard, private_leaderboard: null, submissions: [] };

const archivedEntry = { ref: 701, method: "unverifiedTeam", submitted_utc: "2026-12-01T10:15:42.69Z", public_score: "0.44000", private_score: "0.42000" };
const archivedBoard = {
  public_leaderboard: { score: archivedEntry.public_score },
  private_leaderboard: { score: archivedEntry.private_score },
  submissions: [archivedEntry],
};
const onTime = { ref: 701, method: "wave3", accepted_utc: "2026-12-01T10:15:42.690Z", public_score: "0.44000", private_score: "0.42000", team_csv_sha256: "a".repeat(64) };
const supplement = { ranked_submission_ref: 701, on_time: [onTime], practice: [], retained_csv_audit: { matched_refs: [701] } };

test("wave attribution requires the archived reference, instant and both scores", () => {
  const matched = withWaveAttribution(archivedBoard, supplement);
  assert.equal(matched.submissions[0].method, "wave3");
  assert.equal(matched.submissions[0].file_sha256, onTime.team_csv_sha256);
  assert.equal(matched.ranked_submission_ref, 701);
  assert.equal(archivedBoard.submissions[0].method, "unverifiedTeam");

  for (const change of [
    { ref: 702 },
    { accepted_utc: "2026-12-01T10:15:42.691Z" },
    { public_score: "0.44001" },
    { private_score: "0.42001" },
  ]) {
    const unmatched = withWaveAttribution(archivedBoard, { ...supplement, on_time: [{ ...onTime, ...change }] });
    assert.equal(unmatched.submissions[0].method, "unverifiedTeam");
    assert.equal(unmatched.submissions[0].file_sha256, undefined);
    assert.equal(unmatched.ranked_submission_ref, undefined);
  }
});

test("wave file hashes require a retained copy audit for the same submission", () => {
  for (const audit of [undefined, { matched_refs: [] }, { matched_refs: [702] }]) {
    const attributed = withWaveAttribution(archivedBoard, { ...supplement, retained_csv_audit: audit });
    assert.equal(attributed.submissions[0].method, "wave3");
    assert.equal(attributed.submissions[0].file_sha256, undefined);
  }
  const audited = kaggleResults.submissions.filter(entry => entry.file_sha256);
  assert.deepEqual(audited.map(entry => [entry.ref, entry.file_sha256.slice(0, 8)]), [
    [59392746, "461bbe26"], [59392881, "851ebbcb"], [59392959, "a163f0a9"],
  ]);
});

test("practice metadata cannot supply or replace an eligible method", () => {
  const practice = [{ ...onTime, method: "practice" }];
  const onlyPractice = withWaveAttribution(archivedBoard, { ...supplement, on_time: [], practice });
  assert.equal(onlyPractice.submissions[0].method, "unverifiedTeam");
  assert.equal(onlyPractice.submissions[0].file_sha256, undefined);
  assert.equal(onlyPractice.ranked_submission_ref, undefined);
  const both = withWaveAttribution(archivedBoard, { ...supplement, practice });
  assert.equal(both.submissions[0].method, "wave3");
  assert.equal(both.ranked_submission_ref, 701);
});

test("an eligible method acquires a ranked reference only when both boards agree", () => {
  for (const change of [
    { public_leaderboard: { score: "0.44001" } },
    { private_leaderboard: { score: "0.42001" } },
    { private_leaderboard: null },
    { private_leaderboard: undefined },
  ]) {
    const unmatched = withWaveAttribution({ ...archivedBoard, ...change }, supplement);
    assert.equal(unmatched.submissions[0].method, "wave3");
    assert.equal(unmatched.ranked_submission_ref, undefined);
  }
});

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

test("pitch binds the Wave 3 description to Kaggle’s ranked reference and both scores", () => {
  const wave = { ref: 59392959, method: "wave3", public_score: "0.85627", private_score: "0.81619" };
  const board = {
    public_leaderboard: { ...publicBoard, score: wave.public_score },
    private_leaderboard: { ...publicBoard, score: wave.private_score },
    ranked_submission_ref: wave.ref,
    submissions: [wave, { ...wave, ref: 1, method: "unverifiedTeam" }],
  };
  for (const locale of ["en", "es", "de", "fr", "it"]) {
    const slide = currentResultSlide(locale, board);
    assert.equal(slide.waveProvenance, true);
    assert.deepEqual(slide.items.map(item => item.value), ["0.85627", "0.81619", "8/8"]);
    assert.match(slide.note, /59392959/);
    assert.match(slide.body, /INV-/);
    assert.match(slide.body, /73/);
    assert.match(slide.body, /14/);
  }
  for (const changed of [
    { ranked_submission_ref: undefined },
    { ranked_submission_ref: 1 },
    { private_leaderboard: null },
    { public_leaderboard: { ...board.public_leaderboard, score: "0.90000" } },
    { private_leaderboard: { ...board.private_leaderboard, score: "0.90000" } },
  ]) {
    const slide = currentResultSlide("en", { ...board, ...changed });
    assert.equal(slide.waveProvenance, false);
    assert.doesNotMatch(slide.body, /INV-|73|14/);
  }
});
