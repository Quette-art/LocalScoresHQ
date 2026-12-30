import { hasFinalScore } from "./notificationPolicy.js";

export const basketballStandingsDivisions = ["Boys Varsity", "Girls Varsity"];

const dc = [
  "Anacostia", "Ballou", "Banneker", "Bard", "BASIS", "Capital City Public Charter School",
  "Cardozo", "Columbia Heights Educational Campus", "Coolidge", "DC International",
  "Digital Pioneers Academy", "Dunbar", "E.L. Haynes", "Eastern", "Friendship Collegiate Academy",
  "Friendship Tech Prep Academy", "Girls Global Academy", "H.D. Woodson", "Idea", "Jackson-Reed",
  "John R. Thompson Jr.", "KIPP College Prep", "KIPP DC Legacy College Prep",
  "Maya Angelou Public Charter", "McKinley Tech", "Model Secondary School for the Deaf",
  "Parkside", "Paul Public Charter International", "Phelps", "Richard Wright Public Charter School",
  "Ron Brown", "SEED DC", "School Without Walls", "Sojourner Truth Montessori",
  "Theodore Roosevelt", "Thurgood Marshall Academy", "Washington Latin Public Charter School",
  "Washington Leadership",
];
const pg = [
  "Bladensburg", "Bowie", "Central", "Chesapeake Math & IT Academy North",
  "Chesapeake Math & IT Academy South", "College Park Academy", "Crossland", "DuVal",
  "Eleanor Roosevelt", "Fairmont Heights", "Flowers", "Frederick Douglass", "Friendly",
  "Gwynn Park", "High Point", "International High School at Largo", "Largo", "Laurel",
  "Northwestern", "Oxon Hill", "Parkdale", "Potomac", "Suitland", "Surrattsville", "Wise",
];

// 2026–27 basketball groups; do not reuse football's Stars / Stripes.
const dciaa = [
  "Anacostia", "Ballou", "Banneker", "Bard", "Cardozo", "Columbia Heights Educational Campus",
  "Coolidge", "Dunbar", "Eastern", "H.D. Woodson", "Jackson-Reed", "John R. Thompson Jr.",
  "McKinley Tech", "Phelps", "School Without Walls", "Theodore Roosevelt",
];
const pcsaaA = [
  "Capital City Public Charter School", "DC International", "Digital Pioneers Academy",
  "E.L. Haynes", "Idea", "KIPP DC Legacy College Prep", "Richard Wright Public Charter School",
  "SEED DC", "Sojourner Truth Montessori", "Washington Latin Public Charter School", "Washington Leadership",
];
const pcsaaAA = ["Friendship Collegiate Academy", "Friendship Tech Prep Academy", "KIPP College Prep", "Parkside", "Thurgood Marshall Academy"];
const pg4A = ["Bladensburg", "Bowie", "DuVal", "Eleanor Roosevelt", "Flowers", "High Point",
  "Laurel", "Northwestern", "Parkdale", "Suitland", "Wise"];
const pgSmall = ["Central", "Chesapeake Math & IT Academy North", "Chesapeake Math & IT Academy South",
  "College Park Academy", "Crossland", "Fairmont Heights", "Frederick Douglass", "Friendly", "Gwynn Park",
  "International High School at Largo", "Largo", "Oxon Hill", "Potomac", "Surrattsville"];

// Membership sources: DCIAA public basketball standings (both gender selections),
// current PCSAA team and league pages, and the PGCPS basketball grouping in the
// district athletics handbook / county basketball standings. Leave unknowns in All.
const leagueMembers = {
  dciaa: { "Boys Varsity": [...dciaa, "Ron Brown"], "Girls Varsity": dciaa },
  "pcsaa-a": {
    "Boys Varsity": [...pcsaaA, "BASIS", "Maya Angelou Public Charter"],
    "Girls Varsity": [...pcsaaA, "Girls Global Academy"],
  },
  "pcsaa-aa": {
    "Boys Varsity": [...pcsaaAA, "Paul Public Charter International"],
    "Girls Varsity": pcsaaAA,
  },
  "pg-4a": { "Boys Varsity": pg4A, "Girls Varsity": pg4A },
  "pg-3a-2a-1a": { "Boys Varsity": pgSmall, "Girls Varsity": pgSmall },
};

export const basketballLeagueOptions = {
  DC: [{ id: "all", label: "All" }, { id: "dciaa", label: "DCIAA" },
    { id: "pcsaa-a", label: "PCSAA A" }, { id: "pcsaa-aa", label: "PCSAA AA" }],
  PG: [{ id: "all", label: "All" }, { id: "pg-4a", label: "4A" },
    { id: "pg-3a-2a-1a", label: "3A / 2A / 1A" }],
};

const nameKey = (name) => String(name ?? "").toLowerCase()
  .replace(/&/g, " and ").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const aliases = new Map([...dc, ...pg].map(team => [nameKey(team), team]));
