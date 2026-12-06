import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { matchesSilentDecemberBackfill, missingBasketballCardsDec4to5 } from "../src/data/basketballFinalsDec4to5.js";
import { makeShareScoreboard } from "../src/scoreboardShare.js";

test("first-week varsity finals keep their scheduled game IDs and feed Daily Wrap", () => {
  const joined = games.filter(matchesSilentDecemberBackfill);
  assert.equal(joined.length, 46);
  assert.equal(new Set(joined.map(({ id }) => id)).size, 46);
  const mssd = joined.find(({ id }) => id === "gbb-roosevelt-2026-12-04");
  assert.deepEqual([mssd.team1, mssd.team2, mssd.score1, mssd.score2],
    ["Theodore Roosevelt", "Model Secondary School for the Deaf", 10, 53]);
  assert.equal(makeShareScoreboard(joined, "2026-12-04", { finalsOnly: true }).shown, 25);
  assert.equal(makeShareScoreboard(joined, "2026-12-05", { finalsOnly: true }).shown, 21);
  assert.equal(matchesSilentDecemberBackfill({ ...mssd, score2: 54 }), false);
});

test("missing cards appear only once per matchup with result provenance", () => {
  assert.equal(missingBasketballCardsDec4to5.length, 24);
  const all = games.filter((g) => g.sport === "Basketball" && g.ageGroup === "Varsity" &&
    ["2026-12-04", "2026-12-05"].includes(g.date));
  for (const added of missingBasketballCardsDec4to5) {
    const matches = all.filter(g => g.date === added.date && g.division === added.division &&
      [g.team1, g.team2].includes(added.team1) && [g.team1, g.team2].includes(added.team2));
    assert.equal(matches.length, 1, added.id);
    assert.equal(matches[0].id, added.id);
    assert.ok(matchesSilentDecemberBackfill(matches[0]), added.id);
    assert.match(matches[0].sourceUrl, /^https:\/\//);
  }
  const showcase = all.find(({ id }) => id === "bb-1fd20a75-e05d-43b7-afba-28192ff3ab4a");
  assert.deepEqual([showcase.score1, showcase.score2], [66, 88]);
  assert.match(showcase.sourceUrl, /capitalcitynationalshowcase/);
  assert.match(showcase.scheduleSourceUrl, /maxpreps/);
  for (const id of ["bb-fb8a48b2-ad18-4500-b992-e5845690be49", "gbb-roosevelt-2026-12-05"]) {
    const unverified = all.find(g => g.id === id);
    assert.equal(unverified.score1, null);
    assert.equal(unverified.score2, null);
  }
});
