import { hasFinalScore } from "./notificationPolicy.js";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
});

export const scoreboardShareDate = (date) => dateFormat.format(new Date(date + "T12:00:00Z"));

function getResult(game) {
  const status = String(game.status || "").toLowerCase().trim();
  if (/^cancell?ed$/.test(status)) return { label: "Cancelled", final: false };
  if (/postponed|delayed|suspended/.test(status)) return { label: "Postponed", final: false };
  if (/live|in.progress|halftime/.test(status)) return { label: "In progress", final: false };
  if (hasFinalScore(game)) return { label: game.forfeit ? "Forfeit" : "Final", final: true };
  return {
    label: /^\d{1,2}:\d{2}\s?(AM|PM)(\s+ET)?$/i.test(game.time || "") ? game.time : "Time TBD",
    final: false,
  };
}

export function makeShareScoreboard(games, date, { finalsOnly = false } = {}) {
  const distinct = new Map();
  for (const game of games) {
    const division = String(game.division || "").trim();
    if (game.date !== date || game.sport !== "Basketball" ||
        !/^(boys|girls) varsity$/i.test(division) ||
        ![game.team1, game.team2].every(name => name?.trim() && !/^(opponent tbd|tournament opponent|tbd)$/i.test(name.trim()))) continue;
    const key = JSON.stringify([division.toLowerCase(), ...[game.team1, game.team2].map(n => n.trim().toLowerCase()).sort()]);
    const result = getResult(game);
    if (distinct.has(key) && (distinct.get(key).final || !result.final)) continue;
    distinct.set(key, {
      team1: game.team1, team2: game.team2, division: /^girls/i.test(division) ? "Girls Varsity" : "Boys Varsity",
      score1: result.final ? String(game.score1) : null,
      score2: result.final ? String(game.score2) : null, ...result,
    });
  }
  const all = [...distinct.values()];
  const finals = all.filter(g => g.final).length;
  const shown = finalsOnly ? all.filter(g => g.final) : all;
  const groups = ["Boys Varsity", "Girls Varsity"].flatMap(label => {
    const entries = shown.filter(g => g.division === label);
    return entries.length ? [{ label, games: entries }] : [];
  });
  return { date, finalsOnly, total: all.length, finals, groups, shown: shown.length };
}
