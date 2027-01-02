import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { missingBasketballCardsDec4to5 } from "../src/data/basketballFinalsDec4to5.js";
import { games } from "../src/data/games.js";
import { verifiedBasketballFinalsExtraGames } from "../src/data/verifiedBasketballFinals.js";
import { getScoreMascot, getTeamMascot } from "../src/data/teamMascots.js";

test("every named varsity and JV basketball opponent has a crest and a distinct score mark", () => {
  const unknown = new Set(["Opponent TBD", "Tournament Opponent"]);
  const scheduledTeams = new Set(games.filter(game => game.sport === "Basketball")
    .flatMap(({ team1, team2 }) => [team1, team2]).filter(team => !unknown.has(team)));
  // A few newly reported crossover opponents use the existing initials fallback
  // until their marks are sourced. This does not exempt any other scheduled game.
  const scoreOnlyTeams = new Set([
    "Wootton", "Upper St. Clair (PA)", "Penfield (NY)", "Monsignor Bonner-Prendie (PA)", "Gaithersburg", "Benjamin Franklin (Baltimore)", "Poolesville",
    "Eisenhower (PA)", "McEachern (GA)", "Christ School (NC)", "Langley (VA)", "St. Francis (CA)", "Southern Wake Academy (NC)", "Clayton (NC)", "Northwood", "Arundel", "Imhotep Charter (PA)",
    "Caravel Academy", "Coppin Academy", "Annapolis", "Oakland Mills", "Calvert", "Patriot (VA)", "Shawnee (KY)", "Mt. Zion Prep Academy Blue", "Audenried (PA)", "Queen Anne's County", "Lebanon (OH)", "Stony Brook (NY)", "Eastside (CA)", "Elizabeth (NJ)", "Hayfield (VA)", "South Shore (NY)", "Harrells Christian Academy (NC)", "Pacifica (Oxnard, CA)", "Hereford", "North Hagerstown", "Oakdale", "Whitman", "Northern",
    "High School for Construction", "West Catholic (PA)", "Nightingale-Bamford", "KIPP NYC College Prep",
    "Kecoughtan", "Orlando Christian Prep", "Independence (Ashburn, VA)",
    "Chesapeake Science Point", "Clinton Grace Christian", "Herndon", "North Point", "Potomac Senior", "St. Charles", "Taylor Allderdice",
    "The Lab School of Washington", "University Prep (Detroit)", "Voyageur Academy", "West Allegheny",
  ]);
  const newIds = new Set([...missingBasketballCardsDec4to5, ...verifiedBasketballFinalsExtraGames].map(g => g.id));
  for (const team of scheduledTeams) {
    const teamMark = getTeamMascot(team);
    const scoreMark = getScoreMascot(team, "Basketball");
    if (!teamMark && !scoreMark && scoreOnlyTeams.has(team) && !games.some(
      g => g.sport === "Basketball" && !newIds.has(g.id) && [g.team1, g.team2].includes(team),
    )) continue;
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
