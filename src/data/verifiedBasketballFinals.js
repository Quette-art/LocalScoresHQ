// Source-backed, website-only finals. Extend this table only after verification.
// [id, date, division, team1, team2, score1, score2, result URL, source,
//  optional metadata for games missing from the schedule]
const league = "https://octo.quickbase.com/db/bmkzp3u5e?a=dbpage&pageID=13";
const rows = [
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
  [id, { date, division, team1, team2, score1, score2, sourceUrl, sourceTier }]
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
    sourceTier: row.sourceTier, scheduleSourceUrl: game.scheduleSourceUrl || game.sourceUrl || row.sourceUrl };
};

// The production snapshot has no sport field. Match ID, date, division, labels
// and both exact scores; later corrections still follow normal alert behavior.
export const matchesSilentVerifiedBasketballFinal = (game) => {
  const row = lookup(game);
  return Boolean(row && game.score1 === row.score1 && game.score2 === row.score2 && game.forfeit !== true);
};
