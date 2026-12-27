/* ==========================================================================
   v2.6.4 - Pseudocode Lab (SCR.labps): Language-Neutral Algorithm Runner
   Features: Live syntax editing, RUN / WATCH step-by-step playback,
   animated sorting/searching bars with pointer badges, Call Stack viewer,
   interactive Trace Table, Line Explainer, and 8 classic algorithm presets.
   Uses lkFrame + zero-flicker in-place lkRefresh("labps").
   ========================================================================== */
const PSEX = [
  ["Swap & trace", `// Swap two state boxes using a temp variable
a ← 12
b ← 35
temp ← a
a ← b
b ← temp
PRINT "After swap:", a, b`],
  ["Find maximum", `// Scan an array and maintain a loop invariant
A ← [14, 7, 29, 3, 22, 18]
maxVal ← A[0]
FOR i ← 1 TO LENGTH(A) - 1 DO
  IF A[i] > maxVal THEN
    maxVal ← A[i]
  END IF
END FOR
PRINT "Maximum =", maxVal`],
  ["Binary search", `// Binary search with low, mid, high pointers
FUNCTION binarySearch(A, target)
  low ← 0
  high ← LENGTH(A) - 1
  WHILE low ≤ high DO
    mid ← (low + high) DIV 2
    IF A[mid] = target THEN
      RETURN mid
    ELSE IF A[mid] < target THEN
      low ← mid + 1
    ELSE
      high ← mid - 1
    END IF
  END WHILE
  RETURN -1
END FUNCTION

A ← [2, 5, 9, 14, 21, 28, 35, 42]
idx ← binarySearch(A, 28)
PRINT "Found 28 at index", idx`],
  ["Bubble sort (cards)", `// Bubble sort with SWAP and array card motion
A ← [6, 2, 9, 1, 7, 3]
n ← LENGTH(A)
FOR i ← 0 TO n - 2 DO
  FOR j ← 0 TO n - 2 - i DO
    IF A[j] > A[j + 1] THEN
      SWAP A[j], A[j + 1]
    END IF
  END FOR
END FOR
PRINT "Sorted:", A`],
  ["Insertion sort (cards)", `// Insertion sort shifting elements left
A ← [5, 8, 2, 7, 1, 4]
FOR i ← 1 TO LENGTH(A) - 1 DO
  j ← i
  WHILE j > 0 AND A[j - 1] > A[j] DO
    SWAP A[j - 1], A[j]
    j ← j - 1
  END WHILE
END FOR
PRINT "Sorted:", A`],
  ["Selection sort (cards)", `// Find minimum in unsorted suffix and swap
A ← [7, 3, 9, 2, 6, 1]
n ← LENGTH(A)
FOR i ← 0 TO n - 2 DO
  minIdx ← i
  FOR j ← i + 1 TO n - 1 DO
    IF A[j] < A[minIdx] THEN
      minIdx ← j
    END IF
  END FOR
  IF minIdx ≠ i THEN
    SWAP A[i], A[minIdx]
  END IF
END FOR
PRINT "Sorted:", A`],
  ["Recursion (Call Stack)", `// Watch frames push & pop on the Call Stack
FUNCTION factorial(n)
  IF n ≤ 1 THEN
    RETURN 1
  END IF
  sub ← factorial(n - 1)
  RETURN n * sub
END FUNCTION

ans ← factorial(5)
PRINT "5! =", ans`],
  ["Memoized Fibonacci", `// Dynamic programming with a dictionary cache
memo ← {0: 0, 1: 1}

FUNCTION fib(n)
  IF HAS_KEY(memo, n) THEN
    RETURN memo[n]
  END IF
  val ← fib(n - 1) + fib(n - 2)
  memo[n] ← val
  RETURN val
END FUNCTION

PRINT "fib(6) =", fib(6)`],
  ["Stack (LIFO)", `// Last-In, First-Out stack tower
stack ← []
PUSH(stack, 10)
PUSH(stack, 25)
PUSH(stack, 40)
topVal ← PEEK(stack)
PRINT "Top is:", topVal
removed ← POP(stack)
PRINT "Popped:", removed
PUSH(stack, 99)`],
  ["Queue (FIFO)", `// First-In, First-Out service lane
queue ← []
APPEND(queue, "Job A")
APPEND(queue, "Job B")
APPEND(queue, "Job C")
served ← DEQUEUE(queue)
PRINT "Served:", served
APPEND(queue, "Job D")`],
  ["2D Grid (Matrix)", `// Scan a 3×3 matrix to find the largest cell
grid ← [[4, 9, 2], [7, 15, 6], [3, 8, 11]]
best ← grid[0][0]
FOR r ← 0 TO 2 DO
  FOR c ← 0 TO 2 DO
    IF grid[r][c] > best THEN
      best ← grid[r][c]
    END IF
  END FOR
END FOR
PRINT "Largest cell:", best`]
];

