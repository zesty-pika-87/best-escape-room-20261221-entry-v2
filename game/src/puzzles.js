// THE NIGHT ARCHIVE v2 — puzzle logic (pure, headless-testable).
// Interlocking chain, no single linear rail:
//  plant -> brass key --(must HOLD it)--> drawer -> UV torch + torn note
//  clock inspect -> first code digit (the stopped hour)
//  UV held + painting -> last three digits (randomised every run)
//  note: "clock first, then the moon" + torn colour order (2 of 4)
//  bookshelf spines (sun/moon/star/leaf symbols) -> full colour order
//  keypad safe -> silver key + crank ; colour dial -> gold key
//  three door locks open in ANY order, each needs its item held.
export const COLOURS = ["red", "blue", "gold", "green"];
export const SYMBOLS = { red: "☀", blue: "☾", gold: "★", green: "❧" };
export const ITEM_NAMES = {
  brass: "Brass key", uv: "UV torch", note: "Torn note",
  silver: "Silver key", crank: "Crank handle", gold: "Gold key",
};
const LOCK_ITEM = { lock1: "silver", lock2: "gold", lock3: "crank" };

export function freshState(rand = Math.random) {
  const moon = [0, 0, 0].map(() => Math.floor(rand() * 10));
  return {
    startedAt: Date.now(), lastProgressAt: Date.now(), escapedAt: 0,
    moves: 0, hintsUsed: 0, wrong: 0,
    inventory: [], selected: null, panel: null,
    keypadEntry: "", dialEntry: [],
    clockDigit: 7, moonDigits: moon,
    code: "7" + moon.join(""),
    journal: [],
    flags: {
      plantSearched: false, drawerOpen: false, clockSeen: false,
      codeRevealed: false, safeOpen: false, cabinetOpen: false,
      lock1: false, lock2: false, lock3: false, escaped: false,
    },
    message: "Locked in the night archive at midnight. Three locks. One room. Everything here answers something else.",
    messageAt: Date.now(),
  };
}
export const has = (s, i) => s.inventory.includes(i);
export function give(s, i) { if (!has(s, i)) s.inventory.push(i); }
export function say(s, t) { s.message = t; s.messageAt = Date.now(); }
function progress(s) { s.lastProgressAt = Date.now(); }
function log(s, clue) { if (!s.journal.includes(clue)) s.journal.push(clue); }
export const locksOpen = (s) =>
  [s.flags.lock1, s.flags.lock2, s.flags.lock3].filter(Boolean).length;

export function objective(s) {
  const f = s.flags;
  if (f.escaped) return "You escaped the night archive!";
  if (locksOpen(s) === 2) return "Objective: one lock left";
  if (locksOpen(s) === 1) return "Objective: two locks to go — check the journal (J)";
  if (!f.plantSearched) return "Objective: search the room for a first key";
  if (!f.drawerOpen) return "Objective: hold the brass key, then try the drawer";
  if (!f.clockSeen || !f.codeRevealed)
    return "Objective: the note says clock first, then the moon";
  if (!f.safeOpen) return "Objective: four digits — clock, then moon";
  if (!f.cabinetOpen) return "Objective: torn note + book spines give the colour order";
  return "Objective: hold each key to its lock — any order";
}

