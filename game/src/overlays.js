// overlays.js — close-up panels: the menu, the register note, the Table 4
// receipt, the keypad and the dial. Each is drawn over a dimmed room so a
// screenshot of one still shows the game around it.

import { CLOCK_FAST_MINUTES, CLOCK_SHOWN, elapsedText } from "./state.js";

const PAPER = "#e9dcbc";
const AMBER = "#ffb35c";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, str, x, y, size, color, align = "center", font = "Georgia, serif", weight = "") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
function panel(ctx, x, y, w, h, title) {
  fill(ctx, "rgba(4,7,10,0.62)", 0, 0, 1280, 648);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#22313b");
  g.addColorStop(1, "#131e26");
  fill(ctx, g, x, y, w, h, 16);
  ctx.strokeStyle = "rgba(255,190,110,0.45)";
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, title, x + w / 2, y + 34, 26, "#ffd9a0", "center", "Georgia, serif", "bold");
  text(ctx, "click outside or press Esc to step back", x + w / 2, y + h - 24, 14, "#9db4b8", "center", "Georgia, serif", "italic");
}

function drawMenuZoom(ctx) {
  panel(ctx, 330, 70, 620, 510, "— TONIGHT'S MENU —");
  const items = [
    ["lamb skewer", "14", true, "charcoal, cumin, patience"],
    ["pork belly", "12", true, "crisped edges, plum salt"],
    ["beef tongue", "16", true, "the owner's favourite"],
    ["grilled corn", "6", false, "butter and chilli dust"],
    ["cold noodles", "9", false, "sesame, cucumber, ice"],
    ["plum soda", "5", false, "sour enough to wake you"],
  ];
  items.forEach(([name, price, circled, note], i) => {
    const y = 168 + i * 52;
    text(ctx, name, 400, y, 27, PAPER, "left");
    text(ctx, note, 400, y + 22, 15, "#9db4b8", "left", "Georgia, serif", "italic");
    text(ctx, price, 872, y, 27, "#ffd9a0", "right");
    if (circled) {
      ctx.strokeStyle = "rgba(255,91,71,0.95)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(856, y, 38, 21, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  text(ctx, "Three prices are circled in red marker. Somebody's usual order.", 640, 512, 18, PAPER);
}

function drawRegisterZoom(ctx) {
  panel(ctx, 350, 80, 580, 490, "THE REGISTER");
  fill(ctx, "#232a2e", 470, 150, 340, 150, 12);
  fill(ctx, "#0d2018", 500, 172, 280, 62, 7);
  ctx.save();
  ctx.shadowColor = "#5fe8a8";
  ctx.shadowBlur = 14;
  text(ctx, "0.00", 640, 204, 44, "#5fe8a8", "center", "'Courier New', monospace");
  ctx.restore();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) fill(ctx, "#39434a", 502 + c * 46, 248 + r * 24, 38, 17, 4);
  // The note, big enough to read.
  ctx.save();
  ctx.translate(640, 420);
  ctx.rotate(-0.03);
  fill(ctx, "#f2ead2", -210, -72, 420, 144, 6);
  fill(ctx, "rgba(240,220,160,0.85)", -42, -88, 84, 26, 3);
  text(ctx, "The wall clock runs", 0, -38, 27, "#4a3826");
  text(ctx, `${CLOCK_FAST_MINUTES} minutes FAST!`, 0, 2, 34, "#a33327", "center", "Georgia, serif", "bold");
  text(ctx, "Door code is the real time. — boss", 0, 44, 21, "#4a3826");
  ctx.restore();
  text(ctx, `The clock on the wall is frozen at ${CLOCK_SHOWN}.`, 640, 532, 18, PAPER);
}

function drawReceiptZoom(ctx) {
  panel(ctx, 360, 60, 560, 530, "TABLE 4 — LAST ORDER");
  ctx.save();
  ctx.translate(640, 320);
  ctx.rotate(0.015);
  fill(ctx, "#f2ead2", -170, -196, 340, 392, 5);
  text(ctx, "CHARCOAL & SKEWERS", 0, -162, 21, "#4a3826", "center", "'Courier New', monospace", "bold");
  text(ctx, "TABLE 4 · 01:58", 0, -132, 17, "#6a5138", "center", "'Courier New', monospace");
  const rows = [
    ["lamb skewer x6", "84"],
    ["pork belly x4", "48"],
    ["plum soda x2", "10"],
    ["cold noodles x1", "9"],
  ];
  rows.forEach(([a, b], i) => {
    text(ctx, a, -140, -88 + i * 36, 19, "#4a3826", "left", "'Courier New', monospace");
    text(ctx, b, 140, -88 + i * 36, 19, "#4a3826", "right", "'Courier New', monospace");
  });
  ctx.strokeStyle = "rgba(90,70,50,0.6)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(-140, 62);
  ctx.lineTo(140, 62);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, "TOTAL", -140, 92, 20, "#4a3826", "left", "'Courier New', monospace", "bold");
  text(ctx, "151", 140, 92, 20, "#4a3826", "right", "'Courier New', monospace", "bold");
  text(ctx, "paid · thank you, regulars", 0, 128, 16, "#6a5138", "center", "'Courier New', monospace");
  ctx.restore();
  text(ctx, "Their finished sticks stand in three cups on the table. Count them left to right.", 640, 548, 18, PAPER);
}

export function keypadButtons() {
  const buttons = [];
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  keys.forEach((key, i) => {
    buttons.push({
      id: `key-${key}`,
      key,
      x: 520 + (i % 3) * 86,
      y: 300 + Math.floor(i / 3) * 66,
      w: 72,
      h: 54,
    });
  });
  return buttons;
}

function drawKeypadZoom(ctx, state, t) {
  const shake = performance.now() < state.keypadShakeUntil ? Math.sin(t * 70) * 7 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  panel(ctx, 420, 66, 440, 520, "LOCK 2 · KEYPAD");
  fill(ctx, "#0d2018", 500, 140, 280, 76, 10);
  const shown = (state.keypadEntry || "").padEnd(4, "·");
  ctx.save();
  ctx.shadowColor = "#5fe8a8";
  ctx.shadowBlur = 16;
  text(ctx, shown.split("").join(" "), 640, 180, 46, "#9fe8c0", "center", "'Courier New', monospace", "bold");
  ctx.restore();
  text(ctx, "four digits · the real time, not the clock's", 640, 246, 16, "#9db4b8", "center", "Georgia, serif", "italic");
  keypadButtons().forEach((b) => {
    fill(ctx, "#2b363e", b.x, b.y, b.w, b.h, 10);
    ctx.strokeStyle = "rgba(160,190,200,0.35)";
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.stroke();
    text(ctx, b.key, b.x + b.w / 2, b.y + b.h / 2 + 1, 27, "#e8f2f4", "center", "'Courier New', monospace", "bold");
  });
  ctx.restore();
}

export function dialButtons() {
  return [
    { id: "dial-left", x: 452, y: 470, w: 110, h: 56, label: "◀ turn" },
    { id: "dial-set", x: 585, y: 470, w: 110, h: 56, label: "SET" },
    { id: "dial-right", x: 718, y: 470, w: 110, h: 56, label: "turn ▶" },
  ];
}

function drawDialZoom(ctx, state) {
  panel(ctx, 400, 56, 480, 536, "LOCK 3 · DIAL LOCK");
  const cx = 640;
  const cy = 292;
  const ring = ctx.createRadialGradient(cx - 30, cy - 36, 20, cx, cy, 150);
  ring.addColorStop(0, "#8a9da8");
  ring.addColorStop(0.7, "#43545f");
  ring.addColorStop(1, "#232f38");
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141c22";
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.fill();
  for (let n = 0; n < 10; n++) {
    const a = -Math.PI / 2 + ((n - state.dialValue) / 10) * Math.PI * 2;
    const x = cx + Math.cos(a) * 127;
    const y = cy + Math.sin(a) * 127;
    text(ctx, String(n), x, y, n === state.dialValue ? 40 : 28, n === state.dialValue ? "#ffd76a" : "#b9cdd2", "center", "'Courier New', monospace", "bold");
  }
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy - 168);
  ctx.lineTo(cx + 15, cy - 168);
  ctx.lineTo(cx, cy - 142);
  ctx.closePath();
  ctx.fill();
  text(ctx, String(state.dialValue), cx, cy - 8, 64, "#ffd76a", "center", "'Courier New', monospace", "bold");
  text(ctx, "at the marker", cx, cy + 42, 16, "#9db4b8", "center", "Georgia, serif", "italic");
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.dialProgress ? "#5fe8a8" : "#3a4a52";
    ctx.beginPath();
    ctx.arc(cx - 40 + i * 40, 452, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, i < state.dialProgress ? "✓" : String(i + 1), cx - 40 + i * 40, 453, 14, "#0b1116", "center", "Georgia, serif", "bold");
  }
  dialButtons().forEach((b) => {
    fill(ctx, b.id === "dial-set" ? "#7a4a1e" : "#2b363e", b.x, b.y, b.w, b.h, 10);
    ctx.strokeStyle = "rgba(255,190,110,0.4)";
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 20, "#ffe9c9", "center", "Georgia, serif", "bold");
  });
  text(ctx, "three numbers · count the sticks at Table 4", 640, 548, 16, "#9db4b8", "center", "Georgia, serif", "italic");
}

