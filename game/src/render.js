// Room art, HUD, inventory and panels for The Night Archive v2 (canvas 1280x720).
import { COLOURS, SYMBOLS, ITEM_NAMES, locksOpen, objective, grade } from "./puzzles.js";

const INK = "#f3e5c3", GOLD = "#d9a441", PANEL = "rgba(16,20,38,0.96)";
const ITEM_ICON = { brass: "🗝", uv: "🔦", note: "📜", silver: "🔑", crank: "⚙", gold: "🏆" };
export const KEYPAD_KEYS = ["1","2","3","4","5","6","7","8","9","C","0","OK"];
export const keypadRect = (i) => ({ x: 520 + (i % 3) * 86, y: 300 + Math.floor(i / 3) * 74, w: 74, h: 62 });
export const dialRect = (i) => {
  const c = [[640, 252], [776, 372], [640, 492], [504, 372]][i];
  return { x: c[0] - 62, y: c[1] - 40, w: 124, h: 80 };
};
const DIAL_FILL = { red: "#b33a3a", blue: "#3a63b3", gold: "#c9971f", green: "#3f8f52" };
export const slotRect = (i) => ({ x: 560 + i * 116, y: 646, w: 104, h: 64 });
export function inventorySlotAt(s, x, y) {
  const items = Object.keys(ITEM_NAMES);
  for (let i = 0; i < items.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
      return s.inventory.includes(items[i]) ? items[i] : null;
  }
  return null;
}
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function text(c, t, x, y, size, colour = INK, align = "center", font = "Georgia, serif") {
  c.fillStyle = colour; c.font = `${size}px ${font}`; c.textAlign = align;
  c.textBaseline = "middle"; c.fillText(t, x, y);
}
function label(c, t, x, y) { text(c, t, x, y, 19, "#e8d9ae"); }

export function drawRoom(c, s, t) {
  const f = s.flags;
  const wall = c.createLinearGradient(0, 64, 0, 640);
  wall.addColorStop(0, "#232c4e"); wall.addColorStop(0.7, "#1a2140"); wall.addColorStop(1, "#141a33");
  c.fillStyle = wall; c.fillRect(0, 64, 1280, 576);
  // wallpaper diamonds
  c.fillStyle = "rgba(255,235,190,0.05)";
  for (let x = 30; x < 1280; x += 64) for (let y = 100; y < 560; y += 64) {
    c.save(); c.translate(x + ((y / 64) % 2) * 32, y); c.rotate(Math.PI / 4);
    c.fillRect(-5, -5, 10, 10); c.restore();
  }
  // moonlight shaft from window
  const shaft = c.createLinearGradient(1030, 110, 700, 640);
  shaft.addColorStop(0, "rgba(190,215,255,0.20)"); shaft.addColorStop(1, "rgba(190,215,255,0)");
  c.fillStyle = shaft;
  c.beginPath(); c.moveTo(965, 110); c.lineTo(1100, 110); c.lineTo(900, 640); c.lineTo(640, 640); c.closePath(); c.fill();
  // floor + rug
  c.fillStyle = "#3a2a1c"; c.fillRect(0, 564, 1280, 76);
  c.strokeStyle = "rgba(0,0,0,0.35)";
  for (let x = 0; x < 1280; x += 90) { c.beginPath(); c.moveTo(x, 564); c.lineTo(x - 40, 640); c.stroke(); }
  c.fillStyle = "#5e2430"; rr(c, 424, 574, 440, 52, 8); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, 436, 582, 416, 36, 6); c.stroke();
  text(c, "✦  ✦  ✦", 644, 600, 20, "#e8c97a");

  drawBooks(c, s); drawCabinet(c, s); drawPainting(c, s, t);
  drawDoor(c, s, t); drawClock(c, s); drawWindow(c, t);
  drawSafe(c, s); drawDrawer(c, s); drawPlant(c, s);
  // dust motes in the shaft
  c.fillStyle = "rgba(255,240,200,0.5)";
  for (let i = 0; i < 26; i++) {
    const x = 700 + ((i * 137 + t * 0.012 * (1 + i % 3)) % 380);
    const y = 140 + ((i * 89 + Math.sin(t / 900 + i) * 14) % 440);
    c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
  }
  // UV beam when torch held
  if (s.selected === "uv" && !s.panel) {
    const beam = c.createRadialGradient(412, 222, 10, 412, 222, 190);
    beam.addColorStop(0, "rgba(170,120,255,0.34)"); beam.addColorStop(1, "rgba(170,120,255,0)");
    c.fillStyle = beam; c.fillRect(210, 30, 404, 384);
  }
}

