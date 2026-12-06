import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/data/games.js";
import { makeShareScoreboard, makeScoreboardSlides } from "../src/scoreboardShare.js";
import { createScoreboardPng } from "../src/scoreboardShareGraphic.js";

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
    if (prop === "fillText") return (label, x, y) => labels.push({ label, x, y });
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
  for (const sizes of [[1, 0], [3, 2], [9, 1], [3, 7], [10, 0]]) {
    labels.length = 0;
    const shown = sizes[0] + sizes[1];
    const board = { date: "2026-12-04", shown, finalsOnly: true, total: shown, finals: shown,
      groups: [group("Boys Varsity", sizes[0]), group("Girls Varsity", sizes[1])].filter(g => g.games.length) };
    const [slide] = makeScoreboardSlides(board);
    const blob = await createScoreboardPng(slide);
    assert.equal(blob.type, "image/png");
    assert.deepEqual([canvas.width, canvas.height], [1080, 1350]);
    const footer = labels.find(item => item.label === "LOCALSCORESHQ.COM");
    const scoreLabels = labels.filter(item => /^[45]0$/.test(item.label));
    assert.equal(scoreLabels.length, shown * 2);
    assert.ok(scoreLabels.every(score => score.y < footer.y - 60));
  }
});
