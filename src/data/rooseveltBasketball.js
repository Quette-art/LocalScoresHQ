// 2026–27 girls’ varsity schedule supplied by Coach Darrielle Nelson, December 2.
const roosevelt = "Theodore Roosevelt";
const schedule = [
  ["2026-12-02", "Washington Leadership", "Home"],
  ["2026-12-04", "Opponent TBD", "Away", "TBD", "Eagle Basketball Classic"],
  ["2026-12-05", "Opponent TBD", "Away", "TBD", "Eagle Basketball Classic"],
  ["2026-12-07", "Coolidge", "Home"],
  ["2026-12-09", "Eastern", "Home"],
  ["2026-12-11", "John R. Thompson Jr.", "Away"],
  ["2026-12-14", "School Without Walls", "Away", "6:15 PM"],
  ["2026-12-18", "McKinley Tech", "Home"],
  ["2027-01-04", "Ballou", "Home"],
  ["2027-01-06", "Banneker", "Away"],
  ["2027-01-08", "Columbia Heights Educational Campus", "Away"],
  ["2027-01-11", "Dunbar", "Away"],
  ["2027-01-15", "H.D. Woodson", "Home"],
  ["2027-01-20", "Anacostia", "Away"],
  ["2027-01-22", "Phelps", "Home"],
  ["2027-01-23", "Eleanor Roosevelt", "Home", "2:00 PM"],
  ["2027-01-25", "Jackson-Reed", "Home"],
  ["2027-01-27", "Bard", "Home"],
  ["2027-01-29", "Cardozo", "Home"],
];

export const rooseveltBasketball = schedule.map(([date, opponent, site, time = "5:30 PM", event]) => ({
  id: `gbb-roosevelt-${date}`,
  date, time,
  sport: "Basketball",
  division: "Girls Varsity",
  ageGroup: "Varsity",
  team1: site === "Away" ? roosevelt : opponent,
  team2: site === "Home" ? roosevelt : opponent,
  location: event || (site === "Home" ? "Theodore Roosevelt High School" : "Away"),
  score1: date === "2026-12-02" ? 27 : null,
  score2: date === "2026-12-02" ? 14 : null,
  ...(date === "2026-12-02" && {
    sourceTier: "MaxPreps",
    sourceUrl: "https://www.maxpreps.com/dc/basketball/girls/game/roosevelt-washington-vs-washington-leadership-academy-leadership-knights/12-2-2026/?c=42d68fc1-3e4d-4fd1-a5a5-0022d6de5c5a",
  }),
}));