function drawWin(ctx, state) {
  fill(ctx, "rgba(20,12,10,0.45)", 0, 0, 1280, 648);
  text(ctx, "YOU ESCAPED", 640, 208, 76, "#ffe9c9", "center", "Georgia, serif", "bold");
  ctx.save();
  ctx.shadowColor = AMBER;
  ctx.shadowBlur = 30;
  text(ctx, "YOU ESCAPED", 640, 208, 76, "rgba(255,220,170,0.55)", "center", "Georgia, serif", "bold");
  ctx.restore();
  text(ctx, "Dawn, rain-washed street, and the smell of charcoal still in your coat.", 640, 272, 24, PAPER);
  text(ctx, `Out in ${elapsedText(state)} · all three locks open`, 640, 322, 22, "#ffd9a0");
  fill(ctx, "#7a4a1e", 540, 372, 200, 58, 12);
  ctx.strokeStyle = "rgba(255,210,150,0.6)";
  ctx.lineWidth = 2;
  rr(ctx, 540, 372, 200, 58, 12);
  ctx.stroke();
  text(ctx, "Play again", 640, 402, 24, "#ffe9c9", "center", "Georgia, serif", "bold");
}

export const WIN_BUTTON = { x: 540, y: 372, w: 200, h: 58 };

export function drawOverlay(ctx, state, t) {
  if (!state.overlay) return;
  if (state.overlay === "menu") drawMenuZoom(ctx);
  else if (state.overlay === "register") drawRegisterZoom(ctx);
  else if (state.overlay === "receipt") drawReceiptZoom(ctx);
  else if (state.overlay === "keypad") drawKeypadZoom(ctx, state, t);
  else if (state.overlay === "dial") drawDialZoom(ctx, state);
  else if (state.overlay === "win") drawWin(ctx, state);
}
