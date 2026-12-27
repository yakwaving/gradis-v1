/* ==========================================================================
   v2.6.7 - C Pointers & Memory Visualizer Lab (SCR.labc)
   Two-pane interactive workbench using lkFrame + lkRefresh("labc").
   Left pane: Live Stack + Heap + SVG Pointer Arrows + Code / Editor + Scrubber.
   Right pane: 6 curated C pointer presets, Output Console, and Pointer Cheat Sheet.
   ========================================================================== */
const CM_PRESETS = [
  ["Pointer basics (& and *)", `// Create a variable and point to its address
int x = 10;
int *p = &x;
*p = 25;
printf("x = %d, *p = %d\\n", x, *p);`],
  ["Swap via pointers", `// Pass addresses so swap() modifies main()'s memory
void swap(int *a, int *b) {
  int temp = *a;
  *a = *b;
  *b = temp;
}

int main() {
  int x = 12;
  int y = 45;
  swap(&x, &y);
  printf("x=%d, y=%d\\n", x, y);
  return 0;
}`],
  ["Array & pointer arithmetic", `// Pointer arithmetic steps by sizeof(int) = 4 bytes
int arr[4] = {10, 20, 30, 40};
int *p = arr;
*(p + 1) = 99;
p = p + 2;
*p = 77;
printf("arr[1]=%d, arr[2]=%d\\n", arr[1], arr[2]);`],
  ["Double pointer (**pp)", `// A pointer that points to another pointer
int v = 5;
int *p = &v;
int **pp = &p;
**pp = 88;
printf("v = %d\\n", v);`],
  ["Heap malloc & free", `// Dynamic memory lives on the Heap until free()
int *buf = (int*)malloc(3 * sizeof(int));
buf[0] = 7;
buf[1] = 14;
buf[2] = 21;
free(buf);
buf = NULL;`],
  ["Dangling pointer trap", `// Watch what happens when you forget to set p = NULL
int *p = (int*)malloc(2 * sizeof(int));
p[0] = 42;
p[1] = 99;
free(p);
// p still holds the freed Heap address (dangling!)
int check = 1;`]
];

const CM_LAB_SPEEDS = [
  { label: "½×", ms: 1300 },
  { label: "1×", ms: 780 },
  { label: "2×", ms: 320 }
];

let cmLab = null;
let _cmLabTimer = null;

function _cmLabStop() {
  if (_cmLabTimer) {
    clearInterval(_cmLabTimer);
    _cmLabTimer = null;
  }
}

function _cmLabRun(code, autoPlay) {
  _cmLabStop();
  const res = CMem.run(code);
  cmLab.code = code;
  cmLab.res = res;
  cmLab.step = res.steps.length ? (autoPlay ? 0 : res.steps.length - 1) : 0;
  cmLab.play = false;
  cmLab.editMode = false;
  if (autoPlay && res.steps.length > 1) {
    cmLab.play = true;
    _cmLabTimer = setInterval(_cmLabTick, CM_LAB_SPEEDS[cmLab.sp].ms);
  }
}

function _cmLabTick() {
  if (!cmLab || S.scr !== "labc" || !cmLab.res || !cmLab.res.steps.length) {
    _cmLabStop();
    if (cmLab) cmLab.play = false;
    return;
  }
  if (cmLab.step >= cmLab.res.steps.length - 1) {
    _cmLabStop();
    cmLab.play = false;
    _cmLabPaint();
    return;
  }
  cmLab.step++;
  _cmLabPaint();
}

function cmLabOpen() {
  if (!cmLab) {
    cmLab = {
      ex: 0,
      code: CM_PRESETS[0][1],
      res: null,
      step: 0,
      sp: 1,
      viewMode: "hood",
      editMode: false,
      play: false
    };
    _cmLabRun(cmLab.code, false);
    cmLab.step = 0;
  }
  scr("labc");
}

