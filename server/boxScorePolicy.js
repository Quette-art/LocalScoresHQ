import { canonicalBoxScoreSchool, basketballStandingsDivisions, boxScoreSchools } from "../src/basketballStandings.js";
import { hasFinalScore } from "../src/notificationPolicy.js";

export const statFields = ["points", "rebounds", "assists", "steals", "blocks", "turnovers", "fgMade", "fgAttempted", "threeMade", "threeAttempted", "ftMade", "ftAttempted"];
export const boxScoreEnabled = (env = process.env) => env.LSHQ_SCHOOL_BOX_SCORES_ENABLED === "true";
export const validId = id => typeof id === "string" && /^[a-zA-Z0-9_-]{1,160}$/.test(id);
export function policyError(message, status = 400) { return Object.assign(new Error(message), { status }); }
function requireValue(ok, message) { if (!ok) throw policyError(message); }
export function validGame(game) {
  return !!game && game.sport === "Basketball" && basketballStandingsDivisions.includes(game.division)
    && !game.forfeit && !/cancel|postpon|forfeit/i.test(game.status || "")
    && [game.team1, game.team2].some(name => canonicalBoxScoreSchool(name));
}
export function officialScore(game, side) {
  if (!hasFinalScore(game) || /scheduled|upcoming|live|halftime|in.progress|cancel|postpon/i.test(game.status || "")) return null;
  const n = Number(game[side === 0 ? "score1" : "score2"]);
  return Number.isSafeInteger(n) && n >= 0 && n <= 300 ? n : null;
}
export const normalizeEmail = value => typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.length <= 254
  ? value.trim().toLowerCase() : null;
