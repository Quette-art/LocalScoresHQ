import { runPushScheduleSync } from "./pushSyncBuildPolicy.mjs";
import { classifyGameNotification, hasFinalScore } from "../src/notificationPolicy.js";
import { matchesSilentVerifiedBasketballFinal } from "../src/data/verifiedBasketballFinals.js";
import { matchesSilentDecemberBackfill } from "../src/data/basketballFinalsDec4to5.js";

// Preview builds must not update the live snapshot or send subscriber alerts.
if (process.env.VERCEL_ENV === "preview") {
  console.log("Push schedule sync skipped: preview deployment.");
  process.exit(0);
}

const secret = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (!secret) {
  console.log("Push schedule sync skipped: Firebase Admin secret is unavailable.");
  process.exit(0);
}

await runPushScheduleSync(async () => {
const [{ games }, { getFirebaseAdmin }, { sendFavoritePush }, { confirmedVarsityBasketball2026 }] = await Promise.all([
  import("../src/data/games.js"),
  import("../server/firebaseAdmin.js"),
  import("../server/pushNotifications.js"),
  import("../src/data/confirmedVarsityBasketball2026.js"),
]);

const { db, FieldValue } = getFirebaseAdmin();
const snapshotRef = db.collection("pushMeta").doc("staticGameSnapshotV1");

const pickGame = (game) => ({
  id: String(game.id || ""),
  team1: String(game.team1 || ""),
  team2: String(game.team2 || ""),
  division: String(game.division || "Unknown"),
  date: String(game.date || ""),
  time: String(game.time || ""),
  location: String(game.location || ""),
  status: String(game.status || ""),
  forfeit: game.forfeit === true,
  score1:
    game.score1 === null || game.score1 === undefined
      ? null
      : game.forfeit ? game.score1 : Number(game.score1),
  score2:
    game.score2 === null || game.score2 === undefined
      ? null
      : game.forfeit ? game.score2 : Number(game.score2),
});

const current = Object.fromEntries(
  games
    .filter((game) => game?.id)
    .map((game) => [String(game.id), pickGame(game)])
);

const previousDoc = await snapshotRef.get();

if (!previousDoc.exists) {
  await snapshotRef.set({
    snapshotJson: JSON.stringify(current),
    initializedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  console.log(
    `Push snapshot initialized with ${Object.keys(current).length} games; no alerts sent.`
  );
  process.exit(0);
}

let previous = {};
try {
  previous = JSON.parse(previousDoc.data()?.snapshotJson || "{}");
} catch {
  previous = {};
}

const sendScheduleChange = async (before, after) => {
  const locationChanged = before?.location !== after.location && after.location;
  const title = locationChanged ? "Location change" : "Schedule change";
  const body = locationChanged
    ? `${after.team1} vs ${after.team2} @ ${after.location}`
    : `${after.team1} vs ${after.team2} — ${after.date || "TBD"} ${after.time || ""}`.trim();

  return sendFavoritePush({
    game: after,
    title,
    body,
    kind: "schedule",
    tag: `schedule-${after.id}-${after.date}-${after.time}-${after.location}`,
    preference: "schedule",
  });
};

// Bulk schedule backfill is silent on first appearance. Later changes and finals still alert.
const silentInitialImports = new Set(confirmedVarsityBasketball2026.map(({ id }) => id));
let sentTotal = 0;
let alertCount = 0;

for (const [id, after] of Object.entries(current)) {
  const before = previous[id];
  const kind = classifyGameNotification(before, after);

  // One publish = one game alert. New finals and score corrections take
  // priority over a date/time/location edit included in that same publish.
  if (kind === "score") {
    // Do not push stale finals on the first publish; future corrections still notify.
    if (!hasFinalScore(before) && (matchesSilentDecemberBackfill(after) ||
        matchesSilentVerifiedBasketballFinal(after))) continue;
    const result = await sendFavoritePush({
      game: after,
      title: "Final score",
      body: `${after.team1} ${after.score1}–${after.score2} ${after.team2}`,
      kind: "score",
      tag: `score-${id}-${after.score1}-${after.score2}`,
      preference: "scores",
    });
    console.log("Score push dispatch:", JSON.stringify({
      gameId: id,
      matched: result.matched || 0,
      fcmMatched: result.fcmMatched || 0,
      webPushMatched: result.webPushMatched || 0,
      sent: result.sent || 0,
      failed: result.failed || 0,
    }));
    sentTotal += Number(result.sent || 0);
    alertCount += 1;
  } else if (kind === "added") {
    if (silentInitialImports.has(id)) continue;
    const result = await sendFavoritePush({
      game: after,
      title: "New game added",
      body: `${after.team1} vs ${after.team2} — ${after.date || "TBD"} ${after.time || ""}`.trim(),
      kind: "schedule",
      tag: `new-game-${id}`,
      preference: "schedule",
    });
    sentTotal += Number(result.sent || 0);
    alertCount += 1;
  } else if (kind === "status") {
    const status = String(after.status || "").toLowerCase();
    const result = await sendFavoritePush({
      game: after,
      title: status === "cancelled" ? "Game cancelled" : "Game postponed",
      body: `${after.team1} vs ${after.team2}`,
      kind: "schedule",
      tag: `status-${id}-${status}`,
      preference: "schedule",
    });
    sentTotal += Number(result.sent || 0);
    alertCount += 1;
  } else if (kind === "schedule") {
    const result = await sendScheduleChange(before, after);
    sentTotal += Number(result.sent || 0);
    alertCount += 1;
  }
}

for (const [id, before] of Object.entries(previous)) {
  if (current[id]) continue;

  // One-time cleanup: remove the temporary Suitland notification test
  // from the snapshot without sending followers a fake "Game removed" alert.
  if (id === "fb-test-2026-10-12-suitland-notification") continue;

  const result = await sendFavoritePush({
    game: before,
    title: "Game removed",
    body: `${before.team1} vs ${before.team2}`,
    kind: "schedule",
    tag: `removed-${id}`,
    preference: "schedule",
  });
  sentTotal += Number(result.sent || 0);
  alertCount += 1;
}

await snapshotRef.set(
  {
    snapshotJson: JSON.stringify(current),
    updatedAt: FieldValue.serverTimestamp(),
  },
  { merge: true }
);

console.log(
  `Push schedule sync complete: ${alertCount} change(s), ${sentTotal} notification(s) sent.`
);

});
