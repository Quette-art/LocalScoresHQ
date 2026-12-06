import { getScoreMascot, getTeamMascot } from "./data/teamMascots.js";
import { scoreboardShareDate } from "./scoreboardShare.js";

const GOLD = "#f4c868";
const WHITE = "#f6f8fe";
const MUTED = "#a6b8ce";
const W = 1080;
const font = "system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

const displayName = {
  "Capital City Public Charter School": "Capital City PCS",
  "Friendship Collegiate Academy": "Friendship Collegiate",
  "Richard Wright Public Charter School": "Richard Wright PCS",
  "Washington Latin Public Charter School": "Washington Latin",
  "Columbia Heights Educational Campus": "Columbia Heights EC",
  "Maya Angelou Public Charter": "Maya Angelou PCS",
  "Model Secondary School for the Deaf": "MSSD",
};

function loadLogo(src) {
  if (!src || !/^(?:\/(?!\/)|data:image\/)/.test(src)) return Promise.resolve(null);
  return new Promise(resolve => {
    const img = new Image();
    const timer = setTimeout(() => finish(null), 2200);
    function finish(value) {
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(value);
    }
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

export async function createScoreboardPng(board) {
  if (!board.shown) throw new Error("No games to export");
  const names = [...new Set(board.groups.flatMap(g => g.games.flatMap(x => [x.team1, x.team2])))];
  const logos = new Map(await Promise.all(names.map(async name => {
    const main = getScoreMascot(name, "Basketball");
    const fallback = getTeamMascot(name);
    const image = await loadLogo(main || fallback);
    return [name, image || (main && fallback !== main ? await loadLogo(fallback) : null)];
  })));

  const two = board.shown > 7;
  const cols = two ? 2 : 1;
  const rowHeight = two ? 127 : board.shown <= 4 ? 151 : 125;
  const side = 62;
  const gap = 19;
  const cardWidth = (W - side * 2 - (cols - 1) * gap) / cols;
  const groupHeight = ({ games }) => 60 + Math.ceil(games.length / cols) * (rowHeight + gap);
  const height = Math.max(1350, 316 + board.groups.reduce((n, g) => n + groupHeight(g), 0) + 123);
  // Cap raster dimensions for mobile canvases while retaining every matchup.
  const scale = Math.min(1, 4096 / height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale);
  canvas.height = Math.floor(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.scale(scale, scale);
  ctx.textBaseline = "middle";

  const bg = ctx.createLinearGradient(0, 0, W, height);
  bg.addColorStop(0, "#172b46");
  bg.addColorStop(0.55, "#0b1526");
  bg.addColorStop(1, "#080f1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, height);

  // Faint half-court lines behind the header and cards.
  ctx.strokeStyle = "rgba(244,200,104,.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(697, -101, 428, 407);
  ctx.beginPath(); ctx.arc(910, 27, 213, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(910, 27, 159, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 0, W, 12);
  ctx.fillRect(side, 66, 31, 4);

  function text(value, x, y, size, color, weight = 700, align = "left") {
    ctx.font = weight + " " + size + "px " + font;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(String(value), x, y);
  }

  function fit(value, x, y, width, size, min, color) {
    let label = String(value);
    while (size > min) {
      ctx.font = "750 " + size + "px " + font;
      if (ctx.measureText(label).width <= width) break;
      size -= 1;
    }
    ctx.font = "750 " + size + "px " + font;
    if (ctx.measureText(label).width > width) {
      while (label && ctx.measureText(label + "…").width > width) label = label.slice(0, -1);
      label += "…";
    }
    text(label, x, y, size, color, 750);
  }

  function box(x, y, w, h, radius, fill, border) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.stroke(); }
  }

  function logo(name, x, y, size) {
    box(x, y, size, size, 8, "#e9eff8");
    const img = logos.get(name);
    if (img?.naturalWidth && img?.naturalHeight) {
      const ratio = (size - 8) / Math.max(img.naturalWidth, img.naturalHeight);
      const w = img.naturalWidth * ratio, h = img.naturalHeight * ratio;
      ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
    } else {
      const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
      text(initials, x + size / 2, y + size / 2, size * 0.36, "#1a2c44", 850, "center");
    }
  }

  text("LOCALSCORESHQ", side + 47, 69, 26, GOLD, 850);
  text(board.finalsOnly ? "BASKETBALL FINALS" : "BASKETBALL SCOREBOARD", side, 143, 63, WHITE, 900);
  text(scoreboardShareDate(board.date), side, 214, 34, WHITE, 650);
  const label = board.finalsOnly
    ? board.finals + (board.finals === 1 ? " FINAL" : " FINALS")
    : board.total + (board.total === 1 ? " GAME" : " GAMES") + "  /  " + board.finals + (board.finals === 1 ? " FINAL" : " FINALS");
  text(label, side, 268, 24, GOLD, 800);

  let y = 318;
  for (const group of board.groups) {
    text(group.label.toUpperCase(), side, y + 16, 25, GOLD, 850);
    const line = side + 245;
    ctx.fillStyle = "rgba(244,200,104,.28)";
    ctx.fillRect(line, y + 16, W - side - line, 1);
    for (let i = 0; i < group.games.length; i++) {
      const g = group.games[i];
      const cx = side + (i % cols) * (cardWidth + gap);
      const cy = y + 45 + Math.floor(i / cols) * (rowHeight + gap);
      box(cx, cy, cardWidth, rowHeight, 17, "#142238", g.final ? "#4d4332" : "#2a3b51");
      const status = g.label.toUpperCase();
      text(status, cx + 16, cy + 20, 17, g.final ? GOLD : MUTED, 850);
      const spaced = rowHeight > 130;
      const yy = spaced ? [63, 111] : [55, 95];
      const logoSize = spaced ? 39 : 32;
      for (const [j, name] of [g.team1, g.team2].entries()) {
        const ry = cy + yy[j];
        logo(name, cx + 16, ry - logoSize / 2, logoSize);
        const nameX = cx + 16 + logoSize + 11;
        fit(displayName[name] || name, nameX, ry, cx + cardWidth - (g.final ? 74 : 16) - nameX,
          two ? 26 : spaced ? 36 : 30, two ? 19 : 23, WHITE);
        if (g.final) text(j === 0 ? g.score1 : g.score2, cx + cardWidth - 18, ry,
          two ? 32 : 39, GOLD, 900, "right");
      }
    }
    y += groupHeight(group);
  }
  const footer = height - 92;
  ctx.fillStyle = "rgba(244,200,104,.48)";
  ctx.fillRect(side, footer, W - 2 * side, 1);
  text("LOCALSCORESHQ.COM", side, footer + 43, 25, GOLD, 850);
  text("SCORES  /  SCHEDULES", W - side, footer + 43, 20, MUTED, 750, "right");

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png");
  });
}
