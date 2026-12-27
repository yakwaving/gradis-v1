const _BDSVG = {
  trophy: `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 2.5h6.4v4.2a3.2 3.2 0 0 1-6.4 0V2.5z"/><path d="M4.8 4H2.6c0 2.2 1 3.3 2.2 3.5M11.2 4h2.2c0 2.2-1 3.3-2.2 3.5M8 9.9v2.8M5.4 13.5h5.2"/></svg>`,
  bolt:   `<svg class="bsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.2 1.8L3.6 9h4l-.8 5.2L12.4 7h-4l.8-5.2z"/></svg>`,
  lamp:   `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.8 11.2c0-1.1-1.6-2-1.6-4a3.8 3.8 0 1 1 7.6 0c0 2-1.6 2.9-1.6 4H5.8z"/><path d="M6.2 13.4h3.6"/></svg>`,
  sun:    `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="2.8"/><path d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M12.2 3.8l-1.1 1.1M4.9 11.1l-1.1 1.1"/></svg>`,
  moon:   `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 9.8A5 5 0 0 1 6.2 3.5a5 5 0 1 0 6.3 6.3z"/></svg>`,
  star:   `<svg class="bsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 2l1.8 3.8 4.2.6-3 2.9.7 4.2L8 11.5l-3.7 2 .7-4.2-3-2.9 4.2-.6z"/></svg>`,
  cal:    `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="3.4" width="11.6" height="10.4" rx="2"/><path d="M2.2 6.8h11.6M5.2 2v2.4M10.8 2v2.4"/></svg>`
};
/* ---------- Gradis Buddy (v2.2.4b) : 64x40 Compact Desk <-> 112x40 Full Room + Focus Timer ---------- */
const K_BUDDY = "gradis.v1.buddy";

const BD_COMPACT_W = 64;
const BD_FULL_W = 112;
const BD_H = 40;
let _bdW = BD_COMPACT_W;
let _bdOx = 0;
const _bdBuf = new Array(BD_FULL_W * BD_H).fill(null);
const _bdSvgCache = new Map();

function _bdClear(w) {
  _bdW = w || BD_COMPACT_W;
  _bdOx = 0;
  _bdBuf.fill(null);
}
function _bdPx(x, y, t) {
  const ix = Math.round(x + _bdOx), iy = Math.round(y);
  if (ix < 0 || ix >= _bdW || iy < 0 || iy >= BD_H) return;
  _bdBuf[iy * _bdW + ix] = t;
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

/* ---------- Shared Desk, Chair, Lamp & Props (Local 64x40 Coords) ---------- */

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

function _bdDeskLamp(defaultOn, f, lampOverride) {
  const isOn = lampOverride === true ? true : lampOverride === false ? false : defaultOn;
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

  if (f === 0) _bdPx(ox + 3, oy + 3, "*");
  else if (f === 1) { _bdPx(ox + 4, oy + 4, "*"); _bdPx(ox + 7, oy + 2, "*"); }
  else if (f === 2) _bdPx(ox + 3, oy + 5, "*");
  else { _bdPx(ox + 2, oy + 4, "*"); _bdPx(ox - 1, oy + 2, "*"); }
}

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
      _bdPx(ox + 3, oy - 1, "*"); _bdPx(ox, oy, "*"); _bdPx(ox + 6, oy, "*");
      _bdPx(ox - 1, oy + 3, "*"); _bdPx(ox + 7, oy + 3, "*");
    } else if (f === 2) {
      _bdPx(ox + 3, oy - 2, "*"); _bdPx(ox - 1, oy - 1, "*"); _bdPx(ox + 7, oy - 1, "*");
      _bdPx(ox - 2, oy + 3, "*"); _bdPx(ox + 8, oy + 3, "*");
      _bdPx(ox, oy + 5, "*"); _bdPx(ox + 6, oy + 5, "*");
    } else {
      _bdPx(ox + 3, oy - 1, "*"); _bdPx(ox, oy, "*"); _bdPx(ox + 6, oy, "*");
    }
  } else {
    _bdPx(ox + 3, oy + 3, "~");
  }
}

/* Exact 9x8 Celebrating Trophy (shared by Celebrating desk & Evolving Trophy Shelf) */
function _bdDeskTrophy(ox, oy, f) {
  _bdStamp([
    "..#####..",
    "##=*==*##",
    "#.#***#.#",
    ".##***##.",
    "...###...",
    "...#=#...",
    "..#####..",
    ".#######."
  ], ox, oy);
  _bdPx(ox + 3, oy + 1, "=");
  _bdPx(ox + 4, oy + 1, "*");
  _bdPx(ox + 5, oy + 1, "*");
  if (f === 1) {
    _bdPx(ox + 2, oy - 1, "*");
    _bdPx(ox + 1, oy - 2, "*");
  } else if (f === 3) {
    _bdPx(ox + 6, oy - 1, "*");
    _bdPx(ox + 7, oy - 2, "*");
  }
}

function _bdHeldTeaMug(cx, oy, f) {
  const ox = cx - 4;
  _bdStamp([
    ".#.###.#.",
    "##==*==##",
    "##=====##",
    "..#####.."
  ], ox, oy);

  const lx = cx - 7;
  const rx = cx + 7;
  const rimY = oy;

  if (f === 0) {
    _bdPx(rx, rimY - 2, "~"); _bdPx(rx + 1, rimY - 3, "~"); _bdPx(rx + 2, rimY - 4, "=");
    _bdPx(rx + 1, rimY - 5, "~"); _bdPx(rx + 2, rimY - 7, "~");
    _bdPx(lx, rimY - 2, "~"); _bdPx(lx - 1, rimY - 3, "="); _bdPx(lx, rimY - 5, "~");
  } else if (f === 1) {
    _bdPx(rx, rimY - 1, "~"); _bdPx(rx + 1, rimY - 2, "~"); _bdPx(rx + 2, rimY - 3, "=");
    _bdPx(rx + 1, rimY - 4, "~"); _bdPx(rx, rimY - 5, "~"); _bdPx(rx + 1, rimY - 6, "*");
    _bdPx(rx + 2, rimY - 8, "~");
    _bdPx(lx - 1, rimY - 2, "~"); _bdPx(lx, rimY - 3, "="); _bdPx(lx - 1, rimY - 5, "~");
  } else if (f === 2) {
    _bdPx(rx, rimY - 1, "~"); _bdPx(rx + 1, rimY - 2, "="); _bdPx(rx + 2, rimY - 3, "~");
    _bdPx(rx + 1, rimY - 4, "~"); _bdPx(rx + 2, rimY - 6, "~"); _bdPx(rx + 2, rimY - 7, "*");
    _bdPx(lx, rimY - 1, "="); _bdPx(lx - 1, rimY - 2, "~"); _bdPx(lx, rimY - 4, "*");
    _bdPx(lx - 1, rimY - 5, "~");
  } else {
    _bdPx(rx, rimY - 2, "="); _bdPx(rx + 1, rimY - 3, "~"); _bdPx(rx, rimY - 4, "~");
    _bdPx(rx + 1, rimY - 5, "~"); _bdPx(rx + 2, rimY - 7, "~");
    _bdPx(lx, rimY - 3, "~"); _bdPx(lx - 1, rimY - 4, "~"); _bdPx(lx, rimY - 6, "=");
  }
}

function _bdMistakeBook(cx, oy, f) {
  const ox = cx - 8;
  _bdStamp([
    ".#######.#######.",
    "#=======#=======#",
    "#=~~~~~=#=======#",
    "#=~~~~==#=======#",
    "#=======#=======#",
    "########~########"
  ], ox, oy);

  const px = ox + 10;
  const py = oy + 1;
  if (f === 0) {
    _bdPx(px + 1, py, "#"); _bdPx(px + 3, py, "#");
    _bdPx(px + 2, py + 1, "#");
    _bdPx(px + 1, py + 2, "#"); _bdPx(px + 3, py + 2, "#");
  } else if (f === 1) {
    _bdPx(px + 1, py, "~"); _bdPx(px + 3, py, "~");
    _bdPx(px + 2, py + 1, "~");
    _bdPx(px + 1, py + 2, "#"); _bdPx(px + 3, py + 2, "~");
    _bdPx(px + 1, oy - 1, "~"); _bdPx(px + 4, oy - 2, "=");
  } else {
    _bdPx(px, py + 1, "*"); _bdPx(px + 1, py + 2, "*");
    _bdPx(px + 2, py + 3, "*"); _bdPx(px + 2, py + 2, "*");
    _bdPx(px + 3, py + 1, "*"); _bdPx(px + 4, py, "*");
    if (f === 2) { _bdPx(px - 1, oy - 2, "*"); _bdPx(px + 5, oy - 2, "*"); }
  }
}

function _bdTearCalendar(ox, oy, f) {
  _bdStamp([
    "..#.....#..",
    ".#########.",
    "#=========##",
    "###########",
    "#=========#",
    "#=========#",
    "#=========#",
    "#=========#",
    "#=========#",
    "###########"
  ], ox, oy);
  _bdRect(ox + 1, oy + 2, 9, 1, "#");
  _bdPx(ox + 2, oy + 2, "=");
  _bdPx(ox + 8, oy + 2, "=");

  if (f === 0) {
    _bdRect(ox + 2, oy + 5, 7, 1, "~");
    _bdRect(ox + 2, oy + 7, 5, 1, "~");
    _bdPx(ox + 1, oy + 8, "~"); _bdPx(ox + 2, oy + 8, "#");
  } else if (f === 1) {
    _bdPx(ox + 5, oy + 6, "~");
    _bdStamp(["..#####.", ".#=====#", "#=~~~==#", "#=====#.", "######.."], ox + 2, oy - 3);
  } else if (f === 2) {
    _bdStamp([".###.", "#=~=#", "###.."], ox + 10, oy - 5);
    _bdPx(ox + 9, oy - 1, "~");
    _bdStamp([".*.", "***", ".*."], ox + 4, oy + 5);
    _bdPx(ox + 5, oy - 2, "*");
  } else {
    _bdStamp([".*.", "***", ".*."], ox + 4, oy + 5);
  }
}

function _bdSearchBookAndGlass(cx, oy, f) {
  const ox = cx - 8;
  _bdStamp([
    ".#######.#######.",
    "#=======#=======#",
    "#=~~~~~=#=~~~~~=#",
    "#=~~~~==#=~~===~#",
    "#=======#=======#",
    "########~########"
  ], ox, oy);
  if (f < 2) _bdPx(ox + 12, oy + 3, "#");

  const gx = [ox + 1, ox + 5, ox + 9, ox + 9][f];
  const gy = [oy - 2, oy - 2, oy - 3, oy - 2][f];
  _bdPx(gx + 6, gy + 5, "#"); _bdPx(gx + 7, gy + 6, "#");
  _bdStamp(["..###..", ".#===#.", "#=====#", "#=====#", ".#===#.", "..###.."], gx, gy);

  if (f === 0 || f === 1) {
    _bdRect(gx + 2, gy + 2, 3, 1, "~");
    _bdRect(gx + 2, gy + 3, 2, 1, "~");
    _bdPx(gx + 2, gy + 1, "=");
  } else {
    const ix = gx + 2, iy = gy + 1;
    _bdPx(ix, iy, "#"); _bdPx(ix + 2, iy, "#");
    _bdPx(ix + 1, iy + 1, "#");
    _bdPx(ix, iy + 2, "#"); _bdPx(ix + 2, iy + 2, "#");
    if (f === 2) { _bdPx(gx + 1, gy + 2, "*"); _bdPx(gx + 5, gy + 2, "*"); }
  }
  _bdStamp(["###", "#=#", "###"], gx + 7, gy + 4);
}

function _bdFlashcardDeck(ox, oy, f) {
  _bdStamp([".######.", "#======#", "########", "#=~~~~=#", "########"], ox, oy);
  _bdPx(ox + 2, oy + 1, "~"); _bdPx(ox + 3, oy + 1, "~");
  if (f === 2) _bdPx(ox + 5, oy + 1, "#");
}