function drawBooks(c, s) {
  c.fillStyle = "#2e2015"; rr(c, 40, 142, 234, 254, 8); c.fill();
  c.strokeStyle = "#57402a"; c.lineWidth = 3; rr(c, 40, 142, 234, 254, 8); c.stroke();
  label(c, "ARCHIVE BOOKS", 157, 130);
  const palette = ["#8c3b34", "#34558c", "#c9971f", "#3f7a4d", "#6b4a8c", "#8c5a34"];
  const proud = { 2: "red", 5: "blue", 8: "gold", 11: "green" };
  let n = 0;
  for (let shelf = 0; shelf < 3; shelf++) {
    for (let i = 0; i < 6; i++, n++) {
      const x = 56 + i * 36, y = 158 + shelf * 80;
      const key = proud[n];
      c.fillStyle = key ? DIAL_FILL[key] : palette[(n * 5 + shelf) % 6];
      rr(c, x, y - (key ? 8 : 0), 28, 64 + (key ? 8 : 0), 3); c.fill();
      c.fillStyle = "rgba(255,240,200,0.75)"; c.fillRect(x + 4, y + 8, 20, 3); c.fillRect(x + 4, y + 48, 20, 3);
      if (key) text(c, SYMBOLS[key], x + 14, y + 28, 20, "#fff7dd");
    }
    c.fillStyle = "#57402a"; c.fillRect(48, 226 + shelf * 80, 218, 7);
  }
}

function drawCabinet(c, s) {
  const open = s.flags.cabinetOpen;
  c.fillStyle = "#1c2447"; rr(c, 58, 420, 212, 154, 12); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2.5; rr(c, 58, 420, 212, 154, 12); c.stroke();
  label(c, "COLOUR DIAL", 164, 440);
  COLOURS.forEach((col, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    const x = 124 + Math.cos(a) * 40, y = 512 + Math.sin(a) * 40;
    c.fillStyle = DIAL_FILL[col]; c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill();
    c.strokeStyle = "#f3e5c3"; c.lineWidth = 2; c.stroke();
    text(c, SYMBOLS[col], x, y + 1, 19, "#fff7dd");
  });
  c.fillStyle = open ? "#12351f" : "#0f1430"; rr(c, 196, 466, 58, 92, 8); c.fill();
  c.strokeStyle = "#8a743f"; rr(c, 196, 466, 58, 92, 8); c.stroke();
  text(c, open ? "OPEN" : "🔒", 225, 512, open ? 17 : 26, "#7ee2a0");
}

function drawPainting(c, s, t) {
  c.fillStyle = "#8a6a2f"; rr(c, 318, 132, 188, 180, 6); c.fill();
  const sky = c.createLinearGradient(0, 144, 0, 300);
  sky.addColorStop(0, "#2b2a63"); sky.addColorStop(1, "#4a3a7a");
  c.fillStyle = sky; c.fillRect(330, 144, 164, 156);
  c.fillStyle = "#f6ead0"; c.beginPath(); c.arc(448, 190, 30, 0, 7); c.fill();
  c.fillStyle = "#37306e"; c.beginPath(); c.arc(434, 182, 27, 0, 7); c.fill();
  c.fillStyle = "#1d1a3d";
  c.beginPath(); c.moveTo(330, 300); c.lineTo(330, 262); c.lineTo(372, 238);
  c.lineTo(414, 262); c.lineTo(452, 242); c.lineTo(494, 266); c.lineTo(494, 300); c.closePath(); c.fill();
  c.fillStyle = "#ffd977";
  [[352, 278], [392, 272], [430, 282], [468, 276]].forEach(([x, y]) => c.fillRect(x, y, 9, 11));
  if (s.flags.codeRevealed) {
    const glow = 0.75 + Math.sin(t / 300) * 0.25;
    c.save(); c.globalAlpha = glow;
    text(c, s.moonDigits.join(" · "), 412, 214, 44, "#d9b8ff");
    c.restore();
  } else {
    text(c, "? · ? · ?", 412, 214, 34, "rgba(217,184,255,0.4)");
  }
  label(c, "MOON PAINTING", 412, 330);
}

