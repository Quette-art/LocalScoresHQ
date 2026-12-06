import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { makeShareScoreboard, makeScoreboardSlides, openScoreboardPhotoShare } from "../src/scoreboardShare.js";
import { createScoreboardJpeg } from "../src/scoreboardShareGraphic.js";

test("weekend wraps turn into ordered slides without losing or repeating a game", () => {
  for (const [date, count] of [["2026-12-04", 25], ["2026-12-05", 21]]) {
    const board = makeShareScoreboard(games, date, { finalsOnly: true });
    const slides = makeScoreboardSlides(board);
    assert.equal(slides.length, 3);
    assert.equal(slides.reduce((sum, s) => sum + s.shown, 0), count);
    assert.deepEqual(slides.flatMap(s => s.groups.flatMap(g => g.games)), board.groups.flatMap(g => g.games));
    assert.deepEqual(slides.map(s => [s.slideNumber, s.slideCount]), [[1, 3], [2, 3], [3, 3]]);
  }
  assert.deepEqual(makeScoreboardSlides(makeShareScoreboard([], "2026-12-04")), []);
});

test("the canvas always exports 1080 × 1350; even a full mixed slide clears the footer", async t => {
  const labels = [];
  const ctx = new Proxy({}, { get(target, prop) {
    if (prop === "createLinearGradient") return () => ({ addColorStop() {} });
    if (prop === "measureText") return label => ({ width: label.length * 12 });
    if (prop === "fillText") return (label, x, y) => labels.push({ label, x, y, font: target.font });
    return target[prop] ?? (() => {});
  }});
  const canvas = {
    getContext: () => ctx,
    toBlob: (done, type) => done(new Blob(["canvas"], { type })),
  };
  const priorDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", { value: { createElement: () => canvas }, configurable: true });
  t.after(() => {
    if (priorDocument) Object.defineProperty(globalThis, "document", priorDocument);
    else delete globalThis.document;
  });
  const group = (label, count) => ({
    label,
    games: Array.from({ length: count }, (_, i) => ({
      team1: "Example Visitors " + i, team2: "Example Hosts " + i,
      score1: "40", score2: "50", label: "Final", final: true,
    })),
  });
  for (const sizes of [[1, 0], [3, 2], [8, 1], [3, 6], [9, 0], [7, 0], [0, 4]]) {
    labels.length = 0;
    const shown = sizes[0] + sizes[1];
    const board = { date: "2026-12-04", shown, finalsOnly: true, total: shown, finals: shown,
      groups: [group("Boys Varsity", sizes[0]), group("Girls Varsity", sizes[1])].filter(g => g.games.length) };
    const [slide] = makeScoreboardSlides(board);
    const blob = await createScoreboardJpeg(slide);
    assert.equal(blob.type, "image/jpeg");
    assert.deepEqual([canvas.width, canvas.height], [1080, 1350]);
    const footer = labels.find(item => item.label === "LOCALSCORESHQ.COM");
    const scoreLabels = labels.filter(item => /^[45]0$/.test(item.label));
    assert.equal(scoreLabels.length, shown * 2);
    assert.ok(scoreLabels.every(score => score.y < footer.y - 60 && /(?:48|58)px/.test(score.font)));
    if (shown === 7) {
      assert.ok(Math.max(...scoreLabels.map(s => s.y)) > 1100, "7-game slide uses the available vertical space");
      assert.ok(labels.some(item => /^Example Visitor/.test(item.label) && /34px/.test(item.font)));
    }
  }
});

test("Photos action sends a JPEG to the device share sheet and reports unsupported sharing", async () => {
  const file = new File(["jpeg"], "scoreboard.jpg", { type: "image/jpeg" });
  let shared = false;
  assert.equal(await openScoreboardPhotoShare(file, {
    canShare: data => data.files.length === 1 && data.files[0].type === "image/jpeg",
    share: async data => { assert.equal(data.files[0], file); shared = true; },
  }), true);
  assert.equal(shared, true);
  assert.equal(await openScoreboardPhotoShare(file, { canShare: () => false, share: assert.fail }), false);
});
