import test from "node:test";
import assert from "node:assert/strict";
import { getBasketballStandings } from "../src/basketballStandings.js";
import { games as publishedGames } from "../src/data/games.js";

const game = (date, team1, team2, score1, score2, extra = {}) => ({
  date, team1, team2, score1, score2, sport: "Basketball", division: "Boys Varsity", ...extra,
});
const record = (rows, team) => {
  const { wins, losses } = rows.find(row => row.team === team);
  return [wins, losses];
};

test("records split by gender and region, including eligible crossovers but excluding WCAC and JV", () => {
  const games = [
    game("2026-12-07", "Jackson-Reed", "Bard", 70, 40),
    game("2026-12-07", "Bard", "Jackson Reed", 40, 70), // duplicate with reversed order
    game("2026-12-08", "Jackson-Reed", "Gonzaga", 50, 75), // WCAC
    game("2026-12-08", "Jackson-Reed", "Wise", 50, 60),
    game("2026-12-08", "Laurel", "Parkdale", null, null),
    game("2026-12-07", "Jackson-Reed", "Bard", 32, 50, { division: "Girls Varsity" }),
    game("2026-12-07", "Jackson-Reed", "Bard", 21, 89, { division: "Boys JV" }),
    game("2026-01-07", "Jackson-Reed", "Bard", 41, 58),
  ];
  const boysDC = getBasketballStandings(games, "Boys Varsity", "DC");
  const boysPG = getBasketballStandings(games, "Boys Varsity", "PG");
  const girlsDC = getBasketballStandings(games, "Girls Varsity", "DC");
  assert.deepEqual(record(boysDC, "Jackson-Reed"), [1, 1]);
  assert.deepEqual(record(boysDC, "Bard"), [0, 1]);
  assert.deepEqual(record(boysPG, "Wise"), [1, 0]);
  assert.deepEqual(record(girlsDC, "Bard"), [1, 0]);
  assert.deepEqual(boysPG.map(row => row.team), ["Wise", "Laurel", "Parkdale"]);
  assert.equal(boysPG[1].winPct, null);
  assert.equal(boysDC.some(({ team }) => team === "Gonzaga" || team === "Wise"), false);
  assert.equal(getBasketballStandings(games, "Boys JV", "DC").length, 0);
});

test("ignore blanks, non-finals, placeholders and conflicting duplicates; official forfeit counts once", () => {
  const games = [
    game("2026-12-08", "Phelps ACE", "Dunbar", "W", "L", { forfeit: true }),
    game("2026-12-08", "Phelps", "Dunbar", "W", "L", { forfeit: true }),
    game("2026-12-09", "Phelps", "Dunbar", 62, 44),
    game("2026-12-09", "Phelps", "Dunbar", 62, 46),
    game("2026-12-10", "Phelps", "Dunbar", 2, 3, { status: "in-progress" }),
    game("2026-12-11", "Dunbar", "Phelps", 20, 2, { status: "postponed" }),
    game("2026-12-12", "Phelps", "Dunbar", "", "  "),
    game("2026-12-13", "Phelps", "Dunbar", 46, 46),
    game("2026-12-14", "Phelps", "Opponent TBD", 65, 40),
  ];
  const rows = getBasketballStandings(games, "Boys Varsity", "DC");
  assert.deepEqual(record(rows, "Phelps"), [1, 0]);
  assert.deepEqual(record(rows, "Dunbar"), [0, 1]);
  assert.equal(rows[0].routeName, "Phelps");
});

test("published Cardozo–Phelps boys and girls finals both appear without mixing divisions", () => {
  const recent = publishedGames.filter(g => g.date === "2026-12-07");
  const boys = getBasketballStandings(recent, "Boys Varsity", "DC");
  const girls = getBasketballStandings(recent, "Girls Varsity", "DC");
  assert.deepEqual(record(boys, "Cardozo"), [1, 0]);
  assert.deepEqual(record(girls, "Phelps"), [1, 0]);
  assert.deepEqual(record(girls, "Cardozo"), [0, 1]);
});

test("basketball group filters follow the school, while keeping its posted overall record", () => {
  const games = [
    game("2026-12-08", "Cardozo", "DCI", 72, 67),
    game("2026-12-08", "Digital Pioneers Academy", "KIPP College Prep", 64, 53),
    game("2026-12-08", "Wise", "Largo", 48, 53),
    game("2026-12-08", "Phelps ACE", "SEED DC", 30, 40, { division: "Girls Varsity" }),
    game("2026-12-08", "Parkside", "Phelps", 64, 52, { division: "Girls Varsity" }),
  ];
  const rows = (division, region, group) => getBasketballStandings(games, division, region, group);
  assert.deepEqual(rows("Boys Varsity", "DC", "dciaa").map(({ team, wins }) => [team, wins]), [["Cardozo", 1]]);
  assert.deepEqual(rows("Boys Varsity", "DC", "pcsaa-a").map(({ team }) => team), ["Digital Pioneers Academy", "DC International"]);
  assert.deepEqual(rows("Boys Varsity", "DC", "pcsaa-aa").map(({ team }) => team), ["KIPP College Prep"]);
  assert.deepEqual(rows("Boys Varsity", "PG", "pg-4a").map(({ team }) => team), ["Wise"]);
  assert.deepEqual(rows("Boys Varsity", "PG", "pg-3a-2a-1a").map(({ team, wins }) => [team, wins]), [["Largo", 1]]);
  assert.deepEqual(rows("Girls Varsity", "DC", "dciaa").map(({ team, losses }) => [team, losses]), [["Phelps", 2]]);
  assert.deepEqual(rows("Girls Varsity", "DC", "pcsaa-aa").map(({ team }) => team), ["Parkside"]);
  assert.deepEqual(rows("Boys Varsity", "PG", "pcsaa-a"), []);
});
