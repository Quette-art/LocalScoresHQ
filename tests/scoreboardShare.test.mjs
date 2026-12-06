import test from "node:test";
import assert from "node:assert/strict";
import { makeShareScoreboard, scoreboardShareDate } from "../src/scoreboardShare.js";

const date = "2026-12-04";
const row = (changes = {}) => ({
  date, division: "Boys Varsity", sport: "Basketball", team1: "Parkdale", team2: "Wise",
  score1: null, score2: null, time: "7:15 PM", ...changes,
});

test("scoreboard uses the selected date, separates varsity groups, and deduplicates final scores", () => {
  const board = makeShareScoreboard([
    row(), row({ team1: "Wise", team2: "Parkdale", score1: 74, score2: 62 }),
    row({ division: "Girls Varsity" }), row({ division: "Boys JV" }),
    row({ date: "2026-12-05" }), row({ team2: "Opponent TBD" }),
    row({ sport: "Football" }),
  ], date);
  assert.equal(board.total, 2);
  assert.equal(board.finals, 1);
  assert.deepEqual(board.groups.map(g => g.label), ["Boys Varsity", "Girls Varsity"]);
  assert.deepEqual(board.groups.map(g => g.games[0].score1), ["74", null]);
  assert.match(scoreboardShareDate(date), /Friday, December 4, 2026/);
});

test("finals-only does not present live, postponed or unfinished games as finals", () => {
  const games = [
    row({ score1: 0, score2: 39 }),
    row({ team2: "Bowie", status: "in-progress", score1: 10, score2: 9 }),
    row({ team2: "Largo", status: "postponed", score1: 0, score2: 0 }),
    row({ team2: "Crossland", time: "TBD" }),
    row({ team2: "Suitland", forfeit: true, score1: "L", score2: "W" }),
  ];
  const all = makeShareScoreboard(games, date);
  const finals = makeShareScoreboard(games, date, { finalsOnly: true });
  assert.equal(all.shown, 5);
  assert.deepEqual(all.groups[0].games.map(g => g.label), ["Final", "In progress", "Postponed", "Time TBD", "Forfeit"]);
  assert.equal(finals.shown, 2);
  assert.deepEqual(finals.groups[0].games.map(g => g.score1), ["0", "L"]);
});

test("finals-only on a schedule-only date yields an empty preview", () => {
  assert.equal(makeShareScoreboard([row()], date, { finalsOnly: true }).shown, 0);
});
