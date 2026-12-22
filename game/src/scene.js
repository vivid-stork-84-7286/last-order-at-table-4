// scene.js — draws the whole barbecue shop in one frame on a 1280x720 canvas.
// Warm charcoal amber fights teal night neon; everything the player needs is
// visible at once: menu board, frozen clock, register note, Table 4 with its
// three cups of skewer sticks, the glowing grill, and the door's three locks.

import { CLOCK_SHOWN, elapsedText, locksOpen } from "./state.js";

export const W = 1280;
export const H = 720;
export const BAR_Y = 648; // inventory bar starts here

// Hotspot rectangles, shared with main.js so art and clicks never drift apart.
export const SPOTS = {
  window: { x: 44, y: 74, w: 248, h: 286, label: "Rainy window · neon sign" },
  menu: { x: 322, y: 56, w: 244, h: 238, label: "Menu board" },
  clock: { x: 806, y: 58, w: 168, h: 64, label: "Wall clock" },
  register: { x: 712, y: 356, w: 252, h: 196, label: "Register counter" },
  tongs: { x: 742, y: 392, w: 150, h: 44, label: "Long grill tongs" },
  grill: { x: 322, y: 404, w: 330, h: 196, label: "Charcoal grill" },
  table: { x: 52, y: 462, w: 246, h: 168, label: "Table 4 · receipt and stick cups" },
  padlock: { x: 1002, y: 300, w: 92, h: 104, label: "Lock 1 · brass padlock" },
  keypad: { x: 1104, y: 286, w: 84, h: 124, label: "Lock 2 · keypad" },
  dial: { x: 1018, y: 442, w: 150, h: 132, label: "Lock 3 · dial lock" },
  door: { x: 986, y: 52, w: 222, h: 540, label: "Steel door" },
};

const INK = "#0b1116";
const PAPER = "#e9dcbc";
const AMBER = "#ffb35c";
const EMBER = "#ff5722";
const TEAL = "#37e0d4";
const RED = "#ff3b30";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function line(ctx, color, width, x1, y1, x2, y2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function text(ctx, str, x, y, size, color, align = "left", font = "Georgia, serif", weight = "") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
function glowText(ctx, str, x, y, size, color, blur, align = "center", font = "Georgia, serif", weight = "bold") {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  text(ctx, str, x, y, size, color, align, font, weight);
  ctx.restore();
}

// Deterministic pseudo-random so the room looks identical every frame.
function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 480);
  wall.addColorStop(0, "#1b2b33");
  wall.addColorStop(0.55, "#14222a");
  wall.addColorStop(1, "#0d171e");
  fill(ctx, wall, 0, 0, W, 484);
  // Greasy wall tiles.
  ctx.strokeStyle = "rgba(120,180,180,0.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 484); ctx.stroke(); }
  for (let y = 0; y <= 484; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Floor boards running away from the viewer.
  const floor = ctx.createLinearGradient(0, 484, 0, BAR_Y);
  floor.addColorStop(0, "#241a12");
  floor.addColorStop(1, "#120c08");
  fill(ctx, floor, 0, 484, W, BAR_Y - 484);
  ctx.strokeStyle = "rgba(255,180,100,0.10)";
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 46, 484);
    ctx.lineTo(640 + i * 150, BAR_Y);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const y = 500 + i * i * 7 + i * 16;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Amber pool of light from the lamps, teal spill from the window.
  const lamp = ctx.createRadialGradient(520, 300, 60, 520, 340, 640);
  lamp.addColorStop(0, "rgba(255,170,80,0.20)");
  lamp.addColorStop(1, "rgba(255,170,80,0)");
  fill(ctx, lamp, 0, 0, W, BAR_Y);
  const neon = ctx.createRadialGradient(170, 220, 30, 170, 240, 430);
  neon.addColorStop(0, "rgba(40,220,210,0.16)");
  neon.addColorStop(1, "rgba(40,220,210,0)");
  fill(ctx, neon, 0, 0, W, BAR_Y);
  void t;
}

