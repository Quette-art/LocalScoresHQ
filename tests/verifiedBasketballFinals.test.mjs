import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { classifyGameNotification } from "../src/notificationPolicy.js";
import { applyVerifiedBasketballFinal, matchesSilentVerifiedBasketballFinal } from "../src/data/verifiedBasketballFinals.js";

const expected = [
  ["bb-d2751546-51a3-47d2-9927-81957c2d367f", 77, 34],
  ["bb-confirmed-g-2026-12-07-phelps-at-cardozo", 40, 21],
  ["bb-16ced326-85f9-4f30-b79a-2f04583093b3", 48, 65],
  ["bb-final-b-2026-12-07-chec-at-ron-brown", 36, 60],
  ["bb-77c2906d-2e0b-4885-81a8-f4a7ec771a3f", 39, 13],
];

test("nightly finals appear once with the existing score order and schedule provenance", () => {
  for (const [id, score1, score2] of expected) {
    const game = games.find((entry) => entry.id === id);
    assert.ok(game, id);
    const pair = [game.team1, game.team2].sort().join("|");
    assert.equal(games.filter((entry) => entry.date === game.date && entry.division === game.division &&
      [entry.team1, entry.team2].sort().join("|") === pair).length, 1, id);
    assert.deepEqual([game.score1, game.score2], [score1, score2], id);
    assert.match(game.sourceUrl, /^https:\/\//);
    assert.match(game.scheduleSourceUrl, /^https:\/\//);
    const pending = { ...game, score1: null, score2: null };
    assert.deepEqual([applyVerifiedBasketballFinal(pending).score1, applyVerifiedBasketballFinal(pending).score2],
      [score1, score2]);
    for (const unsafe of [{ ...pending, team1: "Wrong school" }, { ...pending, score2: 99 },
      { ...pending, status: "postponed" }]) assert.equal(applyVerifiedBasketballFinal(unsafe), unsafe);
  }
});

test("new and backfilled finals match the narrow website-only push exemption", () => {
  for (const [id] of expected) {
    const { sport, ...snapshotGame } = games.find((entry) => entry.id === id);
    assert.equal(classifyGameNotification(undefined, snapshotGame), "score");
    assert.equal(classifyGameNotification({ ...snapshotGame, score1: null, score2: null }, snapshotGame), "score");
    assert.ok(matchesSilentVerifiedBasketballFinal(snapshotGame));
    const correction = { ...snapshotGame, score1: snapshotGame.score1 + 1 };
    assert.equal(classifyGameNotification(snapshotGame, correction), "score");
    for (const changed of [correction, { ...snapshotGame, id: "other-game" },
      { ...snapshotGame, team2: "Wrong school" }, { ...snapshotGame, date: "2026-12-08" },
      { ...snapshotGame, division: "Girls JV" }]) assert.ok(!matchesSilentVerifiedBasketballFinal(changed));
  }
});