for (const [alias, team] of [
  ["Bell", "Columbia Heights Educational Campus"], ["CHEC", "Columbia Heights Educational Campus"],
  ["Phelps ACE", "Phelps"], ["Phelps Architecture Construction & Engineering", "Phelps"],
  ["Roosevelt", "Theodore Roosevelt"], ["KIPP DC Legacy", "KIPP DC Legacy College Prep"],
  ["Washington Latin", "Washington Latin Public Charter School"], ["SWW", "School Without Walls"],
  ["Jackson Reed", "Jackson-Reed"], ["DCI", "DC International"], ["MSSD", "Model Secondary School for the Deaf"],
  ["C.H. Flowers", "Flowers"], ["Charles H. Flowers", "Flowers"], ["Dr. Henry Wise", "Wise"],
  ["IHSAL", "International High School at Largo"], ["CMIT North", "Chesapeake Math & IT Academy North"],
  ["CMIT South", "Chesapeake Math & IT Academy South"], ["Potomac (MD)", "Potomac"],
]) aliases.set(nameKey(alias), team);

export const boxScoreSchools = [...dc, ...pg].sort((a,b) => a.localeCompare(b));
export const canonicalBoxScoreSchool = name => aliases.get(nameKey(name)) ?? null;
const regionBySchool = new Map([...dc.map(team => [team, "DC"]), ...pg.map(team => [team, "PG"])]);
const wcac = new Set([
  "Academy of the Holy Cross", "The Academy of the Holy Cross", "Archbishop Carroll",
  "Bishop Ireton", "Bishop McNamara", "Bishop O'Connell", "DeMatha", "DeMatha Catholic",
  "Elizabeth Seton", "Gonzaga", "Gonzaga College", "Good Counsel", "Our Lady of Good Counsel",
  "Paul VI", "St. Paul VI", "St. John's", "St. John's College", "St. John's Grey", "St. Mary's Ryken",
].map(nameKey));
const unknown = new Set(["", "opponent tbd", "tournament opponent", "tbd", "bye", "varsity opponent"]);

function result(game) {
  if (/cancel|postpon|suspend|delay|live|in.progress|halftime|scheduled/i.test(game.status ?? "") ||
      !hasFinalScore(game)) return null;
  if (game.forfeit) return game.score1 === "W" && game.score2 === "L" ? [1, 0] :
    game.score1 === "L" && game.score2 === "W" ? [0, 1] : null;
  const a = Number(game.score1);
  const b = Number(game.score2);
  return Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a !== b ? [a, b] : null;
}

// The table represents finals published on this site, not a full league ledger.
export function getBasketballStandings(games, division, region, league = "all") {
  if (!basketballStandingsDivisions.includes(division) ||
      !basketballLeagueOptions[region]?.some(option => option.id === league)) return [];
  const members = league === "all" ? null : new Set(leagueMembers[league][division]);
  const records = new Map();
  const finals = new Map();
  for (const game of games) {
    if (game.sport !== "Basketball" || game.division !== division ||
        !/^\d{4}-\d{2}-\d{2}$/.test(game.date ?? "") ||
        game.date < "2026-07-01" || game.date >= "2027-07-01") continue;
    const names = [game.team1, game.team2];
    const teams = names.map(name => aliases.get(nameKey(name)) ?? name);
    teams.forEach((team, index) => {
      if (regionBySchool.get(team) === region && (!members || members.has(team)) && !records.has(team)) {
        records.set(team, { team, routeName: names[index], wins: 0, losses: 0 });
      } else if (records.has(team) && names[index] === team) {
        records.get(team).routeName = team;
      }
    });
    const keys = teams.map(nameKey);
    if (keys.some(key => unknown.has(key) || wcac.has(key)) || keys[0] === keys[1]) continue;
    const scores = result(game);
    if (!scores) continue;

    const order = keys[0] < keys[1] ? [0, 1] : [1, 0];
    const key = JSON.stringify([game.date, ...order.map(i => keys[i])]);
    const stamp = JSON.stringify([!!game.forfeit, ...order.map(i => scores[i])]);
    const previous = finals.get(key);
    if (previous) {
      if (previous.stamp !== stamp) previous.conflict = true;
    } else {
      finals.set(key, { teams, scores, stamp, conflict: false });
    }
  }

  for (const { teams, scores, conflict } of finals.values()) {
    if (conflict) continue;
    teams.forEach((team, i) => {
      const record = records.get(team);
      if (record) record[scores[i] > scores[1 - i] ? "wins" : "losses"] += 1;
    });
  }

  return [...records.values()].map(record => {
    const played = record.wins + record.losses;
    return { ...record, played, winPct: played ? record.wins / played : null };
  }).sort((a, b) =>
    (b.winPct ?? -1) - (a.winPct ?? -1) || b.wins - a.wins || a.team.localeCompare(b.team)
  );
}