function drawWindow(ctx, t) {
  const s = SPOTS.window;
  fill(ctx, "#0a1620", s.x, s.y, s.w, s.h, 8);
  const sky = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  sky.addColorStop(0, "#0d2733");
  sky.addColorStop(1, "#071018");
  fill(ctx, sky, s.x + 8, s.y + 8, s.w - 16, s.h - 16, 5);
  // Blurred street lights across the road.
  for (let i = 0; i < 9; i++) {
    const x = s.x + 26 + seeded(i + 3) * (s.w - 52);
    const y = s.y + 150 + seeded(i + 40) * 110;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 26);
    const c = i % 3 === 0 ? "255,120,90" : "90,220,225";
    g.addColorStop(0, `rgba(${c},0.55)`);
    g.addColorStop(1, `rgba(${c},0)`);
    fill(ctx, g, x - 26, y - 26, 52, 52);
  }
  // Rain streaks sliding down the glass.
  ctx.strokeStyle = "rgba(170,230,240,0.35)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 34; i++) {
    const x = s.x + 14 + seeded(i + 90) * (s.w - 28);
    const speed = 26 + seeded(i + 7) * 40;
    const y = s.y + 10 + ((seeded(i + 21) * 300 + t * speed) % (s.h - 30));
    line(ctx, "rgba(170,230,240,0.30)", 1.4, x, y, x - 2, y + 13);
  }
  // The neon sign: O E N lit, the P burnt out long ago.
  const flicker = seeded(Math.floor(t * 9)) > 0.92 ? 0.35 : 1;
  ctx.save();
  ctx.globalAlpha = flicker;
  glowText(ctx, "O", s.x + 52, s.y + 78, 54, "#ff5d8f", 26);
  glowText(ctx, "P", s.x + 108, s.y + 78, 54, "rgba(120,90,100,0.55)", 0);
  glowText(ctx, "E", s.x + 160, s.y + 78, 54, TEAL, 26);
  glowText(ctx, "N", s.x + 212, s.y + 78, 54, TEAL, 26);
  ctx.restore();
  glowText(ctx, "CHARCOAL · SKEWERS", s.x + s.w / 2, s.y + 126, 17, "#ffd9a0", 14);
  // Frame and half-open blinds.
  ctx.strokeStyle = "#33454e";
  ctx.lineWidth = 7;
  rr(ctx, s.x, s.y, s.w, s.h, 8);
  ctx.stroke();
  line(ctx, "#33454e", 5, s.x + s.w / 2, s.y, s.x + s.w / 2, s.y + s.h);
  ctx.fillStyle = "rgba(10,18,24,0.55)";
  for (let i = 0; i < 5; i++) ctx.fillRect(s.x + 6, s.y + 8 + i * 17, s.w - 12, 8);
}