function drawDoor(c, s, t) {
  const f = s.flags, open = f.escaped;
  label(c, "THE DOOR · 3 LOCKS", 646, 104);
  c.fillStyle = "#241708"; rr(c, 542, 118, 208, 452, 10); c.fill();
  if (open) {
    const light = c.createLinearGradient(0, 118, 0, 570);
    light.addColorStop(0, "#ffe9b0"); light.addColorStop(1, "#ffb35c");
    c.fillStyle = light; c.fillRect(556, 132, 180, 424);
    text(c, "🌙", 646, 220, 54);
    // swung-open door leaf
    c.fillStyle = "#5a3d22";
    c.beginPath(); c.moveTo(556, 132); c.lineTo(486, 168); c.lineTo(486, 540); c.lineTo(556, 556); c.closePath(); c.fill();
    c.strokeStyle = "#3a2812"; c.stroke();
  } else {
    c.fillStyle = "#5a3d22"; rr(c, 556, 132, 180, 424, 8); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 2;
    [601, 646, 691].forEach((x) => { c.beginPath(); c.moveTo(x, 140); c.lineTo(x, 548); c.stroke(); });
    const locks = [["lock1", "LOCK 1 · SILVER", 216], ["lock2", "LOCK 2 · GOLD", 344], ["lock3", "LOCK 3 · CRANK", 472]];
    for (const [key, name, y] of locks) {
      const done = f[key];
      c.fillStyle = done ? "#1d4a2c" : "#6e2f2f"; rr(c, 580, y - 42, 132, 84, 10); c.fill();
      c.strokeStyle = done ? "#7ee2a0" : GOLD; c.lineWidth = 2.5; rr(c, 580, y - 42, 132, 84, 10); c.stroke();
      text(c, done ? "🔓" : "🔒", 646, y - 12, 30);
      text(c, done ? name + " ✓" : name, 646, y + 24, 16, done ? "#a9f0bf" : INK);
    }
  }
  // hanging lamp, gentle flicker
  const flick = 0.85 + Math.sin(t / 140) * 0.06 + Math.sin(t / 47) * 0.04;
  c.strokeStyle = "#8a743f"; c.beginPath(); c.moveTo(646, 64); c.lineTo(646, 92); c.stroke();
  const glow = c.createRadialGradient(646, 100, 4, 646, 100, 90);
  glow.addColorStop(0, `rgba(255,214,130,${0.5 * flick})`); glow.addColorStop(1, "rgba(255,214,130,0)");
  c.fillStyle = glow; c.fillRect(556, 10, 180, 180);
  c.fillStyle = "#ffd977"; c.beginPath(); c.arc(646, 100, 9, 0, 7); c.fill();
}

function drawClock(c, s) {
  label(c, "STOPPED CLOCK", 858, 262);
  c.fillStyle = "#8a6a2f"; c.beginPath(); c.arc(858, 178, 64, 0, 7); c.fill();
  c.fillStyle = "#f3e5c3"; c.beginPath(); c.arc(858, 178, 54, 0, 7); c.fill();
  c.fillStyle = "#2a2118";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.beginPath(); c.arc(858 + Math.sin(a) * 45, 178 - Math.cos(a) * 45, i % 3 === 0 ? 3.4 : 2, 0, 7); c.fill();
  }
  text(c, "7", 830, 214, 26, "#b33a3a");
  c.strokeStyle = "#2a2118"; c.lineCap = "round";
  c.lineWidth = 6; c.beginPath(); c.moveTo(858, 178); c.lineTo(834, 206); c.stroke(); // hour -> 7
  c.lineWidth = 4; c.beginPath(); c.moveTo(858, 178); c.lineTo(858, 134); c.stroke(); // minute -> 12
  c.fillStyle = "#b33a3a"; c.beginPath(); c.arc(858, 178, 5, 0, 7); c.fill();
  if (s.flags.clockSeen) text(c, "digit one: 7", 858, 284, 17, "#ffd977");
}

function drawWindow(c, t) {
  c.fillStyle = "#101736"; rr(c, 956, 104, 150, 168, 8); c.fill();
  c.strokeStyle = "#57402a"; c.lineWidth = 5; rr(c, 956, 104, 150, 168, 8); c.stroke();
  c.beginPath(); c.moveTo(1031, 104); c.lineTo(1031, 272); c.moveTo(956, 188); c.lineTo(1106, 188); c.stroke();
  c.fillStyle = "#f6ead0"; c.beginPath(); c.arc(1064, 140, 21, 0, 7); c.fill();
  c.fillStyle = "#101736"; c.beginPath(); c.arc(1054, 134, 18, 0, 7); c.fill();
  c.fillStyle = "#fff7dd";
  for (let i = 0; i < 14; i++) {
    const x = 966 + (i * 53) % 130, y = 114 + (i * 37) % 148;
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 700 + i));
    c.fillRect(x, y, 2.4, 2.4);
  }
  c.globalAlpha = 1;
}