const PSL_KEYS = ["←", "≠", "≤", "≥", "DIV", "MOD", "SWAP", "IF … THEN", "END IF", "WHILE … DO", "END WHILE", "FOR … TO", "END FOR", "FUNCTION", "RETURN", "PRINT"];

let psLab = null;

function psLabNew() {
  return {
    code: PSEX[2][1],
    ex: 2,
    mode: "view",
    viewMode: "hood",
    res: null,
    guidedSteps: [],
    prevStep: null,
    step: -1,
    sel: 0,
    play: null,
    speed: 750
  };
}

function _psAllowGuided() {
  if (!psLab) return false;
  const title = PSEX[psLab.ex] ? PSEX[psLab.ex][0] : "";
  const blob = title + "\n" + (psLab.code || "");
  if (typeof Pseudo !== "undefined" && typeof Pseudo.isSearchSort === "function") return Pseudo.isSearchSort(blob);
  return /\b(sort|search)\b/i.test(blob);
}

function psLabActiveSteps() {
  if (!psLab || !psLab.res) return [];
  return psLab.viewMode === "guided" ? (psLab.guidedSteps || []) : (psLab.res.steps || []);
}

function psLabCurStep() {
  const list = psLabActiveSteps();
  return psLab && psLab.step >= 0 && list[psLab.step] ? list[psLab.step] : null;
}

function psLabPlay(on) {
  if (!psLab) return;
  clearInterval(psLab.play);
  psLab.play = null;
  const list = psLabActiveSteps();
  if (!on || !list.length) return;
  psLab.play = setInterval(() => {
    const curList = psLabActiveSteps();
    if (!psLab || S.scr !== "labps" || !curList.length || psLab.step >= curList.length - 1) {
      clearInterval(psLab && psLab.play);
      if (psLab) psLab.play = null;
      psLabPaint(false);
      return;
    }
    const prev = curList[psLab.step] || null;
    psLab.step++;
    psLab.sel = curList[psLab.step].l;
    psLab.prevStep = prev;
    psLabPaint(true);
  }, psLab.speed);
}

function psLabCodeHtml() {
  const lines = psLab.code.split("\n");
  const steps = psLabActiveSteps();
  const s = psLabCurStep();
  const cur = s ? s.l : 0;
  const badge = cur
    ? `<span class="lcp-badge is-live">Line ${cur}</span>`
    : `<span class="lcp-meta">${lines.length} lines</span>`;

  const noteFor = () => {
    if (!s) return "";
    const badgeHtml = s.kind === "cond"
      ? `<b class="${s.ok ? "cd-t" : "cd-f"}">${s.ok ? LSVG.check + "<span>true</span>" : LSVG.x + "<span>false</span>"}</b>`
      : s.kind === "swap"
        ? `<span class="cd-ev">${LSVG.swap}<span>swap</span></span>`
        : s.kind === "call"
          ? `<span class="cd-pr">call</span>`
          : s.kind === "return"
            ? `<span class="cd-t">return</span>`
            : "";
    return `<div class="cd-note">${badgeHtml ? badgeHtml + " " : ""}<code>${esc(s.note)}</code></div>`;
  };

  let h = `<div class="blk-panel lcp-panel">` +
    `<div class="blk-pbar lcp-bar">` +
      `<span class="lcp-lbl">${LSVG.code}<span>Algorithm · Pseudocode</span></span>` +
      `<div class="lcp-r">${badge}<button type="button" class="lcp-tbtn" data-psl="edit">${LSVG.edit}<span>Edit</span></button></div>` +
    `</div>` +
    lkCodeBlocksHtml(psLab.code, {
      lang: "pseudo",
      curLine: cur,
      selLine: psLab.sel,
      clickAttr: 'data-psl="line"',
      hl: typeof pseudoHighlight === "function" ? pseudoHighlight : null,
      noteFn: noteFor
    }) +
  `</div>`;
  if (psLab.res && psLab.res.err) {
    h += `<div class="qy-err" style="margin-top:10px">${esc(psLab.res.err)}</div>`;
  }
  if (psLab.res && psLab.res.trunc) {
    h += `<div class="lb-hint" style="margin-top:8px">Stopped after ${steps.length} steps (safety limit to prevent infinite loops).</div>`;
  }
  return h;
}