function _bdHeldFlashcard(cx, oy, f) {
  if (f === 1) {
    _bdStamp([".###.", "#===#", "#=~=#", "#=~=#", "#===#", ".###."], cx - 2, oy - 2);
    _bdStamp(["##", "#=", "##"], cx - 5, oy);
    _bdStamp(["##", "=#", "##"], cx + 4, oy);
    _bdPx(cx - 4, oy - 2, "~"); _bdPx(cx + 4, oy - 2, "~");
    return;
  }
  const lifted = f === 2 ? -1 : 0;
  const revealed = f >= 2;
  _bdStamp(revealed ? [
    ".#########.", "#=========#", "#==#####==#", "#===~~~===#", "#=========#", ".#########."
  ] : [
    ".#########.", "#=========#", "#==~~=~~==#", "#===~~~===#", "#=========#", ".#########."
  ], cx - 5, oy + lifted);
  _bdStamp(["##", "#=", "##"], cx - 7, oy + 1 + lifted);
  _bdStamp(["##", "=#", "##"], cx + 6, oy + 1 + lifted);
}

/* Approved v2.3.1 prop: 7x9 1-bit Timed Exam Hourglass */
function _bdDeskHourglass(ox, oy, f) {
  _bdStamp([
    "#######",
    ".#===#.",
    ".#===#.",
    "..#=#..",
    "..#=#..",
    ".#===#.",
    ".#===#.",
    ".#===#.",
    "#######"
  ], ox, oy);

  if (f === 0) {
    _bdRect(ox + 2, oy + 1, 3, 2, "*");
    _bdPx(ox + 3, oy + 3, "*");
    _bdPx(ox + 3, oy + 7, "*");
  } else if (f === 1) {
    _bdRect(ox + 2, oy + 2, 3, 1, "*");
    _bdPx(ox + 3, oy + 3, "*");
    _bdPx(ox + 3, oy + 4, "*");
    _bdPx(ox + 3, oy + 5, "*");
    _bdRect(ox + 2, oy + 7, 3, 1, "*");
  } else if (f === 2) {
    _bdPx(ox + 3, oy + 2, "*");
    _bdPx(ox + 3, oy + 4, "*");
    _bdPx(ox + 3, oy + 5, "*");
    _bdPx(ox + 3, oy + 6, "*");
    _bdRect(ox + 2, oy + 7, 3, 1, "*");
  } else {
    _bdPx(ox + 3, oy + 3, "*");
    _bdRect(ox + 2, oy + 6, 3, 2, "*");
    _bdPx(ox + 7, oy + 3, "*");
  }
}

/* Approved v2.3.1 prop: 11x5 White Exam Sheet with Dark Outline & Progressive Ink */
function _bdExamPaper(ox, oy, f) {
  _bdStamp([
    "iiiiiiiiiii",
    "iwwwwwwwwwi",
    "iwwwwwwwwwi",
    "iwwwwwwwwwi",
    "iiiiiiiiiii"
  ], ox, oy);

  if (f === 0) {
    _bdPx(ox + 2, oy + 1, "i");
  } else {
    _bdPx(ox + 2, oy + 1, "i");
    _bdPx(ox + 3, oy + 1, "i");
    _bdPx(ox + 5, oy + 1, "i");
    _bdPx(ox + 6, oy + 1, "i");
    if (f >= 2) {
      _bdPx(ox + 7, oy + 1, "i");
      _bdPx(ox + 8, oy + 1, "i");
    }
  }

  if (f === 2) {
    _bdPx(ox + 2, oy + 3, "i");
    _bdPx(ox + 3, oy + 3, "i");
    _bdPx(ox + 4, oy + 3, "i");
  } else if (f === 3) {
    _bdPx(ox + 2, oy + 3, "i");
    _bdPx(ox + 3, oy + 3, "i");
    _bdPx(ox + 4, oy + 3, "i");
    _bdPx(ox + 6, oy + 3, "i");
    _bdPx(ox + 7, oy + 3, "i");
  }
}

/* Approved v2.3.1 prop: Gradis Blue Pen held at a clean writing angle */
function _bdExamPenAndHand(tipX, tipY) {
  _bdStamp(["###", "#=#", "###"], tipX + 2, tipY - 1);
  _bdPx(tipX,     tipY,     "i");
  _bdPx(tipX + 1, tipY - 1, "p");
  _bdPx(tipX + 2, tipY - 1, "p");
  _bdPx(tipX + 3, tipY - 2, "p");
  _bdPx(tipX + 4, tipY - 2, "p");
  _bdPx(tipX + 5, tipY - 3, "*");
}

/* ---------- v2.2.4 Expandable Full Room (112x40) Props & Evolving Trophy Shelf ---------- */

function _bdWallClock(ox, oy, f) {
  _bdStamp([
    "..###..",
    ".#===#.",
    "#=====#",
    "#==#==#",
    "#=====#",
    ".#===#.",
    "..###.."
  ], ox, oy);
  _bdPx(ox + 3, oy + 1, "*");
  if (f === 0) _bdPx(ox + 3, oy + 2, "#");
  else if (f === 1) _bdPx(ox + 4, oy + 3, "#");
  else if (f === 2) _bdPx(ox + 3, oy + 4, "#");
  else _bdPx(ox + 2, oy + 3, "#");
}

function _bdShelfPlank(ox, oy, width, bracketXs) {
  _bdRect(ox, oy, width, 1, "#");
  _bdPx(ox, oy + 1, "#");
  _bdRect(ox + 1, oy + 1, width - 2, 1, "=");
  _bdPx(ox + width - 1, oy + 1, "#");
  _bdRect(ox + 1, oy + 2, width - 2, 1, "~");
  for (let i = 0; i < bracketXs.length; i++) {
    const bx = bracketXs[i];
    _bdPx(bx, oy + 1, "#");
    _bdPx(bx, oy + 2, "#");
  }
}

/* Evolving Trophy Shelf (0 -> 6 exact 9x8 Celebrating Trophies) */
function _bdEvolvingTrophyShelf(count, f) {
  const n = Math.max(0, Math.min(6, Number(count) || 0));
  if (n <= 0) return;

  if (n === 1) {
    _bdShelfPlank(88, 11, 13, [90, 98]);
    _bdDeskTrophy(90, 3, f);
  } else if (n === 2) {
    _bdShelfPlank(83, 11, 23, [85, 103]);
    _bdDeskTrophy(85, 3, f);
    _bdDeskTrophy(95, 3, (f + 2) % 4);
  } else {
    _bdShelfPlank(79, 11, 31, [81, 94, 107]);
    _bdDeskTrophy(80, 3, f);
    _bdDeskTrophy(90, 3, (f + 1) % 4);
    _bdDeskTrophy(100, 3, (f + 2) % 4);
  }

  if (n === 4) {
    _bdShelfPlank(88, 24, 13, [90, 98]);
    _bdDeskTrophy(90, 16, (f + 3) % 4);
  } else if (n === 5) {
    _bdShelfPlank(83, 24, 23, [85, 103]);
    _bdDeskTrophy(85, 16, (f + 3) % 4);
    _bdDeskTrophy(95, 16, (f + 1) % 4);
  } else if (n >= 6) {
    _bdShelfPlank(79, 24, 31, [81, 94, 107]);
    _bdDeskTrophy(80, 16, (f + 3) % 4);
    _bdDeskTrophy(90, 16, f);
    _bdDeskTrophy(100, 16, (f + 1) % 4);
  }
}

function _bdSleepingCat(ox, oy, f, purr) {
  const breathe = purr || f === 1 || f === 2;
  _bdRect(ox - 1, oy + 4, 10, 1, "~");
  _bdStamp(breathe ? [
    ".#.#....",
    "#===###.",
    "#=~====#",
    ".######."
  ] : [
    "........",
    ".#.#.##.",
    "#=~====#",
    ".######."
  ], ox, oy + 1);

  if (f === 0 || f === 2) _bdPx(ox + 7, oy + 2, "#");
  else if (f === 1) _bdPx(ox + 7, oy + 1, "#");
  else _bdPx(ox + 6, oy + 1, "#");

  if (purr) {
    const hy = oy - 4 - (f % 2);
    _bdStamp([
      ".*.*.",
      "*****",
      ".***.",
      "..*.."
    ], ox + 1, hy);
  } else if (f === 2) {
    _bdPx(ox + 2, oy, "*");
  }
}

function _bdExpandedRoomProps(f, unlocked, trophies, purr, rain) {
  const set = new Set(unlocked || []);
  _bdOx = 0;

  /* Full room floor spanning x=2..109 */
  _bdRect(2, 36, 108, 1, "#");
  for (let x = 4; x <= 107; x++) {
    if (x % 2 === 0) _bdPx(x, 37, "~");
  }

  if (set.has("window")) {
    const h = new Date().getHours();
    const isNight = h >= 19 || h < 6;
    if (rain) {
      const rFrames = [
        ["..#####..", ".#p===p#.", "#===p===#", "#p====p=#", "#===p===#", "#p=#==p=#", "#=###=#=#", "#########"],
        ["..#####..", ".#==p==#.", "#p====p=#", "#===p===#", "#p====p=#", "#==#p===#", "#=###=#=#", "#########"],
        ["..#####..", ".#===p=#.", "#=p====p#", "#====p==#", "#=p====p#", "#==#==p=#", "#=###=#=#", "#########"],
        ["..#####..", ".#=p===#.", "#====p==#", "#=p====p#", "#====p==#", "#p=#====#", "#=###=#=#", "#########"]
      ];
      _bdStamp(rFrames[f % 4], 4, 3);
    } else {
      _bdStamp(isNight ? [
        "..#####..", ".#.#*#.#.", "#.#.#.#.#", "#..#.#..#",
        "#=======#", "#==#====#", "#=###=#=#", "#########"
      ] : [
        "..#####..", ".#=====#.", "#=======#", "#==~~~==#",
        "#=======#", "#==#====#", "#=###=#=#", "#########"
      ], 4, 3);
    }
  }

  if (set.has("poster")) {
    _bdStamp(["######", "#====#", "#=**=#", "#====#", "######"], 15, 4);
  }

  if (set.has("clock")) {
    _bdWallClock(23, 4, f);
  }

  if (set.has("books2")) {
    _bdStamp([".#####.", "#=====#", "#######", "#=~~~~#", "#######"], 5, 31);
    _bdStamp(["#######", "#=~~~~#", "#######"], 83, 33);
  } else if (set.has("books1")) {
    _bdStamp(["#######", "#=~~~~#", "#######"], 5, 33);
  }

  if (set.has("cat")) {
    _bdSleepingCat(17, 31, f, purr);
  }

  if (set.has("plant")) {
    _bdStamp(["..#.#..", ".##.##.", "..###..", ".#####.", ".#===#.", "..###..", "..###.."], 99, 29);
  }

  _bdEvolvingTrophyShelf(trophies, f);
}

/* ---------- Buddy Character Primitives ---------- */

function _bdTorso(cx, topY, shape) {
  const torso = shape === "squash" ? [
    ".#########.", "#=========#", "#=========#", "#=========#", "#=========#", "#=========#"
  ] : [
    ".#######.", "#=======#", "#=======#", "#=======#", "#=======#", "#=======#"
  ];
  _bdStamp(torso, Math.round(cx - torso[0].length / 2), topY);
}