function drawSafe(c, s) {
  const open = s.flags.safeOpen;
  c.fillStyle = "#232c4e"; rr(c, 946, 292, 196, 190, 12); c.fill();
  c.strokeStyle = "#9db4e8"; c.lineWidth = 2.5; rr(c, 946, 292, 196, 190, 12); c.stroke();
  label(c, open ? "SAFE · OPEN" : "SAFE", 1044, 318);
  c.fillStyle = open ? "#12351f" : "#0f1430"; rr(c, 966, 334, 156, 128, 8); c.fill();
  if (open) text(c, "empty ✓", 1044, 398, 24, "#7ee2a0");
  else KEYPAD_KEYS.forEach((k, i) => {
    const x = 976 + (i % 3) * 48, y = 344 + Math.floor(i / 3) * 30;
    c.fillStyle = k === "OK" ? "#2e7d46" : k === "C" ? "#8c3b34" : "#3c4a7d";
    rr(c, x, y, 40, 24, 5); c.fill();
    text(c, k, x + 20, y + 13, 15, "#fff");
  });
  if (!open) label(c, "KEYPAD", 1044, 496);
}

function drawDrawer(c, s) {
  const open = s.flags.drawerOpen;
  c.fillStyle = "#4a331e"; rr(c, 898, 492, 224, 82, 10); c.fill();
  c.strokeStyle = "#8a6a2f"; c.lineWidth = 2.5; rr(c, 898, 492, 224, 82, 10); c.stroke();
  label(c, open ? "DRAWER · OPEN" : "DRAWER · LOCKED", 1010, 522);
  c.fillStyle = GOLD; rr(c, 978, 544, 64, 10, 5); c.fill();
  
}

function drawPlant(c, s) {
  c.strokeStyle = "#3f8f52"; c.lineWidth = 5; c.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    c.beginPath(); c.moveTo(1198, 500);
    c.quadraticCurveTo(1198 + Math.cos(a) * 44, 500 + Math.sin(a) * 52,
      1198 + Math.cos(a) * 66, 500 + Math.sin(a) * 78); c.stroke();
    c.fillStyle = "#57b06c";
    c.beginPath(); c.arc(1198 + Math.cos(a) * 66, 500 + Math.sin(a) * 78, 11, 0, 7); c.fill();
  }
  c.fillStyle = "#9c5232";
  c.beginPath(); c.moveTo(1158, 500); c.lineTo(1238, 500); c.lineTo(1226, 574); c.lineTo(1170, 574); c.closePath(); c.fill();
  c.fillStyle = "#b4653f"; c.fillRect(1152, 488, 92, 16);
  if (!s.flags.plantSearched) text(c, "✨", 1172, 486, 20);
  label(c, "PLANT", 1198, 596);
}

export function drawHud(c, s) {
  c.fillStyle = "#0d1126"; c.fillRect(0, 0, 1280, 64);
  c.strokeStyle = GOLD; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 64); c.lineTo(1280, 64); c.stroke();
  text(c, "THE NIGHT ARCHIVE", 24, 26, 34, INK, "left");
  text(c, "escape room · one room · three locks · clock first, then the moon", 24, 52, 16, "#b9c4e8", "left");
  const secs = Math.floor((((s.escapedAt || Date.now()) - s.startedAt)) / 1000);
  const mm = String(Math.floor(secs / 60)), ss = String(secs % 60).padStart(2, "0");
  text(c, `🔒 ${locksOpen(s)}/3`, 760, 32, 30);
  text(c, `⏱ ${mm}:${ss}`, 900, 32, 28);
  text(c, `moves ${s.moves}`, 1018, 32, 22, "#b9c4e8");
  c.fillStyle = "#232c4e"; rr(c, 1108, 12, 148, 40, 10); c.fill();
  c.strokeStyle = GOLD; rr(c, 1108, 12, 148, 40, 10); c.stroke();
  text(c, "💡 HINT", 1182, 33, 24);
}