function _cmLabCurStep() {
  if (!cmLab || !cmLab.res || !cmLab.res.steps.length) return null;
  const idx = Math.max(0, Math.min(cmLab.res.steps.length - 1, cmLab.step));
  return cmLab.res.steps[idx];
}

function _cmLabCodeHtml(cur) {
  const lines = cmLab.code.split("\n");
  if (cmLab.editMode) {
    const gut = lines.map((_, i) => i + 1).join("\n");
    return `<div class="lcp-panel cm-lcode">` +
      `<div class="lcp-bar">` +
        `<span class="lcp-lbl">${LSVG.code}<span>C Source</span></span>` +
        `<div class="lcp-r"><button type="button" class="lcp-tbtn on" data-cml="edit">${LSVG.check}<span>Done</span></button></div>` +
      `</div>` +
      `<div class="cd-edit cm-edit lcp-edit"><div class="cd-gut" id="cmgut">${gut}</div><textarea id="cmed" spellcheck="false" autocomplete="off" autocapitalize="off">${esc(cmLab.code)}</textarea></div>` +
    `</div>`;
  }
  const curL = cur ? cur.l : 0;
  const rows = lines.map((ln, i) => {
    const n = i + 1;
    return `<div class="cd-ln${n === curL ? " on" : ""}"><i>${n}</i><code>${CMem.highlight(ln) || " "}</code></div>`;
  }).join("");
  return `<div class="lcp-panel cm-lcode">` +
    `<div class="lcp-bar">` +
      `<span class="lcp-lbl">${LSVG.code}<span>C Source</span></span>` +
      `<div class="lcp-r">${curL ? `<span class="lcp-badge is-live">Line ${curL}</span>` : `<span class="lcp-meta">${lines.length} lines</span>`}<button type="button" class="lcp-tbtn" data-cml="edit">${LSVG.edit}<span>Edit</span></button></div>` +
    `</div>` +
    `<div class="cd-code ps-code lcp-body csc">${rows}</div>` +
  `</div>`;
}

function _cmLabPaper() {
  const cur = _cmLabCurStep();
  const total = cmLab.res ? cmLab.res.steps.length : 0;
  const isGuided = cmLab.viewMode === "guided";

  const topBar = `<div class="cm-ltop">` +
    `<div class="ab-tog" role="group" aria-label="View detail level">` +
      `<button type="button" class="ab-btn${!isGuided ? " on" : ""}" data-cml="vmode" data-m="hood">Under the Hood</button>` +
      `<button type="button" class="ab-btn${isGuided ? " on" : ""}" data-cml="vmode" data-m="guided">Guided</button>` +
    `</div>` +
    `<button type="button" class="lb-dk cm-edbtn${cmLab.editMode ? " on" : ""}" data-cml="edit">${cmLab.editMode ? LSVG.check + "<span>Done</span>" : LSVG.edit + "<span>Edit C Code</span>"}</button>` +
  `</div>`;

  const errHtml = cmLab.res && cmLab.res.err
    ? `<div class="cm-err">${LSVG.x}<span>${esc(cmLab.res.err)}</span></div>`
    : "";

  const stageHost = `<div id="cml-stage">${CMem.stageHtml(cur, { mode: cmLab.viewMode })}</div>`;

  const scrub = (!cmLab.editMode && total > 1)
    ? `<div class="ab-scrub-row"><input type="range" class="ab-scrub" min="0" max="${total - 1}" value="${cmLab.step}" data-cml-scrub="1" aria-label="C memory step scrubber"></div>`
    : "";

  return `${topBar}${errHtml}<div class="dlv2-grid cm-split cm-lab-grid"><div class="dlv2-col-map">${stageHost}</div><div class="dlv2-col-blk">${_cmLabCodeHtml(cur)}</div></div>${scrub}`;
}