function _bdHead(cx, topY, shape, eyeStyle, gazeX, eyeDipY, blush, mouth) {
  const grid = shape === "squash" ? [
    "..###########..", ".#===========#.", "#=============#", "#=============#",
    "#=============#", "#=============#", "#=============#", ".#===========#.", "..###########.."
  ] : [
    "..#########..", ".#=========#.", "#===========#", "#===========#", "#===========#",
    "#===========#", "#===========#", "#===========#", ".#=========#.", "..#########.."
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
  _bdPx(cx + 7, by - 1 + wave, "*"); _bdPx(cx + 8, by - 1 + wave, "#");
  _bdPx(cx + 7, by + 1, "*"); _bdPx(cx + 8, by + 2 - wave, "#");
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
    "..###.....###..", ".#===#####===#.", "#=#=========#=#",
    "#=#===~~~===#=#", ".##==#####==##.", "..###.....###.."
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
    ".#####...#####.", "#=====#.#=====#", "#=~~~==#==~~~=#", "#=====###=====#", "#######~#######"
  ], ox, oy);
  _bdPx(cx + (f === 3 ? 1 : 0), oy + 4, "*");
  _bdPx(cx + (f === 3 ? 1 : 0), oy + 5, "*");
  if (f === 0) {
    _bdPx(ox + 1, oy - 1, "#"); _bdPx(ox + 2, oy - 1, "=");
  } else if (f === 1) {
    _bdStamp([".##...", "#==#..", "#===#.", ".#===#", "..####"], cx - 5, oy - 2);
  } else if (f === 2) {
    _bdStamp(["..##", ".#=#", "#==#", "#==#", "#=#.", "##.."], cx - 1, oy - 3);
  } else if (f === 3) {
    _bdStamp(["...##.", "..#==#", ".#===#", "#===#.", "####.."], cx, oy - 2);
  }
}

/* ---------- 13 Core Table Scene Composers (Compact 64x40 or Expanded 112x40) ---------- */

function _bdComposeFrame(scene, f, unlocked, trophies, expanded, lampOverride, purr, rain) {
  const isExp = !!expanded;
  _bdClear(isExp ? BD_FULL_W : BD_COMPACT_W);

  if (isExp) {
    _bdExpandedRoomProps(f, unlocked, trophies, purr, rain);
    _bdOx = 24;
  } else {
    _bdOx = 0;
  }
  const cx = 32;

  if (scene === "playing") {
    const lTap = f === 0, rTap = f === 2;
    const bx = cx + (f === 2 ? 1 : 0);
    const ctrlY = (lTap || rTap) ? 20 : 21;
    _bdFloorAndChair(cx, f === 1, f === 3);
    _bdTorso(bx, 20, "normal");
    _bdHead(bx, 10, "normal", "normal", 1, f === 3 ? 1 : 0, false, null);
    _bdHairTuft(bx, 10, f === 3 ? "up" : "normal");
    _bdDeskTable();
    _bdDeskLamp(false, f, lampOverride);
    _bdMiniTv(42, 17, f);
    _bdRect(bx + 5, 25, 42 - (bx + 5), 1, "#");
    _bdTableController(bx, ctrlY, lTap, rTap);
    return;
  }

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
    _bdDeskLamp(true, f, lampOverride);
    _bdDeskMug(44, 21, f);
    _bdStamp([".####..####.", "#~~~~##~~~~#", "############"], cx - 6, 23);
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

  if (scene === "reading") {
    const headDip = f === 2 ? 1 : 0;
    const eyeDip = (f === 1 || f === 2) ? 1 : 0;
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, false, f === 2);
    _bdTorso(cx, 20, "normal");
    _bdHead(cx, 10 + headDip, "normal", "normal", 0, eyeDip, false, null);
    _bdHairTuft(cx, 10 + headDip, tuftMode);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdDeskMug(44, 21, f);
    _bdOpenBook(cx, 21, f);
    _bdStamp(["##", "#=", "##"], cx - 8, 23);
    _bdStamp(["##", "=#", "##"], cx + 7, 23);
    return;
  }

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
    _bdDeskLamp(true, f, lampOverride);
    _bdDeskStopwatch(44, 18, f);
    _bdStamp([".#####..#####.", "#=~~~=##=~~~=#", "#=====##=====#", "##############"], cx - 7, 22);
    _bdStamp(["##", "#=", "##"], cx - 8, 23);
    const jotX = [0, 2, 1, -1][f];
    const jotY = f === 1 ? -1 : 0;
    _bdStamp(["###", "#=#", "###"], cx + 3 + jotX, 22 + jotY);
    _bdPx(cx + 2 + jotX, 21 + jotY, "*");
    if (f === 1 || f === 3) { _bdPx(cx + 7, 20, "*"); _bdPx(cx - 9, 20, "~"); }
    return;
  }

  if (scene === "declic") {
    const lift = f === 1 ? -1 : (f === 3 ? 1 : 0);
    const headY = 10 + lift;
    const eyeStyle = f === 1 ? "wide" : (f === 2 ? "happy" : "normal");
    const gazeX = f === 0 ? 1 : 0;
    const mouth = f === 1 ? "o" : (f >= 2 ? "smile" : null);
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, false, f === 1);
    _bdTorso(cx, 20 + (f === 1 ? -1 : 0), "normal");
    _bdStamp([".#.", "###", "#=#", "#=#", "###"], cx + 6, 16 + (f === 1 ? -1 : 0));
    _bdPx(cx + 5, 20, "#");
    _bdHead(cx, headY, "normal", eyeStyle, gazeX, 0, f >= 2, mouth);
    _bdHairTuft(cx, headY, tuftMode);
    _bdDeclicBulb(43, 4, f);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdDeskMug(46, 21, f);
    _bdStamp([".##########.", "#==*====~~=#", "#====~~~~~=#", "############"], cx - 7, 22);
    _bdStamp(["##", "#=", "##"], cx - 9, 23);
    return;
  }

  if (scene === "celebrating") {
    const bounce = f === 1 ? -1 : (f === 2 ? -2 : 0);
    const isSquash = f === 0 || f === 3;
    const headY = 10 + bounce + (isSquash ? 1 : 0);
    const tuftMode = f === 2 ? "up" : (isSquash ? "flat" : "normal");
    _bdFloorAndChair(cx, f === 1, f === 2);
    _bdTorso(cx, 20 + bounce + (isSquash ? 1 : 0), isSquash ? "squash" : "normal");
    const armY = isSquash ? 17 : (13 + bounce);
    _bdStamp(isSquash ? ["###", "#=#", ".##"] : ["##.", "#=#", "#=#", ".##"], cx - 9, armY);
    _bdStamp(isSquash ? ["###", "#=#", "##."] : [".##", "#=#", "#=#", "##."], cx + 7, armY);
    _bdHead(cx, headY, isSquash ? "squash" : "normal", "happy", 0, bounce < 0 ? -1 : 0, true, "smile");
    _bdHairTuft(cx, headY, tuftMode);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdDeskTrophy(42, 18, f);
    _bdStamp([".####..####.", "#~*~###~~~~#", "############"], cx - 6, 23);
    if (f === 1 || f === 2) {
      const sy = f === 1 ? 6 : 4;
      _bdStamp([".*.", "***", ".*."], 20, sy);
      _bdStamp([".*.", "***", ".*."], 41, sy + 1);
    }
    _bdPx(25, 4 + f, "*"); _bdPx(38, 3 + f, "#");
    _bdPx(29, 2 + ((f + 2) % 4), "~"); _bdPx(47, 7 + ((f + 1) % 4), "*");
    _bdPx(17, 6 + ((f + 3) % 4), "#");
    return;
  }

  if (scene === "teabreak") {
    const sip = f === 2;
    const liftMug = f === 1 ? -1 : (sip ? -2 : 0);
    const headDip = (f === 1 || sip) ? 1 : 0;
    const eyeStyle = sip ? "closed" : (f === 1 || f === 3 ? "happy" : "normal");
    const mouth = sip ? null : "smile";
    const tuftMode = f === 1 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, false, false);
    _bdTorso(cx, 20, sip ? "squash" : "normal");
    _bdHead(cx, 10 + headDip, "normal", eyeStyle, 0, 0, f >= 1, mouth);
    _bdHairTuft(cx, 10 + headDip, tuftMode);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdClosedBooks(42, 21);
    if (f === 1 || f === 3) _bdPx(49, 19, "*");
    _bdRect(cx - 2, 25, 5, 1, "~");
    _bdHeldTeaMug(cx, 20 + liftMug, f);
    return;
  }

  if (scene === "reviewing") {
    const headDip = (f === 1 || f === 3) ? 1 : 0;
    const eyeStyle = f === 1 ? "intense" : (f === 2 ? "happy" : "normal");
    const gazeX = (f === 0 || f === 1) ? 1 : 0;
    const eyeDip = (f === 0 || f === 1) ? 1 : 0;
    const mouth = f >= 2 ? "smile" : null;
    const tuftMode = f === 1 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, false, f === 2);
    _bdTorso(cx, 20, f === 3 ? "squash" : "normal");
    _bdHead(cx, 9 + headDip, "normal", eyeStyle, gazeX, eyeDip, f === 2, mouth);
    _bdHairTuft(cx, 9 + headDip, tuftMode);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdClosedBooks(44, 21);
    _bdMistakeBook(cx, 20, f);
    _bdStamp(["##", "#=", "##"], cx - 10, 22);
    if (f === 0) { _bdStamp(["###", "#=#", "###"], cx + 9, 21); _bdPx(cx + 8, 22, "#"); }
    else if (f === 1) { _bdStamp(["###", "#=#", "###"], cx + 6, 20); _bdPx(cx + 5, 22, "*"); }
    else if (f === 2) { _bdStamp(["###", "#=#", "###"], cx + 8, 19); _bdPx(cx + 7, 21, "*"); }
    else _bdStamp(["##", "=#", "##"], cx + 9, 22);
    return;
  }

  if (scene === "planning") {
    const headDip = f === 3 ? 1 : 0;
    const eyeStyle = f === 2 ? "happy" : "normal";
    const gazeX = (f === 0 || f === 1) ? 1 : 0;
    const mouth = f >= 2 ? "smile" : null;
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, false, f === 2);
    _bdTorso(cx, 20, f === 3 ? "squash" : "normal");
    _bdHead(cx, 10 + headDip, "normal", eyeStyle, gazeX, 0, f === 2, mouth);
    _bdHairTuft(cx, 10 + headDip, tuftMode);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdTearCalendar(41, 16, f);
    if (f === 0) _bdStamp(["####", "#==#", "####"], cx + 5, 21);
    else if (f === 1) _bdStamp(["..###", ".#==#", "#==#.", "###.."], cx + 5, 16);
    else if (f === 2) _bdStamp(["###", "#=#", "###"], cx + 5, 21);
    else _bdStamp(["###", "#=#", "###"], cx + 4, 22);
    _bdStamp([".########.", "#=~=~~~~=#", "#=~=~~~~=#", "##########"], cx - 7, 22);
    _bdPx(cx - 5, 23, "*"); _bdPx(cx - 5, 24, f >= 2 ? "*" : "~");
    _bdStamp(["##", "#=", "##"], cx - 9, 23);
    return;
  }

  if (scene === "searching") {
    const headDip = (f === 1 || f === 3) ? 1 : 0;
    const gazeX = f === 0 ? -1 : (f >= 2 ? 1 : 0);
    const eyeDip = f === 2 ? 0 : 1;
    const eyeStyle = f === 2 ? "wide" : (f === 3 ? "intense" : "normal");
    const mouth = f === 2 ? "o" : null;
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, f === 0, f === 2);
    _bdTorso(cx, 20, f === 3 ? "squash" : "normal");
    _bdHead(cx, 9 + headDip, "normal", eyeStyle, gazeX, eyeDip, false, mouth);
    _bdHairTuft(cx, 9 + headDip, tuftMode);
    if (f === 0 || f === 1) _bdStamp([".##.", "#..#", "..#.", "....", "..#."], 41, f === 0 ? 5 : 4);
    else if (f === 2) { _bdRect(42, 4, 2, 3, "*"); _bdRect(42, 8, 2, 1, "*"); }
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdClosedBooks(45, 21);
    _bdStamp(["##", "#=", "##"], cx - 10, 22);
    _bdSearchBookAndGlass(cx, 20, f);
    return;
  }

  if (scene === "flashcards") {
    const headDip = f === 3 ? 1 : 0;
    const eyeDip = f === 0 ? 1 : 0;
    const eyeStyle = f === 2 ? "happy" : "normal";
    const mouth = f >= 2 ? "smile" : null;
    const tuftMode = f === 2 ? "up" : (f === 3 ? "flat" : "normal");
    _bdFloorAndChair(cx, f === 1, f === 2);
    _bdTorso(cx, 20, f === 3 ? "squash" : "normal");
    _bdHead(cx, 10 + headDip, "normal", eyeStyle, 0, eyeDip, f === 2, mouth);
    _bdHairTuft(cx, 10 + headDip, tuftMode);
    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdFlashcardDeck(44, 21, f);
    _bdHeldFlashcard(cx, 20, f);
    return;
  }

  /* 13. EXAM MODE (Approved v2.3.1: Outlined white sheet + progressive dark ink + Gradis Blue pen + hourglass) */
  if (scene === "exammode") {
    const checkingClock = f === 3;
    const headDip = f === 2 ? 1 : 0;
    const gazeX = f === 0 ? -1 : (checkingClock ? 1 : 0);
    const eyeDip = checkingClock ? 0 : 1;
    const eyeStyle = checkingClock ? "normal" : "intense";
    const tuftMode = f === 2 ? "up" : (checkingClock ? "flat" : "normal");

    _bdFloorAndChair(cx, false, false);
    _bdTorso(cx, 20, f === 2 ? "squash" : "normal");
    _bdHead(cx, 10 + headDip, "normal", eyeStyle, gazeX, eyeDip, false, null);
    _bdHairTuft(cx, 10 + headDip, tuftMode);

    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);
    _bdDeskHourglass(44, 17, f);

    _bdExamPaper(26, 21, f);
    _bdStamp(["##", "#=", "##"], 24, 23);

    const tipCoords = [[29, 22], [33, 22], [31, 24], [37, 21]][f];
    _bdExamPenAndHand(tipCoords[0], tipCoords[1]);
    return;
  }

  /* CODER BUDDY (Behind desktop monitor & keyboard, glowing lamp, steaming mug, floating code lines) */
  if (scene === "coder") {
    const typing = f === 1 || f === 3;
    const headBob = f === 2 ? 1 : 0;
    const gazeX = -1;
    const eyeStyle = f === 3 ? "happy" : "normal";
    const tuftMode = f === 1 ? "up" : (f === 2 ? "flat" : "normal");

    _bdFloorAndChair(cx + 5, f === 0, f === 2);
    _bdTorso(cx + 5, 20 + headBob, f === 2 ? "squash" : "normal");
    _bdHead(cx + 5, 10 + headBob, "normal", eyeStyle, gazeX, 0, f >= 2, "smile");
    _bdHairTuft(cx + 5, 10 + headBob, tuftMode);

    _bdDeskTable();
    _bdDeskLamp(true, f, lampOverride);

    /* Desktop Monitor on left-center of desk */
    _bdRect(18, 13, 15, 10, "#");
    _bdRect(19, 14, 13, 8, "~");
    _bdRect(20, 15, 11, 6, "=");
    /* Monitor stand */
    _bdRect(24, 23, 3, 3, "#");
    _bdRect(22, 25, 7, 1, "#");

    /* Keyboard in front of Buddy */
    _bdRect(33, 25, 11, 2, "#");
    for (let kx = 34; kx <= 42; kx += 2) _bdPx(kx, 25, "=");

    /* Animated typing hands */
    const lhY = typing ? 23 : 24;
    const rhY = typing ? 24 : 23;
    _bdRect(34, lhY, 3, 2, "#"); _bdPx(35, lhY, "=");
    _bdRect(39, rhY, 3, 2, "#"); _bdPx(40, rhY, "=");

    /* Steaming mug on right */
    _bdRect(46, 21, 5, 5, "#");
    _bdRect(47, 22, 3, 3, "=");
    _bdPx(51, 22, "#"); _bdPx(51, 24, "#"); _bdPx(52, 23, "#");
    const stOff = f % 2;
    _bdPx(47, 19 - stOff, "~");
    _bdPx(49, 18 - (1 - stOff), "~");

    /* Floating blue & yellow code lines + pixel sparkles above monitor */
    const shift = f % 2;
    _bdRect(21 + shift, 5, 5, 1, "p");
    _bdRect(20, 7, 8, 1, "p");
    _bdRect(22, 9, 4, 1, "*");
    _bdRect(27, 9, 3, 1, "p");
    _bdRect(21, 11, 6, 1, "*");
    _bdPx(16, 7 + shift, "*");
    _bdPx(15, 8 + shift, "*"); _bdPx(17, 8 + shift, "*");
    _bdPx(16, 9 + shift, "*");
    _bdPx(31, 4 + (1 - shift), "p");
    _bdPx(30, 5 + (1 - shift), "p"); _bdPx(32, 5 + (1 - shift), "p");
    return;
  }

  /* SLEEPING */
  const inhale = f === 1 || f === 2;
  const exhale = f === 3;
  const headY = inhale ? 14 : 15;
  const shape = exhale ? "squash" : "normal";
  const tuftMode = f === 1 ? "flat" : (f === 3 ? "up" : "normal");
  _bdFloorAndChair(cx, false, false);
  _bdTorso(cx, 21, "squash");
  _bdDeskTable();
  _bdDeskLamp(false, f, lampOverride);
  _bdClosedBooks(43, 21);
  _bdStamp([".##############.", "#======##======#", "################"], cx - 8, 23);
  _bdHead(cx, headY, shape, "closed", 0, 1, false, inhale ? "snore" : null);
  _bdHairTuft(cx, headY, tuftMode);
  if (f === 1 || f === 2) _bdStamp(["###", "..#", ".#.", "###"], 40, f === 1 ? 11 : 9);
  else if (f === 3) _bdStamp(["****", "..*.", ".*..", "****"], 42, 6);
}

