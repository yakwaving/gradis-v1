/* ---------- Gradis Buddy (v2.1.2b) : 64x40 Buddy-at-His-Table Pixel Engine ---------- */
const K_BUDDY = "gradis.v1.buddy";

const BD_W = 64;
const BD_H = 40;
const _bdBuf = new Array(BD_W * BD_H).fill(null);
const _bdSvgCache = new Map();

function _bdClear() { _bdBuf.fill(null); }
function _bdPx(x, y, t) {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || ix >= BD_W || iy < 0 || iy >= BD_H) return;
  _bdBuf[iy * BD_W + ix] = t;
}
function _bdRect(x, y, w, h, t) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) _bdPx(x + dx, y + dy, t);
  }
}
function _bdStamp(grid, ox, oy) {
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch !== ".") _bdPx(ox + x, oy + y, ch);
    }
  }
}

/* ---------- Shared Table, Chair, Lamp & Props (64x40) ---------- */

function _bdFloorAndChair(cx, leftFootTap, rightFootTap) {
  _bdRect(4, 36, 56, 1, "#");
  for (let x = 11; x <= 52; x++) {
    if (x % 2 === 0) _bdPx(x, 37, "~");
  }
  _bdStamp([
    ".############.",
    "#============#",
    "#=~~~~~~~~~~=#",
    "#============#",
    "#============#",
    "#============#",
    "#============#"
  ], cx - 7, 19);

  _bdRect(cx - 6, 29, 2, 7, "#");
  _bdRect(cx + 5, 29, 2, 7, "#");
  _bdRect(cx - 4, 31, 9, 1, "~");

  const ly = 33 - (leftFootTap ? 1 : 0);
  const ry = 33 - (rightFootTap ? 1 : 0);
  _bdRect(cx - 4, ly, 3, 2, "#");
  _bdRect(cx + 2, ry, 3, 2, "#");
}

function _bdDeskTable() {
  for (let x = 14; x <= 49; x++) {
    if (x % 2 === 0) _bdPx(x, 29, "~");
  }
  for (let y = 29; y <= 35; y++) {
    _bdPx(13, y, "#"); _bdPx(14, y, "="); _bdPx(15, y, "#");
    _bdPx(48, y, "#"); _bdPx(49, y, "="); _bdPx(50, y, "#");
  }
  _bdPx(14, 29, "~");
  _bdPx(49, 29, "~");

  _bdRect(11, 26, 42, 1, "#");
  _bdPx(11, 27, "#");
  _bdRect(12, 27, 40, 1, "=");
  _bdPx(52, 27, "#");
  _bdRect(11, 28, 42, 1, "#");
}

function _bdDeskLamp(isOn, f) {
  const flicker = isOn && f === 2;
  if (isOn) {
    const wide = f === 1;
    for (let y = 16; y <= 25; y++) {
      const dy = y - 16;
      const xStart = 18 + Math.floor(dy * 0.15);
      const xEnd = Math.min(31, 22 + Math.floor(dy * (wide ? 0.95 : 0.8)));
      for (let x = xStart; x <= xEnd; x++) {
        if ((x + y + (f % 2)) % 2 === 0) {
          if (!flicker || (x + y) % 4 === 0) _bdPx(x, y, "*");
        }
      }
    }
  }
  _bdStamp([
    ".....###....",
    "....#===##..",
    "...##=====#.",
    "..#..#====#.",
    ".#....#===#.",
    ".#.....####.",
    ".#..........",
    ".#..........",
    ".#..........",
    "..#.........",
    "..#.........",
    "...#........",
    "...#........",
    "...#........",
    "..###.......",
    ".#####......",
    "#######....."
  ], 12, 9);

  _bdPx(20, 15, isOn ? (flicker ? "~" : "*") : "~");
  _bdPx(21, 15, isOn ? (flicker ? "~" : "*") : "~");
  if (isOn) {
    const my = [21, 20, 19, 20][f];
    _bdPx(23, my, "=");
  }
}

