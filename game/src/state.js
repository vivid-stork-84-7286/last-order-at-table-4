// state.js — the whole game state and the three-lock puzzle chain.
//
// You are locked in a charcoal barbecue shop at 2 a.m. The steel door on the
// right carries three locks, and every clue is already in the room:
//   1. A brass padlock. Its key fell into the grill ash; the tongs on the
//      counter can fish it out without burning your fingers.
//   2. A four-digit keypad. The red wall clock is frozen at 02:14, but the
//      note taped to the register says the clock runs seven minutes fast,
//      so the code the owner set is 0207.
//   3. A rotating dial lock, three numbers. The regulars at Table 4 leave
//      their finished skewer sticks standing in three cups: 5, 2 and 8.

export const KEYPAD_CODE = "0207";
export const DIAL_COMBO = [5, 2, 8];
export const CLOCK_SHOWN = "02:14";
export const CLOCK_FAST_MINUTES = 7;

export function freshState() {
  return {
    startedAt: performance.now(),
    finishedAt: 0,
    inventory: [], // "tongs" | "brass-key"
    selected: null,
    locks: { padlock: false, keypad: false, dial: false },
    keyInAshFound: false,
    overlay: null, // null | "menu" | "register" | "receipt" | "keypad" | "dial" | "win"
    keypadEntry: "",
    keypadShakeUntil: 0,
    dialValue: 0,
    dialProgress: 0, // how many combo numbers are already set
    dialDirection: 0, // last turn direction, for the alternating rule
    message: "The shutter is down, the coals are still warm, and the door has three locks. Find a way out.",
    messageUntil: 0,
    hintLevel: 0,
    lastActionAt: performance.now(),
    doorOpenAmount: 0,
    won: false,
    muted: false,
  };
}

export function locksOpen(state) {
  return Number(state.locks.padlock) + Number(state.locks.keypad) + Number(state.locks.dial);
}

export function say(state, text, seconds = 5) {
  state.message = text;
  state.messageUntil = performance.now() + seconds * 1000;
  state.lastActionAt = performance.now();
}

const HINTS = [
  "Start with your hands: the long tongs on the counter are not decoration.",
  "Something small and brass glints in the grill ash. Tongs first, fingers never.",
  "The keypad wants four digits. The frozen clock is close, but read the note on the register before you type.",
  "The dial takes three numbers. Count what the regulars at Table 4 left standing in their cups, left to right.",
  "Padlock: brass key from the ash. Keypad: 02:14 minus seven fast minutes. Dial: 5, then 2, then 8 sticks.",
];

export function nextHint(state) {
  const hint = HINTS[Math.min(state.hintLevel, HINTS.length - 1)];
  state.hintLevel += 1;
  return hint;
}

export function elapsedText(state) {
  const end = state.finishedAt || performance.now();
  const total = Math.max(0, Math.floor((end - state.startedAt) / 1000));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