function psLabEditHtml() {
  const n = Math.max(12, psLab.code.split("\n").length);
  return `<div class="lcp-panel">` +
      `<div class="lcp-bar">` +
        `<span class="lcp-lbl">${LSVG.code}<span>Pseudocode</span></span>` +
        `<div class="lcp-r"><span class="lcp-meta">Ctrl+Enter to run</span><button type="button" class="lcp-tbtn on" data-psl="edit">${LSVG.check}<span>Done</span></button></div>` +
      `</div>` +
      `<div class="cd-edit lcp-edit">` +
        `<div class="cd-gut">${Array.from({ length: n }, (_, i) => i + 1).join("\n")}</div>` +
        `<textarea id="psed" spellcheck="false" autocomplete="off" autocapitalize="off">${esc(psLab.code)}</textarea>` +
      `</div>` +
      `<div class="lcp-tray"><div class="sqk" style="padding:0">${PSL_KEYS.map(k => `<button type="button" class="sqc" data-psl="ins" data-k="${esc(k)}">${esc(k)}</button>`).join("")}</div></div>` +
    `</div>` +
    `<div class="lb-hint" style="margin-top:6px">Use <code>←</code> (or <code>&lt;-</code>), <code>IF…THEN…END IF</code>, <code>FOR…TO…END FOR</code>, <code>WHILE…DO…END WHILE</code>, <code>SWAP</code>, and <code>FUNCTION</code>.</div>`;
}

function psLabPaper() {
  return psLab.mode === "edit" ? psLabEditHtml() : psLabCodeHtml();
}

function psLabArrayStageHtml() {
  if (psLab.mode === "edit") return "";
  const s = psLabCurStep();
  if (!s || typeof Pseudo === "undefined" || typeof Pseudo.structureStageHtml !== "function") return "";
  return Pseudo.structureStageHtml({ step: s, mode: psLab.viewMode, showScalars: true });
}