const HINTS = [
  ["Archivists hide spare keys where they water them.",
   "The plant pot. Dig with your fingers.",
   "Click the PLANT — brass key under the soil."],
  ["A key in your pocket opens nothing. Hold it.",
   "Select the brass key in the inventory, then the drawer.",
   "Brass key selected + click DRAWER = UV torch + torn note."],
  ["The note: 'clock first, then the moon.'",
   "Inspect the stopped clock for digit one; hold UV on the painting for three more.",
   "Clock shows 7. UV + painting reveals the other three digits."],
  ["Four digits, in the note's order.",
   "Clock digit first, then the three moon digits, on the safe keypad.",
   "Open the SAFE and type the code from your journal (J)."],
  ["The note is torn — only two colours survive.",
   "Book spines carry symbols: sun, moon, star, leaf. Match them to the note.",
   "Dial order: RED ☀, BLUE ☾, GOLD ★, GREEN ❧."],
  ["Each lock wants its own tool, held in hand.",
   "Silver→LOCK 1, gold→LOCK 2, crank→LOCK 3. Any order.",
   "Select the item, click its lock on the door."],
];
export function hintText(s) {
  const f = s.flags;
  const stage = !f.plantSearched ? 0 : !f.drawerOpen ? 1
    : (!f.clockSeen || !f.codeRevealed) ? 2 : !f.safeOpen ? 3
    : !f.cabinetOpen ? 4 : 5;
  const tier = Math.min(2, s.hintsUsed);
  return "Hint: " + HINTS[stage][tier];
}

export const HOTSPOTS = [
  { id: "books", x: 44, y: 146, w: 226, h: 246, label: "Archive books — symbol spines" },
  { id: "cabinet", x: 58, y: 420, w: 212, h: 154, label: "Colour dial cabinet" },
  { id: "painting", x: 318, y: 132, w: 188, h: 180, label: "Moon painting" },
  { id: "door", x: 548, y: 118, w: 196, h: 446, label: "Door — three locks" },
  { id: "clock", x: 792, y: 112, w: 132, h: 132, label: "Stopped clock" },
  { id: "window", x: 956, y: 104, w: 150, h: 168, label: "Moonlit window" },
  { id: "safe", x: 946, y: 292, w: 196, h: 190, label: "Safe with keypad" },
  { id: "drawer", x: 898, y: 492, w: 224, h: 82, label: "Desk drawer" },
  { id: "plant", x: 1144, y: 414, w: 108, h: 160, label: "Plant pot" },
  { id: "rug", x: 424, y: 566, w: 440, h: 58, label: "Worn rug" },
];

const noop = { pickup() {}, unlock() {}, denied() {}, tick() {}, page() {}, reveal() {}, win() {} };

export function clickHotspot(s, id, audio = noop) {
  const f = s.flags;
  s.moves += 1;
  if (id === "plant") {
    if (!f.plantSearched) {
      f.plantSearched = true; give(s, "brass");
      say(s, "Under the soil: a BRASS KEY. Classic archivist hiding spot.");
      audio.pickup(); progress(s);
    } else say(s, "Only soil, and a very patient plant.");
  } else if (id === "drawer") {
    if (f.drawerOpen) say(s, "Dust, string, and yesterday's stamps.");
    else if (s.selected === "brass") {
      f.drawerOpen = true; give(s, "uv"); give(s, "note");
      log(s, "Note: 'clock first, then the moon.' Colours torn: red ☀, blue ☾, …");
      say(s, "Brass key turns! Inside: a UV TORCH and a TORN NOTE — 'clock first, then the moon.'");
      audio.unlock(); progress(s);
    } else if (has(s, "brass")) {
      say(s, "The drawer wants the brass key IN your hand. Select it below.");
      audio.denied();
    } else { say(s, "Locked drawer. It wants a small brass key."); audio.denied(); }
  } else if (id === "clock") {
    f.clockSeen = true;
    log(s, "Stopped clock: hour hand on 7 — first digit?");
    say(s, "Stopped at seven sharp. Someone wanted this hour remembered — digit one?");
    s.panel = "clock"; audio.tick(); progress(s);
  } else if (id === "painting") {
    if (s.selected === "uv") {
      if (!f.codeRevealed) {
        f.codeRevealed = true;
        log(s, `UV moon digits: ${s.moonDigits.join(" · ")}`);
        say(s, `UV light! Three numbers glow on the moon: ${s.moonDigits.join(" · ")}`);
        audio.reveal(); progress(s);
      }
      s.panel = "painting";
    } else if (has(s, "uv")) {
      say(s, "The paint looks layered. Hold the UV torch up to it — select it first.");
      audio.denied();
    } else say(s, "A moon over rooftops. The paint looks oddly layered…");
  } else if (id === "books") {
    log(s, "Spine symbols in order: ☀ sun · ☾ moon · ★ star · ❧ leaf");
    say(s, "Four spines stand proud: ☀ SUN, ☾ MOON, ★ STAR, ❧ LEAF — in that order.");
    s.panel = "books"; audio.page();
  } else if (id === "window") {
    say(s, "Moonlight, rooftops, and a three-storey drop. The door it is.");
    audio.tick();
  } else if (id === "safe") {
    if (f.safeOpen) say(s, "The safe is empty now. It did its one job well.");
    else s.panel = "keypad";
  } else if (id === "cabinet") {
    if (f.cabinetOpen) say(s, "The dial cabinet stands open and empty.");
    else s.panel = "dial";
  } else if (id === "rug") {
    say(s, "Under the rug, chalk: 'the clock lies first.' Helpful ghost?");
  } else if (id === "door") {
    clickDoor(s, audio);
  }
}