function _bdBufferToRects() {
  let out = "";
  for (let y = 0; y < BD_H; y++) {
    let x = 0;
    const rowOff = y * _bdW;
    while (x < _bdW) {
      const t = _bdBuf[rowOff + x];
      if (!t) { x++; continue; }
      let len = 1;
      while (x + len < _bdW && _bdBuf[rowOff + x + len] === t) len++;
      const cls =
        t === "=" ? "bd-px f" :
        t === "*" ? "bd-px y" :
        t === "~" ? "bd-px s" :
        t === "w" ? "bd-px w" :
        t === "i" ? "bd-px i" :
        t === "p" ? "bd-px p" : "bd-px";
      out += `<rect class="${cls}" x="${x}" y="${y}" width="${len}" height="1"/>`;
      x += len;
    }
  }
  return out;
}

function _bdSceneFor(state) {
  if (state === "distracted" || state === "playing") return "playing";
  if (state === "reviewing" || state === "mistakes") return "reviewing";
  if (state === "planning" || state === "planner" || state === "mixed") return "planning";
  if (state === "searching" || state === "search") return "searching";
  if (state === "flashcards" || state === "flash") return "flashcards";
  if (state === "coder" || state === "coding") return "coder";
  if (state === "exammode" || state === "exam" || state === "mock") return "exammode";
  if (state === "sprinting" || state === "sprint") return "sprinting";
  if (state === "declic") return "declic";
  if (state === "celebrating" || state === "celebrate") return "celebrating";
  if (state === "teabreak" || state === "tea") return "teabreak";
  if (state === "studying" || state === "reading") return "reading";
  if (state === "cheer") return "cheer";
  if (state === "awake" || state === "encourage" || state === "encouraging") return "encouraging";
  return "sleeping";
}

function buddySvg(state, opts) {
  const mini = !!(opts && opts.mini);
  const expanded = !mini && !!(opts && opts.expanded);
  const scene = _bdSceneFor(state);
  const unlocked = expanded && opts && Array.isArray(opts.props) ? opts.props : [];
  const trophies = expanded ? Math.max(0, Math.min(6, Number(opts && opts.trophies) || 0)) : 0;
  const lampOv = (opts && "lamp" in opts) ? opts.lamp : loadBuddy().lamp;
  const purr = expanded && !!(opts && opts.purr);
  const rain = expanded && !!(opts && opts.rain);
  const hourBucket = (expanded && unlocked.includes("window"))
    ? (rain ? "r" : (new Date().getHours() >= 19 || new Date().getHours() < 6 ? "n" : "d"))
    : "";
  const lampKey = lampOv === true ? "1" : lampOv === false ? "0" : "a";
  const cacheKey = `${scene}|${mini ? "m" : (expanded ? "r" : "w")}|${trophies}|${lampKey}|${unlocked.slice().sort().join(",")}|${hourBucket}${purr ? "|p" : ""}`;

  if (_bdSvgCache.has(cacheKey)) return _bdSvgCache.get(cacheKey);

  let groups = "";
  for (let f = 0; f < 4; f++) {
    _bdComposeFrame(scene, f, unlocked, trophies, expanded, lampOv, purr, rain);
    groups += `<g class="bd-fr bd-f${f + 1}">${_bdBufferToRects()}</g>`;
  }

  let vb = expanded ? "0 0 112 40" : "0 0 64 40";
  if (mini) {
    vb = scene === "declic"
      ? "20 2 32 23"
      : (scene === "planning" || scene === "exammode")
        ? "20 4 32 23"
      : scene === "sprinting"
        ? "21 5 32 23"
          : (scene === "reviewing" || scene === "searching" || scene === "flashcards")
            ? "16 4 32 23"
            : "16 5 32 23";
  }

  const speedCls =
    scene === "sleeping" ? " slow" :
    scene === "teabreak" ? " calm" :
    scene === "sprinting" ? " sprint" :
    (scene === "playing" || scene === "celebrating") ? " fast" : "";
  const modeCls = mini ? " mini" : (expanded ? " room" : " wide");
  const cls = `bd-svg anim4${speedCls}${modeCls}`;

  const svg = `<svg class="${cls}" viewBox="${vb}" shape-rendering="crispEdges" aria-hidden="true">${groups}</svg>`;
  _bdSvgCache.set(cacheKey, svg);
  return svg;
}

/* ---------- Buddy Persistence, Trophies, Room Unlocks & Dialogue (v2.2.4b) ---------- */

const BD_ROOM_ITEMS = [
  { id: "books1", name: "Desk Book Stack",   goal: "Finish 1 quiz, study session, or wake Buddy up" },
  { id: "plant",  name: "Potted Floor Plant", goal: "Finish 3 quizzes or complete 1 full chapter" },
  { id: "window", name: "Day / Night Window", goal: "Finish 6 quizzes, a 3-day streak, or 1 chapter" },
  { id: "books2", name: "Tall Book Tower",    goal: "Finish 10 quizzes or complete 2 chapters" },
  { id: "poster", name: "Star Wall Poster",   goal: "Reach a 5-day streak or complete 2 chapters" },
  { id: "clock",  name: "Ticking Wall Clock", goal: "Complete 1 Focus Timer session or 15 quizzes" },
  { id: "cat",    name: "Cozy Sleeping Cat",  goal: "Complete 3 Focus sessions, earn 3 trophies, or 7-day streak" },
  { id: "coder",  name: "Coder Buddy",        goal: "Complete 1 full Algorithms lesson" }
];

const BD_TROPHY_MILESTONES = [
  "Score A or A* (75%+) on any Exam",
  "Score 100% flawless (or 3× A/A* Exams)",
  "Complete 1 full chapter",
  "Reach a 3-day study streak",
  "Finish 10 quizzes or 1 Focus session",
  "Complete 2 chapters or 5-day streak"
];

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
  ],
  reviewing: [
    "Finished reviewing my book - time to tackle back my mistakes!",
    "Book reviewed! Let's turn those old ✗ marks into ✓ together."
  ],
  planning: [
    "Exam countdown is ticking—one quick session today keeps us right on track!",
    "Calendar marked! Knock out today's goal and we can relax."
  ],
  searching: [
    "Scanning my notes to find those sneaky mistakes!",
    "Found where we slipped up—ready to tackle them?"
  ]
};

