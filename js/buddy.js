/* ---------- Gradis Buddy (v2.1.3) : 64x40 Table Engine + Sprint & Déclic Shield ---------- */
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

/* Approved v2.1.3 prop: Round 1-bit desk stopwatch */
function _bdDeskStopwatch(ox, oy, f) {
  const press = (f === 0 || f === 2) ? 1 : 0;
  _bdRect(ox + 2, oy - 1 + press, 3, 1, "#");
  _bdPx(ox + 3, oy, "#");

  _bdStamp([
    "..###..",
    ".#===#.",
    "#=====#",
    "#==#==#",
    "#=====#",
    ".#===#.",
    "..###.."
  ], ox, oy + 1);

  if (f === 0) {
    _bdPx(ox + 3, oy + 3, "*");
  } else if (f === 1) {
    _bdPx(ox + 4, oy + 4, "*");
    _bdPx(ox + 7, oy + 2, "*");
  } else if (f === 2) {
    _bdPx(ox + 3, oy + 5, "*");
  } else {
    _bdPx(ox + 2, oy + 4, "*");
    _bdPx(ox - 1, oy + 2, "*");
  }
}

/* Approved v2.1.3 prop: Floating 1-bit "Aha!" Lightbulb for Déclic Express */
function _bdDeclicBulb(ox, oy, f) {
  const lit = f >= 1;
  _bdStamp([
    "..###..",
    ".#===#.",
    "#=====#",
    "#=====#",
    ".#===#.",
    "..###..",
    "..#~#..",
    "..###.."
  ], ox, oy);

  if (lit) {
    _bdRect(ox + 2, oy + 1, 3, 1, "*");
    _bdRect(ox + 1, oy + 2, 5, 2, "*");
    _bdRect(ox + 2, oy + 4, 3, 1, "*");
    _bdPx(ox + 2, oy + 2, "=");
    _bdPx(ox + 3, oy + 4, "#");

    if (f === 1) {
      _bdPx(ox + 3, oy - 1, "*");
      _bdPx(ox, oy, "*");
      _bdPx(ox + 6, oy, "*");
      _bdPx(ox - 1, oy + 3, "*");
      _bdPx(ox + 7, oy + 3, "*");
    } else if (f === 2) {
      _bdPx(ox + 3, oy - 2, "*");
      _bdPx(ox - 1, oy - 1, "*");
      _bdPx(ox + 7, oy - 1, "*");
      _bdPx(ox - 2, oy + 3, "*");
      _bdPx(ox + 8, oy + 3, "*");
      _bdPx(ox, oy + 5, "*");
      _bdPx(ox + 6, oy + 5, "*");
    } else if (f === 3) {
      _bdPx(ox + 3, oy - 1, "*");
      _bdPx(ox, oy, "*");
      _bdPx(ox + 6, oy, "*");
    }
  } else {
    _bdPx(ox + 3, oy + 3, "~");
  }
}

/* ---------- Passive Unlockable Room Accents (Never Overlap Buddy or Desk) ---------- */

function _bdRoomUnlocks(unlocked) {
  const set = new Set(unlocked || []);

  if (set.has("poster")) {
    _bdStamp([
      "######",
      "#====#",
      "#=**=#",
      "#====#",
      "######"
    ], 4, 3);
  }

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
  } else if (eyeStyle === "intense") {
    _bdPx(lx, ey, "#"); _bdPx(lx, ey + 1, "#"); _bdPx(lx + 1, ey + 1, "#");
    _bdPx(rx + 1, ey, "#"); _bdPx(rx, ey + 1, "#"); _bdPx(rx + 1, ey + 1, "#");
  } else if (eyeStyle === "wide") {
    _bdRect(lx, ey - 1, 1, 3, "#");
    _bdRect(rx, ey - 1, 1, 3, "#");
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
  } else if (mouth === "o") {
    _bdPx(cx, ey + 3, "#"); _bdPx(cx + 1, ey + 3, "#");
  } else if (mouth === "snore") {
    _bdPx(cx, ey + 3, "#");
  }
}