export function drawInventory(c, s) {
  c.fillStyle = "#0d1126"; c.fillRect(0, 640, 1280, 80);
  c.strokeStyle = GOLD; c.beginPath(); c.moveTo(0, 640); c.lineTo(1280, 640); c.stroke();
  text(c, "INVENTORY", 24, 660, 19, INK, "left");
  text(c, objective(s), 24, 692, 19, "#dbe4ff", "left");
  Object.keys(ITEM_NAMES).forEach((item, i) => {
    const r = slotRect(i), owned = s.inventory.includes(item), sel = s.selected === item;
    c.fillStyle = sel ? "#3a2f10" : "#161d3a"; rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = sel ? "#ffd977" : owned ? "#8a743f" : "#2c3560";
    c.lineWidth = sel ? 3.5 : 2; rr(c, r.x, r.y, r.w, r.h, 10); c.stroke();
    if (owned) {
      text(c, ITEM_ICON[item], r.x + r.w / 2, r.y + 24, 28);
      text(c, ITEM_NAMES[item], r.x + r.w / 2, r.y + 50, 16, sel ? "#ffd977" : INK);
    } else text(c, "·", r.x + r.w / 2, r.y + 32, 22, "#46538a");
  });
}

export function drawMessage(c, s) {
  c.fillStyle = "rgba(10,13,30,0.92)"; rr(c, 240, 578, 800, 52, 12); c.fill();
  c.strokeStyle = "#8a743f"; c.lineWidth = 2; rr(c, 240, 578, 800, 52, 12); c.stroke();
  text(c, s.message, 640, 605, 21);
}

function panelBox(c, title, sub) {
  c.fillStyle = "rgba(5,7,18,0.62)"; c.fillRect(0, 64, 1280, 576);
  c.fillStyle = PANEL; rr(c, 400, 118, 480, 500, 18); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, 400, 118, 480, 500, 18); c.stroke();
  text(c, title, 640, 162, 36);
  if (sub) text(c, sub, 640, 198, 20, "#b9c4e8");
  c.fillStyle = "#8c3b34"; rr(c, 812, 134, 48, 48, 10); c.fill();
  text(c, "✕", 836, 159, 26, "#fff");
}

