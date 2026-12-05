import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { getFootballScoreboardMascot, getScoreMascot, getStandingsMascot, getTeamMascot } from "../src/data/teamMascots.js";

test("new football branding covers the four teams that had fallback initials", () => {
  for (const name of ["Quince Orchard", "Churchill", "Sherwood", "Mergenthaler Vo-Tech"]) {
    const crest = getTeamMascot(name);
    const mark = getFootballScoreboardMascot(name);
    assert.ok(crest && mark && crest !== mark, name);
    assert.equal(getScoreMascot(name, "Football"), mark);
    assert.equal(getStandingsMascot(name), mark);
    for (const image of [crest, mark]) assert.ok(existsSync(new URL(`../public${image}`, import.meta.url)), image);
  }
});

test("the football scoreboard override does not alter existing schools’ artwork", () => {
  for (const name of ["Flowers", "Suitland", "Digital Pioneers Academy", "Phelps ACE", "McKinley Tech", "Eastern"]) {
    assert.equal(getFootballScoreboardMascot(name), null, name);
  }
  assert.equal(getScoreMascot("Phelps ACE", "Football"), null);
});