function _bdDeskMug(ox, oy, f) {
  _bdStamp([
    "####.",
    "#==##",
    "#==##",
    "#==#.",
    "####."
  ], ox, oy);
  const sx = ox + 1 + (f % 2);
  _bdPx(sx, oy - 2, "~");
  _bdPx(sx + (f % 2 === 0 ? 1 : -1), oy - 3, (f === 1 || f === 3) ? "*" : "~");
}

function _bdClosedBooks(ox, oy) {
  _bdStamp([
    ".#######.",
    "#=======#",
    "#########",
    "#=~~~~~~#",
    "#########"
  ], ox, oy);
  _bdPx(ox + 7, oy + 1, "*");
}

function _bdMiniTv(ox, oy, f) {
  _bdPx(ox + 3, oy - 1, "#"); _bdPx(ox + 2, oy - 2, "#");
  _bdPx(ox + 6, oy - 1, "#"); _bdPx(ox + 7, oy - 2, "#");
  if (f === 1) _bdPx(ox + 1, oy - 3, "*");
  if (f === 3) _bdPx(ox + 8, oy - 3, "*");

  _bdStamp([
    ".########.",
    "#========#",
    "#=######=#",
    "#=#====#=#",
    "#=#====#=#",
    "#=#====#=#",
    "#=#====#=#",
    "#=######=#",
    ".########."
  ], ox, oy);

  const scanY = oy + 3 + (f % 4);
  _bdRect(ox + 3, scanY, 4, 1, "~");

  const dotX = ox + 3 + [0, 2, 3, 1][f];
  const dotY = oy + 3 + [1, 2, 1, 3][f];
  _bdPx(dotX, dotY, "*");
  _bdPx(dotX + (dotX < ox + 6 ? 1 : 0), dotY, "*");
  _bdPx(ox - 1, oy + 4 + (f % 2), "*");
}

/* ---------- Passive Unlockable Room Accents (Never Overlap Buddy or Desk) ---------- */

function _bdRoomUnlocks(unlocked) {
  const set = new Set(unlocked || []);

  // Mini framed poster on upper-left wall (x=4..9, y=3..7)
  if (set.has("poster")) {
    _bdStamp([
      "######",
      "#====#",
      "#=**=#",
      "#====#",
      "######"
    ], 4, 3);
  }

  // Little arched window on upper-right wall (x=51..59, y=2..10)
  if (set.has("window")) {
    const h = new Date().getHours();
    const isNight = h >= 19 || h < 6;
    _bdStamp(isNight ? [
      "..#####..",
      ".#.#*#.#.",
      "#.#.#.#.#",
      "#..#.#..#",
      "#=======#",
      "#==#====#",
      "#=###=#=#",
      "#########"
    ] : [
      "..#####..",
      ".#=====#.",
      "#=======#",
      "#==~~~==#",
      "#=======#",
      "#==#====#",
      "#=###=#=#",
      "#########"
    ], 51, 2);
  }

  // Floor book stack beside left desk leg (x=5..11, y=31..35)
  if (set.has("books2")) {
    _bdStamp([
      ".#####.",
      "#=====#",
      "#######",
      "#=~~~~#",
      "#######"
    ], 5, 31);
  } else if (set.has("books1")) {
    _bdStamp([
      "#######",
      "#=~~~~#",
      "#######"
    ], 5, 33);
  }

  // Potted floor plant beside right desk leg (x=53..59, y=29..35)
  if (set.has("plant")) {
    _bdStamp([
      "..#.#..",
      ".##.##.",
      "..###..",
      ".#####.",
      ".#===#.",
      "..###..",
      "..###.."
    ], 53, 29);
  }
}

/* ---------- Buddy Character Primitives ---------- */

function _bdTorso(cx, topY, shape) {
  const torso = shape === "squash" ? [
    ".#########.",
    "#=========#",
    "#=========#",
    "#=========#",
    "#=========#",
    "#=========#"
  ] : [
    ".#######.",
    "#=======#",
    "#=======#",
    "#=======#",
    "#=======#",
    "#=======#"
  ];
  _bdStamp(torso, Math.round(cx - torso[0].length / 2), topY);
}