function _bdSprintHeadband(cx, headTopY, f) {
  const by = headTopY + 2;
  _bdRect(cx - 5, by, 11, 1, "*");
  _bdPx(cx + 6, by, "#");
  const wave = f % 2 === 0 ? 0 : 1;
  _bdPx(cx + 7, by - 1 + wave, "*");
  _bdPx(cx + 8, by - 1 + wave, "#");
  _bdPx(cx + 7, by + 1, "*");
  _bdPx(cx + 8, by + 2 - wave, "#");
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

/* ---------- 6 Core Table Scene Composers ---------- */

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

  /* 2. ENCOURAGING / CHEERING */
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

  /* 5. SPRINTING (Approved v2.1.3: Focus headband + fast scribble + stopwatch) */
  if (scene === "sprinting") {
    const headDip = f === 2 ? 1 : 0;
    const headY = 10 + headDip;
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");

    _bdFloorAndChair(cx, f % 2 === 0, f % 2 === 1);
    _bdTorso(cx, 20, f === 2 ? "squash" : "normal");
    _bdHead(cx, headY, "normal", "intense", 0, 1, false, null);
    _bdSprintHeadband(cx, headY, f);
    _bdHairTuft(cx, headY, tuftMode);

    _bdDeskTable();
    _bdDeskLamp(true, f);
    _bdDeskStopwatch(44, 18, f);

    _bdStamp([
      ".#####..#####.",
      "#=~~~=##=~~~=#",
      "#=====##=====#",
      "##############"
    ], cx - 7, 22);
    _bdStamp(["##", "#=", "##"], cx - 8, 23);

    const jotX = [0, 2, 1, -1][f];
    const jotY = f === 1 ? -1 : 0;
    _bdStamp(["###", "#=#", "###"], cx + 3 + jotX, 22 + jotY);
    _bdPx(cx + 2 + jotX, 21 + jotY, "*");
    if (f === 1 || f === 3) {
      _bdPx(cx + 7, 20, "*");
      _bdPx(cx - 9, 20, "~");
    }
    return;
  }

  /* 6. DECLIC (Approved v2.1.3: "Aha!" Lightbulb + Eureka gesture + Clue card) */
  if (scene === "declic") {
    const lift = f === 1 ? -1 : (f === 3 ? 1 : 0);
    const headY = 10 + lift;
    const eyeStyle = f === 1 ? "wide" : (f === 2 ? "happy" : "normal");
    const gazeX = f === 0 ? 1 : 0;
    const mouth = f === 1 ? "o" : (f >= 2 ? "smile" : null);
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");

    _bdFloorAndChair(cx, false, f === 1);
    _bdTorso(cx, 20 + (f === 1 ? -1 : 0), "normal");

    const fingerY = 16 + (f === 1 ? -1 : 0);
    _bdStamp([
      ".#.",
      "###",
      "#=#",
      "#=#",
      "###"
    ], cx + 6, fingerY);
    _bdPx(cx + 5, 20, "#");

    _bdHead(cx, headY, "normal", eyeStyle, gazeX, 0, f >= 2, mouth);
    _bdHairTuft(cx, headY, tuftMode);
    _bdDeclicBulb(43, 4, f);

    _bdDeskTable();
    _bdDeskLamp(true, f);
    _bdDeskMug(46, 21, f);

    _bdStamp([
      ".##########.",
      "#==*====~~=#",
      "#====~~~~~=#",
      "############"
    ], cx - 7, 22);
    _bdStamp(["##", "#=", "##"], cx - 9, 23);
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

function _bdSceneFor(state) {
  if (state === "distracted" || state === "playing") return "playing";
  if (state === "sprinting" || state === "sprint") return "sprinting";
  if (state === "declic") return "declic";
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

  /* Precise 32x23 mini crop per scene so headband, stopwatch & lightbulb are never clipped */
  let vb = "0 0 64 40";
  if (mini) {
    vb = scene === "declic"
      ? "20 2 32 23"
      : scene === "sprinting"
        ? "21 5 32 23"
        : "16 5 32 23";
  }

  const speedCls =
    scene === "sleeping" ? " slow" :
    scene === "sprinting" ? " sprint" :
    scene === "playing" ? " fast" : "";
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
    "Busted! Do a 2-minute sprint (4 quick questions) with me?",
    "Okay, okay, I'm up! Ready for a fast 2-minute sprint together?"
  ],
  studying: [
    "Desk lamp on. Ready for a quick 2-minute sprint?",
    "Already on my notebook - let's keep the momentum going."
  ]
};

const BD_QUIZ_LINES = {
  studying: [
    "Reading right beside you. One question at a time.",
    "Desk lamp on - we've got this."
  ],
  sprinting: [
    "Headband on! 2-minute sprint - let's fly!",
    "Short burst, zero pressure - you've got this!"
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
  ],
  declic: [
    "Wait - I spotted a trick! Want a quick Déclic?",
    "Tough spot! Tap Déclic for a calm step-by-step clue."
  ]
};

const BD_TYPE_TIPS = {
  single: "Eliminate the 2 options that clearly don't fit first, then compare what's left.",
  multiple: "Check each statement on its own as True or False instead of guessing as a bundle.",
  truefalse: "Watch out for absolute words like 'always' or 'never' - one counter-example flips it.",
  fill: "Read the full sentence aloud first to see what kind of word or value belongs in each gap.",
  short: "Keep it concise - focus on the exact keyword or technical term being tested.",
  numeric: "Write down the known values first, double-check signs, and verify the unit.",
  matching: "Match the pairs you are 100% sure about first - they narrow down the tricky ones.",
  ordering: "Anchor the very first step and the very last step, then place the middle steps.",
  code: "Trace the variables line by line with a tiny example input.",
  bugline: "Check loop bounds, comparisons (= vs ==), and off-by-one indexes first.",
  bugfix: "Spot what the broken line actually does vs. what the prompt asks it to do.",
  math: "Isolate one operation at a time and check your signs before simplifying."
};

let _bdSessionIdle = null;
let _bdJustWoke = false;
let _bdQuiz = { mood: "studying", streak: 0, missRun: 0, sprint: false, declicReady: false, msg: BD_QUIZ_LINES.studying[0], seq: 0 };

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

  /* Zero-cost wake-up when idle; 1-tap 2-Min Sprint CTA once awake or studying */
  const cta = st === "sleeping"
    ? `<button class="bd-cta" data-a="buddy:wake">Wake up</button>`
    : st === "distracted"
      ? `<button class="bd-cta" data-a="buddy:wake">Take controller</button>`
      : `<button class="bd-cta spr" data-a="sprint">⚡ 2-Min Sprint</button>`;

  const hop = _bdJustWoke && st === "awake" ? " hop" : "";

  return `<div class="card bd-card st-${st}${hop}" id="buddy-home">` +
    `<div class="bd-win" data-a="${(st === "sleeping" || st === "distracted") ? "buddy:wake" : "sprint"}">${buddySvg(st, { props: b.unlocked })}</div>` +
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
  if (v === "declic") {
    buddyOpenDeclic();
    return true;
  }
  if (v === "declicgo") {
    closeModal();
    const R = typeof S !== "undefined" ? S.run : null;
    if (R && !R.checked) {
      const q = typeof curQ === "function" ? curQ() : null;
      if (q && q.hint) {
        R.hint = true;
        if (typeof renderQ === "function") renderQ();
      }
    }
    return true;
  }
  if (v === "skip") {
    closeModal();
    if (typeof buddySkipQuestion === "function") buddySkipQuestion();
    return true;
  }
  return false;
}