function psLabDock() {
  const list = psLabActiveSteps();
  const t = list.length;
  const s = psLab.step;
  const canG = _psAllowGuided();
  if (!canG && psLab.viewMode === "guided") psLab.viewMode = "hood";
  const isG = canG && psLab.viewMode === "guided";
  const modeToggle = canG
    ? `<span class="ab-tog" role="group" aria-label="View detail level">` +
        `<button type="button" class="ab-btn${!isG ? " on" : ""}" data-psl="vmode" data-m="hood">Under the Hood</button>` +
        `<button type="button" class="ab-btn${isG ? " on" : ""}" data-psl="vmode" data-m="guided">Guided</button>` +
      `</span>`
    : "";
  const scrub = t > 1
    ? `<div class="ab-scrub-row"><input type="range" class="ab-scrub" min="0" max="${t - 1}" value="${Math.max(0, s)}" data-psl-scrub="1" aria-label="Step scrubber"></div>`
    : "";
  return `<div class="cd-bt">` +
    `<button type="button" class="lb-add cd-go pri" data-psl="watch">${LSVG.eye}<span>Watch</span></button>` +
    `<button type="button" class="lb-dk cd-run-sec" data-psl="run">${LSVG.play}<span>Run</span></button>` +
    `<button type="button" class="lb-dk${psLab.mode === "edit" ? " on" : ""}" data-psl="edit">${psLab.mode === "edit" ? LSVG.check + "<span>Done</span>" : LSVG.edit + "<span>Edit</span>"}</button>` +
    modeToggle +
    (t ? `<button type="button" class="lb-dk icon-only" data-psl="prev" aria-label="Previous step">${LSVG.prev}</button>` +
      `<span class="qy-sn">${s + 1} / ${t}</span>` +
      `<button type="button" class="lb-dk icon-only" data-psl="next" aria-label="Next step">${LSVG.next}</button>` +
      `<button type="button" class="lb-dk${psLab.play ? " on" : ""}" data-psl="play">${psLab.play ? LSVG.pause + "<span>Pause</span>" : LSVG.play + "<span>Play</span>"}</button>` +
      `<span class="lb-seg" style="margin:0">${[["Slow", 1300], ["Normal", 750], ["Fast", 260]].map(([l, v]) => `<button type="button" class="lb-sg${psLab.speed === v ? " on" : ""}" data-psl="spd" data-v="${v}">${l}</button>`).join("")}</span>`
      : "") +
  `</div>` + scrub;
}

function psLabWatchHtml() {
  const steps = psLabActiveSteps();
  const s = psLabCurStep();
  if (!s) return `<div class="lb-hint">Press <b>WATCH</b> to step through your algorithm line by line. Array cards appear right under your code, with live variables here.</div>`;
  const prev = psLab.step > 0 ? steps[psLab.step - 1] : null;
  let h = "";
  if (s.arr && s.arr.length) {
    h += `<div class="cd-cn"><span><b>${s.cmps}</b> comparisons</span><span><b>${s.swaps}</b> swaps</span><span><b>${s.writes}</b> writes</span></div>`;
  }
  const names = Object.keys(s.vars || {});
  if (names.length) {
    h += `<table class="qy-t cd-vt"><thead><tr><th>Variable</th><th>Value</th></tr></thead><tbody>${names.map(k => {
      const val = Pseudo.fmtVal(s.vars[k]);
      const pVal = prev && prev.vars && Object.prototype.hasOwnProperty.call(prev.vars, k) ? Pseudo.fmtVal(prev.vars[k]) : null;
      const chg = prev && val !== pVal;
      return `<tr class="${chg ? "chg" : ""}"><td><b>${esc(k)}</b></td><td>${esc(val)}</td></tr>`;
    }).join("")}</tbody></table>`;
  } else {
    h += `<div class="lb-hint">No variables in this frame yet.</div>`;
  }
  return h;
}

function psLabStackHtml() {
  const s = psLabCurStep();
  if (!s || !s.stack || !s.stack.length) {
    return `<div class="lb-hint">Run a function or recursive algorithm (like Factorial) to watch frames push and pop on the Call Stack.</div>`;
  }
  return `<div class="ps-stack">${s.stack.slice().reverse().map((fr, idx) => {
    const top = idx === 0;
    const loc = Object.keys(fr.vars || {}).slice(0, 5).map(k => `${k}=${Pseudo.fmtVal(fr.vars[k])}`).join(", ");
    return `<div class="ps-frame${top ? " top" : ""}"><b>${esc(fr.fn)}()</b><small>${loc ? esc(loc) : "empty frame"}</small></div>`;
  }).join("")}</div>`;
}

function psLabTraceHtml() {
  if (!psLab.res || !psLab.res.steps.length) {
    return `<div class="lb-hint">Press <b>RUN</b> or <b>WATCH</b> to generate an exam-style trace table. Click any row to jump to that step.</div>`;
  }
  const tb = Pseudo.traceTable(psLab.res);
  if (!tb.cols.length) return `<div class="lb-hint">No variables recorded yet.</div>`;
  const cur = psLabCurStep();
  const curRaw = cur && cur.rawIdx != null ? cur.rawIdx : psLab.step;
  const rows = tb.rows.slice(0, 80).map(r =>
    `<tr class="${r.idx === curRaw ? "ps-cur" : ""}" data-psl="goto" data-i="${r.idx}">` +
      `<td>${r.idx + 1}</td><td>L${r.line}</td>` +
      r.cells.map(c => `<td class="${c.chg ? "chg" : ""}">${esc(c.v)}</td>`).join("") +
    `</tr>`
  ).join("");
  return `<div class="qy-tw"><table class="qy-t ps-tt"><thead><tr><th>#</th><th>Line</th>${tb.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>` +
    (tb.rows.length > 80 ? `<div class="lb-hint">Showing first 80 of ${tb.rows.length} steps.</div>` : "");
}

