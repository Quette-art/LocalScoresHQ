import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { matchesSilentDecemberBackfill } from "../src/data/basketballFinalsDec4to5.js";
import { makeShareScoreboard } from "../src/scoreboardShare.js";

test("six first-week varsity finals keep their scheduled game IDs and feed Daily Wrap", () => {
  const joined = games.filter(matchesSilentDecemberBackfill);
  assert.equal(joined.length, 6);
  assert.equal(new Set(joined.map(({ id }) => id)).size, 6);
  const mssd = joined.find(({ id }) => id === "gbb-roosevelt-2026-12-04");
  assert.deepEqual([mssd.team1, mssd.team2, mssd.score1, mssd.score2],
    ["Theodore Roosevelt", "Model Secondary School for the Deaf", 10, 53]);
  assert.equal(makeShareScoreboard(joined, "2026-12-04", { finalsOnly: true }).shown, 4);
  assert.equal(makeShareScoreboard(joined, "2026-12-05", { finalsOnly: true }).shown, 2);
  assert.equal(matchesSilentDecemberBackfill({ ...mssd, score2: 54 }), false);
});