/* ---------- Body Doubling + Déclic Express Shield Inside SCR.q ---------- */

function buddyOnQuizStart(opts) {
  const isSprint = !!(opts && opts.sprint);
  const pool = isSprint ? BD_QUIZ_LINES.sprinting : BD_QUIZ_LINES.studying;
  _bdQuiz = {
    mood: isSprint ? "sprinting" : "studying",
    streak: 0,
    missRun: 0,
    sprint: isSprint,
    declicReady: false,
    msg: pool[0],
    seq: (_bdQuiz.seq || 0) + 1
  };
  const b = loadBuddy();
  b.state = "studying";
  b.lastWake = Date.now();
  saveBuddy(b);
}

function buddyOnAnswer(isCorrect, opts) {
  const repeatedSame = !!(opts && opts.repeated);
  _bdQuiz.seq = (_bdQuiz.seq || 0) + 1;

  if (isCorrect) {
    _bdQuiz.streak = (_bdQuiz.streak || 0) + 1;
    _bdQuiz.missRun = 0;
    _bdQuiz.declicReady = false;

    if (_bdQuiz.streak >= 2) {
      _bdQuiz.mood = "cheer";
      const pool = BD_QUIZ_LINES.cheer;
      _bdQuiz.msg = _bdQuiz.streak >= 3
        ? `${_bdQuiz.streak} in a row! You're making me focus too.`
        : pool[_bdQuiz.seq % pool.length];
    } else {
      _bdQuiz.mood = _bdQuiz.sprint ? "sprinting" : "ok";
      const pool = BD_QUIZ_LINES.ok;
      _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
    }
  } else {
    _bdQuiz.streak = 0;
    _bdQuiz.missRun = (_bdQuiz.missRun || 0) + 1;

    /* Trigger Déclic Express shield on 2+ consecutive misses or repeated miss on same question */
    if (_bdQuiz.missRun >= 2 || repeatedSame) {
      _bdQuiz.mood = "declic";
      _bdQuiz.declicReady = true;
      const pool = BD_QUIZ_LINES.declic;
      _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
    } else {
      _bdQuiz.mood = "encourage";
      _bdQuiz.declicReady = false;
      const pool = BD_QUIZ_LINES.encourage;
      _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
    }
  }

  const el = document.getElementById("buddy-qbar");
  if (el) el.outerHTML = buddyQuizBar();
}