function psLabOutHtml() {
  const s = psLabCurStep();
  const o = s ? s.out : (psLab.res ? psLab.res.out : []);
  if (!o || !o.length) return `<div class="lb-hint">Whatever <code>PRINT</code> or <code>OUTPUT</code> writes appears here.</div>`;
  return `<div class="cd-out">${o.map(x => `<div>${esc(x)}</div>`).join("")}</div>`;
}

function psLabRead() {
  if (!psLab.res) return `<span class="lb-chip" style="--c:#2fbfa5"><i></i>Pseudocode</span><span class="lb-hint">Press RUN or WATCH, or pick an example.</span>`;
  if (psLab.res.err) return `<span class="lb-err">${esc(psLab.res.err)}</span>`;
  const t = psLabActiveSteps().length;
  const st = psLab.res.stats;
  return `<span class="lb-chip x">${psLab.viewMode === "guided" ? "beat" : "step"} ${psLab.step + 1} of ${t}</span>` +
    `<span class="lb-chip" style="--c:#4f7cff"><i></i>${st.comparisons} cmp · ${st.swaps} swaps</span>` +
    `<span class="lb-chip" style="--c:#8a5cf6"><i></i>max stack ${st.maxDepth}</span>`;
}

function psLabSecs() {
  const ex = `<div class="lb-seg" style="margin:0">${PSEX.map((e, i) => `<button type="button" class="lb-sg${psLab.ex === i ? " on" : ""}" data-psl="ex" data-i="${i}">${esc(e[0])}</button>`).join("")}</div>`;
  return [
    ["wt", "WATCH", "◉", "#4f7cff", `<div id="pslw">${psLabWatchHtml()}</div>`],
    ["st", "CALL STACK", "☰", "#8a5cf6", `<div id="psls">${psLabStackHtml()}</div>`],
    ["tt", "TRACE TABLE", "▦", "#2fbfa5", `<div id="pslt">${psLabTraceHtml()}</div>`],
    ["ou", "OUTPUT", "▤", "#f6a623", `<div id="pslo">${psLabOutHtml()}</div>`],
    ["xp", "EXPLAIN A LINE", "?", "#e94f37", `<div id="pslx">${Pseudo.explainLine(psLab.code, psLab.sel)}</div>`],
    ["ex", "EXAMPLES", "⌂", "#1b2a5c", ex]
  ];
}

SCR.labps = () => {
  if (!psLab) psLab = psLabNew();
  lkAfter(psLabMount);
  return lkFrame({
    id: "psl",
    name: "Pseudocode lab",
    paper: psLabPaper(),
    docks: [`<div id="psl-arr" class="ac-stage">${psLabArrayStageHtml()}</div>`, `<div id="pslbt">${psLabDock()}</div>`],
    read: "pslr",
    open: { wt: true, st: true, ou: true, ex: true },
    secs: psLabSecs()
  });
};