const BD_QUIZ_LINES = {
  studying: [
    "Reading right beside you. One question at a time.",
    "Desk lamp on - we've got this."
  ],
  exammode: [
    "Quiet focus. Take your time and trust your preparation.",
    "Exam mode on. One question at a time - you’ve got this."
  ],
  sprinting: [
    "Headband on! 2-minute sprint - let's fly!",
    "Short burst, zero pressure - you've got this!"
  ],
  reviewing: [
    "Finished reviewing my book - let's fix these mistakes!",
    "One mistake fixed at a time - we've got this!"
  ],
  planning: [
    "Mixed chapters—just like the real exam! Steady pace.",
    "Jumping across topics builds real recall. Let's go!"
  ],
  searching: [
    "Hmm... let's inspect this past mistake carefully!",
    "Spotted a tricky one—take your time and nail it!"
  ],
  flashcards: [
    "60 seconds free? Let's flip a few quick flashcards!",
    "Say the answer in your head first, then tap to flip!"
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
let _bdCatPurr = false;
let _bdCatTimer = null;
let _bdQuiz = { mood: "studying", streak: 0, missRun: 0, sprint: false, mistakes: false, mixed: false, exam: false, mock: false, declicReady: false, msg: BD_QUIZ_LINES.studying[0], seq: 0 };
let _bdFocus = { mins: 25, breakMins: 5, left: 25 * 60, running: false, done: false, phase: "study", autoBreak: true, round: 1, subj: "" };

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
        focus: Number(raw.focus) || 0,
        trophies: Math.max(0, Math.min(6, Number(raw.trophies) || 0)),
        lamp: raw.lamp === true ? true : raw.lamp === false ? false : null,
        expanded: !!raw.expanded,
        rain: !!raw.rain,
        coderJustUnlocked: !!raw.coderJustUnlocked,
        coderMode: raw.coderMode === false ? false : true,
        unlocked: Array.isArray(raw.unlocked) ? raw.unlocked : []
      };
    }
  } catch (e) {
    console.warn("Could not read Gradis Buddy state:", e);
  }
  return { state: "sleeping", lastWake: 0, helps: 0, focus: 0, trophies: 0, lamp: null, expanded: false, rain: false, coderJustUnlocked: false, coderMode: true, unlocked: [] };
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

function buddyComputeTrophies(b) {
  const hist = (typeof HIST !== "undefined" && Array.isArray(HIST)) ? HIST : [];
  const sk = typeof streakInfo === "function" ? streakInfo() : { cur: 0, best: 0, today: false };
  const chDone = buddyCompletedChapters();
  const hiCount = hist.filter(h => h && Number(h.p) >= 75).length;
  const perfect = hist.some(h => h && Number(h.p) === 100);
  const focusCount = Number(b && b.focus) || 0;

  let earned = 0;
  if (hiCount >= 1) earned++;
  if (perfect || hiCount >= 3) earned++;
  if (chDone >= 1) earned++;
  if (sk.best >= 3) earned++;
  if (hist.length >= 10 || focusCount >= 1) earned++;
  if (chDone >= 2 || sk.best >= 5) earned++;
  return Math.max(Number(b && b.trophies) || 0, Math.min(6, earned));
}

