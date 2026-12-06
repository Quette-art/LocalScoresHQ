// Published 2026–27 varsity finals. Match existing IDs and team order.
const backfill = {
  "gbb-roosevelt-2026-12-04": {
    date: "2026-12-04", division: "Girls Varsity",
    team1: "Theodore Roosevelt", team2: "Opponent TBD",
    patch: {
      team2: "Model Secondary School for the Deaf", time: "6:30 PM",
      location: "MSSD Gym • Eagle Basketball Classic",
      score1: 10, score2: 53,
      sourceUrl: "https://mssdathletics.com/sports/womens-basketball/schedule/2026-27",
      sourceTier: "Official school athletics",
    },
  },
  "bb-c1789b63-182a-465e-aa8c-ff75a39b1a28": {
    date: "2026-12-04", division: "Boys Varsity",
    team1: "KIPP DC Legacy College Prep", team2: "Dunbar",
    patch: {
      score1: 66, score2: 64,
      sourceUrl: "https://www.maxpreps.com/dc/basketball/game/dunbar-washington-vs-kipp-dc-legacy-college-prep-washington/12-4-2026/?c=c1789b63-182a-465e-aa8c-ff75a39b1a28",
      sourceTier: "MaxPreps box score",
    },
  },
  "bb-20b50189-64dd-4ae7-8ef2-d6e9f2b1cedc": {
    date: "2026-12-04", division: "Boys Varsity",
    team1: "Theodore Roosevelt", team2: "Springdale Prep",
    patch: {
      score1: 56, score2: 73,
      sourceUrl: "https://www.maxpreps.com/inter-state/basketball/game/roosevelt-washington-dc-vs-springdale-prep-new-windsor-md/12-4-2026/?c=20b50189-64dd-4ae7-8ef2-d6e9f2b1cedc",
      sourceTier: "MaxPreps box score",
    },
  },
  "bb-42a4ec7a-0da8-4f64-a9b8-93ac17292007": {
    date: "2026-12-04", division: "Girls Varsity",
    team1: "KIPP DC Legacy College Prep", team2: "Dunbar",
    patch: {
      score1: 25, score2: 55,
      sourceUrl: "https://www.maxpreps.com/dc/basketball/girls/game/dunbar-washington-vs-kipp-dc-legacy-college-prep-washington/12-4-2026/?c=42a4ec7a-0da8-4f64-a9b8-93ac17292007",
      sourceTier: "MaxPreps box score",
    },
  },
  "bb-wise-boys-2026-12-05": {
    date: "2026-12-05", division: "Boys Varsity",
    team1: "Great Mills", team2: "Wise",
    patch: {
      score1: 80, score2: 48,
      sourceUrl: "https://www.thehour.com/sports/article/saturday-s-scores-22566865.php",
      sourceTier: "Scorestream and MaxPreps",
    },
  },
  "bb-wise-girls-2026-12-05": {
    date: "2026-12-05", division: "Girls Varsity",
    team1: "Largo", team2: "Wise",
    patch: {
      score1: 53, score2: 48,
      sourceUrl: "https://www.maxpreps.com/md/maryland/basketball/girls/scores/?date=12%2F5%2F2026",
      sourceTier: "MaxPreps scoreboard",
    },
  },
};

export const matchesSilentDecemberBackfill = (game) => {
  const row = backfill[game.id];
  return Boolean(row && game.date === row.date && game.division === row.division &&
    game.team1 === row.team1 && game.team2 === (row.patch.team2 || row.team2) &&
    game.score1 === row.patch.score1 && game.score2 === row.patch.score2);
};

export const applyBasketballFinalsDec4to5 = (game) => {
  const row = backfill[game.id];
  if (!row || game.sport !== "Basketball" || game.date !== row.date || game.division !== row.division ||
      game.team1 !== row.team1 || game.team2 !== row.team2 || game.score1 != null || game.score2 != null) return game;
  const { sourceUrl: scheduleSourceUrl } = game;
  return { ...game, ...(scheduleSourceUrl ? { scheduleSourceUrl } : {}), ...row.patch };
};