function psLabPaint(animate) {
  const p = $("lkpaper");
  if (!p) return;
  if (psLab.mode === "view") {
    const y = p.scrollTop;
    p.innerHTML = psLabPaper();
    p.scrollTop = y;
    const scEl = p.querySelector(".lcp-blocks") || p;
    const on = scEl.querySelector(".cd-ln.on");
    if (on) {
      const r = on.getBoundingClientRect();
      const q = scEl.getBoundingClientRect();
      if (r.top < q.top + 10 || r.bottom > q.bottom - 60) scEl.scrollTop += r.top - q.top - q.height / 3;
    }
  }
  const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
  set("psl-arr", psLabArrayStageHtml());
  if (animate && typeof Pseudo !== "undefined" && typeof Pseudo.animateStage === "function") {
    Pseudo.animateStage($("psl-arr"), psLab.prevStep, psLabCurStep());
  }
  set("pslw", psLabWatchHtml());
  set("psls", psLabStackHtml());
  set("pslt", psLabTraceHtml());
  set("pslo", psLabOutHtml());
  set("pslx", Pseudo.explainLine(psLab.code, psLab.sel));
  set("pslbt", psLabDock());
  set("pslr", psLabRead());
}

function psLabMount() {
  const r = $("pslr");
  if (r) r.innerHTML = psLabRead();
  const t = $("psed");
  if (t && !t._lkBound) {
    t._lkBound = true;
    t.addEventListener("input", () => {
      psLab.code = t.value;
      const g = document.querySelector(".cd-gut");
      if (g) g.textContent = Array.from({ length: Math.max(12, t.value.split("\n").length) }, (_, i) => i + 1).join("\n");
    });
    t.addEventListener("scroll", () => {
      const g = document.querySelector(".cd-gut");
      if (g) g.scrollTop = t.scrollTop;
    });
    t.addEventListener("keydown", e => {
      e.stopPropagation();
      if (e.key === "Tab") {
        e.preventDefault();
        const s = t.selectionStart;
        t.setRangeText("  ", s, t.selectionEnd, "end");
        t.dispatchEvent(new Event("input"));
      }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        psLab.code = t.value;
        psLabRunBtn(false);
      }
    });
  }
}

function psLabRunBtn(watch) {
  const t = $("psed");
  if (t) psLab.code = t.value;
  psLabPlay(false);
  psLab.mode = "view";
  psLab.res = Pseudo.run(psLab.code);
  psLab.guidedSteps = typeof Pseudo.buildGuidedSteps === "function" ? Pseudo.buildGuidedSteps(psLab.res.steps || []) : (psLab.res.steps || []);
  const list = psLabActiveSteps();
  const n = list.length;
  psLab.step = n ? (watch ? 0 : n - 1) : -1;
  psLab.prevStep = psLabCurStep();
  psLab.sel = psLab.step >= 0 ? list[psLab.step].l : 0;
  lkRefresh("labps");
  if (watch && n > 1) psLabPlay(true);
}

function psLabInsert(label) {
  const t = $("psed");
  if (!t) return;
  const map = {
    "←": " ← ", "≠": " ≠ ", "≤": " ≤ ", "≥": " ≥ ", "DIV": " DIV ", "MOD": " MOD ",
    "SWAP": "SWAP a, b",
    "IF … THEN": "IF  THEN\n  \nEND IF",
    "END IF": "\nEND IF",
    "WHILE … DO": "WHILE  DO\n  \nEND WHILE",
    "END WHILE": "\nEND WHILE",
    "FOR … TO": "FOR i ← 0 TO n - 1 DO\n  \nEND FOR",
    "END FOR": "\nEND FOR",
    "FUNCTION": "FUNCTION name(x)\n  RETURN x\nEND FUNCTION",
    "RETURN": "RETURN ",
    "PRINT": "PRINT "
  };
  const ins = map[label] != null ? map[label] : label;
  const s = t.selectionStart == null ? t.value.length : t.selectionStart;
  const e = t.selectionEnd == null ? s : t.selectionEnd;
  t.value = t.value.slice(0, s) + ins + t.value.slice(e);
  psLab.code = t.value;
  t.focus();
  try { t.setSelectionRange(s + ins.length, s + ins.length); } catch (_) {}
  t.dispatchEvent(new Event("input"));
}

function psOpen() {
  if (psLab && psLab.play) clearInterval(psLab.play);
  psLab = psLabNew();
  S.tab = "labs";
  scr("labps");
}

