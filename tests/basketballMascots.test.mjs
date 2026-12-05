import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { games } from "../src/data/games.js";
import { getScoreMascot, getTeamMascot } from "../src/data/teamMascots.js";

test("every named varsity and JV basketball opponent has a crest and a distinct score mark", () => {
  const unknown = new Set(["Opponent TBD", "Tournament Opponent"]);
  const scheduledTeams = new Set(games.filter(game => game.sport === "Basketball")
    .flatMap(({ team1, team2 }) => [team1, team2]).filter(team => !unknown.has(team)));
  for (const team of scheduledTeams) {
    const teamMark = getTeamMascot(team);
    const scoreMark = getScoreMascot(team, "Basketball");
    assert.ok(teamMark && scoreMark, `${team} needs both marks`);
    assert.notEqual(teamMark, scoreMark, `${team} needs a distinct compact mark`);
    for (const mark of [teamMark, scoreMark]) {
      if (mark.startsWith("/mascots/optimized/basketball/")) {
        assert.ok(existsSync(new URL(`../public${mark}`, import.meta.url)), mark);
      }
    }
  }
});

test("school branding aliases preserve separate squads and similarly named schools", () => {
  assert.equal(getTeamMascot("New Hope Academy Regional"), getTeamMascot("New Hope Academy National"));
  assert.notEqual(getTeamMascot("SEED"), getTeamMascot("SEED DC"));
  assert.notEqual(getTeamMascot("Seton"), getTeamMascot("Elizabeth Seton"));
  assert.notEqual(getTeamMascot("Grace Christian School"), getTeamMascot("Grace Christian Academy"));
});

test("new compact basketball marks do not replace other sports' existing marks", () => {
  assert.equal(getScoreMascot("Jackson-Reed", "Football"), null);
  assert.match(getScoreMascot("Jackson-Reed", "Basketball"), /jackson-reed-score-v2\.webp$/);
  assert.match(getTeamMascot("Jackson-Reed"), /optimized\/jackson-reed\.webp$/);
});


test("mascot-first rebrand replaces the generic shields on both basketball screens", () => {
  for (const [team, slug] of [
    ["Dominion", "dominion-sterling"], ["LIFE Male STEAM Academy", "life-male-steam"],
    ["Nansemond-Suffolk Academy", "nansemond-suffolk"],
  ]) {
    assert.ok(getTeamMascot(team).endsWith(`${slug}-crest-v2.webp`));
    assert.ok(getScoreMascot(team, "Basketball").endsWith(`${slug}-score-v2.webp`));
  }
  assert.ok(getScoreMascot("John R. Thompson Jr.", "Basketball").endsWith("thompson-score-v1.webp"));
  assert.ok(getScoreMascot("DC International", "Basketball").endsWith("dc-international-dci-score-v2.webp"));
  assert.ok(getScoreMascot("Riverdale Baptist", "Basketball").endsWith("riverdale-baptist-score-v1.webp"));
});