function drawMenu(ctx) {
  const s = SPOTS.menu;
  fill(ctx, "#2a1d12", s.x - 6, s.y - 6, s.w + 12, s.h + 12, 8);
  fill(ctx, "#171310", s.x, s.y, s.w, s.h, 5);
  glowText(ctx, "— TONIGHT —", s.x + s.w / 2, s.y + 30, 21, AMBER, 8);
  const items = [
    ["lamb skewer", "14", true],
    ["pork belly", "12", true],
    ["beef tongue", "16", true],
    ["grilled corn", "6", false],
    ["cold noodles", "9", false],
    ["plum soda", "5", false],
  ];
  items.forEach(([name, price, circled], i) => {
    const y = s.y + 68 + i * 27;
    text(ctx, name, s.x + 22, y, 18, PAPER);
    text(ctx, price, s.x + s.w - 26, y, 18, "#ffd9a0", "right");
    ctx.strokeStyle = "rgba(233,220,188,0.25)";
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(s.x + 140, y + 4);
    ctx.lineTo(s.x + s.w - 52, y + 4);
    ctx.stroke();
    ctx.setLineDash([]);
    if (circled) {
      ctx.strokeStyle = "rgba(255,91,71,0.9)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(s.x + s.w - 34, y, 24, 14, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  text(ctx, "cash only · no tabs after 2", s.x + 22, s.y + s.h - 16, 13, "#9db4b8", "left", "Georgia, serif", "italic");
}

function drawClockAndShelf(ctx, t) {
  const c = SPOTS.clock;
  fill(ctx, "#101418", c.x, c.y, c.w, c.h, 9);
  ctx.strokeStyle = "#3a4a52";
  ctx.lineWidth = 3;
  rr(ctx, c.x, c.y, c.w, c.h, 9);
  ctx.stroke();
  const colon = Math.floor(t * 1.4) % 2 === 0 ? ":" : " ";
  glowText(ctx, CLOCK_SHOWN.replace(":", colon), c.x + c.w / 2, c.y + c.h / 2 + 2, 44, RED, 18, "center", "'Courier New', monospace");
  // Shelf of sauce bottles and jars.
  fill(ctx, "#3a2a1a", 596, 196, 360, 12, 3);
  const bottleColors = ["#c93b2e", "#e08a2e", "#7a9a3d", "#8a4b2a", "#c9a13b", "#5d7a8a"];
  bottleColors.forEach((color, i) => {
    const x = 622 + i * 56;
    fill(ctx, color, x, 138, 30, 58, 7);
    fill(ctx, "#1c1c1c", x + 8, 126, 14, 14, 3);
    fill(ctx, "rgba(255,240,210,0.85)", x + 5, 156, 20, 22, 2);
  });
  text(ctx, "house sauces", 776, 222, 13, "#9db4b8", "center", "Georgia, serif", "italic");
  // Hanging lamps.
  [628, 1097].forEach((x) => {
    line(ctx, "#0a0d10", 4, x, 0, x, 44);
    ctx.fillStyle = "#20303a";
    ctx.beginPath();
    ctx.moveTo(x - 42, 78);
    ctx.lineTo(x + 42, 78);
    ctx.lineTo(x + 16, 42);
    ctx.lineTo(x - 16, 42);
    ctx.closePath();
    ctx.fill();
    const g = ctx.createRadialGradient(x, 86, 2, x, 86, 46);
    g.addColorStop(0, "rgba(255,205,120,0.95)");
    g.addColorStop(1, "rgba(255,160,60,0)");
    fill(ctx, g, x - 46, 40, 92, 92);
    ctx.fillStyle = "#ffe3ae";
    ctx.beginPath();
    ctx.arc(x, 82, 9, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawGrill(ctx, state, t) {
  const s = SPOTS.grill;
  // Exhaust hood.
  ctx.fillStyle = "#2c3e47";
  ctx.beginPath();
  ctx.moveTo(s.x + 56, s.y - 58);
  ctx.lineTo(s.x + s.w - 56, s.y - 58);
  ctx.lineTo(s.x + s.w - 104, s.y - 122);
  ctx.lineTo(s.x + 104, s.y - 122);
  ctx.closePath();
  ctx.fill();
  fill(ctx, "#22323b", s.x + 150, s.y - 196, 54, 72);
  // Steel body.
  const body = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  body.addColorStop(0, "#4a5a63");
  body.addColorStop(0.25, "#33434c");
  body.addColorStop(1, "#1a262e");
  fill(ctx, body, s.x, s.y + 34, s.w, s.h - 34, 10);
  fill(ctx, "#141d23", s.x + 18, s.y + 96, s.w - 36, 58, 7);
  text(ctx, "CHARCOAL", s.x + s.w / 2, s.y + 125, 19, "rgba(255,200,140,0.75)", "center", "Georgia, serif", "bold");
  // Coal bed.
  fill(ctx, "#180d08", s.x + 10, s.y, s.w - 20, 46, 9);
  for (let i = 0; i < 46; i++) {
    const x = s.x + 22 + seeded(i + 5) * (s.w - 44);
    const y = s.y + 8 + seeded(i + 60) * 30;
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
    const r = 5 + seeded(i + 11) * 8;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.1);
    g.addColorStop(0, `rgba(255,${140 + Math.floor(70 * pulse)},50,${0.75 * pulse + 0.2})`);
    g.addColorStop(0.55, `rgba(230,70,20,${0.45 * pulse})`);
    g.addColorStop(1, "rgba(60,20,8,0)");
    fill(ctx, g, x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
    ctx.fillStyle = "#241209";
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.62, r * 0.4, seeded(i) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Skewers resting over the coals.
  for (let i = 0; i < 6; i++) {
    const x = s.x + 44 + i * 46;
    line(ctx, "#c9a86a", 3, x, s.y - 26, x + 14, s.y + 40);
    for (let j = 0; j < 4; j++) {
      const y = s.y - 12 + j * 13;
      ctx.fillStyle = j % 2 ? "#8a4a26" : "#a85a2c";
      rr(ctx, x - 4 + j * 1.6, y, 24, 11, 5);
      ctx.fill();
      fill(ctx, "rgba(255,190,110,0.35)", x - 2 + j * 1.6, y + 1, 20, 3, 2);
    }
  }
  // The brass key glinting in the ash, until it is fished out.
  if (!state.inventory.includes("brass-key") && !state.locks.padlock) {
    const kx = s.x + 258;
    const ky = s.y + 30;
    const glint = 0.5 + 0.5 * Math.sin(t * 3.4);
    ctx.save();
    ctx.shadowColor = "#ffd76a";
    ctx.shadowBlur = 6 + 12 * glint;
    ctx.strokeStyle = "#e8b94a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(kx, ky, 8, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, "#e8b94a", 4, kx + 7, ky + 3, kx + 28, ky + 10);
    line(ctx, "#e8b94a", 4, kx + 22, ky + 8, kx + 22, ky + 16);
    line(ctx, "#e8b94a", 4, kx + 28, ky + 10, kx + 28, ky + 19);
    ctx.restore();
  }
  // Smoke and embers.
  for (let i = 0; i < 16; i++) {
    const phase = (t * 0.14 + seeded(i + 31)) % 1;
    const x = s.x + 60 + seeded(i + 77) * (s.w - 120) + Math.sin(t + i) * 12 * phase;
    const y = s.y - 16 - phase * 150;
    const r = 12 + phase * 34;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(200,215,220,${0.13 * (1 - phase)})`);
    g.addColorStop(1, "rgba(200,215,220,0)");
    fill(ctx, g, x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 22; i++) {
    const phase = (t * (0.25 + seeded(i + 3) * 0.3) + seeded(i + 51)) % 1;
    const x = s.x + 30 + seeded(i + 13) * (s.w - 60) + Math.sin(phase * 9 + i) * 9;
    const y = s.y + 6 - phase * 120;
    ctx.fillStyle = `rgba(255,${150 + Math.floor(80 * (1 - phase))},60,${0.9 * (1 - phase)})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCounter(ctx, state, t) {
  const s = SPOTS.register;
  const body = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  body.addColorStop(0, "#3d2c1c");
  body.addColorStop(1, "#211609");
  fill(ctx, body, s.x, s.y + 40, s.w, s.h - 40, 8);
  fill(ctx, "#5a422a", s.x - 8, s.y + 28, s.w + 16, 18, 5);
  // Register with a dim green display.
  fill(ctx, "#232a2e", s.x + 128, s.y - 34, 104, 66, 7);
  fill(ctx, "#0d2018", s.x + 140, s.y - 24, 80, 30, 4);
  glowText(ctx, "0.00", s.x + 180, s.y - 8, 21, "#5fe8a8", 8, "center", "'Courier New', monospace");
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) fill(ctx, "#39434a", s.x + 142 + c * 17, s.y + 12 + r * 11, 13, 8, 2);
  // The taped note that matters.
  ctx.save();
  ctx.translate(s.x + 62, s.y - 6);
  ctx.rotate(-0.05);
  fill(ctx, PAPER, -46, -30, 92, 62, 3);
  fill(ctx, "rgba(240,220,160,0.8)", -16, -38, 32, 12, 2);
  text(ctx, "clock runs", 0, -14, 13, "#4a3826", "center");
  text(ctx, "7 min FAST!", 0, 4, 14, "#a33327", "center", "Georgia, serif", "bold");
  text(ctx, "— boss", 0, 21, 12, "#4a3826", "center");
  ctx.restore();
  // Tongs waiting on the counter.
  if (!state.inventory.includes("tongs")) {
    const g = SPOTS.tongs;
    const bob = Math.sin(t * 2.4) * 1.5;
    ctx.save();
    ctx.shadowColor = "rgba(255,190,110,0.8)";
    ctx.shadowBlur = 10 + 6 * Math.sin(t * 2.4);
    line(ctx, "#cfd8dc", 6, g.x + 8, g.y + 30 + bob, g.x + 104, g.y + 12 + bob);
    line(ctx, "#aebbc0", 6, g.x + 8, g.y + 38 + bob, g.x + 104, g.y + 24 + bob);
    ctx.fillStyle = "#e3ebee";
    ctx.beginPath();
    ctx.ellipse(g.x + 122, g.y + 17 + bob, 22, 9, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Stacked bowls and a teapot.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? "#d8e2e4" : "#b9cdd2";
    ctx.beginPath();
    ctx.ellipse(s.x + 52, s.y + 66 - i * 11, 30, 10, 0, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = "#7a4a2a";
  ctx.beginPath();
  ctx.ellipse(s.x + 196, s.y + 70, 26, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  line(ctx, "#7a4a2a", 6, s.x + 218, s.y + 64, s.x + 238, s.y + 52);
}

function drawTable(ctx) {
  const s = SPOTS.table;
  // Table top in perspective, number stand, receipt, three cups of sticks.
  ctx.fillStyle = "#4a3420";
  ctx.beginPath();
  ctx.moveTo(s.x, s.y + 44);
  ctx.lineTo(s.x + s.w, s.y + 44);
  ctx.lineTo(s.x + s.w - 22, s.y + 108);
  ctx.lineTo(s.x + 22, s.y + 108);
  ctx.closePath();
  ctx.fill();
  fill(ctx, "#33220f", s.x + 30, s.y + 108, 16, 56);
  fill(ctx, "#33220f", s.x + s.w - 46, s.y + 108, 16, 56);
  // Number 4 stand.
  fill(ctx, "#14181c", s.x + 18, s.y + 2, 40, 46, 5);
  glowText(ctx, "4", s.x + 38, s.y + 26, 32, AMBER, 8);
  // Receipt.
  ctx.save();
  ctx.translate(s.x + 96, s.y + 66);
  ctx.rotate(0.06);
  fill(ctx, "#f2ead2", -34, -26, 68, 54, 2);
  for (let i = 0; i < 5; i++) fill(ctx, "rgba(90,70,50,0.55)", -26, -16 + i * 9, 40 + (i % 3) * 6, 3);
  text(ctx, "TABLE 4", 0, -20, 10, "#6a5138", "center", "'Courier New', monospace", "bold");
  ctx.restore();
  // Three cups holding 5, 2 and 8 finished skewer sticks.
  const counts = [5, 2, 8];
  counts.forEach((count, cup) => {
    const cx = s.x + 158 + cup * 42;
    const cy = s.y + 78;
    for (let i = 0; i < count; i++) {
      const lean = (i - (count - 1) / 2) * 0.09;
      line(ctx, "#d9b878", 3, cx, cy - 8, cx + lean * 90, cy - 58 - (i % 3) * 5);
    }
    ctx.fillStyle = ["#8a4a3a", "#3a6a72", "#7a6a35"][cup];
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 14);
    ctx.lineTo(cx + 16, cy - 14);
    ctx.lineTo(cx + 12, cy + 20);
    ctx.lineTo(cx - 12, cy + 20);
    ctx.closePath();
    ctx.fill();
    fill(ctx, "rgba(255,240,210,0.75)", cx - 16, cy - 14, 32, 6, 2);
  });
}

function drawDoor(ctx, state, t) {
  const d = SPOTS.door;
  const open = state.doorOpenAmount;
  // Dawn street revealed as the door swings open.
  const dawn = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
  dawn.addColorStop(0, "#ffd9a0");
  dawn.addColorStop(0.5, "#f2a56b");
  dawn.addColorStop(1, "#7a5a6e");
  fill(ctx, dawn, d.x, d.y, d.w, d.h, 8);
  if (open > 0.05) {
    ctx.fillStyle = "rgba(70,50,70,0.8)";
    ctx.fillRect(d.x + 16, d.y + 210, 52, 330);
    ctx.fillRect(d.x + 140, d.y + 160, 64, 380);
    glowText(ctx, "OPEN", d.x + 172, d.y + 210, 17, TEAL, 14);
  }
  // The steel door itself, sliding aside with open amount.
  const slide = open * (d.w - 26);
  const dx = d.x + slide;
  const steel = ctx.createLinearGradient(dx, 0, dx + d.w, 0);
  steel.addColorStop(0, "#46565f");
  steel.addColorStop(0.5, "#2e3e47");
  steel.addColorStop(1, "#1d2a32");
  fill(ctx, steel, dx, d.y, d.w, d.h, 8);
  ctx.strokeStyle = "rgba(190,220,230,0.18)";
  ctx.lineWidth = 3;
  rr(ctx, dx + 16, d.y + 18, d.w - 32, 196, 7);
  ctx.stroke();
  rr(ctx, dx + 16, d.y + 404, d.w - 32, 112, 7);
  ctx.stroke();
  // Porthole window with teal street glow.
  ctx.save();
  ctx.beginPath();
  ctx.arc(dx + d.w / 2, d.y + 104, 42, 0, Math.PI * 2);
  ctx.clip();
  fill(ctx, "#0e2a33", dx + d.w / 2 - 42, d.y + 62, 84, 84);
  glowText(ctx, "夜", dx + d.w / 2, d.y + 106, 40, TEAL, 18);
  ctx.restore();
  ctx.strokeStyle = "#5a6e78";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(dx + d.w / 2, d.y + 104, 42, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, "STAFF ONLY", dx + d.w / 2, d.y + 172, 15, "rgba(233,220,188,0.8)", "center", "Georgia, serif", "bold");
  // Chain across the door, slack once the padlock opens.
  const chainY = d.y + 262 + (state.locks.padlock ? 26 : 0);
  ctx.strokeStyle = "#8a979e";
  ctx.lineWidth = 5;
  ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.moveTo(dx + 4, chainY - 14);
  ctx.quadraticCurveTo(dx + d.w / 2, chainY + (state.locks.padlock ? 44 : 16), dx + d.w - 4, chainY - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  if (open < 0.4) {
    drawPadlock(ctx, state, t);
    drawKeypadPanel(ctx, state, t);
    drawDialLock(ctx, state, t);
  }
}

function lockBadge(ctx, x, y, open) {
  ctx.fillStyle = open ? "#2e7d4f" : "#8a3324";
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, open ? "✓" : "✕", x, y + 1, 15, "#fff", "center", "Georgia, serif", "bold");
}

function drawPadlock(ctx, state, t) {
  const s = SPOTS.padlock;
  const cx = s.x + s.w / 2;
  const swing = state.locks.padlock ? 0.5 : Math.sin(t * 1.6) * 0.04;
  ctx.save();
  ctx.translate(cx, s.y + 26);
  ctx.rotate(swing);
  ctx.strokeStyle = "#c7d2d8";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(state.locks.padlock ? 14 : 0, 8, 24, Math.PI, state.locks.padlock ? Math.PI * 0.25 : 0);
  ctx.stroke();
  const brass = ctx.createLinearGradient(-34, 0, 34, 70);
  brass.addColorStop(0, "#e8c25a");
  brass.addColorStop(1, "#9a742a");
  fill(ctx, brass, -34, 22, 68, 56, 9);
  ctx.fillStyle = "#3a2a10";
  ctx.beginPath();
  ctx.arc(0, 46, 8, 0, Math.PI * 2);
  ctx.fill();
  fill(ctx, "#3a2a10", -3, 46, 6, 16, 3);
  ctx.restore();
  lockBadge(ctx, s.x + s.w - 4, s.y + 6, state.locks.padlock);
}

function drawKeypadPanel(ctx, state, t) {
  const s = SPOTS.keypad;
  fill(ctx, "#151b20", s.x, s.y, s.w, s.h, 9);
  ctx.strokeStyle = "#46565f";
  ctx.lineWidth = 3;
  rr(ctx, s.x, s.y, s.w, s.h, 9);
  ctx.stroke();
  fill(ctx, state.locks.keypad ? "#0d2a1a" : "#0d2018", s.x + 10, s.y + 10, s.w - 20, 26, 4);
  const shown = state.locks.keypad ? "OPEN" : (state.keypadEntry || "----").padEnd(4, "·");
  glowText(ctx, shown, s.x + s.w / 2, s.y + 24, 18, state.locks.keypad ? "#5fe8a8" : "#9fe8c0", 7, "center", "'Courier New', monospace");
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = s.x + 11 + c * 22;
      const by = s.y + 44 + r * 19;
      fill(ctx, "#2b363e", bx, by, 18, 15, 3);
      text(ctx, "123456789*0#"[r * 3 + c], bx + 9, by + 8, 10, "#cfe0e6", "center", "'Courier New', monospace");
    }
  }
  if (!state.locks.keypad && Math.floor(t * 2) % 2 === 0) {
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(s.x + s.w - 12, s.y + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  lockBadge(ctx, s.x + s.w - 2, s.y + 4, state.locks.keypad);
}

function drawDialLock(ctx, state) {
  const s = SPOTS.dial;
  const cx = s.x + s.w / 2;
  const cy = s.y + s.h / 2;
  fill(ctx, "#1a2229", s.x, s.y, s.w, s.h, 12);
  ctx.strokeStyle = "#46565f";
  ctx.lineWidth = 3;
  rr(ctx, s.x, s.y, s.w, s.h, 12);
  ctx.stroke();
  const ring = ctx.createRadialGradient(cx - 14, cy - 16, 8, cx, cy, 56);
  ring.addColorStop(0, "#7d8f99");
  ring.addColorStop(0.7, "#43545f");
  ring.addColorStop(1, "#232f38");
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(cx, cy, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141c22";
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fill();
  for (let n = 0; n < 10; n++) {
    const a = -Math.PI / 2 + ((n - state.dialValue) / 10) * Math.PI * 2;
    const x = cx + Math.cos(a) * 47;
    const y = cy + Math.sin(a) * 47;
    text(ctx, String(n), x, y, n === state.dialValue ? 19 : 14, n === state.dialValue ? "#ffd76a" : "#b9cdd2", "center", "'Courier New', monospace", "bold");
  }
  // Marker at the top and progress pips.
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 62);
  ctx.lineTo(cx + 8, cy - 62);
  ctx.lineTo(cx, cy - 50);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = state.locks.dial || i < state.dialProgress ? "#5fe8a8" : "#3a4a52";
    ctx.beginPath();
    ctx.arc(cx - 22 + i * 22, s.y + s.h - 14, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  lockBadge(ctx, s.x + s.w - 4, s.y + 6, state.locks.dial);
}

function drawTitleAndMessage(ctx, state) {
  // Wooden sign, top left over the window frame.
  fill(ctx, "rgba(24,16,10,0.88)", 36, 14, 430, 46, 8);
  ctx.strokeStyle = "rgba(255,190,110,0.35)";
  ctx.lineWidth = 2;
  rr(ctx, 36, 14, 430, 46, 8);
  ctx.stroke();
  glowText(ctx, "LAST ORDER AT TABLE 4", 251, 38, 25, "#ffd9a0", 10);
  // Message strip above the inventory bar.
  fill(ctx, "rgba(8,12,16,0.82)", 36, BAR_Y - 46, 1208, 38, 8);
  text(ctx, state.message, 56, BAR_Y - 26, 18, PAPER);
}

export const BUTTONS = [
  { id: "hint", x: 1046, y: BAR_Y + 14, w: 76, h: 44, label: "Hint" },
  { id: "sound", x: 1130, y: BAR_Y + 14, w: 52, h: 44, label: "♪" },
  { id: "restart", x: 1190, y: BAR_Y + 14, w: 62, h: 44, label: "↺" },
];

function drawItemIcon(ctx, item, cx, cy) {
  if (item === "tongs") {
    line(ctx, "#cfd8dc", 5, cx - 22, cy + 12, cx + 12, cy - 6);
    line(ctx, "#aebbc0", 5, cx - 22, cy + 18, cx + 12, cy + 2);
    ctx.fillStyle = "#e3ebee";
    ctx.beginPath();
    ctx.ellipse(cx + 20, cy - 3, 13, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === "brass-key") {
    ctx.strokeStyle = "#e8b94a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx - 14, cy, 10, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, "#e8b94a", 5, cx - 5, cy + 4, cx + 24, cy + 12);
    line(ctx, "#e8b94a", 5, cx + 16, cy + 10, cx + 16, cy + 20);
    line(ctx, "#e8b94a", 5, cx + 24, cy + 12, cx + 24, cy + 22);
  }
}

export function inventorySlotRect(i) {
  return { x: 196 + i * 76, y: BAR_Y + 10, w: 66, h: 52 };
}

function drawInventoryBar(ctx, state) {
  fill(ctx, "#0c1218", 0, BAR_Y, W, H - BAR_Y);
  line(ctx, "rgba(255,190,110,0.28)", 2, 0, BAR_Y, W, BAR_Y);
  text(ctx, "INVENTORY", 44, BAR_Y + 36, 16, "#9db4b8", "left", "Georgia, serif", "bold");
  for (let i = 0; i < 4; i++) {
    const r = inventorySlotRect(i);
    const item = state.inventory[i];
    fill(ctx, item ? "#1d2a33" : "#121a21", r.x, r.y, r.w, r.h, 9);
    ctx.strokeStyle = state.selected === item && item ? "#ffd76a" : "rgba(160,190,200,0.25)";
    ctx.lineWidth = state.selected === item && item ? 3 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 22);
      text(ctx, item === "tongs" ? "tongs" : "brass key", r.x + r.w / 2, r.y + 44, 12, PAPER, "center");
    }
  }
  // Lock progress in the middle.
  const names = ["padlock", "keypad", "dial"];
  names.forEach((name, i) => {
    const x = 566 + i * 92;
    const open = state.locks[name];
    ctx.fillStyle = open ? "#1d3a2a" : "#2a1d1a";
    rr(ctx, x, BAR_Y + 12, 82, 48, 9);
    ctx.fill();
    text(ctx, open ? "🔓" : "🔒", x + 22, BAR_Y + 37, 20, "#fff", "center");
    text(ctx, name, x + 56, BAR_Y + 37, 14, open ? "#8fe8b8" : "#e8b0a0", "center");
  });
  text(ctx, `${locksOpen(state)} / 3 locks`, 900, BAR_Y + 36, 17, PAPER, "center", "Georgia, serif", "bold");
  text(ctx, elapsedText(state), 986, BAR_Y + 36, 18, "#9db4b8", "center", "'Courier New', monospace");
  BUTTONS.forEach((b) => {
    fill(ctx, "#1d2a33", b.x, b.y, b.w, b.h, 9);
    ctx.strokeStyle = "rgba(160,190,200,0.3)";
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.stroke();
    text(ctx, b.id === "sound" && state.muted ? "✕" : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, PAPER, "center", "Georgia, serif", "bold");
  });
}

function drawHover(ctx, hoverId, mouse) {
  if (!hoverId || !SPOTS[hoverId]) return;
  const s = SPOTS[hoverId];
  ctx.save();
  ctx.strokeStyle = "rgba(255,215,106,0.9)";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "rgba(255,180,80,0.9)";
  ctx.shadowBlur = 14;
  rr(ctx, s.x - 4, s.y - 4, s.w + 8, s.h + 8, 12);
  ctx.stroke();
  ctx.restore();
  const label = s.label;
  ctx.font = "bold 16px Georgia, serif";
  const w = ctx.measureText(label).width + 26;
  const x = Math.min(Math.max(mouse.x - w / 2, 10), W - w - 10);
  const y = Math.max(mouse.y - 46, 8);
  fill(ctx, "rgba(8,12,16,0.92)", x, y, w, 32, 8);
  ctx.strokeStyle = "rgba(255,215,106,0.5)";
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, 32, 8);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 17, 16, "#ffd9a0", "center", "Georgia, serif", "bold");
}

export function drawRoom(ctx, state, t, hoverId, mouse) {
  drawWallAndFloor(ctx, t);
  drawWindow(ctx, t);
  drawMenu(ctx);
  drawClockAndShelf(ctx, t);
  drawDoor(ctx, state, t);
  drawCounter(ctx, state, t);
  drawGrill(ctx, state, t);
  drawTable(ctx);
  // Vignette.
  const v = ctx.createRadialGradient(640, 330, 380, 640, 360, 860);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.52)");
  fill(ctx, v, 0, 0, W, BAR_Y);
  drawTitleAndMessage(ctx, state);
  drawHover(ctx, hoverId, mouse);
  drawInventoryBar(ctx, state);
  void INK;
}
