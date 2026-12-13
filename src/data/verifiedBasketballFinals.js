// Source-backed, website-only finals. Extend this table only after verification.
// [id, date, division, team1, team2, score1, score2, result URL, source,
//  optional metadata for games missing from the schedule]
const league = "https://octo.quickbase.com/db/bmkzp3u5e?a=dbpage&pageID=13";
const mdB4 = "https://publish.smartsheet.com/add99ca7f0bd47c389a4eaf6c5a28abe";
const mdB2 = "https://publish.smartsheet.com/4a75b1a1e2c7443b81bb50d0d128edc2";
const mdG4 = "https://publish.smartsheet.com/4988dfd907494160b7a0acd82b1bbee7";
const mdB1 = "https://publish.smartsheet.com/3f4c805cdb3a4a3782558fbe633b06bd";
const mdB3 = "https://publish.smartsheet.com/44d7a695fede4392b94416d6983bcfda";
const mdG1 = "https://publish.smartsheet.com/b04770f5a3e148c0b333895253d6ff84";
const mdG2 = "https://publish.smartsheet.com/480428bb8757401b860c92b9a5b8a2ad";
const mdG3 = "https://publish.smartsheet.com/4621fe5c25304d8bb760950cb94294ee";
const dci = "https://www.maxpreps.com/dc/basketball/girls/game/dc-international-washington-vs-digital-pioneers-academy-washington/12-8-2026/?c=6b83729d-5dda-4490-a397-da91194b05ce";
const strive = "https://tsjsggc.leagueapps.com/tournaments/5190681/schedule";
const ap10 = "https://www.thehour.com/sports/article/thursday-s-scores-22575569.php";
const csz = "https://csz.network/scores/benjamin-banneker-academic-high-school-vs-frank-w-ballou-high-school-2026-12-09-2";
const rows = [
  ["bb-34e01256-2496-4d6d-b947-e82d2ff898bf", "2026-12-12", "Boys Varsity",
    "Crossland", "Suitland", 52, 48, mdB2, "MPSSAA school-reported results"],
  ["bb-21a7af00-035e-4dba-bd8a-f8c4e7eb67c4", "2026-12-12", "Girls Varsity",
    "Suitland", "Crossland", 54, 36, mdG2, "MPSSAA school-reported results"],
  ["bb-df256f31-ddeb-401a-b6c1-fa86c154caf8", "2026-12-11", "Boys Varsity",
    "McKinley Tech", "Dunbar", 73, 47, league, "Official DCIAA results"],
  ["bb-ee4f1a70-b7ed-404e-9d27-9bba6c843427", "2026-12-11", "Boys Varsity",
    "Phelps", "Eastern", 33, 76, league, "Official DCIAA results"],
  ["bb-eef742e3-43f6-464d-8224-cf651fb681d1", "2026-12-11", "Girls Varsity",
    "Phelps", "Eastern", 34, 40, league, "Official DCIAA results"],
  ["bb-final-g-2026-12-11-orlando-christian-prep-largo", "2026-12-11", "Girls Varsity",
    "Orlando Christian Prep", "Largo", 68, 39, strive, "Official StriveHER tournament result",
    { time: "5:40 PM", location: "Bethel Academy", neutral: true, scheduleSourceUrl: strive }],
  ["bb-final-g-2026-12-11-independence-digital-pioneers", "2026-12-11", "Girls Varsity",
    "Independence (Ashburn, VA)", "Digital Pioneers Academy", 35, 37, strive, "Official StriveHER tournament result",
    { time: "6:00 PM", location: "Friendship Southeast", neutral: true, scheduleSourceUrl: strive }],
  ["bb-final-g-2026-12-11-cardozo-bard", "2026-12-11", "Girls Varsity",
    "Cardozo", "Bard", 36, 19, league, "Official DCIAA results",
    { time: "5:30 PM", location: "Ballou High School", scheduleSourceUrl: league }],
  ["bb-d8b814bb-b8d4-4555-8288-ecfb7c8dbe65", "2026-12-11", "Girls Varsity",
    "McKinley Tech", "Dunbar", 38, 60, league, "Official DCIAA results"],
  ["bb-confirmed-b-2026-12-11-chesapeake-math-it-academy-south-at-duval", "2026-12-11", "Boys Varsity",
    "Chesapeake Math & IT Academy South", "DuVal", 55, 60, mdB4, "MPSSAA school-reported results"],
  ["bb-confirmed-b-2026-12-11-eleanor-roosevelt-at-lackey", "2026-12-11", "Boys Varsity",
    "Eleanor Roosevelt", "Lackey", 45, 53, mdB2, "MPSSAA school-reported results"],
  ["bb-final-b-2026-12-11-gwynn-park-potomac", "2026-12-11", "Boys Varsity",
    "Gwynn Park", "Potomac", 63, 25, mdB3, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB3 }],
  ["bb-final-b-2026-12-11-central-chesapeake-science-point", "2026-12-11", "Boys Varsity",
    "Central", "Chesapeake Science Point", 58, 57, mdB1, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB1 }],
  ["bb-final-g-2026-12-11-duval-st-charles", "2026-12-11", "Girls Varsity",
    "DuVal", "St. Charles", 16, 60, mdG4, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdG4 }],
  ["bb-final-g-2026-12-11-kecoughtan-oxon-hill", "2026-12-11", "Girls Varsity",
    "Kecoughtan", "Oxon Hill", 57, 51, strive, "Official StriveHER tournament result",
    { time: "2:20 PM", location: "The St. James (Court 1)", neutral: true, scheduleSourceUrl: strive }],
  ["bb-confirmed-b-2026-12-10-northwestern-at-high-point", "2026-12-10", "Boys Varsity",
    "Northwestern", "High Point", 70, 63, mdB4, "MPSSAA school-reported results"],
  ["bb-wise-boys-2026-12-10", "2026-12-10", "Boys Varsity",
    "Wise", "Parkdale", 65, 38, mdB4, "MPSSAA school-reported results"],
  ["bb-df3290c1-4b9c-4f19-b32a-fd7775dc9d90", "2026-12-10", "Boys Varsity",
    "Crossland", "Fairmont Heights", 68, 63, mdB2, "MPSSAA school-reported results"],
  ["bb-final-b-2026-12-10-largo-frederick-douglass", "2026-12-10", "Boys Varsity",
    "Largo", "Frederick Douglass", 70, 62, mdB2, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB2 }],
  ["bb-final-b-2026-12-10-college-park-academy-surrattsville", "2026-12-10", "Boys Varsity",
    "College Park Academy", "Surrattsville", 24, 71, mdB2, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB2 }],
  ["bb-4c929182-f22a-4d58-81fe-125ced4b67d3", "2026-12-10", "Girls Varsity",
    "Fairmont Heights", "Crossland", 51, 37, mdG2, "MPSSAA school-reported results"],
  ["bb-final-g-2026-12-10-frederick-douglass-largo", "2026-12-10", "Girls Varsity",
    "Frederick Douglass", "Largo", 31, 42, mdG3, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdG3 }],
  ["bb-final-g-2026-12-10-potomac-gwynn-park", "2026-12-10", "Girls Varsity",
    "Potomac", "Gwynn Park", 18, 58, mdG3, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: "https://www.nfhsnetwork.com/events/gwynn-park-high-school-brandywine-md/gam2271f9970e" }],
  ["bb-f81c883c-2fe6-4131-bca5-f04d9dc22890", "2026-12-10", "Girls Varsity",
    "Bladensburg", "Laurel", 6, 64, ap10, "Associated Press and MaxPreps results"],
  ["bb-confirmed-b-2026-12-09-banneker-at-ballou", "2026-12-09", "Boys Varsity",
    "Banneker", "Ballou", 53, 64, csz, "CSZ Network and MaxPreps results"],
  ["bb-confirmed-b-2026-12-10-eleanor-roosevelt-at-bowie", "2026-12-10", "Boys Varsity",
    "Eleanor Roosevelt", "Bowie", 48, 68, mdB4, "MPSSAA school-reported results"],
  ["bb-final-b-2026-12-10-flowers-suitland", "2026-12-10", "Boys Varsity",
    "Flowers", "Suitland", 84, 43, mdB4, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB4 }],
  ["bb-confirmed-g-2026-12-10-bowie-at-eleanor-roosevelt", "2026-12-10", "Girls Varsity",
    "Bowie", "Eleanor Roosevelt", 45, 48, mdG4, "MPSSAA school-reported results"],
  ["bb-confirmed-g-2026-12-10-flowers-at-suitland", "2026-12-10", "Girls Varsity",
    "Flowers", "Suitland", 61, 31, mdG4, "MPSSAA school-reported results"],
  ["bb-confirmed-g-2026-12-10-high-point-at-northwestern", "2026-12-10", "Girls Varsity",
    "High Point", "Northwestern", 30, 61, mdG4, "MPSSAA school-reported results"],
  ["bb-wise-girls-2026-12-10", "2026-12-10", "Girls Varsity",
    "Parkdale", "Wise", 17, 56, mdG4, "MPSSAA school-reported results"],
  ["bb-final-b-2026-12-10-friendly-oxon-hill", "2026-12-10", "Boys Varsity",
    "Friendly", "Oxon Hill", 55, 64, mdB3, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB3 }],
  ["bb-final-g-2026-12-10-friendly-oxon-hill", "2026-12-10", "Girls Varsity",
    "Friendly", "Oxon Hill", 30, 56, mdG3, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdG3 }],
  ["bb-final-g-2026-12-10-college-park-academy-surrattsville", "2026-12-10", "Girls Varsity",
    "College Park Academy", "Surrattsville", 25, 4, mdG2, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdG2 }],
  ["bb-a1eaed63-d71e-4ca5-bb73-52c5cc35ee12", "2026-12-09", "Boys Varsity",
    "Anacostia", "Bard", 22, 63, league, "Official DCIAA results"],
  ["bb-final-g-2026-12-09-chec-at-mckinley-tech", "2026-12-09", "Girls Varsity",
    "Columbia Heights Educational Campus", "McKinley Tech", 3, 71, league, "Official DCIAA results",
    { time: "5:30 PM", location: "McKinley Tech HS", scheduleSourceUrl: league }],
  ["bb-final-g-2026-12-08-chec-at-el-haynes", "2026-12-08", "Girls Varsity",
    "Columbia Heights Educational Campus", "E.L. Haynes", 9, 26, league, "Official DCIAA results",
    { time: "6:00 PM", location: "E.L. Haynes PCS", scheduleSourceUrl: league }],
  ["bb-6b83729d-5dda-4490-a397-da91194b05ce", "2026-12-08", "Girls Varsity",
    "Digital Pioneers Academy", "DC International", 23, 32, dci, "DC International head coach via DCSAA reporting channel"],
  ["bb-confirmed-b-2026-12-08-international-high-school-at-largo-at-high-point", "2026-12-08", "Boys Varsity",
    "International High School at Largo", "High Point", 21, 68, mdB1, "MPSSAA school-reported results"],
  ["bb-confirmed-g-2026-12-08-international-high-school-at-largo-at-high-point", "2026-12-08", "Girls Varsity",
    "International High School at Largo", "High Point", 5, 55, mdG1, "MPSSAA school-reported results"],
  ["bb-confirmed-b-2026-12-08-potomac-at-duval", "2026-12-08", "Boys Varsity",
    "Potomac", "DuVal", 47, 74, mdB4, "MPSSAA school-reported results"],
  ["bb-final-b-2026-12-08-college-park-academy-bladensburg", "2026-12-08", "Boys Varsity",
    "College Park Academy", "Bladensburg", 21, 92, mdB1, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB1 }],
  ["bb-final-g-2026-12-08-college-park-academy-bladensburg", "2026-12-08", "Girls Varsity",
    "College Park Academy", "Bladensburg", 28, 5, mdG1, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdG1 }],
  ["bb-final-b-2026-12-08-largo-north-point", "2026-12-08", "Boys Varsity",
    "Largo", "North Point", 64, 59, mdB3, "MPSSAA school-reported results",
    { time: "TBD", scheduleSourceUrl: mdB3 }],
  ["gbb-roosevelt-2026-12-09", "2026-12-09", "Girls Varsity",
    "Eastern", "Theodore Roosevelt", "L", "W", league, "Official DCIAA forfeit result"],
  ["bb-2a14ab71-738a-4444-8958-04fee7551b0f", "2026-12-09", "Boys Varsity",
    "Cardozo", "Jackson-Reed", 33, 75, league, "Official DCIAA results"],
  ["bb-a58b439b-e847-484f-b931-20efe3162029", "2026-12-09", "Boys Varsity",
    "Eastern", "Theodore Roosevelt", 54, 84, league, "Official DCIAA results"],
  ["bb-67e76675-53a9-4617-9352-53ed9e4aa7d2", "2026-12-09", "Boys Varsity",
    "Ron Brown", "Dunbar", 61, 72, league, "Official DCIAA results"],
  ["bb-3f179913-3500-441b-b61e-65b13090fc20", "2026-12-09", "Girls Varsity",
    "Cardozo", "Jackson-Reed", 6, 68, league, "Official DCIAA results"],
  ["bb-f21a5a80-6654-4f98-a4f1-e7908f7e3aa0", "2026-12-09", "Girls Varsity",
    "John R. Thompson Jr.", "H.D. Woodson", "W", "L", league, "Official DCIAA forfeit result"],
  ["bb-confirmed-g-2026-12-09-bard-at-anacostia", "2026-12-09", "Girls Varsity",
    "Bard", "Anacostia", "W", "L", league, "Official DCIAA forfeit result"],
  ["bb-d540f53e-9989-490c-81b3-896175fca5d7", "2026-12-08", "Boys Varsity",
    "Columbia Heights Educational Campus", "E.L. Haynes", 55, 54, league, "Official DCIAA results"],
  ["bb-9762d91a-873e-4784-ac67-bcfbe7f3065e", "2026-12-08", "Boys Varsity",
    "Laurel", "Blake", 59, 90, mdB4, "MPSSAA school-reported results"],
  ["bb-confirmed-b-2026-12-08-bowie-at-fairmont-heights", "2026-12-08", "Boys Varsity",
    "Bowie", "Fairmont Heights", 57, 54, mdB4, "MPSSAA school-reported results"],
  ["bb-confirmed-b-2026-12-08-parkdale-at-southern", "2026-12-08", "Boys Varsity",
    "Parkdale", "Southern", 41, 85, mdB4, "MPSSAA school-reported results"],
  ["bb-confirmed-g-2026-12-08-duval-at-bowie", "2026-12-08", "Girls Varsity",
    "DuVal", "Bowie", 38, 81, mdG4, "MPSSAA school-reported results"],
  ["bb-final-b-2026-12-08-northwestern-at-chesapeake-science-point", "2026-12-08", "Boys Varsity",
    "Northwestern", "Chesapeake Science Point", 66, 41, mdB4, "MPSSAA school-reported results",
    { time: "7:15 PM",
      scheduleSourceUrl: "https://www.maxpreps.com/md/basketball/game/chesapeake-science-point-hanover-vs-northwestern-hyattsville/12-8-2026/?c=d4f857b6-e400-4be0-b9b6-7cb71528f04e" }],
  ["bb-final-b-2026-12-08-frederick-douglass-suitland", "2026-12-08", "Boys Varsity",
    "Frederick Douglass", "Suitland", 78, 34, mdB2, "MPSSAA school-reported results",
    { time: "7:00 PM",
      scheduleSourceUrl: "https://gofan.co/event/6158947" }],
  ["bb-final-b-2026-12-08-lackey-at-oxon-hill", "2026-12-08", "Boys Varsity",
    "Lackey", "Oxon Hill", 64, 57, mdB2, "MPSSAA school-reported results",
    { time: "7:00 PM",
      scheduleSourceUrl: "https://www.maxpreps.com/news/FoYm03ngmkyxNa4XY6xoLQ/basketball-recap-oxon-hill-falls-to-lackey--how-to-watch.htm" }],
  ["bb-final-b-2026-12-07-mcdonough-at-friendly", "2026-12-07", "Boys Varsity",
    "McDonough", "Friendly", 98, 59, mdB2, "MPSSAA school-reported results",
    { time: "6:00 PM",
      scheduleSourceUrl: "https://www.maxpreps.com/md/basketball/scores/?date=12%2F7%2F2026" }],
  ["bb-confirmed-g-2026-12-07-international-high-school-at-largo-at-northwestern", "2026-12-07", "Girls Varsity",
    "International High School at Largo", "Northwestern", 8, 70, mdG4, "MPSSAA school-reported results"],
  ["bb-2e7171bb-d3d9-4321-9c7d-a5c972418ec3", "2026-12-08", "Boys Varsity",
    "Dunbar", "Gwynn Park", 79, 39, league, "Official DCIAA results"],
  ["bb-16cd3010-7e05-4bb7-b3bd-1a501c5d7dae", "2026-12-07", "Boys Varsity",
    "Ballou", "Anacostia", 76, 62, league, "Official DCIAA results"],
  ["bb-b6d6d35c-d5b1-4a46-bfe8-4936cfd1af8c", "2026-12-07", "Boys Varsity",
    "Eastern", "H.D. Woodson", 76, 87, league, "Official DCIAA results"],
  ["bb-418557f7-ac2a-41b6-a190-c7aefa3ecb35", "2026-12-07", "Girls Varsity",
    "Bard", "Jackson-Reed", 5, 63, league, "Official DCIAA results"],
  ["bb-7c6d5d1d-45d6-40c1-83ae-1fad88dd16aa", "2026-12-07", "Boys Varsity",
    "Bard", "Jackson-Reed", 41, 73, league, "Official DCIAA results"],
  ["bb-75eab8a2-5701-413f-b984-ffed497aebbd", "2026-12-07", "Boys Varsity",
    "Coolidge", "Theodore Roosevelt", 64, 81, league, "Official DCIAA results"],
  ["bb-confirmed-g-2026-12-07-ballou-at-anacostia", "2026-12-07", "Girls Varsity",
    "Ballou", "Anacostia", "W", "L", league, "Official DCIAA forfeit result"],
  ["bb-d2751546-51a3-47d2-9927-81957c2d367f", "2026-12-07", "Boys Varsity",
    "Cardozo", "Phelps", 77, 34, league, "Official DCIAA results"],
  ["bb-confirmed-g-2026-12-07-phelps-at-cardozo", "2026-12-07", "Girls Varsity",
    "Phelps", "Cardozo", 40, 21, league, "Official DCIAA results"],
  ["bb-16ced326-85f9-4f30-b79a-2f04583093b3", "2026-12-07", "Girls Varsity",
    "School Without Walls", "Dunbar", 48, 65, league, "Official DCIAA results"],
  ["bb-final-b-2026-12-07-chec-at-ron-brown", "2026-12-07", "Boys Varsity",
    "Columbia Heights Educational Campus", "Ron Brown", 36, 60, league, "Official DCIAA results",
    { time: "6:00 PM", location: "Ron Brown High School", scheduleSourceUrl: "https://checdc.org/" }],
  ["bb-77c2906d-2e0b-4885-81a8-f4a7ec771a3f", "2026-12-05", "Girls Varsity",
    "School Without Walls", "KIPP DC Legacy College Prep", 39, 13,
    "https://www.maxpreps.com/dc/basketball/girls/game/kipp-dc-legacy-college-prep-washington-vs-school-without-walls-washington/12-5-2026/?c=77c2906d-2e0b-4885-81a8-f4a7ec771a3f",
    "MaxPreps box score and On3 result",
    { time: "10:00 AM", location: "Dr. Henry A. Wise High School",
      scheduleSourceUrl: "https://www.nfhsnetwork.com/events/dr-henry-a-wise-high-school-upper-marlboro-md/gam41a161d27a",
      resultSourceSecondary: "https://www.on3.com/high-school/scores/womens-basketball/district-of-columbia/game/kipp-dc-legacy-college-prep-vs-school-without-walls-2026-12-05-2348698/" }],
];