function _cmLabDocks() {
  const total = cmLab.res ? cmLab.res.steps.length : 0;
  if (cmLab.editMode) {
    return [`<div class="cd-bt">` +
      `<button type="button" class="lb-add cd-go pri" data-cml="watch">${LSVG.eye}<span>Watch Step by Step</span></button>` +
      `<button type="button" class="lb-dk cd-run-sec" data-cml="run">${LSVG.play}<span>Run to End</span></button>` +
    `</div>`];
  }
  return [`<div class="cd-bt">` +
    `<button type="button" class="lb-dk icon-only" data-cml="rst" aria-label="Restart" title="Restart">${LSVG.reset}</button>` +
    `<button type="button" class="lb-dk" data-cml="prev"${cmLab.step <= 0 ? " disabled" : ""}>${LSVG.prev}<span>Step</span></button>` +
    `<button type="button" class="lb-add cd-go pri" data-cml="play">${cmLab.play ? LSVG.pause + "<span>Pause</span>" : (total && cmLab.step >= total - 1 ? LSVG.reset + "<span>Replay</span>" : LSVG.play + "<span>Play</span>")}</button>` +
    `<button type="button" class="lb-dk" data-cml="next"${cmLab.step >= total - 1 ? " disabled" : ""}><span>Step</span>${LSVG.next}</button>` +
    `<button type="button" class="lb-dk" data-cml="spd">${CM_LAB_SPEEDS[cmLab.sp].label}</button>` +
  `</div>`];
}

function _cmLabSecs() {
  const presetsHtml = `<div class="lb-seg">${CM_PRESETS.map((p, i) =>
    `<button type="button" class="lb-sg${cmLab.ex === i ? " on" : ""}" data-cml="ex" data-i="${i}">${esc(p[0])}</button>`
  ).join("")}</div>`;

  const cur = _cmLabCurStep();
  const outLines = (cur && cur.out) || [];
  const outHtml = outLines.length
    ? `<div class="cd-out">${outLines.map(l => `<div>${esc(l)}</div>`).join("")}</div>`
    : `<div class="lb-hint">No printf() output at this step yet.</div>`;

  const cheatHtml = `<div class="prf-guide">` +
    `<div><b><code>&amp;x</code> (Address-of):</b> Returns the memory address where <code>x</code> lives (e.g. <code>0x1000</code>).</div>` +
    `<div><b><code>int *p</code> (Pointer):</b> A variable whose value is a memory address.</div>` +
    `<div><b><code>*p</code> (Dereference):</b> Follows the arrow from <code>p</code> to read or modify the target box.</div>` +
    `<div><b><code>p + 1</code> (Arithmetic):</b> Moves forward by <code>sizeof(int) = 4</code> bytes to the next element.</div>` +
    `<div><b><code>malloc / free</code>:</b> Allocates on the Heap (<code>0x5000+</code>). Always call <code>free(p)</code> then <code>p = NULL</code> to avoid leaks &amp; dangling pointers.</div>` +
  `</div>`;

  return [
    ["ex", "C pointer presets", "C", "#2fbfa5", presetsHtml],
    ["out", "Console output", "▸", "#4f7cff", outHtml],
    ["ch", "Pointer cheat sheet", "*", "#f6a623", cheatHtml]
  ];
}

function _cmLabPaint() {
  lkRefresh("labc");
}

SCR.labc = () => {
  if (!cmLab) cmLabOpen();
  const cur = _cmLabCurStep();
  const total = cmLab.res ? cmLab.res.steps.length : 0;
  const html = lkFrame({
    id: "labc",
    name: "C Pointers & Memory Lab",
    paper: _cmLabPaper(),
    docks: _cmLabDocks(),
    read: "cmrd",
    secs: _cmLabSecs(),
    open: { ex: true, out: true, ch: false }
  });
  lkAfter(() => {
    const host = $("cml-stage");
    if (host && cur) CMem.drawArrows(host, cur);
    const csc = document.querySelector(".cm-lcode .csc");
    const sel = csc && csc.querySelector(".cd-ln.on");
    if (csc && sel) {
      const top = sel.offsetTop - Math.max(0, (csc.clientHeight - sel.offsetHeight) / 2);
      csc.scrollTop = Math.max(0, top);
    }
    const rd = $("cmrd");
    if (rd) {
      const leaks = cmLab.res ? cmLab.res.leaks : 0;
      rd.innerHTML = `<span class="lb-chip">Step: ${total ? (cmLab.step + 1) + " / " + total : "0 / 0"}</span>` +
        `<span class="lb-chip">Arrows: ${cur ? cur.arrows.length : 0}</span>` +
        (leaks ? `<span class="lb-chip x">${leaks} Heap Leak${leaks > 1 ? "s" : ""}</span>` : `<span class="lb-chip">Leaks: 0</span>`);
    }
  });
  return html;
};