function _bdHead(cx, topY, shape, eyeStyle, gazeX, eyeDipY, blush, mouth) {
  const grid = shape === "squash" ? [
    "..###########..",
    ".#===========#.",
    "#=============#",
    "#=============#",
    "#=============#",
    "#=============#",
    "#=============#",
    ".#===========#.",
    "..###########.."
  ] : [
    "..#########..",
    ".#=========#.",
    "#===========#",
    "#===========#",
    "#===========#",
    "#===========#",
    "#===========#",
    "#===========#",
    ".#=========#.",
    "..#########.."
  ];
  _bdStamp(grid, Math.round(cx - grid[0].length / 2), topY);

  const lx = cx - 3 + (gazeX || 0);
  const rx = cx + 2 + (gazeX || 0);
  const ey = topY + 4 + (eyeDipY || 0);

  if (eyeStyle === "closed") {
    _bdPx(lx, ey + 1, "#"); _bdPx(lx + 1, ey + 1, "#");
    _bdPx(rx, ey + 1, "#"); _bdPx(rx + 1, ey + 1, "#");
  } else if (eyeStyle === "happy") {
    _bdPx(lx - 1, ey + 1, "#"); _bdPx(lx, ey, "#"); _bdPx(lx + 1, ey + 1, "#");
    _bdPx(rx, ey + 1, "#"); _bdPx(rx + 1, ey, "#"); _bdPx(rx + 2, ey + 1, "#");
  } else {
    _bdPx(lx, ey, "#"); _bdPx(lx, ey + 1, "#");
    _bdPx(rx, ey, "#"); _bdPx(rx, ey + 1, "#");
  }

  if (blush) {
    _bdPx(lx - 2, ey + 2, "*");
    _bdPx(rx + 3, ey + 2, "*");
  }
  if (mouth === "smile") {
    _bdPx(cx - 1, ey + 3, "#"); _bdPx(cx, ey + 3, "#"); _bdPx(cx + 1, ey + 3, "#");
  } else if (mouth === "snore") {
    _bdPx(cx, ey + 3, "#");
  }
}

function _bdHairTuft(cx, headTopY, mode) {
  const tx = cx - 3;
  if (mode === "up") {
    _bdPx(tx, headTopY - 1, "#"); _bdPx(tx + 1, headTopY - 2, "#"); _bdPx(tx + 2, headTopY - 3, "#");
  } else if (mode === "flat") {
    _bdPx(tx, headTopY - 1, "#"); _bdPx(tx + 1, headTopY - 1, "#"); _bdPx(tx + 2, headTopY - 1, "#");
  } else if (mode === "sway") {
    _bdPx(tx - 1, headTopY - 2, "#"); _bdPx(tx, headTopY - 2, "#"); _bdPx(tx, headTopY - 1, "#");
  } else {
    _bdPx(tx, headTopY - 1, "#"); _bdPx(tx + 1, headTopY - 2, "#"); _bdPx(tx + 2, headTopY - 2, "#");
  }
}

function _bdTableController(cx, oy, lPress, rPress) {
  const ox = cx - 7;
  _bdStamp([
    "..###.....###..",
    ".#===#####===#.",
    "#=#=========#=#",
    "#=#===~~~===#=#",
    ".##==#####==##.",
    "..###.....###.."
  ], ox, oy);

  // Strictly 2px L/R upper bumper lights
  if (lPress) _bdRect(ox + 3, oy + 1, 2, 1, "*");
  else _bdRect(ox + 3, oy, 2, 1, "#");

  if (rPress) _bdRect(ox + 10, oy + 1, 2, 1, "*");
  else _bdRect(ox + 10, oy, 2, 1, "#");

  _bdPx(cx, oy + 2, (lPress || rPress) ? "*" : "~");
}