const finals = new Map(rows.map(([id, date, division, team1, team2, score1, score2, sourceUrl, sourceTier]) =>
  [id, { date, division, team1, team2, score1, score2, sourceUrl, sourceTier,
    forfeit: ["W:L", "L:W"].includes(`${score1}:${score2}`) }]
));

const lookup = (game) => {
  const row = finals.get(game?.id);
  if (!row || row.date !== game.date || row.division !== game.division ||
      row.team1 !== game.team1 || row.team2 !== game.team2) return null;
  return row;
};

export const verifiedBasketballFinalsExtraGames = rows.flatMap(([id, , , , , , , , , fixture]) => {
  if (!fixture) return [];
  const { date, division, team1, team2 } = finals.get(id);
  return [{ id, date, division, team1, team2, sport: "Basketball", ageGroup: "Varsity",
    ...fixture, score1: null, score2: null }];
});

export const applyVerifiedBasketballFinal = (game) => {
  const row = lookup(game);
  if (!row || game.sport !== "Basketball" || game.ageGroup !== "Varsity" || game.score1 != null ||
      game.score2 != null || game.forfeit === true ||
      ["cancelled", "postponed"].includes(String(game.status).toLowerCase())) return game;
  return { ...game, score1: row.score1, score2: row.score2, sourceUrl: row.sourceUrl,
    sourceTier: row.sourceTier, ...(row.forfeit ? { forfeit: true } : {}),
    scheduleSourceUrl: game.scheduleSourceUrl || game.sourceUrl || row.sourceUrl };
};

// The production snapshot has no sport field. Match ID, date, division, labels
// and both exact scores; later corrections still follow normal alert behavior.
export const matchesSilentVerifiedBasketballFinal = (game) => {
  const row = lookup(game);
  return Boolean(row && game.score1 === row.score1 && game.score2 === row.score2 && (game.forfeit === true) === row.forfeit);
};