function clickDoor(s, audio) {
  const f = s.flags;
  const held = s.selected;
  const target = Object.keys(LOCK_ITEM).find(
    (k) => LOCK_ITEM[k] === held && !f[k]);
  if (target) {
    f[target] = true; s.selected = null;
    const n = locksOpen(s);
    if (n === 3) {
      f.escaped = true; s.escapedAt = Date.now(); s.panel = "win";
      say(s, "The last lock gives. Cold night air — you are out!");
      audio.win();
    } else {
      say(s, `${ITEM_NAMES[held]} turns ${target.replace("lock", "LOCK ")} — ${n}/3 open.`);
      audio.unlock();
    }
    progress(s);
    return;
  }
  if (held && Object.values(LOCK_ITEM).includes(held)) {
    say(s, `That lock is already open. ${3 - locksOpen(s)} to go.`);
    return;
  }
  const missing = Object.keys(LOCK_ITEM).filter((k) => !f[k])
    .map((k) => `${k.replace("lock", "LOCK ")} wants the ${ITEM_NAMES[LOCK_ITEM[k]].toLowerCase()}`);
  say(s, "Hold the right tool to its lock: " + missing.join("; ") + ".");
  audio.denied();
}

export function pressKeypad(s, key, audio = noop) {
  if (key === "C") { s.keypadEntry = ""; audio.tick(); return; }
  if (key === "OK") {
    if (s.keypadEntry === s.code) {
      s.flags.safeOpen = true; give(s, "silver"); give(s, "crank");
      s.panel = null; s.keypadEntry = "";
      say(s, "Safe opens! A SILVER KEY and a heavy CRANK HANDLE.");
      audio.unlock(); progress(s);
    } else {
      s.keypadEntry = ""; s.wrong += 1;
      say(s, "Wrong code. Clock first, then the moon — check the journal (J).");
      audio.denied();
    }
    return;
  }
  if (s.keypadEntry.length < 4) { s.keypadEntry += key; audio.tick(); }
}

export function pressDial(s, colour, audio = noop) {
  s.dialEntry.push(colour); audio.tick();
  if (colour !== COLOURS[s.dialEntry.length - 1]) {
    s.dialEntry = []; s.wrong += 1;
    say(s, "The dial springs back. Note + spine symbols give the order.");
    audio.denied(); return;
  }
  if (s.dialEntry.length === COLOURS.length) {
    s.flags.cabinetOpen = true; give(s, "gold");
    s.panel = null; s.dialEntry = [];
    say(s, "Sun, moon, star, leaf — the cabinet clicks open: a GOLD KEY!");
    audio.unlock(); progress(s);
  }
}

export function grade(s) {
  const secs = Math.max(1, Math.round(((s.escapedAt || Date.now()) - s.startedAt) / 1000));
  const score = Math.max(0, 1000 - secs - s.moves * 4 - s.hintsUsed * 60 - s.wrong * 25);
  const letter = score >= 800 ? "S" : score >= 650 ? "A" : score >= 480 ? "B" : score >= 300 ? "C" : "D";
  return { secs, score, letter };
}
