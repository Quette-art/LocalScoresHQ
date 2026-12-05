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

test("the compact marks are reused on football cards without replacing team crests", () => {
  const teams = ["KIPP College Prep", "Jackson-Reed", "KIPP DC Legacy", "McKinley Tech",
    "Phelps ACE", "Riverdale Baptist", "Digital Pioneers Academy", "Bishop Ireton", "H.D. Woodson"];
  for (const team of teams) {
    const scoreMark = getScoreMascot(team, "Football");
    assert.ok(scoreMark);
    assert.equal(scoreMark, getScoreMascot(team, "Basketball"));
    assert.notEqual(scoreMark, getTeamMascot(team));
    assert.equal(getScoreMascot(team, "Soccer"), null);
    assert.ok(existsSync(new URL(`../public${scoreMark}`, import.meta.url)), scoreMark);
  }
  assert.match(getTeamMascot("Jackson-Reed"), /optimized\/jackson-reed\.webp$/);
});

test("football aliases use the shared art without combining distinct schools", () => {
  for (const [football, basketball] of [["Milford Mill", "Milford Mill Academy"], ["SEED School", "SEED"]]) {
    assert.ok(getTeamMascot(football));
    assert.equal(getTeamMascot(football), getTeamMascot(basketball));
    assert.equal(getScoreMascot(football, "Football"), getScoreMascot(basketball, "Basketball"));
  }
  assert.notEqual(getTeamMascot("SEED School"), getTeamMascot("SEED DC"));
});