function _bdOpenBook(cx, oy, f) {
  const ox = cx - 7;
  _bdStamp([
    ".#####...#####.",
    "#=====#.#=====#",
    "#=~~~==#==~~~=#",
    "#=====###=====#",
    "#######~#######"
  ], ox, oy);

  _bdPx(cx + (f === 3 ? 1 : 0), oy + 4, "*");
  _bdPx(cx + (f === 3 ? 1 : 0), oy + 5, "*");

  if (f === 0) {
    _bdPx(ox + 1, oy - 1, "#");
    _bdPx(ox + 2, oy - 1, "=");
  } else if (f === 1) {
    _bdStamp([
      ".##...",
      "#==#..",
      "#===#.",
      ".#===#",
      "..####"
    ], cx - 5, oy - 2);
  } else if (f === 2) {
    _bdStamp([
      "..##",
      ".#=#",
      "#==#",
      "#==#",
      "#=#.",
      "##.."
    ], cx - 1, oy - 3);
  } else if (f === 3) {
    _bdStamp([
      "...##.",
      "..#==#",
      ".#===#",
      "#===#.",
      "####.."
    ], cx, oy - 2);
  }
}

/* ---------- 4 Core Table Scene Composers ---------- */

function _bdComposeFrame(scene, f, unlocked, mini) {
  _bdClear();
  const cx = 32;

  if (!mini && unlocked && unlocked.length) {
    _bdRoomUnlocks(unlocked);
  }

  /* 1. PLAYING (Gradis state: "distracted") */
  if (scene === "playing") {
    const lTap = f === 0;
    const rTap = f === 2;
    const bx = cx + (f === 2 ? 1 : 0);
    const ctrlY = (lTap || rTap) ? 20 : 21;

    _bdFloorAndChair(cx, f === 1, f === 3);
    _bdTorso(bx, 20, "normal");
    _bdHead(bx, 10, "normal", "normal", 1, f === 3 ? 1 : 0, false, null);
    _bdHairTuft(bx, 10, f === 3 ? "up" : "normal");

    _bdDeskTable();
    _bdDeskLamp(false, f);
    _bdMiniTv(42, 17, f);
    _bdRect(bx + 5, 25, 42 - (bx + 5), 1, "#");
    _bdTableController(bx, ctrlY, lTap, rTap);
    return;
  }

  /* 2. ENCOURAGING / CHEERING (Gradis states: "awake", "cheer", "encourage") */
  if (scene === "encouraging" || scene === "cheer") {
    const wavePos = f === 0 ? -1 : (f === 2 ? 1 : 0);
    const isCheer = scene === "cheer";

    _bdFloorAndChair(cx, isCheer && f === 1, isCheer && f === 3);
    _bdTorso(cx, 20, "normal");

    const ax = cx + 6 + wavePos;
    const ay = 16 + (wavePos === 0 ? -1 : 0);
    _bdStamp(["###", "#=#", "#=#", "###"], ax, ay);
    _bdPx(cx + 5, 20, "#");

    _bdHead(cx, 10, "normal", isCheer ? "happy" : "normal", 0, 0, true, "smile");
    _bdHairTuft(cx, 10, f === 2 ? "sway" : "normal");

    _bdDeskTable();
    _bdDeskLamp(true, f);
    _bdDeskMug(44, 21, f);

    _bdStamp([
      ".####..####.",
      "#~~~~##~~~~#",
      "############"
    ], cx - 6, 23);
    _bdStamp(["###", "#=#", "###"], cx - 8, 23);

    const hy = 7 - (f === 2 ? 1 : 0);
    if (isCheer) {
      _bdStamp([".*.", "***", ".*."], 42, hy);
      _bdStamp([".*.", "***", ".*."], 22, hy + 1);
    } else {
      _bdStamp([".*.*.", "*****", ".***.", "..*.."], 42, hy);
    }
    return;
  }

  /* 3. READING (Gradis state: "studying") */
  if (scene === "reading") {
    const headDip = f === 2 ? 1 : 0;
    const eyeDip = (f === 1 || f === 2) ? 1 : 0;
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");

    _bdFloorAndChair(cx, false, f === 2);
    _bdTorso(cx, 20, "normal");
    _bdHead(cx, 10 + headDip, "normal", "normal", 0, eyeDip, false, null);
    _bdHairTuft(cx, 10 + headDip, tuftMode);

    _bdDeskTable();
    _bdDeskLamp(true, f);
    _bdDeskMug(44, 21, f);
    _bdOpenBook(cx, 21, f);

    _bdStamp(["##", "#=", "##"], cx - 8, 23);
    _bdStamp(["##", "=#", "##"], cx + 7, 23);
    return;
  }

  /* 4. SLEEPING (Gradis state: "sleeping") */
  const inhale = f === 1 || f === 2;
  const exhale = f === 3;
  const headY = inhale ? 14 : 15;
  const shape = exhale ? "squash" : "normal";
  const tuftMode = f === 1 ? "flat" : (f === 3 ? "up" : "normal");

  _bdFloorAndChair(cx, false, false);
  _bdTorso(cx, 21, "squash");
  _bdDeskTable();
  _bdDeskLamp(false, f);
  _bdClosedBooks(43, 21);

  _bdStamp([
    ".##############.",
    "#======##======#",
    "################"
  ], cx - 8, 23);

  _bdHead(cx, headY, shape, "closed", 0, 1, false, inhale ? "snore" : null);
  _bdHairTuft(cx, headY, tuftMode);

  if (f === 1 || f === 2) {
    _bdStamp(["###", "..#", ".#.", "###"], 40, f === 1 ? 11 : 9);
  } else if (f === 3) {
    _bdStamp(["****", "..*.", ".*..", "****"], 42, 6);
  }
}

