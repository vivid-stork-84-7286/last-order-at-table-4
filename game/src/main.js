// main.js — input and puzzle logic for Last Order at Table 4.
// Mouse clicks the room, keyboard works the keypad and dial, Esc steps back,
// H asks for a hint. A ?shot= parameter stages the exact states the maker
// screenshots (room / keypad / dial / win) so shots are real renders.

import { DIAL_COMBO, KEYPAD_CODE, freshState, locksOpen, nextHint, say } from "./state.js";
import { BUTTONS, SPOTS, drawRoom, inventorySlotRect } from "./scene.js";
import { WIN_BUTTON, dialButtons, drawOverlay, keypadButtons } from "./overlays.js";
import { ensureAudio, setMuted, sfx } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
let state = freshState();
const mouse = { x: -100, y: -100 };
let hoverId = null;

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

// Small locks first so they win over the door rectangle behind them.
const CLICK_ORDER = ["padlock", "keypad", "dial", "tongs", "grill", "menu", "clock", "register", "table", "window", "door"];

function spotAt(x, y) {
  for (const id of CLICK_ORDER) {
    if (id === "tongs" && state.inventory.includes("tongs")) continue;
    if (inside(SPOTS[id], x, y)) return id;
  }
  return null;
}

function checkWin() {
  if (locksOpen(state) === 3 && !state.won) {
    state.won = true;
    state.finishedAt = performance.now();
    state.overlay = null;
    say(state, "The chain drops, the keypad chirps, the dial clicks — the door swings into the dawn.", 8);
    sfx.chain();
    setTimeout(() => sfx.escape(), 450);
    setTimeout(() => { state.overlay = "win"; }, 1600);
  }
}

function unlock(name, message) {
  state.locks[name] = true;
  state.overlay = null;
  say(state, message, 6);
  sfx.unlock();
  checkWin();
}

function clickRoom(id) {
  if (!id) return;
  ensureAudio(state);
  if (id === "tongs") {
    state.inventory.push("tongs");
    state.selected = "tongs";
    say(state, "You take the long tongs. Still warm from the last order.");
    sfx.pickup();
  } else if (id === "grill") {
    if (state.inventory.includes("brass-key") || state.locks.padlock) {
      say(state, "The coals settle and sigh. Nothing else hides in the ash.");
      sfx.touch();
    } else if (state.inventory.includes("tongs")) {
      state.inventory.push("brass-key");
      state.selected = "brass-key";
      state.keyInAshFound = true;
      say(state, "The tongs close on something brass in the ash — a key, hot but whole.", 6);
      sfx.pickup();
    } else {
      say(state, "Something brass glints in the ash, far too hot to grab bare-handed.");
      sfx.denied();
    }
  } else if (id === "menu") {
    state.overlay = "menu";
    sfx.paper();
  } else if (id === "clock" || id === "register") {
    state.overlay = "register";
    sfx.paper();
  } else if (id === "table") {
    state.overlay = "receipt";
    sfx.paper();
  } else if (id === "window") {
    say(state, "Rain, a burnt-out P, and a street that might as well be another country.");
    sfx.touch();
  } else if (id === "padlock") {
    if (state.locks.padlock) say(state, "The brass padlock hangs open. One down.");
    else if (state.inventory.includes("brass-key")) {
      unlock("padlock", "The ash-warm key turns. The chain slumps to the floor — lock one open.");
    } else {
      say(state, "A heavy brass padlock. It wants a key, and the room is small.");
      sfx.denied();
    }
  } else if (id === "keypad") {
    if (state.locks.keypad) say(state, "The keypad glows green. Lock two is open.");
    else {
      state.overlay = "keypad";
      state.keypadEntry = "";
      sfx.keypadBeep();
    }
  } else if (id === "dial") {
    if (state.locks.dial) say(state, "The dial sits loose in its housing. Lock three is open.");
    else {
      state.overlay = "dial";
      sfx.dialTick();
    }
  } else if (id === "door") {
    const left = 3 - locksOpen(state);
    say(state, left === 0 ? "The door is open. Dawn is waiting." : `Solid steel. ${left} lock${left === 1 ? "" : "s"} still holding.`);
    sfx.touch();
  }
}

function pressKeypadKey(key) {
  ensureAudio(state);
  if (key === "C") state.keypadEntry = "";
  else if (key === "⌫") state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if (state.keypadEntry.length < 4) state.keypadEntry += key;
  sfx.keypadBeep();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      unlock("keypad", "0207 — the real time, seven minutes behind the lying clock. Lock two open.");
    } else {
      state.keypadShakeUntil = performance.now() + 420;
      state.keypadEntry = "";
      say(state, "The keypad buzzes red. The clock's time is not the door's time.");
      sfx.denied();
    }
  }
}

function turnDial(direction) {
  ensureAudio(state);
  state.dialValue = (state.dialValue + direction + 10) % 10;
  state.dialDirection = direction;
  sfx.dialTick();
}

