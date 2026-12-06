// 2026–27 regular-season varsity only, verified against Wise's school/team schedules.
// Laurel fixtures already exist in basketballSchedule2026 with stable game IDs.
const boysGraphic = "https://www.instagram.com/p/Dgh59vTFqbt/?img_index=5";
const girlsCalendar = "https://www.schedulegalaxy.com/schools/7842/teams/3733628/schedule/print?year=2026";
const holyCrossSchedule = "https://www.academyoftheholycross.org/athletics/teams-schedules/team-profile-page/~athletics-team-id/33";
const tipOffClassic = "https://www.eventbrite.com/e/it-starts-with-she-girls-high-school-basketball-tip-off-classic-2026-tickets-2005592299557";

const boys = [
  ["2026-12-05", "2:00 PM", "Great Mills", "home", "Fairmont Heights High School"],
  ["2026-12-10", "7:15 PM", "Parkdale", "away"],
  ["2026-12-15", "7:15 PM", "DuVal", "away"],
  ["2026-12-21", "7:15 PM", "Broadneck", "home"],
  // Jan. 2 HoopBuzz: the team's graphic and school calendar don't name an opponent.
  ["2027-01-05", "7:15 PM", "Eleanor Roosevelt", "home"],
  ["2027-01-07", "7:15 PM", "Bladensburg", "home"],
  ["2027-01-09", "TBD", "Coolidge", "home", "Bishop McNamara High School"],
  ["2027-01-12", "7:15 PM", "High Point", "away"],
  ["2027-01-14", "7:15 PM", "Flowers", "away"],
  ["2027-01-19", "7:15 PM", "Bowie", "home"],
  ["2027-01-21", "7:15 PM", "Northwestern", "home"],
  ["2027-01-28", "7:15 PM", "Suitland", "home"],
  ["2027-02-02", "7:15 PM", "Parkdale", "home"],
  ["2027-02-04", "7:15 PM", "DuVal", "home"],
  ["2027-02-12", "7:15 PM", "Eleanor Roosevelt", "away"],
  ["2027-02-16", "7:15 PM", "Bladensburg", "away"],
  ["2027-02-18", "7:15 PM", "High Point", "home"],
];

const girls = [
  ["2026-12-05", "8:00 PM", "Largo", "home", "Dr. Henry A. Wise Jr. High School", tipOffClassic, "Event organizer"],
  ["2026-12-10", "7:15 PM", "Parkdale", "home"],
  ["2026-12-15", "7:15 PM", "DuVal", "home"],
  ["2026-12-21", "TBD", "Elizabeth Seton", "home"], // School schedule and MaxPreps disagree on tipoff.
  ["2027-01-05", "7:15 PM", "Eleanor Roosevelt", "away"],
  ["2027-01-07", "6:00 PM", "Bladensburg", "away"],
  ["2027-01-12", "TBD", "High Point", "home"], // School calendar says 6:00; stream listing says 7:15.
  ["2027-01-14", "7:15 PM", "Flowers", "home"],
  ["2027-01-19", "7:15 PM", "Bowie", "away"],
  ["2027-01-21", "TBD", "Northwestern", "away", "Northwestern Wildcat Gymnasium"], // School calendar and stream listing disagree.
  // Riverdale Baptist: school calendar lists Jan. 26; MaxPreps lists Jan. 25.
  ["2027-01-28", "7:15 PM", "Suitland", "away"],
  ["2027-02-02", "7:15 PM", "Parkdale", "away"],
  ["2027-02-03", "5:00 PM", "The Academy of the Holy Cross", "away", "The Academy of the Holy Cross", holyCrossSchedule, "Official opponent schedule"],
  ["2027-02-04", "7:15 PM", "DuVal", "away"],
  ["2027-02-12", "7:15 PM", "Eleanor Roosevelt", "home"],
  ["2027-02-16", "7:15 PM", "Bladensburg", "home"],
  ["2027-02-18", "6:00 PM", "High Point", "away", "High Point High School"],
];

function toGames(entries, gender, defaultUrl, defaultTier) {
  return entries.map(([date, time, opponent, side, location, sourceUrl = defaultUrl, sourceTier = defaultTier]) => ({
    id: `bb-wise-${gender.toLowerCase()}-${date}`,
    sport: "Basketball",
    ageGroup: "Varsity",
    division: `${gender} Varsity`,
    date,
    time,
    team1: side === "away" ? "Wise" : opponent,
    team2: side === "away" ? opponent : "Wise",
    location: location || "",
    score1: null,
    score2: null,
    sourceUrl,
    sourceTier,
  }));
}

export const wiseBasketball2026 = [
  ...toGames(boys, "Boys", boysGraphic, "Official team graphic"),
  ...toGames(girls, "Girls", girlsCalendar, "Official school schedule"),
];