function _bdBufferToRects() {
  let out = "";
  for (let y = 0; y < BD_H; y++) {
    let x = 0;
    const rowOff = y * BD_W;
    while (x < BD_W) {
      const t = _bdBuf[rowOff + x];
      if (!t) { x++; continue; }
      let len = 1;
      while (x + len < BD_W && _bdBuf[rowOff + x + len] === t) len++;
      const cls =
        t === "=" ? "bd-px f" :
        t === "*" ? "bd-px y" :
        t === "~" ? "bd-px s" : "bd-px";
      out += `<rect class="${cls}" x="${x}" y="${y}" width="${len}" height="1"/>`;
      x += len;
    }
  }
  return out;
}

/* Map Gradis Buddy states to the 64x40 table scenes */
function _bdSceneFor(state) {
  if (state === "distracted" || state === "playing") return "playing";
  if (state === "studying" || state === "reading") return "reading";
  if (state === "cheer") return "cheer";
  if (state === "awake" || state === "encourage" || state === "encouraging") return "encouraging";
  return "sleeping";
}

function buddySvg(state, opts) {
  const mini = !!(opts && opts.mini);
  const scene = _bdSceneFor(state);
  const unlocked = (!mini && opts && Array.isArray(opts.props)) ? opts.props : [];
  const hourBucket = unlocked.includes("window") ? (new Date().getHours() >= 19 || new Date().getHours() < 6 ? "n" : "d") : "";
  const cacheKey = `${scene}|${mini ? "m" : "w"}|${unlocked.slice().sort().join(",")}|${hourBucket}`;

  if (_bdSvgCache.has(cacheKey)) return _bdSvgCache.get(cacheKey);

  let groups = "";
  for (let f = 0; f < 4; f++) {
    _bdComposeFrame(scene, f, unlocked, mini);
    groups += `<g class="bd-fr bd-f${f + 1}">${_bdBufferToRects()}</g>`;
  }

  // Home shows the full 64x40 desk diorama; Quiz mini-bar zooms cleanly onto Buddy & his desk
  const vb = mini ? "16 5 32 23" : "0 0 64 40";
  const speedCls = scene === "sleeping" ? " slow" : scene === "playing" ? " fast" : "";
  const cls = `bd-svg anim4${speedCls}${mini ? " mini" : " wide"}`;

  const svg = `<svg class="${cls}" viewBox="${vb}" shape-rendering="crispEdges" aria-hidden="true">${groups}</svg>`;
  _bdSvgCache.set(cacheKey, svg);
  return svg;
}

/* ---------- Buddy Persistence, Dialogue & Unlocks ---------- */

const BD_LINES = {
  sleeping: [
    "Zzz... five more minutes before revising...",
    "I opened my notes and immediately fell asleep."
  ],
  distracted: [
    "Just one more match... okay, maybe two.",
    "One quick round - wait, was I supposed to revise?"
  ],
  awake: [
    "Busted! Sorry, I got distracted. Do 3-4 quick questions with me?",
    "Okay, okay, I'm up! Want to knock out a few questions together?"
  ],
  studying: [
    "Desk lamp on. Taking it one page at a time!",
    "Already on my notebook - let's keep the momentum going."
  ]
};

