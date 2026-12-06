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

// [id, Dec day, division, team1, team2, score1, score2, source, source tier, time?, venue?]
const confirmedOnExistingCards = [
  ["bb-9fa1f9ee-59fb-471d-a46b-856d374b3a69",4,"b","DC International","Coolidge",32,75,"https://capitalcitynationalshowcase.com/games/ccns-2026-g1?tab=box","Official showcase box score"],
  ["bb-0f6280d0-413f-44b1-8869-a3b8ac3092c2",4,"b","E.L. Haynes","St. Anselm's Abbey",51,53,"https://www.maxpreps.com/dc/basketball/game/el-haynes-washington-vs-st-anselms-abbey-washington/12-4-2026/?c=0f6280d0-413f-44b1-8869-a3b8ac3092c2","MaxPreps varsity result"],
  ["bb-99ccec89-7a2d-4e35-8739-d1f8115a7b3f",4,"b","Eastern","Washington Latin Public Charter School",65,58,"https://www.maxpreps.com/dc/basketball/game/eastern-washington-vs-washington-latin-public-charter-school/12-4-2026/?c=99ccec89-7a2d-4e35-8739-d1f8115a7b3f","MaxPreps varsity result"],
  ["bb-e3d3369d-e471-430d-995d-1735aba0fc4e",4,"b","Idea","H.D. Woodson",58,80,"https://www.maxpreps.com/dc/basketball/game/idea-washington-vs-woodson-washington/12-4-2026/?c=e3d3369d-e471-430d-995d-1735aba0fc4e","MaxPreps varsity result"],
  ["bb-1e36c2c2-4555-441e-8184-bc080d3fc026",4,"b","Chopticon","Crossland",55,51,"https://www.maxpreps.com/md/basketball/game/chopticon-morganza-vs-crossland-temple-hills/12-4-2026/?c=1e36c2c2-4555-441e-8184-bc080d3fc026","MaxPreps varsity result"],
  ["bb-d928b532-a1b5-46d8-8c19-133e9ac8c0ec",4,"b","College Park Academy","Laurel",24,78,"https://www.maxpreps.com/md/basketball/game/college-park-academy-riverdale-vs-laurel/12-4-2026/?c=d928b532-a1b5-46d8-8c19-133e9ac8c0ec","MaxPreps varsity result"],
  ["bb-a9a2fa70-e273-4a62-a3bc-2f70405e49c6",4,"g","Eastern","Washington Latin Public Charter School",39,31,"https://www.maxpreps.com/dc/basketball/girls/game/eastern-washington-vs-washington-latin-public-charter-school/12-4-2026/?c=a9a2fa70-e273-4a62-a3bc-2f70405e49c6","MaxPreps varsity result"],
  ["bb-41c624e3-4949-475f-9343-e7e386971aea",4,"g","College Park Academy","Laurel",24,66,"https://www.maxpreps.com/md/basketball/girls/game/college-park-academy-riverdale-vs-laurel/12-4-2026/?c=41c624e3-4949-475f-9343-e7e386971aea","MaxPreps varsity result"],
  ["bb-1cbb7307-91a7-4ffa-97db-6746834955d7",4,"g","High Point","Crossland",23,50,"https://www.stamfordadvocate.com/sports/article/friday-s-scores-22565657.php","Associated Press; corroborated by CSZ standings"],
  ["bb-e3d51a18-5f94-43e3-92dd-b22bbd65601b",5,"b","Central","SEED DC",49,91,"https://www.maxpreps.com/inter-state/basketball/game/central-capitol-heights-md-vs-seed-dc-washington-dc/12-5-2026/?c=e3d51a18-5f94-43e3-92dd-b22bbd65601b","MaxPreps varsity result"],
  ["bb-f504f36c-8669-4068-ba48-bd4a1b16bcca",5,"b","Dunbar","Frederick Douglass",46,66,"https://www.maxpreps.com/inter-state/basketball/game/dunbar-washington-dc-vs-frederick-douglass-upper-marlboro-md/12-5-2026/?c=f504f36c-8669-4068-ba48-bd4a1b16bcca","MaxPreps varsity result"],
  ["bb-d7161529-1dc0-427f-9256-45e19a650846",5,"b","Jackson-Reed","Flowers",52,35,"https://www.maxpreps.com/inter-state/basketball/game/flowers-springdale-md-vs-jackson-reed-washington-dc/12-5-2026/?c=d7161529-1dc0-427f-9256-45e19a650846","MaxPreps varsity result"],
  ["bb-b2599516-e248-4d50-8a69-6b5d9b4a07d6",5,"b","John R. Thompson Jr.","Dominion",69,64,"https://www.maxpreps.com/inter-state/basketball/game/dominion-sterling-va-vs-john-r-thompson-jr-washington-dc/12-5-2026/?c=b2599516-e248-4d50-8a69-6b5d9b4a07d6","MaxPreps varsity result"],
  ["bb-7ae7ee9e-bd77-4ffd-9e3c-065b2dae61f6",5,"b","LIFE Male STEAM Academy","DC International",50,55,"https://www.maxpreps.com/inter-state/basketball/game/dc-international-washington-dc-vs-life-male-steam-academy-pittsburgh-pa/12-5-2026/?c=7ae7ee9e-bd77-4ffd-9e3c-065b2dae61f6","MaxPreps varsity result"],
  ["bb-1fd20a75-e05d-43b7-afba-28192ff3ab4a",5,"b","St. Mary's","Theodore Roosevelt",66,88,"https://capitalcitynationalshowcase.com/games/ccns-2026-g4?tab=box","Official showcase box score"],
  ["bb-confirmed-g-2026-12-05-la-plata-at-bowie",5,"g","La Plata","Bowie",43,70,"https://www.maxpreps.com/md/basketball/girls/game/bowie-vs-la-plata/12-5-2026/?c=77e96e9c-6972-4bff-b267-7acebca73752","MaxPreps and Associated Press"],
];
const confirmedMissingCards = [
  ["bb-a04f5d62-f1fe-40c8-9969-293700fcfeae",4,"b","Ron Brown","Maret",39,68,"https://www.maxpreps.com/dc/basketball/game/maret-washington-vs-ron-brown-washington/12-4-2026/?c=a04f5d62-f1fe-40c8-9969-293700fcfeae","MaxPreps varsity result","TBD",""],
  ["bb-5918456f-ad35-4056-b37c-dc4094786839",4,"b","McKinley Tech","Sidwell Friends",45,50,"https://www.maxpreps.com/dc/basketball/game/mckinley-tech-washington-vs-sidwell-friends-washington/12-4-2026/?c=5918456f-ad35-4056-b37c-dc4094786839","MaxPreps varsity result","TBD",""],
  ["bb-c9d3dd7c-cca7-4404-bc1b-e0b5eeacfe9d",4,"b","Digital Pioneers Academy","Voyageur Academy",66,61,"https://www.maxpreps.com/inter-state/basketball/game/digital-pioneers-academy-washington-dc-vs-voyageur-academy-detroit-mi/12-4-2026/?c=c9d3dd7c-cca7-4404-bc1b-e0b5eeacfe9d","MaxPreps varsity result","TBD",""],
  ["bb-final-b-2026-12-04-the-lab-school-of-washington-vs-model-secondary-school-for-the-deaf",4,"b","The Lab School of Washington","Model Secondary School for the Deaf",20,71,"https://mssdathletics.com/sports/mens-basketball/schedule/2026-27","Official school athletics","8:00 PM","MSSD Gym • Eagle Basketball Classic"],
  ["bb-8e0e64e7-db74-405b-939a-03b564f447b9",4,"b","Bladensburg","La Plata",69,67,"https://www.maxpreps.com/md/basketball/game/bladensburg-vs-la-plata/12-4-2026/?c=8e0e64e7-db74-405b-939a-03b564f447b9","MaxPreps varsity result","TBD",""],
  ["bb-115c062c-1e68-4e7f-b86b-88a8b4bb8c21",4,"b","Westlake","Oxon Hill",38,58,"https://www.maxpreps.com/md/basketball/game/oxon-hill-vs-westlake-waldorf/12-4-2026/?c=115c062c-1e68-4e7f-b86b-88a8b4bb8c21","MaxPreps varsity result","TBD",""],
  ["bb-b9b83788-235d-4112-8192-d85decbda692",4,"b","St. Charles","Gwynn Park",49,60,"https://www.maxpreps.com/md/basketball/game/gwynn-park-brandywine-vs-st-charles-waldorf/12-4-2026/?c=b9b83788-235d-4112-8192-d85decbda692","MaxPreps varsity result","TBD",""],
  ["bb-8f26141f-fec7-4369-9033-3f2d722f877e",4,"g","Bladensburg","La Plata",5,56,"https://www.maxpreps.com/md/basketball/girls/game/bladensburg-vs-la-plata/12-4-2026/?c=8f26141f-fec7-4369-9033-3f2d722f877e","MaxPreps varsity result","TBD",""],
  ["bb-91807a3d-0e59-4ea7-81db-b3137ed46d18",4,"g","KIPP College Prep","Friendly",54,20,"https://www.maxpreps.com/inter-state/basketball/girls/game/friendly-fort-washington-md-vs-kipp-college-prep-washington-dc/12-4-2026/?c=91807a3d-0e59-4ea7-81db-b3137ed46d18","MaxPreps varsity result","TBD",""],
  ["bb-481c8972-6e27-42e8-bad4-81c4cc30f71b",4,"g","Frederick Douglass","St. Charles",29,43,"https://www.maxpreps.com/md/basketball/girls/game/frederick-douglass-upper-marlboro-vs-st-charles-waldorf/12-4-2026/?c=481c8972-6e27-42e8-bad4-81c4cc30f71b","MaxPreps varsity result","TBD",""],
  ["bb-b76e54ad-029d-493a-9e3e-eb4f1f9c6051",4,"g","Coolidge","West Allegheny",41,55,"https://www.maxpreps.com/inter-state/basketball/girls/game/coolidge-washington-dc-vs-west-allegheny-imperial-pa/12-4-2026/?c=b76e54ad-029d-493a-9e3e-eb4f1f9c6051","MaxPreps varsity result","TBD",""],
  ["bb-c69b6982-bdd9-4b68-9629-cbca24046fc7",5,"b","Friendship Collegiate Academy","Capital City Public Charter School",48,64,"https://www.maxpreps.com/dc/basketball/game/capital-city-public-charter-school-washington-vs-friendship-collegiate-academy-washington/12-5-2026/?c=c69b6982-bdd9-4b68-9629-cbca24046fc7","MaxPreps varsity result","TBD",""],
  ["bb-181c300e-2bf4-4279-bb0a-d3287f6c20fa",5,"b","Herndon","Ron Brown",35,58,"https://www.maxpreps.com/inter-state/basketball/game/herndon-va-vs-ron-brown-washington-dc/12-5-2026/?c=181c300e-2bf4-4279-bb0a-d3287f6c20fa","MaxPreps varsity result","TBD",""],
  ["bb-a66bbeae-931f-472e-8603-480441b592da",5,"b","St. Charles","Friendship Tech Prep Academy",55,66,"https://www.maxpreps.com/inter-state/basketball/game/friendship-tech-prep-academy-washington-dc-vs-st-charles-waldorf-md/12-5-2026/?c=a66bbeae-931f-472e-8603-480441b592da","MaxPreps varsity result","TBD",""],
  ["bb-final-b-2026-12-05-basis-vs-model-secondary-school-for-the-deaf",5,"b","BASIS","Model Secondary School for the Deaf",35,66,"https://mssdathletics.com/sports/mens-basketball/schedule/2026-27","Official school athletics","5:00 PM","MSSD Gym • Eagle Basketball Classic"],
  ["bb-8457126f-16a0-4569-90d1-13462b31b572",5,"b","Eleanor Roosevelt","KIPP DC Legacy College Prep",54,69,"https://www.maxpreps.com/inter-state/basketball/game/eleanor-roosevelt-greenbelt-md-vs-kipp-dc-legacy-college-prep-washington-dc/12-5-2026/?c=8457126f-16a0-4569-90d1-13462b31b572","MaxPreps varsity result","TBD",""],
  ["bb-91a7e284-4451-4a1a-b83f-8281ec71c6b3",5,"b","University Prep (Detroit)","Digital Pioneers Academy",36,49,"https://www.maxpreps.com/inter-state/basketball/game/digital-pioneers-academy-washington-dc-vs-university-prep-detroit-mi/12-5-2026/?c=91a7e284-4451-4a1a-b83f-8281ec71c6b3","MaxPreps varsity result","TBD",""],
  ["bb-final-b-2026-12-05-landon-vs-bladensburg",5,"b","Landon","Bladensburg",75,50,"https://capitalcitynationalshowcase.com/games/ccns-2026-g3?tab=box","Official showcase box score","10:00 AM","Calvin Coolidge High School • Capital City National Showcase"],
  ["bb-2789d0ae-0a48-4a46-96a8-884f7255ff62",5,"g","Suitland","Friendly",73,13,"https://www.maxpreps.com/md/basketball/girls/game/friendly-fort-washington-vs-suitland-forestville/12-5-2026/?c=2789d0ae-0a48-4a46-96a8-884f7255ff62","MaxPreps varsity result","8:20 AM",""],
  ["bb-972d17a4-dbc3-48e9-b7d9-d04777a32958",5,"g","Potomac Senior","Frederick Douglass",52,11,"https://www.maxpreps.com/inter-state/basketball/girls/game/frederick-douglass-upper-marlboro-md-vs-potomac-senior-dumfries-va/12-5-2026/?c=972d17a4-dbc3-48e9-b7d9-d04777a32958","MaxPreps varsity result","TBD",""],
  ["bb-final-g-2026-12-05-e-l-haynes-vs-model-secondary-school-for-the-deaf",5,"g","E.L. Haynes","Model Secondary School for the Deaf",21,54,"https://mssdathletics.com/sports/womens-basketball/schedule/2026-27","Official school athletics","3:00 PM","MSSD Gym • Eagle Basketball Classic"],
  ["bb-final-g-2026-12-04-surrattsville-vs-chopticon",4,"g","Surrattsville","Chopticon",2,40,"https://www.stamfordadvocate.com/sports/article/friday-s-scores-22565657.php","Associated Press and updated MaxPreps statewide scoreboard","6:15 PM",""],
  ["bb-final-g-2026-12-05-coolidge-vs-taylor-allderdice",5,"g","Coolidge","Taylor Allderdice",62,43,"https://www.maxpreps.com/news/Lp7V3Q08JUaYdJEf-eZWPQ/basketball-recap-coolidge-creates-some-separation-from-taylor-allderdice.htm","MaxPreps game recap","TBD",""],
  ["bb-2e4cbae8-b957-4145-9eae-b9808ff11fc3",5,"g","Eleanor Roosevelt","Clinton Grace Christian",51,76,"https://www.maxpreps.com/md/basketball/girls/game/clinton-grace-christian-vs-eleanor-roosevelt-greenbelt/12-5-2026/?c=2e4cbae8-b957-4145-9eae-b9808ff11fc3","MaxPreps scoreboard and game recap","3:00 PM",""],
];

for (const [id, day, gender, team1, team2, score1, score2, sourceUrl, sourceTier] of
  [...confirmedOnExistingCards, ...confirmedMissingCards]) {
  backfill[id] = {
    date: `2026-12-0${day}`, division: gender === "g" ? "Girls Varsity" : "Boys Varsity",
    team1, team2, patch: { score1, score2, sourceUrl, sourceTier },
  };
}

// These were absent from the original schedule, not just missing a score.
// Scores still go through the same identity guard and silent push policy.
export const missingBasketballCardsDec4to5 = confirmedMissingCards.map((
  [id, , , , , , , , , time, location],
) => {
  const { date, division, team1, team2 } = backfill[id];
  return { id, sport: "Basketball", ageGroup: "Varsity", date, division, team1, team2,
    time, location, score1: null, score2: null };
});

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