document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-psl]");
  if (!t || !psLab || !$("lkpaper")) return;
  const a = t.dataset.psl;
  if (a === "line") {
    psLab.sel = +t.dataset.l;
    const x = $("pslx");
    if (x) x.innerHTML = Pseudo.explainLine(psLab.code, psLab.sel);
    const p = $("lkpaper");
    p.querySelectorAll(".cd-ln.sel").forEach(n => n.classList.remove("sel"));
    const curL = psLab.res && psLab.step >= 0 && psLab.res.steps[psLab.step] ? psLab.res.steps[psLab.step].l : 0;
    if (psLab.sel !== curL) t.classList.add("sel");
    const g = document.querySelector('.gsec [data-s="xp"]');
    if (g && !g.parentNode.classList.contains("open")) g.click();
    return;
  }
  if (a === "edit") {
    const el = $("psed");
    if (el) psLab.code = el.value;
    psLabPlay(false);
    psLab.mode = psLab.mode === "edit" ? "view" : "edit";
    lkRefresh("labps");
    return;
  }
  if (a === "run") { psLabRunBtn(false); return; }
  if (a === "watch") { psLabRunBtn(true); return; }
  if (a === "ins") { psLabInsert(t.dataset.k); return; }
  if (a === "vmode") {
    const nm = t.dataset.m === "guided" ? "guided" : "hood";
    if (nm === psLab.viewMode) return;
    psLabPlay(false);
    if (psLab.res && psLab.res.steps.length && psLab.step >= 0) {
      if (nm === "guided") psLab.step = Pseudo.mapRawToGuided(psLab.guidedSteps, psLab.step);
      else psLab.step = Pseudo.mapGuidedToRaw(psLab.guidedSteps, psLab.step);
    }
    psLab.viewMode = nm;
    psLab.prevStep = psLabCurStep();
    if (psLab.prevStep) psLab.sel = psLab.prevStep.l;
    psLabPaint(false);
    return;
  }
  if (a === "prev" || a === "next") {
    const list = psLabActiveSteps();
    if (!list.length) return;
    psLabPlay(false);
    const prev = list[psLab.step] || null;
    psLab.step = Math.max(0, Math.min(list.length - 1, psLab.step + (a === "next" ? 1 : -1)));
    psLab.prevStep = prev;
    psLab.sel = list[psLab.step].l;
    psLabPaint(a === "next");
    return;
  }
  if (a === "goto") {
    if (!psLab.res || !psLab.res.steps.length) return;
    psLabPlay(false);
    const rawI = Math.max(0, Math.min(psLab.res.steps.length - 1, +t.dataset.i));
    psLab.step = psLab.viewMode === "guided" ? Pseudo.mapRawToGuided(psLab.guidedSteps, rawI) : rawI;
    psLab.prevStep = psLabCurStep();
    if (psLab.prevStep) psLab.sel = psLab.prevStep.l;
    psLabPaint(false);
    return;
  }
  if (a === "play") {
    const list = psLabActiveSteps();
    if (psLab.play) { psLabPlay(false); psLabPaint(false); return; }
    if (list.length && psLab.step >= list.length - 1) psLab.step = 0;
    psLabPlay(true);
    psLabPaint(false);
    return;
  }
  if (a === "spd") {
    psLab.speed = +t.dataset.v;
    if (psLab.play) psLabPlay(true);
    psLabPaint();
    return;
  }
  if (a === "ex") {
    psLabPlay(false);
    psLab.ex = +t.dataset.i;
    psLab.code = PSEX[psLab.ex][1];
    psLab.mode = "view";
    if (!_psAllowGuided()) psLab.viewMode = "hood";
    psLab.res = null;
    psLab.guidedSteps = [];
    psLab.prevStep = null;
    psLab.step = -1;
    psLab.sel = 0;
    lkRefresh("labps");
    return;
  }
});

document.addEventListener("input", e => {
  const el = e.target;
  if (!el || !el.dataset || !el.dataset.pslScrub || !psLab) return;
  const list = psLabActiveSteps();
  if (!list.length) return;
  psLabPlay(false);
  psLab.step = Math.max(0, Math.min(list.length - 1, +el.value));
  psLab.prevStep = list[psLab.step] || null;
  if (psLab.prevStep) psLab.sel = psLab.prevStep.l;
  psLabPaint(false);
});