const BD_QUIZ_LINES = {
  studying: [
    "Reading right beside you. One question at a time.",
    "Desk lamp on - we've got this."
  ],
  ok: [
    "Clean! Got that one too.",
    "Nice! Keeping a steady rhythm."
  ],
  cheer: [
    "On fire! You're making me focus too.",
    "That streak is unreal - keep rolling!"
  ],
  encourage: [
    "No stress - tricky one! Let's nail the next one.",
    "I missed that too. That's how it sticks!"
  ]
};

let _bdSessionIdle = null;
let _bdJustWoke = false;
let _bdQuiz = { mood: "studying", streak: 0, msg: BD_QUIZ_LINES.studying[0], seq: 0 };

function loadBuddy() {
  try {
    const raw = JSON.parse(localStorage.getItem(K_BUDDY) || "null");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      const states = ["sleeping", "distracted", "awake", "studying"];
      const state = states.includes(raw.state) ? raw.state : "sleeping";
      return {
        state,
        lastWake: Number(raw.lastWake) || 0,
        helps: Number(raw.helps) || 0,
        unlocked: Array.isArray(raw.unlocked) ? raw.unlocked : []
      };
    }
  } catch (e) {
    console.warn("Could not read Gradis Buddy state:", e);
  }
  return { state: "sleeping", lastWake: 0, helps: 0, unlocked: [] };
}

function saveBuddy(b) {
  try {
    localStorage.setItem(K_BUDDY, JSON.stringify(b));
  } catch (e) {
    console.error("Could not save Gradis Buddy state:", e);
  }
}

function buddyCompletedChapters() {
  try {
    const arr = JSON.parse(localStorage.getItem("gradis.v1.chdone") || "[]");
    return Array.isArray(arr) ? arr.length : 0;
  } catch (_) {
    return 0;
  }
}

function syncBuddyUnlocks() {
  const b = loadBuddy();
  const set = new Set(b.unlocked || []);
  const sk = typeof streakInfo === "function" ? streakInfo() : { cur: 0, best: 0, today: false };
  const quizzes = (typeof HIST !== "undefined" && Array.isArray(HIST)) ? HIST.length : 0;
  const studied = (typeof STUDY !== "undefined" && Array.isArray(STUDY)) ? STUDY.length : 0;
  const chDone = buddyCompletedChapters();

  if (quizzes >= 1 || studied >= 1 || b.helps >= 1) set.add("books1");
  if (quizzes >= 3 || chDone >= 1) set.add("plant");
  if (quizzes >= 6 || sk.best >= 3 || chDone >= 1) set.add("window");
  if (quizzes >= 10 || chDone >= 2) set.add("books2");
  if (sk.best >= 5 || chDone >= 2) set.add("poster");

  const next = [...set];
  if (next.length !== (b.unlocked || []).length) {
    b.unlocked = next;
    saveBuddy(b);
  }
  return b;
}

function buddyState() {
  const b = loadBuddy();
  const now = Date.now();
  const studiedToday = typeof streakInfo === "function" && streakInfo().today;

  if (b.state === "awake" && now - b.lastWake < 10 * 60 * 1000) return "awake";
  if (studiedToday && now - b.lastWake < 2 * 60 * 60 * 1000) return "studying";
  if (studiedToday && b.state === "studying") return "studying";
  if (b.state === "distracted" || b.state === "sleeping") return b.state;

  if (!_bdSessionIdle) {
    const h = new Date().getHours();
    _bdSessionIdle = (h < 10 || h >= 21) ? "sleeping" : (Math.random() < 0.55 ? "distracted" : "sleeping");
  }
  return _bdSessionIdle;
}