function syncBuddyUnlocks(opts) {
  const b = loadBuddy();
  const prevTrophies = Number(b.trophies) || 0;
  const set = new Set(b.unlocked || []);
  const sk = typeof streakInfo === "function" ? streakInfo() : { cur: 0, best: 0, today: false };
  const quizzes = (typeof HIST !== "undefined" && Array.isArray(HIST)) ? HIST.length : 0;
  const studied = (typeof STUDY !== "undefined" && Array.isArray(STUDY)) ? STUDY.length : 0;
  const chDone = buddyCompletedChapters();
  const trophies = buddyComputeTrophies(b);

  if (quizzes >= 1 || studied >= 1 || b.helps >= 1) set.add("books1");
  if (quizzes >= 3 || chDone >= 1) set.add("plant");
  if (quizzes >= 6 || sk.best >= 3 || chDone >= 1) set.add("window");
  if (quizzes >= 10 || chDone >= 2) set.add("books2");
  if (sk.best >= 5 || chDone >= 2) set.add("poster");
  if (b.focus >= 1 || quizzes >= 15) set.add("clock");
  if (b.focus >= 3 || trophies >= 3 || sk.best >= 7) set.add("cat");
  const lessonsMap = typeof loadLessons === "function" ? loadLessons() : {};
  const hasAlgoLesson = Object.keys(lessonsMap).some(k => /^Algorithms[\/|]/i.test(k) || (lessonsMap[k] && /^Algorithms$/i.test(lessonsMap[k].s || "")));
  let coderNew = false;
  if (hasAlgoLesson) {
    if (!set.has("coder")) { b.coderJustUnlocked = true; b.coderMode = true; coderNew = true; }
    set.add("coder");
  }

  const next = [...set];
  if (next.length !== (b.unlocked || []).length || trophies !== prevTrophies || coderNew) {
    b.unlocked = next;
    b.trophies = trophies;
    saveBuddy(b);
    if (opts && opts.notify && coderNew) {
      if (typeof Sfx !== "undefined" && typeof Sfx.trophy === "function") Sfx.trophy();
      if (typeof toast === "function") toast("CODER BUDDY UNLOCKED!");
    } else if (opts && opts.notify && trophies > prevTrophies) {
      if (typeof Sfx !== "undefined" && typeof Sfx.trophy === "function") Sfx.trophy();
      if (typeof toast === "function") toast(`NEW TROPHY UNLOCKED! (${trophies}/6)`);
    }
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

function _bdRoomHotspots(b) {
  const set = new Set((b && b.unlocked) || []);
  let h = "";
  if (set.has("clock")) {
    h += `<button type="button" class="bd-hs hs-clock" data-a="buddy:focus" aria-label="Wall clock: open Focus Timer" title="Open Focus Timer"></button>`;
  }
  if (set.has("cat")) {
    h += `<button type="button" class="bd-hs hs-cat" data-a="buddy:petcat" aria-label="Pet Buddy's sleeping cat" title="Pet Cozy Cat"></button>`;
  }
  if ((Number(b && b.trophies) || 0) > 0) {
    h += `<button type="button" class="bd-hs hs-shelf" data-a="buddy:trophies" aria-label="Inspect Buddy's Trophy Shelf (${b.trophies} of 6)" title="Inspect Trophy Shelf"></button>`;
  }
  return h;
}

function buddyHomeCard() {
  const b = syncBuddyUnlocks();
  const baseSt = buddyState();
  const dueCount = typeof dueMistakes === "function" ? dueMistakes().length : 0;
  const goal = typeof loadGoal === "function" ? loadGoal() : null;
  const gDays = goal && typeof goalDaysLeft === "function" ? goalDaysLeft(goal) : null;
  const gDone = typeof todaySessionsCount === "function" ? todaySessionsCount() : 0;
  const needsGoal = goal && gDays != null && gDays >= 0 && gDone < goal.daily;
  const mom = typeof momentumInfo === "function" ? momentumInfo() : { tier: 1, size: 4, label: "Warm-up" };
  const sprintBtnLbl = mom.tier === 1
    ? `${_BDSVG.bolt}<span>${mom.size}-Q Warm-up</span>`
    : mom.tier === 2
      ? `${_BDSVG.bolt}<span>${mom.size}-Q Flow</span>`
      : `${_BDSVG.bolt}<span>${mom.size}-Q Drill</span>`;

  const hasCoder = (b.unlocked || []).includes("coder") && b.coderMode !== false;
  const st = (dueCount > 0 && (baseSt === "awake" || baseSt === "studying"))
    ? "reviewing"
    : (hasCoder && (baseSt === "awake" || baseSt === "studying"))
      ? "coder"
      : (needsGoal && (baseSt === "awake" || baseSt === "studying"))
        ? "planning"
        : baseSt;

  const lines = st === "coder" ? BD_CODER_QUIPS : (BD_LINES[st] || BD_LINES.sleeping);
  const msg = lines[(b.helps + (st === "awake" ? 0 : 1)) % lines.length];
  const labelMap = {
    sleeping: "ASLEEP AT DESK",
    distracted: "PLAYING GAMES",
    awake: "AWAKE & READY",
    studying: "READING NOTES",
    coder: "CODER BUDDY",
    reviewing: "MISTAKE FIXER",
    planning: "EXAM PLANNER"
  };

  const cta = st === "sleeping"
    ? `<button class="bd-cta" data-a="buddy:wake">Wake up</button>`
    : st === "distracted"
      ? `<button class="bd-cta" data-a="buddy:wake">Take controller</button>`
      : st === "reviewing"
        ? `<button class="bd-cta fix" data-a="mistakes">✓ Fix ${dueCount}</button>`
          : `<button class="bd-cta spr" data-a="sprint">${sprintBtnLbl}</button>`;

  const winAct = (st === "sleeping" || st === "distracted")
    ? "buddy:wake"
    : st === "reviewing"
      ? "mistakes"
      : "sprint";

  const hop = _bdJustWoke && (baseSt === "awake") ? " hop" : "";
  const expCls = b.expanded ? " is-exp" : "";
  const roomCount = (b.unlocked || []).length;
  const lampLbl = b.lamp === true ? _BDSVG.lamp : b.lamp === false ? _BDSVG.moon : _BDSVG.sun;
  const svgHtml = buddySvg(st, { expanded: b.expanded, props: b.unlocked, trophies: b.trophies, lamp: b.lamp, purr: _bdCatPurr });
  const stageHtml = b.expanded
    ? `<div class="bd-stage-rel">${svgHtml}${_bdRoomHotspots(b)}</div>`
    : svgHtml;

  const coderRib = (b.unlocked || []).includes("coder") && b.coderJustUnlocked ? `<div class="bd-unlock-rib" role="status">CODER BUDDY UNLOCKED</div>` : "";
  return `<div class="card bd-card st-${st}${hop}${expCls}${coderRib ? " has-unlock" : ""}" id="buddy-home">${coderRib}` +
    `<div class="bd-win${expCls}" data-a="${winAct}">` +
      `${stageHtml}` +
      `<button type="button" class="bd-win-btn bd-l" data-a="buddy:lamp" aria-label="Toggle desk lamp">${lampLbl}</button>` +
      `<button type="button" class="bd-win-btn bd-r" data-a="buddy:expand" aria-label="${b.expanded ? "Collapse to desk" : "Expand full room"}">${b.expanded ? "⤡" : "⤢"}</button>` +
    `</div>` +
    `<div class="bd-main">` +
      `<div class="bd-row">` +
        `<div class="bd-info">` +
          `<div class="bd-meta">` +
            `<span class="bd-tag">${labelMap[st]}</span>` +
            `${b.helps > 0 ? `<span class="bd-cnt">${_BDSVG.star}${b.helps}</span>` : ""}` +
          `</div>` +
          `<p class="bd-msg">${esc(msg)}</p>` +
        `</div>` +
        `<div class="bd-act">${cta}</div>` +
      `</div>` +
      `<div class="bd-bar bd-bar-2">` +
        `<button type="button" class="bd-pill${b.expanded ? " on" : ""}" data-a="buddy:expand">${b.expanded ? "⤡ Desk" : "⤢ Full Room"}</button>` +
        `<button type="button" class="bd-pill" data-a="buddy:room">${_BDSVG.trophy}<span>${b.trophies}/6 · ${roomCount}/${BD_ROOM_ITEMS.length}</span></button>` +
      `</div>` +
    `</div>` +
  `</div>`;
}

const BD_CODER_QUIPS = [
  "Algorithms unlocked! Buddy's already typing up your next challenge.",
  "Clean logic! You're thinking like a real systems builder now.",
  "Lesson shipped with zero bugs! Buddy's compiling the next chapter.",
  "Look at that flow! Every step in the right place.",
  "Level up! That's real algorithmic reasoning in action.",
  "Code-ready mind! Buddy's keeping the terminal warm for you."
];

function buddyResultCard(opts) {
  const b = syncBuddyUnlocks();
  const kind = (opts && opts.kind) || "study";
  const subName = String((opts && opts.sub) || "");
  let scene = "teabreak";
  let tag = "TEA BREAK";
  let msg = "Session done! Take a breath - you earned this warm break.";
  let unlockBanner = "";

  if (kind === "lesson" && (/^Algorithms$/i.test(subName) || (b.unlocked || []).includes("coder"))) {
    scene = "coder";
    const justUnlocked = !!b.coderJustUnlocked;
    if (justUnlocked) {
      b.coderJustUnlocked = false;
      saveBuddy(b);
      unlockBanner = `<div class="bd-unlock-rib" role="status">CODER BUDDY UNLOCKED</div>`;
      tag = "NEW BUDDY STATE!";
    } else {
      tag = "CODER BUDDY";
    }
    msg = BD_CODER_QUIPS[Math.floor(Math.random() * BD_CODER_QUIPS.length)];
  } else if (kind === "exam") {
    const pct = Number(opts && opts.pct) || 0;
    if (pct >= 75) {
      scene = "celebrating";
      tag = pct === 100 ? "FLAWLESS!" : "MILESTONE!";
      msg = pct === 100
        ? "Not a single slip! Putting this one straight on the trophy shelf!"
        : "WE DID IT! That score belongs right on the trophy shelf!";
    } else if (pct >= 50) {
      scene = "teabreak";
      tag = "TEA BREAK";
      msg = "Solid effort! Take a warm sip before reviewing the tricky ones.";
    } else {
      scene = "encouraging";
      tag = "KEEP GOING";
      msg = "Tough quiz - showing up is half the win. Let's review together!";
    }
  } else if (kind === "sprint") {
    const ok = Number(opts && opts.ok) || 0;
    const n = Number(opts && opts.n) || 0;
    if (n > 0 && ok === n) {
      scene = "celebrating";
      tag = "CLEAN SPRINT!";
      msg = "Every single one right first try! That 2-minute burst paid off!";
    } else {
      scene = "teabreak";
      tag = "TEA BREAK";
      msg = "Sprint done! Take a warm sip - you kept the momentum alive.";
    }
  } else if (kind === "mistakes") {
    const ok = Number(opts && opts.ok) || 0;
    const n = Number(opts && opts.n) || 0;
    const mastered = Number(opts && opts.mastered) || 0;
    if (n > 0 && ok === n) {
      scene = "celebrating";
      tag = mastered > 0 ? `${mastered} MASTERED!` : "MISTAKES FIXED!";
      msg = "Every mistake turned into a ✓! That's how real mastery sticks!";
    } else if (ok > 0) {
      scene = "teabreak";
      tag = "GREAT PROGRESS";
      msg = `${ok} mistake${ok > 1 ? "s" : ""} fixed! Take a warm sip before the next round.`;
    } else {
      scene = "encouraging";
      tag = "KEEP GOING";
      msg = "Tricky ones stay in your vault so we can nail them next time!";
    }
  } else if (kind === "mixed") {
    const ok = Number(opts && opts.ok) || 0;
    const n = Number(opts && opts.n) || 0;
    const pct = n > 0 ? Math.round((ok / n) * 100) : 0;
    if (pct >= 75) {
      scene = "celebrating";
      tag = "EXAM READY!";
      msg = "Mixing chapters like a pro! You're building real exam confidence.";
    } else {
      scene = "teabreak";
      tag = "TEA BREAK";
      msg = "Mixed drill complete! Take a warm sip—any misses are saved in your vault.";
    }
  } else if (kind === "flashcards") {
    const ok = Number(opts && opts.ok) || 0;
    const n = Number(opts && opts.n) || 0;
    if (n > 0 && ok === n) {
      scene = "celebrating";
      tag = "SHARP MEMORY!";
      msg = "Every single card recalled cleanly! Your memory is locked in.";
    } else {
      scene = "teabreak";
      tag = "TEA BREAK";
      msg = "Quick deck complete! Any 'Still learning' cards are saved in your vault.";
    }
  } else {
    const ok = Number(opts && opts.ok) || 0;
    const n = Number(opts && opts.n) || 0;
    if (n > 0 && ok === n) {
      scene = "celebrating";
      tag = "NAILED IT!";
      msg = "All right first try! You're totally ready to test yourself!";
    } else {
      scene = "teabreak";
      tag = "TEA BREAK";
      msg = "Lesson done! Grab a warm sip - you earned this break.";
    }
  }

  return `<div class="card bd-card bd-res st-${scene}${unlockBanner ? " has-unlock" : ""}">${unlockBanner}` +
    `<div class="bd-win" data-a="buddy:room">${buddySvg(scene, { expanded: false, lamp: b.lamp })}</div>` +
    `<div class="bd-row">` +
      `<div class="bd-info">` +
        `<div class="bd-meta">` +
          `<span class="bd-tag">${tag}</span>` +
          `<button type="button" class="bd-room-btn" data-a="buddy:room">${_BDSVG.trophy}<span>${b.trophies}/6 ROOM ›</span></button>` +
        `</div>` +
        `<p class="bd-msg">${esc(msg)}</p>` +
      `</div>` +
    `</div>` +
  `</div>`;
}

function buddyOpenRoom() {
  const b = syncBuddyUnlocks();
  const unlocked = new Set(b.unlocked || []);
  const studiedToday = typeof streakInfo === "function" && streakInfo().today;
  const hasCoder = unlocked.has("coder");
  const coderOn = hasCoder && b.coderMode !== false;
  if (b.coderJustUnlocked) { b.coderJustUnlocked = false; saveBuddy(b); }
  const previewScene = coderOn ? "coder" : (studiedToday ? "teabreak" : buddyState());
  const lampText = b.lamp === true ? "LAMP: ON" : b.lamp === false ? "LAMP: OFF" : "LAMP: AUTO";
  const nextTrophyGoal = b.trophies < 6 ? BD_TROPHY_MILESTONES[b.trophies] : "Full 2-tier trophy case unlocked!";

  const rows = BD_ROOM_ITEMS.map(item => {
    const has = unlocked.has(item.id);
    return `<div class="bdr-item${has ? " on" : ""}">` +
      `<span class="bdr-ck" aria-hidden="true">${has ? "✓" : "○"}</span>` +
      `<div class="bdr-txt"><b>${esc(item.name)}</b><small>${has ? "Unlocked in Buddy's room" : esc(item.goal)}</small></div>` +
    `</div>`;
  }).join("");

  modal(
    `<div class="bdr-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">FULL ROOM · ${b.trophies}/6 TROPHIES · ${unlocked.size}/${BD_ROOM_ITEMS.length} PROPS</span>` +
        `<h3>Buddy's Little Space</h3>` +
      `</div>` +
      `<div class="bdr-stage room">${buddySvg(previewScene, { expanded: true, props: b.unlocked, trophies: b.trophies, lamp: b.lamp })}</div>` +
      `<div class="bdr-tbox" data-a="buddy:trophies" role="button" tabindex="0"><b class="bd-inline">${_BDSVG.trophy}<span>Evolving Trophy Shelf (${b.trophies}/6)</span></b><small>${esc(nextTrophyGoal)}</small></div>` +
      `<div class="bdr-acts">` +
        `<button type="button" class="btn w bdr-sm" data-a="buddy:lampmodal">${lampText}</button>` +
        (hasCoder
          ? `<button type="button" class="btn ${coderOn ? "" : "w "}bdr-sm" data-a="buddy:codermode">CODER DESK: ${coderOn ? "ON" : "OFF"}</button>`
          : `<button type="button" class="btn bdr-sm" data-a="buddy:focus">⏱ FOCUS TIMER</button>`) +
      `</div>` +
      `<div class="bdr-list">${rows}</div>` +
      `<button class="btn w" data-a="keep" style="margin-bottom:0">CLOSE</button>` +
    `</div>`
  );
}

function _bdTrophyEarnedFlags(b) {
  const hist = (typeof HIST !== "undefined" && Array.isArray(HIST)) ? HIST : [];
  const sk = typeof streakInfo === "function" ? streakInfo() : { cur: 0, best: 0, today: false };
  const chDone = buddyCompletedChapters();
  const hiCount = hist.filter(h => h && Number(h.p) >= 75).length;
  const perfect = hist.some(h => h && Number(h.p) === 100);
  const focusCount = Number(b && b.focus) || 0;
  return [
    hiCount >= 1,
    perfect || hiCount >= 3,
    chDone >= 1,
    sk.best >= 3,
    hist.length >= 10 || focusCount >= 1,
    chDone >= 2 || sk.best >= 5
  ];
}

function buddyOpenTrophies() {
  const b = syncBuddyUnlocks();
  const flags = _bdTrophyEarnedFlags(b);
  /* a trophy already kept in Buddy's save (e.g. after results were cleared) still counts: fill the first open slots */
  let spare = Math.max(0, (Number(b.trophies) || 0) - flags.filter(Boolean).length);
  const earnedAt = flags.map(f => f ? true : (spare > 0 ? (spare--, true) : false));
  const rows = BD_TROPHY_MILESTONES.map((goal, idx) => {
    const earned = earnedAt[idx];
    return `<div class="bdr-item${earned ? " on" : ""}">` +
      `<span class="bdr-ck" aria-hidden="true">${earned ? _BDSVG.trophy : (idx + 1)}</span>` +
      `<div class="bdr-txt"><b>Trophy #${idx + 1}${earned ? " · Earned" : ""}</b><small>${esc(goal)}</small></div>` +
    `</div>`;
  }).join("");

  modal(
    `<div class="bdr-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">EVOLVING TROPHY SHELF · ${b.trophies}/6 EARNED</span>` +
        `<h3>Buddy's Trophy Case</h3>` +
      `</div>` +
      `<div class="bdr-stage">${buddySvg(b.trophies > 0 ? "celebrating" : "studying", { expanded: false, lamp: b.lamp })}</div>` +
      `<p class="bdr-sub">Every trophy you earn adds a real golden cup to Buddy's wall shelf in Full Room view (up to a 2-tier 6-trophy display).</p>` +
      `<div class="bdr-list">${rows}</div>` +
      `<button class="btn w" data-a="buddy:room">VIEW FULL ROOM ›</button>` +
      `<button class="btn w" data-a="keep" style="margin-bottom:0">CLOSE</button>` +
    `</div>`
  );
}

function buddyGoalCard() {
  if (typeof loadGoal !== "function") return "";
  const g = loadGoal();
  if (!g) {
    if (typeof HIST === "undefined" || !HIST.length) return "";
    return `<button type="button" class="card gl-add" data-a="goal">` +
      `<span class="gl-ic" aria-hidden="true">${_BDSVG.cal}</span>` +
      `<span class="gl-atxt"><b>Set an Exam Countdown</b><small>Track days left &amp; a calm daily rhythm</small></span>` +
      `<span class="chip">SET ›</span>` +
    `</button>`;
  }

  const days = goalDaysLeft(g);
  const done = todaySessionsCount();
  const pct = Math.min(100, Math.round((done / g.daily) * 100));
  const hit = done >= g.daily;
  const dBadge = days > 1 ? `${days} DAYS` : days === 1 ? "TOMORROW" : days === 0 ? "EXAM DAY!" : "DONE";

  return `<div class="card gl-card${hit ? " hit" : ""}" data-a="goal">` +
    `<div class="gl-top">` +
      `<div class="gl-badge">${dBadge}</div>` +
      `<div class="gl-info"><small>EXAM COUNTDOWN</small><b>${esc(g.name)}</b></div>` +
      `<span class="gl-rhythm${hit ? " ok" : ""}">${hit ? "✓ " : ""}${done}/${g.daily} TODAY</span>` +
    `</div>` +
    `<div class="gl-bar"><i style="width:${pct}%"></i></div>` +
  `</div>`;
}

function buddyOpenGoal() {
  const g = typeof loadGoal === "function" ? loadGoal() : null;
  const defDate = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  const nameVal = g ? g.name : "";
  const dateVal = g ? g.date : defDate;
  const dailyVal = g ? g.daily : 1;

  modal(
    `<div class="gl-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">EXAM COUNTDOWN &amp; DAILY RHYTHM</span>` +
        `<h3>Plan Your Target</h3>` +
      `</div>` +
      `<div class="bdr-stage">${buddySvg("planning")}</div>` +
      `<label class="fl" for="gl-name">EXAM NAME</label>` +
      `<input class="fld" id="gl-name" placeholder="e.g. GCE Mock, IGCSE Maths, Bac" maxlength="48" value="${esc(nameVal)}">` +
      `<label class="fl" for="gl-date">TARGET DATE</label>` +
      `<input class="fld" id="gl-date" type="date" value="${esc(dateVal)}">` +
      `<div class="fl">CALM DAILY GOAL (SESSIONS / DAY)</div>` +
      `<div class="gl-seg" id="gl-daily" role="group" aria-label="Daily goal">` +
        `${[1, 2, 3].map(n => `<button type="button" class="${dailyVal === n ? "on" : ""}" data-a="buddy:goald:${n}">${n} / DAY</button>`).join("")}` +
      `</div>` +
      `<input type="hidden" id="gl-daily-val" value="${dailyVal}">` +
      `<button class="btn" data-a="buddy:goalsave">SAVE COUNTDOWN</button>` +
      `${g ? `<button class="btn w" data-a="buddy:goalclear">REMOVE COUNTDOWN</button>` : ""}` +
      `<button class="btn w" data-a="keep" style="margin-bottom:0">CANCEL</button>` +
    `</div>`
  );
}

/* ---------- "Study With Buddy" Focus Timer (v2.2.4b) ---------- */

function buddyFocusPause() {
  _bdFocus.running = false;
  if (typeof S !== "undefined" && S.ftm) {
    clearInterval(S.ftm);
    S.ftm = null;
  }
  if (typeof Sfx !== "undefined" && typeof Sfx.rainStop === "function") Sfx.rainStop();
}

function buddyFocusTick() {
  if (!_bdFocus.running || typeof S === "undefined" || S.scr !== "focus") {
    buddyFocusPause();
    return;
  }
  if (_bdFocus.left > 0) _bdFocus.left--;

  const total = (_bdFocus.phase === "break" ? _bdFocus.breakMins : _bdFocus.mins) * 60;
  const pct = total > 0 ? Math.min(100, Math.round(((total - _bdFocus.left) / total) * 100)) : 0;
  const tEl = document.getElementById("fcs-time");
  const bEl = document.getElementById("fcs-bar");
  if (tEl) tEl.textContent = fmtT(_bdFocus.left);
  if (bEl) bEl.style.width = pct + "%";

  if (_bdFocus.phase === "study" && _bdFocus.left === 120 && _bdFocus.mins >= 5) {
    scr("focus");
    return;
  }

  if (_bdFocus.left <= 0) {
    buddyFocusComplete();
  }
}

function buddyFocusComplete() {
  if (_bdFocus.phase === "break") {
    buddyFocusPause();
    _bdFocus.phase = "study";
    _bdFocus.round = (_bdFocus.round || 1) + 1;
    _bdFocus.left = _bdFocus.mins * 60;
    _bdFocus.done = false;
    if (typeof Sfx !== "undefined" && typeof Sfx.focusDone === "function") Sfx.focusDone();
    if (typeof buzz === "function") buzz(14);
    if (typeof toast === "function") toast(`BREAK OVER · READY FOR ROUND ${_bdFocus.round}`);
    if (typeof scr === "function") scr("focus");
    return;
  }

  buddyFocusPause();
  const b = loadBuddy();
  b.focus = (Number(b.focus) || 0) + 1;
  b.state = "studying";
  b.lastWake = Date.now();
  saveBuddy(b);
  const trBefore = Number(loadBuddy().trophies) || 0;
  if (typeof logFocusStudy === "function") logFocusStudy(_bdFocus.mins, _bdFocus.subj);
  syncBuddyUnlocks({ notify: true });
  /* if a trophy just chimed, let the focus chord follow it instead of stacking on top */
  const trGained = (Number(loadBuddy().trophies) || 0) > trBefore;
  if (typeof Sfx !== "undefined" && typeof Sfx.focusDone === "function") setTimeout(() => Sfx.focusDone(), trGained ? 900 : 0);
  if (typeof buzz === "function") buzz(18);

  if (_bdFocus.autoBreak) {
    _bdFocus.phase = "break";
    _bdFocus.left = (_bdFocus.breakMins || 5) * 60;
    _bdFocus.done = false;
    _bdFocus.running = true;
    clearInterval(S.ftm);
    S.ftm = setInterval(buddyFocusTick, 1000);
    if (!trGained && typeof toast === "function") toast(`BLOCK LOGGED · ${_bdFocus.breakMins || 5}M TEA BREAK!`);
  } else {
    _bdFocus.done = true;
    if (!trGained && typeof toast === "function") toast("FOCUS SESSION COMPLETE!");
  }
  if (typeof scr === "function") scr("focus");
}

function buddyFocusScreen() {
  const b = syncBuddyUnlocks();
  const isBreak = _bdFocus.phase === "break";
  const total = (isBreak ? (_bdFocus.breakMins || 5) : _bdFocus.mins) * 60;
  const pct = total > 0 ? Math.min(100, Math.round(((total - _bdFocus.left) / total) * 100)) : 0;
  const elapsed = total - _bdFocus.left;
  const scene = (_bdFocus.done || isBreak)
    ? "teabreak"
    : (_bdFocus.running && _bdFocus.left <= 120 && _bdFocus.mins >= 5)
      ? "sprinting"
      : "reading";
  const statusTag = _bdFocus.done
    ? "TEA BREAK · SESSION DONE!"
    : isBreak
      ? `TEA BREAK · ROUND ${_bdFocus.round || 1} DONE`
      : _bdFocus.running
        ? (scene === "sprinting" ? "FINAL 2 MINUTES!" : (_bdFocus.subj ? `STUDYING · ${_bdFocus.subj.toUpperCase()}` : "STUDYING TOGETHER"))
        : (_bdFocus.round > 1 ? `ROUND ${_bdFocus.round} · READY` : "READY TO FOCUS");
  const subMsg = _bdFocus.done
    ? `Awesome! ${_bdFocus.mins} min${_bdFocus.subj ? " (" + _bdFocus.subj + ")" : ""} logged toward your streak & room unlocks.`
    : isBreak
      ? "Step back, stretch, and sip some tea—Buddy will chime when the next round is ready."
      : _bdFocus.running
        ? "Open your textbook or notebook—Buddy is studying right beside you."
        : "Pick a calm focus block for paper notes, homework, or reading.";
  const lampLbl = b.lamp === true ? "LAMP ON" : b.lamp === false ? "LAMP OFF" : "LAMP AUTO";
  const rainOn = !!b.rain;
  const hasWin = Array.isArray(b.unlocked) && b.unlocked.includes("window");
  const showRoom = hasWin || rainOn;
  const fcsProps = rainOn && !hasWin ? (b.unlocked || []).concat(["window"]) : (b.unlocked || []);

  const realSubs = (typeof SUBJ !== "undefined" ? SUBJ : [])
    .filter(x => !x.hidden && !x.sample && x.files && x.files.length)
    .map(x => x.n)
    .sort((a, c) => a.localeCompare(c));
  const subTagsHtml = realSubs.length
    ? `<div class="lbl" style="margin:14px 2px 8px">SUBJECT TAG (OPTIONAL)</div>` +
      `<div class="fcs-subs" role="group" aria-label="Focus subject tag">` +
        `<button type="button" class="fcs-sub-pill${!_bdFocus.subj ? " on" : ""}" data-a="buddy:fsub:"${_bdFocus.running ? " disabled" : ""}>GENERAL</button>` +
        realSubs.map(n => `<button type="button" class="fcs-sub-pill${_bdFocus.subj === n ? " on" : ""}" data-a="buddy:fsub:${encodeURIComponent(n)}"${_bdFocus.running ? " disabled" : ""}>${esc(n)}</button>`).join("") +
      `</div>`
    : "";

  return `<div class="scr">` +
    `<div class="ph"><button class="iconb" data-a="buddy:fquit" aria-label="Back">${icoB}</button><h2>Study With Buddy</h2></div>` +
    `<div class="body">` +
      `<div class="card fcs-card${isBreak ? " is-break" : ""}">` +
        `<div class="bd-win fcs-win${showRoom ? " is-exp" : ""}">` +
          `${buddySvg(scene, { expanded: showRoom, props: fcsProps, trophies: b.trophies, lamp: b.lamp, rain: rainOn })}` +
          `<button type="button" class="bd-win-btn bd-l" data-a="buddy:lampfocus" aria-label="Toggle desk lamp">${lampLbl}</button>` +
          `<button type="button" class="bd-win-btn bd-r bd-rain${rainOn ? " on" : ""}" data-a="buddy:rain" aria-pressed="${rainOn}" aria-label="${rainOn ? "Turn off cozy rain" : "Turn on cozy rain"}">${typeof icoRain !== "undefined" ? icoRain : ""}<span>${rainOn ? "RAIN ON" : "RAIN"}</span></button>` +
        `</div>` +
        `<div class="fcs-meta"><span class="bd-tag">${esc(statusTag)}</span>${b.focus > 0 ? `<span class="bd-cnt">${_BDSVG.star}${b.focus} DONE</span>` : ""}</div>` +
        `<div class="fcs-time" id="fcs-time">${fmtT(_bdFocus.left)}</div>` +
        `<div class="fcs-prog"><i id="fcs-bar" style="width:${pct}%"></i></div>` +
        `<p class="fcs-sub">${esc(subMsg)}</p>` +
      `</div>` +
      `<div class="fcs-opt-row">` +
        `<span class="lbl">DURATION</span>` +
        `<button type="button" class="fcs-cyc${_bdFocus.autoBreak ? " on" : ""}" data-a="buddy:fbreak" aria-pressed="${!!_bdFocus.autoBreak}">${typeof icoCycle !== "undefined" ? icoCycle : ""}<span>${_bdFocus.autoBreak ? "AUTO 5M BREAK: ON" : "SINGLE BLOCK"}</span></button>` +
      `</div>` +
      `<div class="fcs-mins" role="group" aria-label="Focus duration">` +
        `${[5, 15, 25, 45].map(m => `<button type="button" class="${_bdFocus.mins === m ? "on" : ""}" data-a="buddy:fmin:${m}"${(_bdFocus.running || isBreak) ? " disabled" : ""}>${m} MIN</button>`).join("")}` +
      `</div>` +
      subTagsHtml +
    `</div>` +
    `<div class="foot">` +
      (_bdFocus.done
        ? `<button class="btn w" data-a="buddy:fquit" style="flex:.6">HOME</button><button class="btn" data-a="buddy:freset">NEW SESSION ↻</button>`
        : isBreak
          ? `<button class="btn w" data-a="buddy:fskip" style="flex:.65">SKIP BREAK ›</button><button class="btn" data-a="buddy:ftog">${_bdFocus.running ? "PAUSE BREAK" : "RESUME BREAK"}</button>`
          : `<button class="btn w" data-a="buddy:${elapsed >= 60 && !_bdFocus.running ? "fdone" : "freset"}" style="flex:.65">${elapsed >= 60 && !_bdFocus.running ? "LOG & FINISH" : "RESET"}</button><button class="btn" data-a="buddy:ftog">${_bdFocus.running ? "PAUSE ⏸" : (elapsed > 0 ? "RESUME ▶" : "START FOCUS ▶")}</button>`) +
    `</div>` +
  `</div>`;
}

function _bdCycleLamp() {
  const b = loadBuddy();
  b.lamp = b.lamp === null ? false : (b.lamp === false ? true : null);
  saveBuddy(b);
  if (typeof buzz === "function") buzz(6);
  return b;
}

function buddyAction(v) {
  if (v === "petcat") {
    _bdCatPurr = true;
    clearTimeout(_bdCatTimer);
    if (typeof Sfx !== "undefined" && typeof Sfx.purr === "function") Sfx.purr();
    if (typeof buzz === "function") buzz(8);
    if (typeof toast === "function") toast("COZY CAT LOVES YOUR FOCUS");
    const el = document.getElementById("buddy-home");
    if (el) el.outerHTML = buddyHomeCard();
    _bdCatTimer = setTimeout(() => {
      _bdCatPurr = false;
      const cur = document.getElementById("buddy-home");
      if (cur) cur.outerHTML = buddyHomeCard();
    }, 1800);
    return true;
  }
  if (v === "trophies") {
    buddyOpenTrophies();
    return true;
  }
  if (v === "expand") {
    const b = loadBuddy();
    b.expanded = !b.expanded;
    saveBuddy(b);
    if (typeof buzz === "function") buzz(6);
    const el = document.getElementById("buddy-home");
    if (el) el.outerHTML = buddyHomeCard();
    return true;
  }
  if (v === "lamp") {
    _bdCycleLamp();
    const el = document.getElementById("buddy-home");
    if (el) el.outerHTML = buddyHomeCard();
    return true;
  }
  if (v === "lampmodal") {
    _bdCycleLamp();
    buddyOpenRoom();
    return true;
  }
  if (v === "codermode") {
    const b = loadBuddy();
    b.coderMode = b.coderMode === false ? true : false;
    b.coderJustUnlocked = false;
    saveBuddy(b);
    if (typeof buzz === "function") buzz(6);
    buddyOpenRoom();
    const el = document.getElementById("buddy-home");
    if (el) el.outerHTML = buddyHomeCard();
    return true;
  }
  if (v === "lampfocus") {
    _bdCycleLamp();
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "rain") {
    const b = loadBuddy();
    b.rain = !b.rain;
    saveBuddy(b);
    if (typeof Sfx !== "undefined") {
      if (b.rain && _bdFocus.running && typeof Sfx.rainStart === "function") Sfx.rainStart();
      else if (!b.rain && typeof Sfx.rainStop === "function") Sfx.rainStop();
    }
    if (typeof buzz === "function") buzz(6);
    if (b.rain && typeof Sfx !== "undefined" && !Sfx.isOn()) {
      if (typeof toast === "function") toast("RAIN VISUAL ON · SOUND MUTED IN SETTINGS");
    }
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "focus") {
    closeModal();
    if (typeof S !== "undefined") S.focusFrom = S.scr === "study" ? "study" : "home";
    if (!_bdFocus.running && _bdFocus.done) {
      _bdFocus.left = _bdFocus.mins * 60;
      _bdFocus.done = false;
    }
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v && v.startsWith("fmin:")) {
    if (_bdFocus.running) return true;
    const m = Math.max(5, Math.min(60, Number(v.split(":")[1]) || 25));
    _bdFocus.mins = m;
    _bdFocus.left = m * 60;
    _bdFocus.done = false;
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "ftog") {
    if (_bdFocus.running) {
      buddyFocusPause();
    } else {
      if (_bdFocus.done || _bdFocus.left <= 0) {
        _bdFocus.left = _bdFocus.mins * 60;
        _bdFocus.done = false;
      }
      _bdFocus.running = true;
      clearInterval(S.ftm);
      S.ftm = setInterval(buddyFocusTick, 1000);
      if (loadBuddy().rain && typeof Sfx !== "undefined" && typeof Sfx.rainStart === "function") Sfx.rainStart();
    }
    if (typeof buzz === "function") buzz(8);
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "fbreak") {
    _bdFocus.autoBreak = !_bdFocus.autoBreak;
    if (typeof buzz === "function") buzz(6);
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "fskip") {
    buddyFocusPause();
    _bdFocus.phase = "study";
    _bdFocus.round = (_bdFocus.round || 1) + 1;
    _bdFocus.left = _bdFocus.mins * 60;
    _bdFocus.done = false;
    if (typeof buzz === "function") buzz(6);
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v && v.startsWith("fsub:")) {
    if (_bdFocus.running) return true;
    _bdFocus.subj = decodeURIComponent(v.slice(5));
    if (typeof buzz === "function") buzz(4);
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "freset") {
    buddyFocusPause();
    _bdFocus.phase = "study";
    _bdFocus.left = _bdFocus.mins * 60;
    _bdFocus.done = false;
    if (typeof scr === "function") scr("focus");
    return true;
  }
  if (v === "fdone") {
    buddyFocusComplete();
    return true;
  }
  if (v === "fquit") {
    buddyFocusPause();
    const back = (typeof S !== "undefined" && S.focusFrom === "study") ? "study" : "home";
    if (typeof S !== "undefined") S.tab = back;
    if (typeof scr === "function") scr(back);
    return true;
  }
  if (v && v.startsWith("goald:")) {
    const n = Math.max(1, Math.min(3, Number(v.split(":")[1]) || 1));
    const hid = document.getElementById("gl-daily-val");
    if (hid) hid.value = String(n);
    document.querySelectorAll("#gl-daily button").forEach((b, i) => b.classList.toggle("on", i + 1 === n));
    return true;
  }
  if (v === "goalsave") {
    const nameEl = document.getElementById("gl-name");
    const dateEl = document.getElementById("gl-date");
    const dailyEl = document.getElementById("gl-daily-val");
    const date = dateEl ? dateEl.value : "";
    if (!date) {
      if (typeof toast === "function") toast("PICK A TARGET DATE");
      return true;
    }
    if (typeof saveGoal === "function") {
      saveGoal({
        name: (nameEl && nameEl.value.trim()) || "Target Exam",
        date,
        daily: Number(dailyEl && dailyEl.value) || 1
      });
    }
    closeModal();
    if (typeof toast === "function") toast("COUNTDOWN SAVED");
    if (typeof S !== "undefined" && S.scr === "home" && typeof scr === "function") scr("home");
    return true;
  }
  if (v === "goalclear") {
    if (typeof clearGoal === "function") clearGoal();
    closeModal();
    if (typeof toast === "function") toast("COUNTDOWN REMOVED");
    if (typeof S !== "undefined" && S.scr === "home" && typeof scr === "function") scr("home");
    return true;
  }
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
  if (v === "room") {
    buddyOpenRoom();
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
  const isMistakes = !!(opts && opts.mistakes);
  const isMixed = !!(opts && opts.mixed);
  const isExam = !!(opts && opts.exam);
  const isMock = !!(opts && opts.mock);
  const mood = isMistakes ? "searching" : isExam ? "exammode" : isMixed ? "planning" : isSprint ? "sprinting" : "studying";
  const pool = BD_QUIZ_LINES[mood] || BD_QUIZ_LINES.studying;
  _bdQuiz = {
    mood,
    streak: 0,
    missRun: 0,
    sprint: isSprint,
    mistakes: isMistakes,
    mixed: isMixed,
    exam: isExam,
    mock: isMock,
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
  const stubbornMiss = !!(opts && opts.stubborn);
  _bdQuiz.seq = (_bdQuiz.seq || 0) + 1;

  if (isCorrect) {
    _bdQuiz.streak = (_bdQuiz.streak || 0) + 1;
    _bdQuiz.missRun = 0;
    _bdQuiz.declicReady = false;

    if (_bdQuiz.mistakes) {
      _bdQuiz.mood = "reviewing";
      _bdQuiz.msg = BD_QUIZ_LINES.reviewing[_bdQuiz.seq % BD_QUIZ_LINES.reviewing.length];
    } else if (_bdQuiz.mixed) {
      _bdQuiz.mood = "planning";
      _bdQuiz.msg = BD_QUIZ_LINES.planning[_bdQuiz.seq % BD_QUIZ_LINES.planning.length];
    } else if (_bdQuiz.streak >= 2) {
      _bdQuiz.mood = "cheer";
      _bdQuiz.msg = _bdQuiz.streak >= 3
        ? `${_bdQuiz.streak} in a row! You're making me focus too.`
        : BD_QUIZ_LINES.cheer[_bdQuiz.seq % BD_QUIZ_LINES.cheer.length];
    } else {
      _bdQuiz.mood = _bdQuiz.sprint ? "sprinting" : "ok";
      _bdQuiz.msg = BD_QUIZ_LINES.ok[_bdQuiz.seq % BD_QUIZ_LINES.ok.length];
    }
  } else {
    _bdQuiz.streak = 0;
    _bdQuiz.missRun = (_bdQuiz.missRun || 0) + 1;

    if (_bdQuiz.missRun >= 2 || repeatedSame || stubbornMiss) {
      _bdQuiz.mood = "declic";
      _bdQuiz.declicReady = true;
      _bdQuiz.msg = stubbornMiss
        ? "This one's been stubborn! Tap Déclic so we crack it for good."
        : BD_QUIZ_LINES.declic[_bdQuiz.seq % BD_QUIZ_LINES.declic.length];
    } else {
      _bdQuiz.mood = "encourage";
      _bdQuiz.declicReady = false;
      _bdQuiz.msg = BD_QUIZ_LINES.encourage[_bdQuiz.seq % BD_QUIZ_LINES.encourage.length];
    }
  }

  const el = document.getElementById("buddy-qbar");
  if (el) el.outerHTML = buddyQuizBar();
}

function buddyOnNextQuestion() {
  if (_bdQuiz.missRun >= 2) {
    _bdQuiz.mood = "declic";
    _bdQuiz.declicReady = true;
  } else {
    _bdQuiz.mood = _bdQuiz.mistakes ? "searching" : _bdQuiz.exam ? "exammode" : _bdQuiz.mixed ? "planning" : (_bdQuiz.sprint ? "sprinting" : "studying");
    _bdQuiz.declicReady = false;
    const pool = BD_QUIZ_LINES[_bdQuiz.mood] || BD_QUIZ_LINES.studying;
    _bdQuiz.msg = pool[_bdQuiz.seq % pool.length];
  }
}

function buddyOnQuizFinish() {
  const b = syncBuddyUnlocks({ notify: true });
  b.state = "studying";
  b.lastWake = Date.now();
  saveBuddy(b);
}

function buddyQuizBar() {
  const _b = loadBuddy();
  const _coderActive = (_b.unlocked || []).includes("coder") && _b.coderMode !== false && !_bdQuiz.exam && !_bdQuiz.mistakes && !_bdQuiz.mixed && !_bdQuiz.sprint;
  const sceneState =
    _bdQuiz.mood === "declic" ? "declic" :
    _bdQuiz.mood === "cheer" ? "cheer" :
    _bdQuiz.mood === "encourage" ? "encourage" :
    _bdQuiz.mood === "reviewing" ? "reviewing" :
    _bdQuiz.mistakes ? "searching" :
    _bdQuiz.exam ? "exammode" :
    _bdQuiz.mixed ? "planning" :
    _bdQuiz.sprint ? "sprinting" :
    _coderActive ? "coder" : "studying";

  const tag =
    _bdQuiz.mood === "declic" ? "DÉCLIC EXPRESS" :
    _bdQuiz.mood === "cheer" ? "ON A ROLL" :
    _bdQuiz.mood === "encourage" ? "KEEP GOING" :
    _bdQuiz.mood === "reviewing" ? "MISTAKE FIXED!" :
    _bdQuiz.mistakes ? "SEARCHING" :
    _bdQuiz.mock ? "MOCK EXAM" :
    _bdQuiz.exam ? "EXAM MODE" :
    _bdQuiz.mixed ? "MIXED DRILL" :
    _bdQuiz.sprint ? "2-MIN SPRINT" :
    _coderActive ? "CODER BUDDY" : "STUDY BUDDY";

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

function buddyFlashBar(msg, mood) {
  const m = mood || "flashcards";
  const scene = m === "cheer" ? "cheer" : m === "encourage" ? "encourage" : "flashcards";
  const tag = m === "cheer" ? "SHARP RECALL!" : m === "encourage" ? "SAVED TO VAULT" : "FLASHCARDS";
  const text = msg || BD_QUIZ_LINES.flashcards[0];
  return `<div class="bd-qbar m-${m}" id="buddy-qbar" aria-live="polite">` +
    `<div class="bd-qwin">${buddySvg(scene, { mini: true })}</div>` +
    `<div class="bd-qinfo">` +
      `<span class="bd-qtag">${tag}</span>` +
      `<p class="bd-qmsg">${esc(text)}</p>` +
    `</div>` +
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
    bodyHtml =
      `<div class="dcl-box">` +
        `<div class="lbl">KEY TAKEAWAY</div>` +
        `<p>${q.explanation ? md(q.explanation) : esc(tip)}</p>` +
      `</div>`;
  } else {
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