export function cleanAssignment(data) {
  const school = data.school;
  const role = data.role;
  const divisions = [...new Set(Array.isArray(data.divisions) ? data.divisions : [])];
  requireValue(boxScoreSchools.includes(school), "Choose a tracked school.");
  requireValue(["coach", "athletic department"].includes(role), "Choose a school staff role.");
  requireValue(divisions.length >= 1 && divisions.length <= 2 &&
    divisions.every(d => basketballStandingsDivisions.includes(d)), "Choose assigned varsity teams.");
  return { school, role, divisions };
}
export function canSubmit(identity, grant, game, side, env = process.env) {
  const user = identity?.user;
  return Boolean(boxScoreEnabled(env) && user?.emailVerified && !user.disabled &&
    grant?.active === true && grant.email === normalizeEmail(user.email) &&
    ["coach", "athletic department"].includes(grant.role) &&
    validGame(game) && /^\d{4}-\d{2}-\d{2}$/.test(game.date || "") &&
    game.date <= new Intl.DateTimeFormat("en-CA", { timeZone:"America/New_York", year:"numeric",month:"2-digit",day:"2-digit" }).format(new Date()) && [0, 1].includes(side) &&
    grant.school === canonicalBoxScoreSchool(side === 0 ? game.team1 : game.team2) &&
    grant.divisions?.includes(game.division));
}
const number = (v, label, max = 300) => {
  if (v === undefined || v === null || v === "") return null;
  const n = typeof v === "number" ? v : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : NaN;
  requireValue(Number.isSafeInteger(n) && n >= 0 && n <= max, label + " must be a whole non-negative number.");
  return n;
};
function cleanPlayer(raw) {
  requireValue(raw && typeof raw === "object" && !Array.isArray(raw), "Invalid player.");
  requireValue(raw.name == null || typeof raw.name === "string", "Invalid player display name.");
  const name = (raw.name || "").trim();
  requireValue(name.length <= 80 && !/[<>@\x00-\x1f]/.test(name), "Use a school-approved display name (80 characters max).");
  const jersey = raw.jersey === "" || raw.jersey == null ? null : String(raw.jersey);
  requireValue(jersey === null || /^\d{1,2}$/.test(jersey), "Jersey number must have one or two digits.");
  requireValue(name || jersey !== null, "Enter a school-approved display name or jersey number.");
  const player = { name, jersey };
  statFields.forEach(k => { player[k] = number(raw[k], k); });
  requireValue(statFields.some(k => player[k] !== null), "Enter at least one statistic per player.");
  for (const [made, attempted] of [["fgMade","fgAttempted"],["threeMade","threeAttempted"],["ftMade","ftAttempted"]]) {
    requireValue(player[made] === null || player[attempted] === null || player[made] <= player[attempted], "Made shots cannot exceed attempts.");
  }
  requireValue(player.threeMade === null || player.fgMade === null || player.threeMade <= player.fgMade, "Three-point makes cannot exceed field-goal makes.");
  requireValue(player.threeAttempted === null || player.fgAttempted === null || player.threeAttempted <= player.fgAttempted, "Three-point attempts cannot exceed field-goal attempts.");
  if (["points","fgMade","threeMade","ftMade"].every(k=>player[k] !== null)) {
    requireValue(player.points === 2*player.fgMade + player.threeMade + player.ftMade, "Player points do not match the recorded shots.");
  }
  return player;
}
export function cleanBoxScore(raw, game, side) {
  requireValue(validGame(game) && [0, 1].includes(side), "Choose a varsity basketball team.");
  requireValue(raw && typeof raw === "object" && !Array.isArray(raw), "Invalid box score.");
  requireValue(Array.isArray(raw.periods) && raw.periods.length >= 4 && raw.periods.length <= 12, "Enter Q1–Q4; add overtime as needed.");
  const periods = raw.periods.map((p,i)=>number(p, i < 4 ? "Quarter " + (i+1) : "Overtime " + (i-3)));
  requireValue(Array.isArray(raw.players) && raw.players.length <= 30, "At most 30 players.");
  requireValue(raw.players.length === 0 || raw.authorizedNames === true, "Confirm the school authorizes these player identifiers for public display.");
  const players = raw.players.map(cleanPlayer);
  const identifiers = new Set();
  for (const p of players) {
    const key = p.jersey !== null ? "jersey:" + p.jersey : "name:" + p.name.toLowerCase();
    requireValue(!identifiers.has(key), "A player is listed twice."); identifiers.add(key);
  }
  const final = number(raw.reportedTotal, "Reported total");
  const periodSum = periods.reduce((a,b)=>a+(b ?? 0), 0);
  const playerSum = players.reduce((a,p)=>a+(p.points ?? 0), 0);
  const allPeriods = periods.every(p=>p!==null);
  const verifiedFinal = officialScore(game, side);
  requireValue(periods.some(p=>p!==null) || players.length || final!==null, "Enter a reported total, quarter scores or player stats.");
  // Partial data can omit totals and periods; zero is distinct from blank.
  const suppliedTotal = final ?? (allPeriods ? periodSum : null);
  requireValue(!allPeriods || final===null || final===periodSum, "Quarter and overtime scores must add up to the reported total.");
  requireValue(suppliedTotal===null || periodSum<=suppliedTotal, "Recorded periods exceed the reported total.");
  requireValue(suppliedTotal===null || playerSum<=suppliedTotal, "Player points exceed the reported total.");
  if (verifiedFinal !== null) {
    requireValue(suppliedTotal === null || suppliedTotal===verifiedFinal, "This total differs from the published final. Contact LocalScoresHQ to report a score correction.");
    requireValue(periodSum<=verifiedFinal && playerSum<=verifiedFinal, "Recorded points exceed the published final.");
  }
  requireValue(raw.allPlayers !== true || (players.length>0 && players.every(p=>p.points!==null) &&
    (suppliedTotal ?? verifiedFinal) !== null && playerSum === (suppliedTotal ?? verifiedFinal)), "A complete player points list must match the team's total.");
  return { periods, players, reportedTotal: suppliedTotal, allPlayers: raw.allPlayers === true, authorizedNames: raw.authorizedNames === true };
}
export function gameStamp(game) { return [game.id,game.date,game.division,game.team1,game.team2].join("|"); }
export function publicBoxScore(doc, game, side) {
  if (!doc || doc.gameStamp !== gameStamp(game) || doc.side !== side || doc.status !== "approved") return null;
  try {
    // Hide outdated or conflicting data if the official result is corrected.
    const cleaned = cleanBoxScore(doc.box, game, side);
    const { authorizedNames: _, ...box } = cleaned;
    return { school: doc.school, ...box, approvedAt: doc.reviewedAt?.toDate?.().toISOString?.() || null };
  } catch { return null; }
}