document.addEventListener("click", e => {
  if (!cmLab || S.scr !== "labc") return;
  const t = e.target.closest && e.target.closest("[data-cml]");
  if (!t) return;
  const a = t.dataset.cml;

  if (a === "ex") {
    _cmLabStop();
    cmLab.ex = +t.dataset.i;
    _cmLabRun(CM_PRESETS[cmLab.ex][1], false);
    cmLab.step = 0;
    _cmLabPaint();
    return;
  }
  if (a === "edit") {
    const ed = $("cmed");
    if (cmLab.editMode && ed) {
      _cmLabRun(ed.value, false);
      cmLab.step = 0;
    } else {
      _cmLabStop();
      cmLab.play = false;
      cmLab.editMode = true;
    }
    _cmLabPaint();
    return;
  }
  if (a === "run" || a === "watch") {
    const ed = $("cmed");
    const src = ed ? ed.value : cmLab.code;
    _cmLabRun(src, a === "watch");
    _cmLabPaint();
    return;
  }
  if (a === "vmode") {
    cmLab.viewMode = t.dataset.m === "guided" ? "guided" : "hood";
    _cmLabPaint();
    return;
  }
  if (a === "rst") {
    _cmLabStop();
    cmLab.play = false;
    cmLab.step = 0;
    _cmLabPaint();
    return;
  }
  if (a === "prev" || a === "next") {
    const total = cmLab.res ? cmLab.res.steps.length : 0;
    if (!total) return;
    _cmLabStop();
    cmLab.play = false;
    cmLab.step = Math.max(0, Math.min(total - 1, cmLab.step + (a === "next" ? 1 : -1)));
    _cmLabPaint();
    return;
  }
  if (a === "play") {
    const total = cmLab.res ? cmLab.res.steps.length : 0;
    if (!total) return;
    if (cmLab.play) {
      _cmLabStop();
      cmLab.play = false;
      _cmLabPaint();
      return;
    }
    if (cmLab.step >= total - 1) cmLab.step = 0;
    cmLab.play = true;
    _cmLabTimer = setInterval(_cmLabTick, CM_LAB_SPEEDS[cmLab.sp].ms);
    _cmLabPaint();
    return;
  }
  if (a === "spd") {
    cmLab.sp = (cmLab.sp + 1) % CM_LAB_SPEEDS.length;
    if (cmLab.play) {
      _cmLabStop();
      _cmLabTimer = setInterval(_cmLabTick, CM_LAB_SPEEDS[cmLab.sp].ms);
    }
    _cmLabPaint();
    return;
  }
});

document.addEventListener("input", e => {
  const el = e.target;
  if (!el || !cmLab || S.scr !== "labc") return;
  if (el.id === "cmed") {
    cmLab.code = el.value;
    const gut = $("cmgut");
    if (gut) gut.textContent = el.value.split("\n").map((_, i) => i + 1).join("\n");
    return;
  }
  if (el.dataset && el.dataset.cmlScrub) {
    _cmLabStop();
    cmLab.play = false;
    cmLab.step = +el.value;
    _cmLabPaint();
  }
});

window.addEventListener("resize", () => {
  if (cmLab && S.scr === "labc") {
    const host = $("cml-stage");
    const cur = _cmLabCurStep();
    if (host && cur) CMem.drawArrows(host, cur);
  }
});
