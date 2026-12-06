import assert from "node:assert/strict";
import test from "node:test";
import { games } from "../src/data/games.js";
import { confirmedVarsityBasketball2026 as imported } from "../src/data/confirmedVarsityBasketball2026.js";

const key = ({ date, division, team1, team2 }) =>
  [date, division, ...[team1, team2].sort()].join("|");

test("verified schedule import has stable distinct IDs and no duplicate varsity matchups", () => {
  const published = games.filter(({ sport, ageGroup }) => sport === "Basketball" && ageGroup === "Varsity");
  const counts = new Map();
  for (const game of published) counts.set(key(game), 1 + (counts.get(key(game)) ?? 0));
  assert.equal(new Set(imported.map(({ id }) => id)).size, imported.length);
  for (const game of imported) {
    assert.equal(counts.get(key(game)), 1, key(game));
    assert.match(game.division, /^(Girls|Boys) Varsity$/);
    assert.ok(game.sourceUrl.startsWith("https://"));
    assert.equal(game.score1, null);
    assert.equal(game.score2, null);
  }
});

test("Parkdale's verified openers use Eastern dates and distinct varsity divisions", () => {
  const find = (date, team1, team2) => imported.find(x => x.date === date && x.team1 === team1 && x.team2 === team2);
  const boys = find("2026-12-08", "Parkdale", "Southern");
  const girls = find("2026-12-15", "Parkdale", "Suitland");
  assert.equal(boys?.division, "Boys Varsity");
  assert.equal(girls?.division, "Girls Varsity");
  assert.equal(boys?.time, "6:00 PM");
  assert.equal(girls?.time, "6:00 PM");
});