function buddyHomeCard() {
  const b = syncBuddyUnlocks();
  const st = buddyState();
  const lines = BD_LINES[st] || BD_LINES.sleeping;
  const msg = lines[(b.helps + (st === "awake" ? 0 : 1)) % lines.length];
  const labelMap = {
    sleeping: "ASLEEP AT DESK",
    distracted: "PLAYING GAMES",
    awake: "AWAKE & READY",
    studying: "READING NOTES"
  };

  const cta = st === "sleeping"
    ? `<button class="bd-cta" data-a="buddy:wake">Wake up</button>`
    : st === "distracted"
      ? `<button class="bd-cta" data-a="buddy:wake">Take controller</button>`
      : `<button class="bd-cta go" data-a="continue">Let's go ›</button>`;

  const hop = _bdJustWoke && st === "awake" ? " hop" : "";

  return `<div class="card bd-card st-${st}${hop}" id="buddy-home">` +
    `<div class="bd-win" data-a="${(st === "sleeping" || st === "distracted") ? "buddy:wake" : "continue"}">${buddySvg(st, { props: b.unlocked })}</div>` +
    `<div class="bd-row">` +
      `<div class="bd-info">` +
        `<div class="bd-meta"><span class="bd-tag">${labelMap[st]}</span>${b.helps > 0 ? `<span class="bd-cnt">★ ${b.helps}</span>` : ""}</div>` +
        `<p class="bd-msg">${esc(msg)}</p>` +
      `</div>` +
      `<div class="bd-act">${cta}</div>` +
    `</div>` +
  `</div>`;
}

function buddyAction(v) {
  if (v === "wake") {
    const b = loadBuddy();
    b.state = "awake";
    b.lastWake = Date.now();
    b.helps = (b.helps || 0) + 1;
    saveBuddy(b);
    _bdJustWoke = true;
    if (typeof buzz === "function") buzz(10);
    const el = document.getElementById("buddy-home");
    if (el) el.outerHTML = buddyHomeCard();
    setTimeout(() => { _bdJustWoke = false; }, 650);
    return true;
  }
  return false;
}

/* ---------- Body Doubling Inside SCR.q ---------- */

function buddyOnQuizStart() {
  _bdQuiz = {
    mood: "studying",
    streak: 0,
    msg: BD_QUIZ_LINES.studying[0],
    seq: (_bdQuiz.seq || 0) + 1
  };
  const b = loadBuddy();
  b.state = "studying";
  b.lastWake = Date.now();
  saveBuddy(b);
}

function buddyOnAnswer(isCorrect) {
  _bdQuiz.seq = (_bdQuiz.seq || 0) + 1;
  if (isCorrect) {
    _bdQuiz.streak = (_bdQuiz.streak || 0) + 1;
    if (_bdQuiz.streak >= 2) {
      _bdQuiz.mood = "cheer";
      const pool = BD_QUIZ_LINES.cheer;
      _bdQuiz.msg = _bdQuiz.streak >= 3
        ? `${_bdQuiz.streak} in a row! You're making me focus too.`
        : pool[_bdQuiz.seq % pool.length];
    } else {
      _bdQuiz.mood = "ok";
      const pool = BD_QUIZ_LINES.ok;
      _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
    }
  } else {
    _bdQuiz.streak = 0;
    _bdQuiz.mood = "encourage";
    const pool = BD_QUIZ_LINES.encourage;
    _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
  }
  const el = document.getElementById("buddy-qbar");
  if (el) el.outerHTML = buddyQuizBar();
}

function buddyOnQuizFinish() {
  const b = syncBuddyUnlocks();
  b.state = "studying";
  b.lastWake = Date.now();
  saveBuddy(b);
}

function buddyQuizBar() {
  const sceneState = _bdQuiz.mood === "cheer"
    ? "cheer"
    : _bdQuiz.mood === "encourage"
      ? "encourage"
      : "studying";
  const tag = _bdQuiz.mood === "cheer"
    ? "ON A ROLL"
    : _bdQuiz.mood === "encourage"
      ? "KEEP GOING"
      : "STUDY BUDDY";

  return `<div class="bd-qbar m-${_bdQuiz.mood}" id="buddy-qbar" aria-live="polite">` +
    `<div class="bd-qwin">${buddySvg(sceneState, { mini: true })}</div>` +
    `<div class="bd-qinfo">` +
      `<span class="bd-qtag">${tag}</span>` +
      `<p class="bd-qmsg">${esc(_bdQuiz.msg)}</p>` +
    `</div>` +
  `</div>`;
}