function setDial() {
  ensureAudio(state);
  const expected = DIAL_COMBO[state.dialProgress];
  if (state.dialValue === expected) {
    state.dialProgress += 1;
    sfx.unlock();
    if (state.dialProgress === DIAL_COMBO.length) {
      unlock("dial", "5, 2, 8 — the regulars' sticks, counted left to right. Lock three open.");
    } else {
      say(state, `The dial catches with a deep click. ${state.dialProgress} of 3 numbers set.`);
    }
  } else {
    state.dialProgress = 0;
    say(state, "The dial spins free and resets. Wrong number — the cups at Table 4 know the order.");
    sfx.denied();
  }
}

function restart() {
  const muted = state.muted;
  state = freshState();
  state.muted = muted;
  say(state, "Back inside. The coals are warm, the clock still lies, Table 4 still counts.");
}

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  mouse.x = p.x;
  mouse.y = p.y;
  hoverId = state.overlay ? null : spotAt(p.x, p.y);
  canvas.style.cursor = hoverId || state.overlay ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  ensureAudio(state);
  // Inventory bar buttons work in every state.
  for (const b of BUTTONS) {
    if (!inside(b, p.x, p.y)) continue;
    if (b.id === "hint") { say(state, nextHint(state), 7); sfx.paper(); }
    else if (b.id === "sound") setMuted(state, !state.muted);
    else if (b.id === "restart") restart();
    return;
  }
  for (let i = 0; i < state.inventory.length; i++) {
    if (inside(inventorySlotRect(i), p.x, p.y)) {
      state.selected = state.inventory[i];
      say(state, state.selected === "tongs" ? "Tongs selected. The grill ash is waiting." : "Brass key selected. The padlock is on the door.");
      sfx.touch();
      return;
    }
  }
  if (state.overlay === "win") {
    if (inside(WIN_BUTTON, p.x, p.y)) restart();
    return;
  }
  if (state.overlay === "keypad") {
    const b = keypadButtons().find((btn) => inside(btn, p.x, p.y));
    if (b) pressKeypadKey(b.key);
    else state.overlay = null;
    return;
  }
  if (state.overlay === "dial") {
    const b = dialButtons().find((btn) => inside(btn, p.x, p.y));
    if (b?.id === "dial-left") turnDial(-1);
    else if (b?.id === "dial-right") turnDial(1);
    else if (b?.id === "dial-set") setDial();
    else state.overlay = null;
    return;
  }
  if (state.overlay) {
    state.overlay = null;
    return;
  }
  clickRoom(spotAt(p.x, p.y));
});

window.addEventListener("keydown", (event) => {
  ensureAudio(state);
  if (event.key === "Escape") state.overlay = null;
  else if (event.key.toLowerCase() === "h") { say(state, nextHint(state), 7); sfx.paper(); }
  else if (event.key.toLowerCase() === "r" && state.won) restart();
  else if (state.overlay === "keypad" && /^[0-9]$/.test(event.key)) pressKeypadKey(event.key);
  else if (state.overlay === "keypad" && event.key === "Backspace") pressKeypadKey("⌫");
  else if (state.overlay === "dial" && event.key === "ArrowLeft") turnDial(-1);
  else if (state.overlay === "dial" && event.key === "ArrowRight") turnDial(1);
  else if (state.overlay === "dial" && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    setDial();
  }
});

// Stage a screenshot state: ?shot=room|keypad|dial|win
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "room" || shot === "keypad" || shot === "dial" || shot === "win") {
  document.body.classList.add("shot");
  state.inventory = ["tongs", "brass-key"];
  state.selected = "brass-key";
  state.keyInAshFound = true;
  state.startedAt = performance.now() - 154000;
  if (shot === "room") {
    state.locks.padlock = true;
    say(state, "One lock open. The clock lies by seven minutes; Table 4 counts its sticks.", 60);
  } else if (shot === "keypad") {
    state.locks.padlock = true;
    state.overlay = "keypad";
    state.keypadEntry = "02";
    say(state, "Lock 2 · four digits. The real time, not the clock's.", 60);
  } else if (shot === "dial") {
    state.locks.padlock = true;
    state.locks.keypad = true;
    state.overlay = "dial";
    state.dialValue = 5;
    state.dialProgress = 1;
    say(state, "Lock 3 · three numbers from the cups at Table 4.", 60);
  } else if (shot === "win") {
    state.locks = { padlock: true, keypad: true, dial: true };
    state.won = true;
    state.doorOpenAmount = 1;
    state.finishedAt = state.startedAt + 187000;
    state.overlay = "win";
    say(state, "The door swings into the dawn.", 60);
  }
}

let idleHintShown = false;
function frame(now) {
  const t = now / 1000;
  if (state.won && state.doorOpenAmount < 1) {
    state.doorOpenAmount = Math.min(1, state.doorOpenAmount + 0.008);
  }
  // A hint only once the room has truly stalled.
  if (!idleHintShown && !state.won && now - state.lastActionAt > 75000) {
    idleHintShown = true;
    say(state, "Stuck? Press H — the room keeps its clues in plain sight.", 7);
  }
  drawRoom(ctx, state, t, hoverId, mouse);
  drawOverlay(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
