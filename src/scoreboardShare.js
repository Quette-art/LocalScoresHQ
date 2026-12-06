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

// Instagram feed slides use a fixed portrait canvas. Keep score text readable by
// splitting dense dates rather than scaling a full night of games down.
export const SCOREBOARD_SLIDE_WIDTH = 1080;
export const SCOREBOARD_SLIDE_HEIGHT = 1350;
export const SCOREBOARD_SLIDE_LIMIT = 9;

export function makeScoreboardSlides(board) {
  const ordered = board.groups.flatMap(group => group.games.map(game => ({ label: group.label, game })));
  const slideCount = Math.ceil(ordered.length / SCOREBOARD_SLIDE_LIMIT);
  if (!slideCount) return [];
  const perSlide = Math.ceil(ordered.length / slideCount);
  return Array.from({ length: slideCount }, (_, index) => {
    const subset = ordered.slice(index * perSlide, (index + 1) * perSlide);
    const groups = board.groups.flatMap(({ label }) => {
      const games = subset.filter(row => row.label === label).map(row => row.game);
      return games.length ? [{ label, games }] : [];
    });
    return { ...board, shown: subset.length, groups, slideNumber: index + 1, slideCount };
  });
}

// The browser may offer the system's Photos action, but only the user can
// choose it. Sharing completion does not establish that the photo was saved.
export async function openScoreboardPhotoShare(file, device = globalThis.navigator) {
  const data = { files: [file] };
  if (!device?.share || !device.canShare?.(data)) return false;
  await device.share(data);
  return true;
}
