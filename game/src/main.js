// Boot, input routing and render loop — The Night Archive v2.
import { makeAudio } from "./audio.js";
import {
  HOTSPOTS, clickHotspot, freshState, give, has, hintText,
  pressDial, pressKeypad, say,
} from "./puzzles.js";
import {
  KEYPAD_KEYS, dialRect, drawHud, drawInventory, drawMessage,
  drawPanel, drawRoom, inventorySlotAt, keypadRect,
} from "./render.js";
import { COLOURS } from "./puzzles.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const audio = makeAudio();
let state = freshState();
let hover = null;

// Screenshot staging: ?shot=cover|keypad|dial|win — mid-story, no full spoiler.
function stageShot(name) {
  const f = state.flags;
  if (!["cover", "keypad", "dial", "win"].includes(name)) return;
  state.moonDigits = [1, 4, 9]; state.code = "7149";
  f.plantSearched = true; f.drawerOpen = true; f.clockSeen = true;
  f.codeRevealed = true; f.safeOpen = true; f.lock1 = true;
  ["brass", "uv", "note", "silver", "crank"].forEach((i) => give(state, i));
  state.journal = [
    "Note: 'clock first, then the moon.' Colours torn: red ☀, blue ☾, …",
    "Stopped clock: hour hand on 7 — first digit?",
    "UV moon digits: 1 · 4 · 9",
    "Spine symbols in order: ☀ sun · ☾ moon · ★ star · ❧ leaf",
  ];
  state.moves = 14; state.startedAt = Date.now() - 132000;
  say(state, "LOCK 1 open. The dial cabinet still guards the gold key…");
  if (name === "keypad") {
    f.safeOpen = false; f.lock1 = false;
    state.inventory = ["brass", "uv", "note"];
    state.keypadEntry = "71"; state.panel = "keypad"; state.moves = 9;
    say(state, "Clock first, then the moon: 7, then…");
  }
  if (name === "dial") {
    state.dialEntry = ["red", "blue"]; state.panel = "dial";
    say(state, "Sun, moon… star and leaf still to turn.");
  }
  if (name === "win") {
    f.cabinetOpen = true; f.lock2 = true; f.lock3 = true; f.escaped = true;
    give(state, "gold");
    state.escapedAt = state.startedAt + 187000;
    state.panel = "win"; state.moves = 23;
    say(state, "The last lock gives. Cold night air — you are out!");
  }
}
stageShot(new URLSearchParams(location.search).get("shot"));

const inside = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}
canvas.addEventListener("mousemove", (e) => {
  const { x, y } = toCanvas(e);
  hover = HOTSPOTS.find((h) => inside(x, y, h)) || null;
  canvas.style.cursor = hover || state.panel ? "pointer" : "default";
  canvas.title = hover ? hover.label : "";
});
canvas.addEventListener("click", (e) => {
  const { x, y } = toCanvas(e);
  if (inside(x, y, { x: 1108, y: 12, w: 148, h: 40 })) {
    say(state, hintText(state)); state.hintsUsed += 1; audio.page(); return;
  }
  const item = inventorySlotAt(state, x, y);
  if (item) {
    if (item === "note") { state.panel = "journal"; audio.page(); return; }
    state.selected = state.selected === item ? null : item;
    say(state, state.selected
      ? `Holding the ${item}. Click where it belongs.`
      : "Hands empty again.");
    audio.tick(); return;
  }
  if (state.panel) { handlePanel(x, y); return; }
  const spot = [...HOTSPOTS].reverse().find((h) => inside(x, y, h));
  if (spot) clickHotspot(state, spot.id, audio);
});
function handlePanel(x, y) {
  if (state.panel === "keypad") {
    for (let i = 0; i < KEYPAD_KEYS.length; i++)
      if (inside(x, y, keypadRect(i))) { pressKeypad(state, KEYPAD_KEYS[i], audio); return; }
  }
  if (state.panel === "dial") {
    for (let i = 0; i < COLOURS.length; i++)
      if (inside(x, y, dialRect(i))) { pressDial(state, COLOURS[i], audio); return; }
  }
  if (state.panel === "win" && inside(x, y, { x: 520, y: 448, w: 240, h: 64 })) {
    state = freshState(); audio.pickup(); return;
  }
  state.panel = null; audio.tick();
}
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (state.panel === "keypad") {
    if (/^[0-9]$/.test(e.key)) pressKeypad(state, e.key, audio);
    else if (e.key === "Enter") pressKeypad(state, "OK", audio);
    else if (e.key === "Backspace") pressKeypad(state, "C", audio);
    else if (e.key === "Escape") state.panel = null;
    return;
  }
  if (e.key === "Escape") state.panel = null;
  else if (k === "h") { say(state, hintText(state)); state.hintsUsed += 1; }
  else if (k === "j") state.panel = state.panel === "journal" ? null : "journal";
  else if (/^[1-9]$/.test(e.key) && !state.panel) {
    const spot = HOTSPOTS[Number(e.key) - 1];
    if (spot) clickHotspot(state, spot.id, audio);
  }
});
setInterval(() => {
  if (!state.flags.escaped && Date.now() - state.lastProgressAt > 45000) {
    say(state, "Stuck? HINT (H) escalates gently; the journal (J) remembers every clue.");
    state.lastProgressAt = Date.now();
  }
}, 5000);
function frame(t) {
  ctx.clearRect(0, 0, 1280, 720);
  drawRoom(ctx, state, t);
  if (hover && !state.panel) {
    ctx.strokeStyle = "rgba(255,217,119,0.9)"; ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]); ctx.strokeRect(hover.x, hover.y, hover.w, hover.h);
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(10,13,30,0.92)";
    const w = ctx.measureText(hover.label).width + 90;
    ctx.beginPath(); ctx.roundRect(hover.x, hover.y - 34, w, 28, 8); ctx.fill();
    ctx.fillStyle = "#f3e5c3"; ctx.font = "17px Georgia, serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(hover.label, hover.x + 12, hover.y - 19);
  }
  drawHud(ctx, state); drawInventory(ctx, state);
  drawMessage(ctx, state); drawPanel(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__nightArchive = {
  get state() { return state; },
  click(id) { clickHotspot(state, id, audio); },
  select(item) { state.selected = item; },
  keypad(key) { pressKeypad(state, key, audio); },
  dial(colour) { pressDial(state, colour, audio); },
};