export function drawPanel(c, s) {
  if (!s.panel) return;
  if (s.panel === "keypad") {
    panelBox(c, "SAFE KEYPAD", "clock first, then the moon — journal (J) remembers");
    c.fillStyle = "#0d2b18"; rr(c, 520, 222, 240, 58, 10); c.fill();
    c.strokeStyle = "#7ee2a0"; rr(c, 520, 222, 240, 58, 10); c.stroke();
    const shown = (s.keypadEntry + "····").slice(0, 4).split("").join(" ");
    text(c, shown, 640, 252, 40, "#a9f0bf", "center", "monospace");
    KEYPAD_KEYS.forEach((k, i) => {
      const r = keypadRect(i);
      c.fillStyle = k === "OK" ? "#2e7d46" : k === "C" ? "#8c3b34" : "#3c4a7d";
      rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
      c.strokeStyle = "#9db4e8"; c.lineWidth = 1.5; rr(c, r.x, r.y, r.w, r.h, 10); c.stroke();
      text(c, k, r.x + r.w / 2, r.y + r.h / 2 + 1, 30, "#fff");
    });
  } else if (s.panel === "dial") {
    panelBox(c, "COLOUR DIAL", "torn note + spine symbols: sun, moon, star, leaf");
    COLOURS.forEach((col, i) => {
      const p = s.dialEntry[i];
      c.fillStyle = p ? DIAL_FILL[p] : "#2c3560";
      c.beginPath(); c.arc(574 + i * 44, 578, 14, 0, 7); c.fill();
      if (p) text(c, SYMBOLS[p], 574 + i * 44, 579, 16, "#fff7dd");
    });
    c.strokeStyle = "#8a743f"; c.lineWidth = 3;
    c.beginPath(); c.arc(640, 372, 118, 0, 7); c.stroke();
    text(c, "⚙", 640, 374, 56, GOLD);
    COLOURS.forEach((col, i) => {
      const r = dialRect(i);
      c.fillStyle = DIAL_FILL[col]; rr(c, r.x, r.y, r.w, r.h, 14); c.fill();
      c.strokeStyle = "#f3e5c3"; c.lineWidth = 2.5; rr(c, r.x, r.y, r.w, r.h, 14); c.stroke();
      text(c, `${SYMBOLS[col]} ${col.toUpperCase()}`, 640 + (r.x + 62 - 640), r.y + 41, 25, "#fff7dd");
    });
  } else if (s.panel === "note" || s.panel === "journal") {
    panelBox(c, "📜 JOURNAL", "every clue you have actually found");
    if (!s.journal.length) text(c, "Nothing yet. Search the room.", 640, 300, 22, "#b9c4e8");
    s.journal.forEach((clue, i) => text(c, "•  " + clue, 448, 268 + i * 52, 21, INK, "left"));
    text(c, "click anywhere to close", 640, 578, 17, "#8fa0cc");
  } else if (s.panel === "clock") {
    panelBox(c, "STOPPED CLOCK", "seven sharp — someone wanted this hour remembered");
    c.fillStyle = "#f3e5c3"; c.beginPath(); c.arc(640, 360, 108, 0, 7); c.fill();
    c.strokeStyle = "#8a6a2f"; c.lineWidth = 8; c.stroke();
    c.fillStyle = "#2a2118";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      c.beginPath(); c.arc(640 + Math.sin(a) * 88, 360 - Math.cos(a) * 88, 4, 0, 7); c.fill();
    }
    text(c, "7", 592, 432, 44, "#b33a3a");
    c.strokeStyle = "#2a2118"; c.lineCap = "round";
    c.lineWidth = 10; c.beginPath(); c.moveTo(640, 360); c.lineTo(592, 418); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(640, 360); c.lineTo(640, 276); c.stroke();
    text(c, "'clock first' — digit one is 7. Logged in journal (J).", 640, 540, 22, "#ffd977");
  } else if (s.panel === "painting") {
    panelBox(c, "MOON PAINTING · UV", "three numbers glow under ultraviolet light");
    c.fillStyle = "#2b2a63"; rr(c, 470, 240, 340, 240, 10); c.fill();
    c.fillStyle = "#f6ead0"; c.beginPath(); c.arc(716, 316, 52, 0, 7); c.fill();
    c.fillStyle = "#37306e"; c.beginPath(); c.arc(692, 300, 47, 0, 7); c.fill();
    text(c, s.moonDigits.join(" · "), 640, 400, 72, "#d9b8ff");
    text(c, "after the clock's 7 — logged in journal (J)", 640, 540, 22, "#ffd977");
  } else if (s.panel === "books") {
    panelBox(c, "ARCHIVE BOOKS", "four spines stand proud of the shelf");
    COLOURS.forEach((col, i) => {
      const x = 472 + i * 92;
      c.fillStyle = DIAL_FILL[col]; rr(c, x, 270, 68, 190, 6); c.fill();
      c.fillStyle = "rgba(255,240,200,0.8)"; c.fillRect(x + 8, 292, 52, 4); c.fillRect(x + 8, 424, 52, 4);
      text(c, SYMBOLS[col], x + 34, 348, 44, "#fff7dd");
      text(c, col.toUpperCase(), x + 34, 398, 17, "#fff7dd");
    });
    text(c, "☀ → ☾ → ★ → ❧   ·   logged in journal (J)", 640, 540, 24, "#ffd977");
  } else if (s.panel === "win") {
    const g = grade(s);
    c.fillStyle = "rgba(5,7,18,0.45)"; c.fillRect(0, 64, 1280, 576);
    c.fillStyle = PANEL; rr(c, 340, 150, 600, 420, 18); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, 340, 150, 600, 420, 18); c.stroke();
    text(c, "YOU ESCAPED!", 640, 206, 48);
    text(c, "🌙", 640, 282, 64);
    text(c, "Three locks. One room. Zero archivists harmed.", 640, 348, 23, "#dbe4ff");
    const mm = Math.floor(g.secs / 60), ss = String(g.secs % 60).padStart(2, "0");
    text(c, `time ${mm}:${ss}   ·   moves ${s.moves}   ·   hints ${s.hintsUsed}   ·   grade ${g.letter} (${g.score})`, 640, 404, 25, "#ffd977");
    c.fillStyle = "#2e7d46"; rr(c, 520, 448, 240, 64, 14); c.fill();
    c.strokeStyle = "#a9f0bf"; c.lineWidth = 2.5; rr(c, 520, 448, 240, 64, 14); c.stroke();
    text(c, "PLAY AGAIN", 640, 481, 30, "#fff");
  }
}