function buddyOnNextQuestion() {
  /* If student is still in a slump (>=2 misses), keep Déclic ready gently; otherwise restore sprint/study mood */
  if (_bdQuiz.missRun >= 2) {
    _bdQuiz.mood = "declic";
    _bdQuiz.declicReady = true;
  } else {
    _bdQuiz.mood = _bdQuiz.sprint ? "sprinting" : "studying";
    _bdQuiz.declicReady = false;
    const pool = _bdQuiz.sprint ? BD_QUIZ_LINES.sprinting : BD_QUIZ_LINES.studying;
    _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
  }
}

function buddyOnQuizFinish() {
  const b = syncBuddyUnlocks();
  b.state = "studying";
  b.lastWake = Date.now();
  saveBuddy(b);
}

function buddyQuizBar() {
  const sceneState =
    _bdQuiz.mood === "declic" ? "declic" :
    _bdQuiz.mood === "cheer" ? "cheer" :
    _bdQuiz.mood === "encourage" ? "encourage" :
    _bdQuiz.sprint ? "sprinting" : "studying";

  const tag =
    _bdQuiz.mood === "declic" ? "DÉCLIC EXPRESS" :
    _bdQuiz.mood === "cheer" ? "ON A ROLL" :
    _bdQuiz.mood === "encourage" ? "KEEP GOING" :
    _bdQuiz.sprint ? "2-MIN SPRINT" : "STUDY BUDDY";

  const declicBtn = _bdQuiz.declicReady
    ? `<button class="bd-dcl-btn" data-a="buddy:declic">Déclic ›</button>`
    : "";

  return `<div class="bd-qbar m-${_bdQuiz.mood}" id="buddy-qbar" aria-live="polite">` +
    `<div class="bd-qwin">${buddySvg(sceneState, { mini: true })}</div>` +
    `<div class="bd-qinfo">` +
      `<span class="bd-qtag">${tag}</span>` +
      `<p class="bd-qmsg">${esc(_bdQuiz.msg)}</p>` +
    `</div>` +
    declicBtn +
  `</div>`;
}

function buddyOpenDeclic() {
  const R = typeof S !== "undefined" ? S.run : null;
  const q = typeof curQ === "function" ? curQ() : null;
  if (!R || !q) return;

  const isStudy = R.mode === "study";
  const tip = BD_TYPE_TIPS[q.type] || "Break the question into one small detail at a time - you don't need to solve it all at once.";
  let bodyHtml = "";

  if (R.checked) {
    /* Already checked: give a calm, clear "Aha!" takeaway */
    bodyHtml =
      `<div class="dcl-box">` +
        `<div class="lbl">KEY TAKEAWAY</div>` +
        `<p>${q.explanation ? md(q.explanation) : esc(tip)}</p>` +
      `</div>`;
  } else {
    /* Still trying: coach with hint + strategy without spoiling the answer */
    bodyHtml =
      (q.hint ? `<div class="dcl-box hint"><div class="lbl">CLUE</div><p>${md(q.hint)}</p></div>` : "") +
      `<div class="dcl-box"><div class="lbl">QUICK STRATEGY</div><p>${esc(tip)}</p></div>`;
  }

  const canSkip = isStudy && !R.checked && R.i < R.qz.questions.length - 1;
  const primaryLbl = R.checked ? "GOT IT ›" : "GOT IT, LET'S TRY ›";

  modal(
    `<div class="dcl-mod">` +
      `<div class="dcl-head">` +
        `<div class="bd-qwin dcl-win">${buddySvg("declic", { mini: true })}</div>` +
        `<div><span class="bd-qtag">DÉCLIC EXPRESS</span><h3>Let's unlock this one</h3></div>` +
      `</div>` +
      `<p class="dcl-sub">No stress - getting stuck is literally where the learning clicks.</p>` +
      bodyHtml +
      `<button class="btn" data-a="buddy:declicgo">${primaryLbl}</button>` +
      (canSkip ? `<button class="btn w" data-a="buddy:skip" style="margin-bottom:0">SKIP THIS QUESTION FOR NOW</button>` : "") +
    `</div>`
  );
}
