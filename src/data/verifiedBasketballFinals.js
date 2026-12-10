// Source-backed, website-only finals. Extend this table only after verification.
// [id, date, division, team1, team2, score1, score2, result URL, source,
//  optional metadata for games missing from the schedule]
const league = "https://octo.quickbase.com/db/bmkzp3u5e?a=dbpage&pageID=13";
const mdB4 = "https://publish.smartsheet.com/add99ca7f0bd47c389a4eaf6c5a28abe";
const mdB2 = "https://publish.smartsheet.com/4a75b1a1e2c7443b81bb50d0d128edc2";
const mdG4 = "https://publish.smartsheet.com/4988dfd907494160b7a0acd82b1bbee7";
const rows = [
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
