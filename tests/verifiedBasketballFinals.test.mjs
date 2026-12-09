import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { classifyGameNotification } from "../src/notificationPolicy.js";
import { applyVerifiedBasketballFinal, matchesSilentVerifiedBasketballFinal } from "../src/data/verifiedBasketballFinals.js";

const expected = [
  ["bb-2e7171bb-d3d9-4321-9c7d-a5c972418ec3", 79, 39],
  ["bb-16cd3010-7e05-4bb7-b3bd-1a501c5d7dae", 76, 62],
  ["bb-b6d6d35c-d5b1-4a46-bfe8-4936cfd1af8c", 76, 87],
  ["bb-418557f7-ac2a-41b6-a190-c7aefa3ecb35", 5, 63],
  ["bb-7c6d5d1d-45d6-40c1-83ae-1fad88dd16aa", 41, 73],
  ["bb-75eab8a2-5701-413f-b984-ffed497aebbd", 64, 81],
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
      { ...snapshotGame, team2: "Wrong school" }, { ...snapshotGame, date: "2026-12-09" },
      { ...snapshotGame, division: "Girls JV" }, { ...snapshotGame, forfeit: true }]) assert.ok(!matchesSilentVerifiedBasketballFinal(changed));
  }
});

test("official forfeit uses the existing W/L display and suppresses only its exact alert", () => {
  const id = "bb-confirmed-g-2026-12-07-ballou-at-anacostia";
  const matches = games.filter(game => game.date === "2026-12-07" &&
    game.division === "Girls Varsity" && [game.team1, game.team2].sort().join("|") === "Anacostia|Ballou");
  assert.equal(matches.length, 1);
  const [final] = matches;
  assert.deepEqual([final.id, final.team1, final.team2, final.score1, final.score2, final.forfeit],
    [id, "Ballou", "Anacostia", "W", "L", true]);
  const pending = { ...final, score1: null, score2: null, forfeit: false };
  assert.equal(classifyGameNotification(pending, final), "score");
  assert.deepEqual(applyVerifiedBasketballFinal(pending), final);
  assert.ok(matchesSilentVerifiedBasketballFinal(final));
  for (const changed of [{ ...final, forfeit: false }, { ...final, score1: "L", score2: "W" },
    { ...final, score1: 2, score2: 0, forfeit: false }]) {
    assert.ok(!matchesSilentVerifiedBasketballFinal(changed));
  }
});
