/* ==========================================================================
   v2.6.8 - Brilliant-Style Interactive Lesson Engine (js/brilliant.js)
   Upgrades Gradis `type: "teach"` / `kind: "lesson"` pages into progressive
   beat-by-beat interactive lessons with:
     - Progressive beat reveal (CONTINUE › unfolds one beat at a time)
     - Gated inline Micro-Checks (`kind: "check"`: single choice, true/false, numeric)
     - Tap-to-Reveal Insight cards (`kind: "reveal"`)
     - 5 Live Interactive Explorers (`kind: "explore"`):
         1. "complexity"    — Big-O Growth Comparator (n slider + live race bars)
         2. "binary_bits"   — 8-Bit Binary Switchboard (tap bits -> decimal/hex + target goal)
         3. "box_model"     — CSS Box Model Live Inspector (margin/border/padding/width sliders)
         4. "balance"       — Interactive Algebra Balance Scale (apply ops to both sides)
         5. "slider_formula"— General Math Formula Explorer (powered by Proof.evalMathExpr)
     - Embedded C Memory beat (`kind: "cmem"`) + Algorithm Stepper (`kind: "stepper"`)
   ========================================================================== */
(function (global) {
  "use strict";

  const _esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const _md = s => typeof md === "function" ? md(String(s == null ? "" : s)) : _esc(s);
  const _appS = () => (typeof S !== "undefined" ? S : null);
  const _appCurQ = () => (typeof curQ === "function" ? curQ() : null);

  const BR_KINDS = new Set(["intro", "check", "explore", "reveal", "cmem", "construct", "merge", "recap", "act1_hook", "act1_memories", "act1_snake", "act1_duels", "act1_flappy"]);
  const _isAct1Beat = k => k === "act1_hook" || k === "act1_memories" || k === "act1_snake" || k === "act1_duels" || k === "act1_flappy";
  const _isAct1Discovery = () => { const s = _appS(); return !!(s && s.subj === "Algorithms"); };
  const _curLessonId = () => { const s = _appS(); const qz = s && s.run && s.run.qz; return (qz && (qz.file || qz.qid) || "").replace(/^.*\//, "").replace(/\.json$/i, ""); };

  function isBrilliantPage(q) {
    if (!q || q.type !== "teach" || !Array.isArray(q.parts)) return false;
    return !!(q.interactive || q.parts.some(p => p && BR_KINDS.has(p.kind)));
  }

  function _brState(q, R) {
    if (!R.ui.br || R.ui.br.id !== q.id) {
      R.ui.br = {
        id: q.id,
        shown: 1,
        checks: {},   /* pi -> { pick, val, ok, tries, showExp } */
        reveals: {},  /* pi -> true */
        explores: {}, /* pi -> widget state */
        cmems: {},    /* pi -> { run, step, mode } */
        recaps: {}    /* pi -> { checked: { [idx]: bool } } */
      };
    }
    return R.ui.br;
  }

  function _isBeatLocked(p, pi, br) {
    if (!p) return false;
    if (p.kind === "intro") return false;
    if (p.kind === "check") {
      const st = br.checks[pi];
      return !(st && st.ok);
    }
    if (p.kind === "reveal" && p.required) {
      return !br.reveals[pi];
    }
    if (p.kind === "explore" && p.required) {
      const st = br.explores[pi];
      return !(st && st.done);
    }
    if (p.kind === "construct") {
      const st = br.explores[pi];
      if (p.required && !(st && st.done)) return true;
      if (p.postQlc && !(st && st.done && st.qlc && st.qlc.ok)) return true;
      return false;
    }
    if (p.kind === "merge" && p.required) {
      const st = br.explores[pi];
      return !(st && st.done);
    }
    if (_isAct1Beat(p.kind) && typeof global.GradisAct1 !== "undefined") {
      return global.GradisAct1.isBeatLocked(p, pi, br);
    }
    if (p.kind === "recap" && _isAct1Discovery() && Array.isArray(p.definitions) && p.definitions.length) {
      const st = br.recaps[pi];
      return !(st && st.gatePassed);
    }
    return false;
  }

  function brilliantMore(q, R) {
    if (!isBrilliantPage(q) || !R) return false;
    const br = _brState(q, R);
    return br.shown < q.parts.length;
  }

  function brilliantLocked(q, R) {
    if (!isBrilliantPage(q) || !R) return false;
    const br = _brState(q, R);
    const curIdx = Math.min(q.parts.length - 1, Math.max(0, br.shown - 1));
    return _isBeatLocked(q.parts[curIdx], curIdx, br);
  }

  function brilliantAdvance(q, R) {
    if (!isBrilliantPage(q) || !R) return false;
    const br = _brState(q, R);
    if (brilliantLocked(q, R)) {
      if (typeof toast === "function") toast("COMPLETE THE INTERACTIVE STEP FIRST");
      const b = document.getElementById("main");
      if (b) { b.classList.remove("nope"); void b.offsetWidth; b.classList.add("nope"); }
      return true;
    }
    if (br.shown < q.parts.length) {
      if (typeof global.GradisAct1 !== "undefined") global.GradisAct1.stopEngines();
      br.shown++;
      if (typeof renderQ === "function") renderQ();
      requestAnimationFrame(() => {
        const body = document.querySelector(".body");
        if (body) body.scrollTop = 0;
      });
      return true;
    }
    return false;
  }


  /* ---------- High-Abstraction Animated Delivery Scene Engine (v2.6.9) ---------- */
  let _dlvTimer = null;
  function _dlvStop() { if (_dlvTimer) { clearInterval(_dlvTimer); _dlvTimer = null; } }

  function _dlvBuildTrace(p, scIdx) {
    const mode = p.mode || "linear";
    const steps = [];

    if (mode === "linear") {
      const buggy = scIdx === 1;
      const target = Number(p.target) || 3;
      const houses = 4;
      const code = buggy
        ? ["1. DROP package", "2. MOVE right (to House 1)", "3. MOVE right (to House 2)", "4. MOVE right (to House 3)"]
        : ["1. MOVE right (to House 1)", "2. MOVE right (to House 2)", "3. MOVE right (to House 3)", "4. DROP package at House 3"];

      steps.push({ pos: 0, bag: 1, delivered: [], droppedAt: null, line: -1, gate: null, msg: buggy ? "Buggy order loaded! Watch what happens when we DROP first." : "Ready at Depot with 1 package for House #" + target + "." });
      if (buggy) {
        steps.push({ pos: 0, bag: 0, delivered: [], droppedAt: 0, line: 0, gate: { label: "ORDER", ok: false, txt: "DROPPED AT DEPOT!" }, msg: "Oops! Dropped the package right outside the Depot!" });
        for (let h = 1; h <= target; h++) {
          steps.push({ pos: h, bag: 0, delivered: [], droppedAt: 0, line: h, gate: { label: "BAG", ok: false, txt: "EMPTY (0)" }, msg: h < target ? `Driving to House #${h} with an empty bag…` : `Arrived at House #${target} — no package left! Sequence order failed.` });
        }
      } else {
        for (let h = 1; h <= target; h++) {
          steps.push({ pos: h, bag: 1, delivered: [], droppedAt: null, line: h - 1, gate: { label: "STEP", ok: true, txt: `MOVE → #${h}` }, msg: h < target ? `Step ${h}: Moved to House #${h} (keep going to #${target}).` : `Step ${h}: Reached target House #${target}!` });
        }
        steps.push({ pos: target, bag: 0, delivered: [target], droppedAt: target, line: 3, gate: { label: "RESULT", ok: true, txt: "DELIVERED ✓" }, msg: `Step 4: Dropped package safely at House #${target}! Exact order worked.` });
      }
      return { houses, target, code, steps, scenarios: ["Correct Order", "Buggy Order (Drop First)"] };
    }

    if (mode === "repeat") {
      const counts = [3, 4, 5];
      const count = counts[scIdx] || Number(p.count) || 5;
      const houses = 5;
      const code = [
        `REPEAT ${count} TIMES (i = 1 to ${count}):`,
        "   MOVE right to next house",
        "   DROP 1 package on porch",
        "END REPEAT"
      ];
      const del = [];
      steps.push({ pos: 0, bag: count, delivered: [], line: 0, iter: 0, gate: { label: "COUNTER", ok: true, txt: `0 / ${count}` }, msg: `Loaded ${count} packages. We know the exact count (${count}), so REPEAT fits perfectly!` });
      for (let i = 1; i <= count; i++) {
        steps.push({ pos: i, bag: count - i + 1, delivered: del.slice(), line: 1, iter: i, gate: { label: "LOOP i", ok: true, txt: `i = ${i} of ${count}` }, msg: `Pass ${i} of ${count}: Gliding to House #${i}.` });
        del.push(i);
        steps.push({ pos: i, bag: count - i, delivered: del.slice(), line: 2, iter: i, gate: { label: "DROP", ok: true, txt: `${i} / ${count} DONE` }, msg: `Pass ${i} of ${count}: Dropped package at House #${i}!` });
      }
      steps.push({ pos: count, bag: 0, delivered: del.slice(), line: 3, iter: count, gate: { label: "FINISHED", ok: true, txt: `ALL ${count} DONE ✓` }, msg: `Counted loop finished after exactly ${count} deliveries!` });
      return { houses, target: null, code, steps, scenarios: ["3 Houses", "4 Houses", "5 Houses"] };
    }

    if (mode === "while") {
      const startBag = scIdx === 1 ? 0 : 3;
      const houses = 4;
      const code = [
        "WHILE (bag > 0) DO:",
        "   MOVE right to next house",
        "   DROP 1 package (bag ← bag - 1)",
        "END WHILE"
      ];
      const del = [];
      let bag = startBag;
      let pos = 0;
      steps.push({ pos: 0, bag, delivered: [], line: -1, gate: { label: "CHECK FIRST", ok: bag > 0, txt: `bag = ${bag}` }, msg: startBag === 0 ? "Bag starts EMPTY (0 packages)! Watch what WHILE checks first." : `Bag has ${bag} packages. WHILE tests (bag > 0) BEFORE every move.` });
      while (true) {
        const cond = bag > 0;
        steps.push({
          pos, bag, delivered: del.slice(), line: 0,
          gate: { label: "bag > 0 ?", ok: cond, txt: cond ? `${bag} > 0 TRUE ✓` : "0 > 0 FALSE ✗" },
          msg: cond ? `Pre-test check: bag is ${bag} (> 0) → TRUE! Enter loop.` : (startBag === 0 ? "Pre-test check: bag is 0 → FALSE immediately! Loop ran 0 times." : "Pre-test check: bag is 0 → FALSE! Stop cleanly.")
        });
        if (!cond) break;
        pos++;
        steps.push({ pos, bag, delivered: del.slice(), line: 1, gate: { label: "ACTION", ok: true, txt: `MOVE → #${pos}` }, msg: `Driving to House #${pos}…` });
        bag--;
        del.push(pos);
        steps.push({ pos, bag, delivered: del.slice(), line: 2, gate: { label: "BAG LEFT", ok: bag > 0, txt: `bag = ${bag}` }, msg: `Delivered to House #${pos}! Packages left: ${bag}.` });
      }
      steps.push({ pos, bag, delivered: del.slice(), line: 3, gate: { label: "DONE", ok: true, txt: `${del.length} DELIVERED` }, msg: startBag === 0 ? "WHILE finished with 0 moves — pre-test loops protect against empty input!" : `WHILE finished after delivering all ${del.length} packages.` });
      return { houses, target: null, code, steps, scenarios: ["3 Packages (Normal)", "0 Packages (Empty Bag!)"] };
    }

    /* mode === "until" (REPEAT ... UNTIL post-test loop) */
    const target = scIdx === 1 ? 1 : 4;
    const houses = 4;
    const code = [
      "REPEAT:",
      "   MOVE right to next house",
      "   CHECK house number",
      `UNTIL (house == ${target})`,
      "DROP package at target house"
    ];
    let pos = 0;
    steps.push({ pos: 0, bag: 1, delivered: [], line: 0, gate: { label: "POST-TEST", ok: true, txt: "RUNS ≥ 1 TIME" }, msg: `Looking for House #${target}. REPEAT ... UNTIL moves first, then checks the exit condition!` });
    do {
      pos++;
      steps.push({ pos, bag: 1, delivered: [], line: 1, gate: { label: "ACTION", ok: true, txt: `MOVE → #${pos}` }, msg: `Entered loop body: Moved to House #${pos}.` });
      const hit = pos === target;
      steps.push({
        pos, bag: 1, delivered: [], line: 3,
        gate: { label: `house == ${target} ?`, ok: hit, txt: hit ? `${pos} == ${target} TRUE ✓` : `${pos} == ${target} FALSE` },
        msg: hit ? `Post-test check: House #${pos} matches #${target} → TRUE! Exit loop.` : `Post-test check: House #${pos} ≠ #${target} → FALSE, repeat again!`
      });
    } while (pos !== target && pos < houses);
    steps.push({ pos, bag: 0, delivered: [target], line: 4, gate: { label: "DELIVERED", ok: true, txt: `HOUSE #${target} ✓` }, msg: target === 1 ? "Found on the very first pass! REPEAT ... UNTIL always runs at least once." : `Exited loop at House #${target} and delivered the package!` });
    return { houses, target, code, steps, scenarios: ["Target: House #4", "Target: House #1 (1 Pass)"] };
  }

  function _dlvSvg(trace, st) {
    const cur = trace.steps[st.step] || trace.steps[0];
    const houses = trace.houses || 4;
    const xs = houses === 5 ? [44, 142, 236, 330, 424, 518] : [52, 174, 294, 414, 516];
    const riderX = xs[Math.min(xs.length - 1, Math.max(0, cur.pos))];
    const delSet = new Set(cur.delivered || []);

    /* Depot at xs[0] */
    const depot = `<g transform="translate(${xs[0] - 28}, 52)">` +
      `<rect x="0" y="16" width="56" height="44" rx="6" fill="#3a5fc4" stroke="#1c2a5e" stroke-width="2.5"/>` +
      `<polygon points="-4,18 28,0 60,18" fill="#ffcb3d" stroke="#1c2a5e" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<rect x="15" y="34" width="26" height="26" rx="3" fill="#14204a"/>` +
      `<text x="28" y="30" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">DEPOT</text>` +
      (cur.droppedAt === 0 ? `<rect x="40" y="46" width="16" height="14" rx="3" fill="#ff7a59" stroke="#1c2a5e" stroke-width="2"/><text x="48" y="56" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">✗</text>` : "") +
    `</g>`;

    /* Numbered Houses */
    let housesSvg = "";
    for (let h = 1; h <= houses; h++) {
      const hx = xs[h];
      const isDel = delSet.has(h);
      const isTarget = trace.target === h;
      const isHere = cur.pos === h;
      const wall = isDel ? "#d9f5f0" : (isHere ? "#fff6d6" : "#ffffff");
      const roof = isDel ? "#1d8174" : (isTarget ? "#ff7a59" : "#5b8cff");
      housesSvg += `<g transform="translate(${hx - 27}, 54)">` +
        `<rect x="2" y="18" width="50" height="40" rx="5" fill="${wall}" stroke="#1c2a5e" stroke-width="2.4"/>` +
        `<polygon points="-3,20 27,0 57,20" fill="${roof}" stroke="#1c2a5e" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<rect x="20" y="36" width="14" height="22" rx="2.5" fill="${isDel ? "#2fb5a3" : "#1c2a5e"}"/>` +
        `<rect x="8" y="26" width="9" height="9" rx="2" fill="${isDel || isHere ? "#ffcb3d" : "#dbe5ff"}" stroke="#1c2a5e" stroke-width="1.5"/>` +
        `<rect x="37" y="26" width="9" height="9" rx="2" fill="${isDel || isHere ? "#ffcb3d" : "#dbe5ff"}" stroke="#1c2a5e" stroke-width="1.5"/>` +
        `<circle cx="27" cy="11" r="8" fill="#1c2a5e"/><text x="27" y="14.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">${h}</text>` +
        (isTarget && !isDel ? `<g transform="translate(46, -2)"><circle cx="0" cy="0" r="9" fill="#ffcb3d" stroke="#1c2a5e" stroke-width="1.8"/><text x="0" y="3.5" text-anchor="middle" font-size="11" font-weight="800" fill="#1c2a5e">*</text></g>` : "") +
        (isDel ? `<g class="dlv-pkg" transform="translate(38, 42)"><rect x="0" y="0" width="18" height="16" rx="3.5" fill="#ffcb3d" stroke="#1c2a5e" stroke-width="2"/><path d="M0,7 H18 M9,0 V16" stroke="#c98a00" stroke-width="1.8"/><circle cx="17" cy="0" r="7" fill="#1d8174"/><text x="17" y="3" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">✓</text></g>` : "") +
      `</g>`;
    }

    /* Animated Delivery Scooter Rider */
    const bagStack = cur.bag > 0
      ? `<rect x="-26" y="-26" width="16" height="14" rx="3" fill="#ffcb3d" stroke="#1c2a5e" stroke-width="2"/><text x="-18" y="-16" text-anchor="middle" font-size="9" font-weight="800" fill="#1c2a5e">${cur.bag}</text>`
      : "";

    const rider = `<g class="dlv-rider" style="transform:translate(${riderX}px, 146px)">` +
      bagStack +
      `<path d="M-18,-10 L10,-10 L16,-24 L22,-24" fill="none" stroke="#1c2a5e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="-14" y="-15" width="24" height="9" rx="4.5" fill="#ff7a59" stroke="#1c2a5e" stroke-width="2.2"/>` +
      `<circle cx="4" cy="-28" r="7.5" fill="#5b8cff" stroke="#1c2a5e" stroke-width="2.2"/>` +
      `<circle cx="-11" cy="-2" r="7" fill="#1c2a5e"/><circle cx="-11" cy="-2" r="2.6" fill="#fff"/>` +
      `<circle cx="15" cy="-2" r="7" fill="#1c2a5e"/><circle cx="15" cy="-2" r="2.6" fill="#fff"/>` +
    `</g>`;

    return `<svg class="dlv-svg" viewBox="0 0 560 176" role="img" aria-label="Animated delivery street">` +
      `<rect x="0" y="0" width="560" height="114" rx="12" fill="#e8f1ff"/>` +
      `<circle cx="96" cy="24" r="11" fill="#fff" opacity="0.85"/><circle cx="110" cy="24" r="14" fill="#fff" opacity="0.85"/><circle cx="124" cy="26" r="10" fill="#fff" opacity="0.85"/>` +
      `<circle cx="430" cy="22" r="10" fill="#fff" opacity="0.85"/><circle cx="444" cy="20" r="13" fill="#fff" opacity="0.85"/>` +
      `<rect x="0" y="112" width="560" height="64" rx="10" fill="#2b3868"/>` +
      `<line x1="16" y1="146" x2="544" y2="146" stroke="#ffcb3d" stroke-width="3" stroke-dasharray="14 12" opacity="0.7"/>` +
      depot + housesSvg + rider +
    `</svg>`;
  }

  function _dlvRender(p, pi, br) {
    const st = br.explores[pi] || (br.explores[pi] = { sc: 0, step: 0, playing: false, seenSc: { 0: false }, done: false });
    const trace = _dlvBuildTrace(p, st.sc);
    st.step = Math.max(0, Math.min(trace.steps.length - 1, st.step));
    const cur = trace.steps[st.step];

    const scHtml = trace.scenarios.length > 1
      ? `<div class="dlv-scs">${trace.scenarios.map((lb, si) =>
          `<button type="button" class="dlv-sc${st.sc === si ? " on" : ""}" data-a="br:dlvsc:${pi}:${si}">${_esc(lb)}</button>`
        ).join("")}</div>`
      : "";

    const gateHtml = cur.gate
      ? `<span class="dlv-gate ${cur.gate.ok ? "ok" : "bad"}"><small>${_esc(cur.gate.label)}</small> <b>${_esc(cur.gate.txt)}</b></span>`
      : "";

    const hudHtml = `<div class="dlv-hud">` +
      `<span class="dlv-chip">${_BSVG.drop}<span>BAG: <b>${cur.bag}</b></span></span>` +
      `<span class="dlv-chip">${_BSVG.home}<span>DELIVERED: <b>${cur.delivered.length}</b></span></span>` +
      gateHtml +
    `</div>`;

    const codeHtml = `<div class="dlv-code">${trace.code.map((ln, li) =>
      `<div class="dlv-cl${cur.line === li ? " on" : ""}">${_esc(ln)}</div>`
    ).join("")}</div>`;

    const ctrlHtml = `<div class="stw-ctrl dlv-ctrl">` +
      `<button type="button" class="stw-cbtn" data-a="br:dlv:${pi}:rst" aria-label="Reset">${_BSVG.reset}</button>` +
      `<button type="button" class="stw-cbtn pri" data-a="br:dlv:${pi}:play">${st.playing ? _BSVG.pause + "<span>Pause</span>" : (st.step >= trace.steps.length - 1 ? _BSVG.reset + "<span>Replay</span>" : _BSVG.play + "<span>Play</span>")}</button>` +
      `<button type="button" class="stw-cbtn" data-a="br:dlv:${pi}:next"${st.step >= trace.steps.length - 1 ? " disabled" : ""}>STEP ›</button>` +
      `<span class="stw-cnt">${st.step + 1} / ${trace.steps.length}</span>` +
    `</div>`;

    return `${scHtml}${hudHtml}<div class="dlv-stage">${_dlvSvg(trace, st)}</div>` +
      `<div class="ac-story dlv-msg">${_esc(cur.msg)}</div>` +
      `${codeHtml}${ctrlHtml}`;
  }


  /* ---------- Brilliant-Style Block Constructor + Top-Down Map (v2.6.12) ---------- */
  let _blkTimer = null;
  let _blkHoldTimer = null;
  let _blkUid = 1;
  function _blkStop() {
    if (_blkTimer) { clearInterval(_blkTimer); _blkTimer = null; }
    if (_blkHoldTimer) { clearTimeout(_blkHoldTimer); _blkHoldTimer = null; }
  }
  function _newUid() { return "b" + (_blkUid++); }

  /* Crisp inline SVGs (zero emoji stickers) */
  const _BSVG = {
    loop:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 6.5A4.7 4.7 0 0 0 4 4.8L2.5 6.3"/><path d="M2.5 3.3v3h3"/><path d="M3.5 9.5a4.7 4.7 0 0 0 8.5 1.7l1.5-1.5"/><path d="M13.5 12.7v-3h-3"/></svg>`,
    branch:`<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4" cy="4" r="1.5"/><circle cx="12" cy="4" r="1.5"/><circle cx="8" cy="12.2" r="1.5"/><path d="M4 5.5v1.6c0 1.3 1 2.2 2.3 2.5L8 10.7M12 5.5v1.6c0 1.3-1 2.2-2.3 2.5L8 10.7"/></svg>`,
    fwd:   `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3.2"/><path d="M4.2 7L8 3.2 11.8 7"/></svg>`,
    back:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v9.8"/><path d="M4.2 9L8 12.8 11.8 9"/></svg>`,
    turnL: `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 13V8.2a3 3 0 0 0-3-3H3.5"/><path d="M6.4 2.4L3.2 5.2 6.4 8"/></svg>`,
    turnR: `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 13V8.2a3 3 0 0 1 3-3h5"/><path d="M9.6 2.4l3.2 2.8L9.6 8"/></svg>`,
    pour:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5h5.5a3 3 0 0 1 3 3V13"/><path d="M8.8 10.4L11.5 13l2.7-2.6"/></svg>`,
    right: `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h9.5"/><path d="M8.8 4.2L12.8 8l-4 3.8"/></svg>`,
    left:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8H3.5"/><path d="M7.2 4.2L3.2 8l4 3.8"/></svg>`,
    up:    `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3.5"/><path d="M4.2 7.2L8 3.2l3.8 4"/></svg>`,
    down:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v9.5"/><path d="M4.2 8.8L8 12.8l3.8-4"/></svg>`,
    drop:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2l5 2.7v6.2L8 13.8l-5-2.7V4.9L8 2.2z"/><path d="M3 4.9L8 7.6l5-2.7"/><path d="M8 7.6v6.2"/></svg>`,
    play:  `<svg class="bsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2L12.8 8l-8.3 4.8V3.2z"/></svg>`,
    pause: `<svg class="bsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.8" y="3" width="3" height="10" rx="1"/><rect x="9.2" y="3" width="3" height="10" rx="1"/></svg>`,
    bolt:  `<svg class="bsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.2 1.8L3.6 9h4l-.8 5.2L12.4 7h-4l.8-5.2z"/></svg>`,
    bulb:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.8 11.2c0-1.1-1.6-2-1.6-4a3.8 3.8 0 1 1 7.6 0c0 2-1.6 2.9-1.6 4H5.8z"/><path d="M6.2 13.4h3.6"/></svg>`,
    reset: `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2L3 6.5"/><path d="M3 3.2v3.3h3.3"/></svg>`,
    check: `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>`,
    x:     `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`,
    plus:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg>`,
    target:`<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none"/></svg>`,
    prev:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`,
    next:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`,
    code:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`,
    home:  `<svg class="bsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.6L8 3l5.5 4.6V13.2a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8V7.6z"/></svg>`
  };

  function _actIcon(id) {
    if (id === "move_f") return _BSVG.fwd;
    if (id === "move_b") return _BSVG.back;
    if (id === "turn_l") return _BSVG.turnL;
    if (id === "turn_r") return _BSVG.turnR;
    if (id === "move_u") return _BSVG.up;
    if (id === "move_l") return _BSVG.left;
    if (id === "move_d") return _BSVG.down;
    if (id === "drop") return _BSVG.drop;
    if (id === "pour") return _BSVG.pour;
    return _BSVG.right;
  }

  function _ctrlIcon(ctrl) {
    return (ctrl === "if" || ctrl === "if_else") ? _BSVG.branch : _BSVG.loop;
  }

  function _blkCases(p) {
    if (Array.isArray(p.cases) && p.cases.length) return p.cases;
    return [{
      label: p.caseLabel || "Street Grid",
      gridSize: Number(p.gridSize) || 4,
      depot: p.depot || [0, 0],
      startDir: p.startDir != null ? Number(p.startDir) : 0,
      targets: Array.isArray(p.targets) ? p.targets : [[2, 0]],
      obstacles: Array.isArray(p.obstacles) ? p.obstacles : [],
      reachGoal: !!p.reachGoal,
      bag: p.bag != null ? Number(p.bag) : (Array.isArray(p.targets) ? p.targets.length : 1),
      starTarget: !!p.starTarget
    }];
  }

  const _BR_PRAISE = [
    "Nice! Clean logic.",
    "Spot on! Every step clicked.",
    "Smooth execution — zero bugs.",
    "Sharp thinking! Runs cleanly.",
    "Nailed it! Works like a charm.",
    "Solid flow! Cleanly built."
  ];
  function _pickPraise(pi) {
    return _BR_PRAISE[(pi + Math.floor(Math.random() * _BR_PRAISE.length)) % _BR_PRAISE.length];
  }
  const _FIREWORK_SVG = `<svg class="blk-fw-svg" viewBox="0 0 180 96" aria-hidden="true">` +
    `<g class="blk-fw-rays">` +
      `<line x1="90" y1="48" x2="90" y2="8" stroke="#ffcb3d" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="128" y2="16" stroke="#10b981" stroke-width="2.8" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="156" y2="38" stroke="#3b82f6" stroke-width="2.6" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="148" y2="70" stroke="#ff7a59" stroke-width="2.8" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="112" y2="86" stroke="#ffcb3d" stroke-width="2.6" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="68" y2="86" stroke="#10b981" stroke-width="2.6" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="32" y2="70" stroke="#3b82f6" stroke-width="2.8" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="24" y2="38" stroke="#ff7a59" stroke-width="2.6" stroke-linecap="round"/>` +
      `<line x1="90" y1="48" x2="52" y2="16" stroke="#ffcb3d" stroke-width="2.8" stroke-linecap="round"/>` +
    `</g>` +
    `<g class="blk-fw-dots">` +
      `<circle cx="38" cy="22" r="3.2" fill="#3b82f6"/>` +
      `<circle cx="144" cy="22" r="3.4" fill="#ffcb3d"/>` +
      `<circle cx="164" cy="54" r="3" fill="#10b981"/>` +
      `<circle cx="16" cy="54" r="3" fill="#ff7a59"/>` +
      `<circle cx="56" cy="84" r="2.8" fill="#ffcb3d"/>` +
      `<circle cx="126" cy="84" r="2.8" fill="#3b82f6"/>` +
    `</g>` +
  `</svg>`;

  let _cupTimer = null;
  function _cupStop() { if (_cupTimer) { clearInterval(_cupTimer); _cupTimer = null; } }
  let _mrgTimers = [];
  function _mrgStop() { _mrgTimers.forEach(t => clearTimeout(t)); _mrgTimers = []; }

  function _blkCloneNodes(list) {
    return (list || []).map(b => b.kind === "ctrl"
      ? {
          uid: _newUid(), kind: "ctrl", ctrl: b.ctrl, times: b.times, cond: b.cond,
          kw: b.kw, label: b.label || "", footerCond: b.footerCond || "",
          children: _blkCloneNodes(b.children),
          elseChildren: Array.isArray(b.elseChildren) ? _blkCloneNodes(b.elseChildren) : (b.ctrl === "if_else" ? [] : undefined)
        }
      : { uid: _newUid(), kind: "act", id: b.id, kw: b.kw, label: b.label || "" }
    );
  }

  function _blkInit(p) {
    const starter = p && Array.isArray(p.starter) && p.starter.length ? _blkCloneNodes(p.starter) : [];
    const firstCtrl = starter.find(b => b.kind === "ctrl");
    return {
      blocks: starter,
      targetUid: firstCtrl ? firstCtrl.uid : null,
      targetBranch: "children", /* "children" | "elseChildren" */
      sc: 0,
      showSol: false,
      hideChallengeCard: false,
      sim: null,
      fullSim: null,
      caseResults: null,
      caseStatuses: {},
      seqRunning: false,
      seqAllDone: false,
      qlc: null,
      playing: false,
      done: false,
      prevTrailLen: 0
    };
  }

  function _blkCountNodes(blocks) {
    let n = 0;
    (blocks || []).forEach(b => {
      n++;
      if (b.kind === "ctrl") {
        if (Array.isArray(b.children)) n += _blkCountNodes(b.children);
        if (Array.isArray(b.elseChildren)) n += _blkCountNodes(b.elseChildren);
      }
    });
    return n;
  }

  function _blkFindNode(blocks, uid) {
    if (!uid) return null;
    for (const b of (blocks || [])) {
      if (b.uid === uid) return b;
      if (b.kind === "ctrl") {
        const hit1 = _blkFindNode(b.children, uid);
        if (hit1) return hit1;
        const hit2 = _blkFindNode(b.elseChildren, uid);
        if (hit2) return hit2;
      }
    }
    return null;
  }

  function _blkRemoveNode(blocks, uid) {
    return (blocks || []).filter(b => b.uid !== uid).map(b => {
      if (b.kind === "ctrl") {
        b.children = _blkRemoveNode(b.children, uid);
        if (Array.isArray(b.elseChildren)) b.elseChildren = _blkRemoveNode(b.elseChildren, uid);
      }
      return b;
    });
  }

  function _blkHasCtrl(blocks, kind) {
    return (blocks || []).some(b => {
      if (b.kind !== "ctrl") return false;
      const nonEmpty = (b.children && b.children.length > 0) || (b.elseChildren && b.elseChildren.length > 0);
      if (b.ctrl === kind && nonEmpty) return true;
      return _blkHasCtrl(b.children, kind) || _blkHasCtrl(b.elseChildren, kind);
    });
  }

  function _dirVec(dir) {
    const d = ((Number(dir) % 360) + 360) % 360;
    if (d === 90) return [0, 1];
    if (d === 180) return [-1, 0];
    if (d === 270) return [0, -1];
    return [1, 0];
  }

  function _dirName(dir) {
    const d = ((Number(dir) % 360) + 360) % 360;
    return d === 0 ? "East" : d === 90 ? "South" : d === 180 ? "West" : "North";
  }

  function _blkRunCase(p, blocks, cObj) {
    const gridN = Number(cObj.gridSize || p.gridSize) || 4;
    const depot = cObj.depot || p.depot || [0, 0];
    const targets = Array.isArray(cObj.targets) ? cObj.targets : [];
    const obstacles = Array.isArray(cObj.obstacles) ? cObj.obstacles : (Array.isArray(p.obstacles) ? p.obstacles : []);
    const goalMode = (typeof GradisActions !== "undefined" && GradisActions.resolveGoalMode)
      ? GradisActions.resolveGoalMode(p, cObj)
      : ((cObj.reachGoal || p.reachGoal) ? "arrive" : "deliver");
    const reachGoal = goalMode === "arrive";
    const bagInit = cObj.bag != null ? Number(cObj.bag) : targets.length;
    const maxOps = Number(p.maxOps) || 40;

    let x = depot[0], y = depot[1], bag = bagInit;
    let dir = cObj.startDir != null ? Number(cObj.startDir) : (p.startDir != null ? Number(p.startDir) : 0);
    dir = ((dir % 360) + 360) % 360;
    let rot = dir;
    const delivered = new Set();
    const trail = [[x, y]];
    const remNow = () => Math.max(0, targets.length - delivered.size);
    const steps = [{
      x, y, dir, rot, bag,
      rem: targets.length,
      del: [],
      trail: [[x, y]],
      ref: null, part: null,
      gate: null,
      lostDrop: null,
      msg: `Ready at Depot (${x},${y}) facing ${_dirName(dir)} — ${targets.length} remaining.`
    }];
    let ops = 0;
    let ok = true;
    let failMsg = "";

    const pushStep = (ref, part, msg, gate, bad, lostDrop) => {
      steps.push({
        x, y, dir, rot, bag,
        rem: remNow(),
        del: [...delivered],
        trail: trail.map(pt => [pt[0], pt[1]]),
        ref, part, gate: gate || null,
        bad: !!bad,
        lostDrop: lostDrop || null,
        msg
      });
    };

    const isBlockedAhead = () => {
      const [dx, dy] = _dirVec(dir);
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= gridN || ny < 0 || ny >= gridN) return true;
      return obstacles.some(([ox, oy]) => ox === nx && oy === ny);
    };

    const evalCond = (cond) => {
      if (cond === "bag_gt_0") {
        const res = bag > 0;
        return { ok: res, txt: res ? `remaining (${bag}) > 0 · TRUE` : `remaining (0) > 0 · FALSE` };
      }
      if (cond === "at_target" || cond === "at_house") {
        const idx = targets.findIndex(([tx, ty]) => tx === x && ty === y);
        const res = idx >= 0 && !delivered.has(idx);
        return { ok: res, txt: res ? `at house · TRUE` : `no house here · FALSE` };
      }
      if (cond === "all_delivered") {
        const res = delivered.size >= targets.length;
        return { ok: res, txt: res ? `0 left · TRUE (exit)` : `${remNow()} left · FALSE` };
      }
      if (cond === "road_blocked") {
        const res = isBlockedAhead();
        return { ok: res, txt: res ? `road blocked ahead · TRUE` : `road clear ahead · FALSE` };
      }
      if (cond === "road_clear") {
        const res = !isBlockedAhead();
        return { ok: res, txt: res ? `road clear ahead · TRUE` : `road blocked ahead · FALSE` };
      }
      return { ok: false, txt: "FALSE" };
    };

    const tryMoveDelta = (node, dx, dy, moveLabel) => {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= gridN || ny < 0 || ny >= gridN) {
        ok = false;
        failMsg = `Hit the edge of the street map at (${x},${y})! The courier tried to drive off the grid, so the program stopped. Check how many MOVE steps you placed or add a TURN before reaching the border.`;
        pushStep(node.uid, "body", failMsg, { ok: false, txt: "MAP EDGE" }, true);
        return false;
      }
      if (obstacles.some(([ox, oy]) => ox === nx && oy === ny)) {
        ok = false;
        failMsg = `Crashed into the roadblock cone at (${nx},${ny})! A computer cannot automatically steer around obstacles — it drove straight into the blocked tile because your code told it to. Turn around the cone first, then continue forward.`;
        pushStep(node.uid, "body", failMsg, { ok: false, txt: "ROADBLOCK" }, true);
        return false;
      }
      x = nx; y = ny;
      trail.push([x, y]);
      ops++;
      if (reachGoal) {
        const hitIdx = targets.findIndex(([tx, ty]) => tx === x && ty === y);
        if (hitIdx >= 0 && !delivered.has(hitIdx)) {
          delivered.add(hitIdx);
          pushStep(node.uid, "body", `Arrived at the destination (${x},${y})!`, { ok: true, txt: "ARRIVED" }, false);
          return true;
        }
      }
      pushStep(node.uid, "body", `${moveLabel} to (${x},${y}).`, null, false);
      return true;
    };

    const execAction = (node) => {
      if (!ok) return false;
      if (ops >= maxOps) {
        ok = false;
        failMsg = `Infinite-loop safety stop! Your code ran ${maxOps} steps without finishing. When a loop never makes progress toward its stop condition, a computer repeats it forever.`;
        pushStep(node.uid, "body", failMsg, { ok: false, txt: "LOOP LIMIT" }, true);
        return false;
      }
      if (node.id === "turn_l") {
        dir = (dir + 270) % 360;
        rot -= 90;
        ops++;
        pushStep(node.uid, "body", `Turned left — now facing ${_dirName(dir)}.`, null, false);
        return true;
      }
      if (node.id === "turn_r") {
        dir = (dir + 90) % 360;
        rot += 90;
        ops++;
        pushStep(node.uid, "body", `Turned right — now facing ${_dirName(dir)}.`, null, false);
        return true;
      }
      if (node.id === "move_f") {
        const [dx, dy] = _dirVec(dir);
        return tryMoveDelta(node, dx, dy, "Moved forward");
      }
      if (node.id === "move_b") {
        const [dx, dy] = _dirVec(dir);
        return tryMoveDelta(node, -dx, -dy, "Moved back");
      }
      if (node.id === "move_r" || node.id === "move_l" || node.id === "move_d" || node.id === "move_u") {
        const dx = node.id === "move_r" ? 1 : node.id === "move_l" ? -1 : 0;
        const dy = node.id === "move_d" ? 1 : node.id === "move_u" ? -1 : 0;
        const targetDir = dx > 0 ? 0 : dx < 0 ? 180 : dy > 0 ? 90 : 270;
        let diff = ((targetDir - dir + 540) % 360) - 180;
        rot += diff;
        dir = targetDir;
        return tryMoveDelta(node, dx, dy, "Drove");
      }
      if (node.id === "drop") {
        if (bag <= 0) {
          ok = false;
          failMsg = `Package lost — bag is empty at (${x},${y})! Every package was already dropped earlier, so this extra DELIVER instruction had nothing left to hand over.`;
          pushStep(node.uid, "body", failMsg, { ok: false, txt: "PACKAGE LOST" }, true, { x, y, label: "Package lost!" });
          return false;
        }
        const hitIdx = targets.findIndex(([tx, ty]) => tx === x && ty === y);
        if (hitIdx < 0) {
          ok = false;
          failMsg = p.lostNote
            ? p.lostNote.replace(/\{pos\}/g, `(${x},${y})`)
            : `Package lost at (${x},${y})! Your code ran DELIVER while the courier was still standing on an empty street — not at a glowing delivery house. Because a computer obeys instructions strictly from top to bottom without looking ahead, it dropped the package immediately on the wrong spot, so the package was lost forever. Always move to the house BEFORE calling DELIVER.`;
          pushStep(node.uid, "body", failMsg, { ok: false, txt: "PACKAGE LOST" }, true, { x, y, label: "Package lost!" });
          return false;
        }
        if (delivered.has(hitIdx)) {
          ok = false;
          failMsg = `Package lost at (${x},${y})! This house already received its delivery, so dropping a second package on the same tile wasted it. Move to the next glowing house before delivering again.`;
          pushStep(node.uid, "body", failMsg, { ok: false, txt: "PACKAGE LOST" }, true, { x, y, label: "Package lost!" });
          return false;
        }
        bag--;
        delivered.add(hitIdx);
        ops++;
        pushStep(node.uid, "body", `Delivered cleanly at (${x},${y})! ${remNow()} remaining.`, { ok: true, txt: "DELIVERED" }, false);
        return true;
      }
      return true;
    };

    const execList = (list) => {
      for (let i = 0; i < list.length && ok; i++) {
        const node = list[i];
        if (node.kind === "act") {
          execAction(node);
        } else if (node.kind === "ctrl") {
          const kids = Array.isArray(node.children) ? node.children : [];
          const elseKids = Array.isArray(node.elseChildren) ? node.elseChildren : [];
          if (!kids.length && !(node.ctrl === "if_else" && elseKids.length)) {
            ok = false;
            failMsg = `Your "${node.kw}" block has nothing inside it! Tap an action block below to nest steps inside the container before pressing Run.`;
            pushStep(node.uid, "head", failMsg, { ok: false, txt: "EMPTY BLOCK" }, true);
            return;
          }
          if (node.ctrl === "if" || node.ctrl === "if_else") {
            const ev = evalCond(node.cond || "road_blocked");
            pushStep(node.uid, "head", `Check if (${node.label || node.cond}): ${ev.txt}`, { ok: ev.ok, txt: ev.txt }, false);
            if (ev.ok) {
              execList(kids);
            } else if (node.ctrl === "if_else" && elseKids.length) {
              pushStep(node.uid, "else", `Condition was FALSE — running else branch`, { ok: true, txt: "ELSE BRANCH" }, false);
              execList(elseKids);
            }
          } else if (node.ctrl === "repeat") {
            const times = Number(node.times) || 3;
            for (let t = 1; t <= times && ok; t++) {
              pushStep(node.uid, "head", `Repeat pass ${t} of ${times}`, { ok: true, txt: `PASS ${t}/${times}` }, false);
              execList(kids);
            }
          } else if (node.ctrl === "while") {
            let guard = 0;
            while (ok && guard++ < 12) {
              const ev = evalCond(node.cond || "bag_gt_0");
              pushStep(node.uid, "head", `Pre-test while: ${ev.txt}`, { ok: ev.ok, txt: ev.txt }, false);
              if (!ev.ok) break;
              execList(kids);
            }
          } else if (node.ctrl === "until") {
            let guard = 0;
            while (ok && guard++ < 12) {
              pushStep(node.uid, "head", `Enter repeat body (pass ${guard})`, { ok: true, txt: `PASS ${guard}` }, false);
              execList(kids);
              if (!ok) break;
              const ev = evalCond(node.cond || "at_target");
              pushStep(node.uid, "foot", `Post-test until: ${ev.txt}`, { ok: ev.ok, txt: ev.txt }, false);
              if (ev.ok) break;
            }
          }
        }
      }
    };

    if (!blocks || !blocks.length) {
      return { ok: false, deliveredCount: 0, targetCount: targets.length, steps, msg: "Tap blocks below to assemble your algorithm, then press Run." };
    }

    execList(blocks);

    const caseOk = ok && delivered.size === targets.length;
    const msg = caseOk
      ? (targets.length === 0
          ? "Safe! The pre-test condition caught that 0 deliveries were needed, so the courier stayed safely at the Depot without dropping anything."
          : `All deliveries complete — 0 remaining! Every step ran in the exact right order.`)
      : (failMsg || `Route ended at (${x},${y}) with ${remNow()} delivery still left! Your program ran out of instructions before reaching every glowing house. Add the missing steps and press Run again.`);
    return { ok: caseOk, deliveredCount: delivered.size, targetCount: targets.length, steps, msg };
  }

  function _blkSimulate(p, blocks, scIdx) {
    const cases = _blkCases(p);
    const safeSc = Math.max(0, Math.min(cases.length - 1, scIdx || 0));
    const caseRuns = cases.map((cs, ci) => {
      const r = _blkRunCase(p, blocks, cs);
      return Object.assign({ idx: ci, label: cs.label || ("Case " + (ci + 1)) }, r);
    });
    const mainRes = caseRuns[safeSc] || caseRuns[0];
    const passedCount = caseRuns.filter(r => r.ok).length;
    const allCasesOk = passedCount === caseRuns.length;

    const req = p.struct || "linear";
    const hasCtrl = (kind) => _blkHasCtrl(blocks, kind);
    let structOk = true;
    let structHint = "";
    if (req === "repeat" && !hasCtrl("repeat")) {
      structOk = false;
      structHint = "Good route, but this exercise asks you to fold the repeated steps inside a repeat block! Clear the repeated copies, tap the repeat block, and place the pattern inside it.";
    } else if (req === "while" && !hasCtrl("while")) {
      structOk = false;
      structHint = "Use a while parent block so your algorithm checks the condition BEFORE moving — that way it works cleanly even when 0 deliveries are left.";
    } else if (req === "until" && !hasCtrl("until")) {
      structOk = false;
      structHint = "Use a repeat … until parent block so the courier moves first and checks the exit condition at the bottom.";
    } else if (req === "if" && !hasCtrl("if") && !hasCtrl("if_else")) {
      structOk = false;
      structHint = "Use an if decision block so one single algorithm can react to different street conditions automatically.";
    }

    const totalBlocks = _blkCountNodes(blocks);
    const isChallenge = !!p.challenge;
    const allOk = isChallenge ? allCasesOk : (allCasesOk && structOk);

    const optEval = (typeof GradisActions !== "undefined" && GradisActions.evaluateOptimality)
      ? GradisActions.evaluateOptimality(p, blocks, allCasesOk)
      : { totalBlocks, optBlocks: totalBlocks, optStruct: p.optimalStruct || null, usedOptStruct: true, optPct: 100, headline: "Cleanest possible approach!", why: "", cta: "" };
    const optPct = optEval.optPct;
    const optHint = optEval.cta || optEval.why;

    const failedCases = caseRuns.filter(r => !r.ok);
    let finalMsg = mainRes.msg;
    if (allOk) {
      if (isChallenge) finalMsg = optHint;
      else if (p.successNote) finalMsg = p.successNote.replace("{blocks}", String(totalBlocks));
      else if (cases.length > 1) finalMsg = `Passed all ${cases.length} scenarios in ${totalBlocks} blocks!`;
      else finalMsg = `Spot on! Completed cleanly in ${totalBlocks} blocks.`;
    } else if (allCasesOk && !structOk) {
      finalMsg = structHint;
    } else if (cases.length > 1) {
      const firstFail = failedCases[0];
      finalMsg = `${passedCount} of ${cases.length} scenarios passed. Failed on "${firstFail.label}": ${firstFail.msg}`;
    }

    return {
      ok: allOk,
      allCasesOk,
      structOk,
      structHint,
      caseOk: mainRes.ok,
      caseRuns,
      passedCount,
      steps: mainRes.steps,
      msg: finalMsg,
      challenge: isChallenge,
      optPct,
      optHint,
      optHeadline: optEval.headline,
      optWhy: optEval.why,
      totalBlocks
    };
  }

  function _dlv2Coords(n, pt) {
    const cell = 64, pad = 34;
    return [pad + pt[0] * cell, pad + pt[1] * cell];
  }

  function _dlv2TrailPath(n, trail) {
    if (!trail || trail.length < 2) return "";
    return trail.map((pt, i) => {
      const [x, y] = _dlv2Coords(n, pt);
      return (i === 0 ? "M" : "L") + x + " " + y;
    }).join(" ");
  }

  function _dlv2LostMarkup(n, W, H, lostDrop) {
    if (!lostDrop) return "";
    const [rawX, rawY] = _dlv2Coords(n, [lostDrop.x, lostDrop.y]);
    const lx = Math.max(22, Math.min(W - 22, rawX));
    const ly = Math.max(22, Math.min(H - 22, rawY));
    const pillW = 92, pillH = 22;
    const px = Math.max(8, Math.min(W - pillW - 8, lx - pillW / 2));
    const py = ly > H * 0.52 ? Math.max(8, ly - 40) : Math.min(H - pillH - 8, ly + 19);
    return `<g transform="translate(${lx}, ${ly})">` +
        `<g class="dlv2-lost-burst">` +
          `<circle class="dlv2-lost-ring" cx="0" cy="0" r="19" fill="#ef4444" opacity="0.22"/>` +
          `<circle cx="0" cy="0" r="13.5" fill="#fee2e2" stroke="#dc2626" stroke-width="2.3"/>` +
          `<path d="M-5.2,-2.8 L0,-5.6 L5.2,-2.8 L5.2,3.2 L0,6 L-5.2,3.2 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M-5.2,-2.8 L0,0 L5.2,-2.8 M0,0 L0,6" fill="none" stroke="#fff" stroke-width="1.15"/>` +
          `<path d="M-7.8,-7.8 L7.8,7.8" stroke="#dc2626" stroke-width="2.3" stroke-linecap="round"/>` +
        `</g>` +
      `</g>` +
      `<g class="dlv2-lost-pill">` +
        `<rect x="${px}" y="${py}" width="${pillW}" height="${pillH}" rx="11" fill="#dc2626" stroke="#fff" stroke-width="1.7"/>` +
        `<text x="${px + pillW / 2}" y="${py + 14.5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${_esc(lostDrop.label || "Package lost!")}</text>` +
      `</g>`;
  }

  function _dlv2Svg(p, pi, cObj, cur) {
    const n = Number(cObj.gridSize || p.gridSize) || 4;
    const depot = cObj.depot || [0, 0];
    const targets = Array.isArray(cObj.targets) ? cObj.targets : [];
    const initDir = cObj.startDir != null ? Number(cObj.startDir) : (p.startDir != null ? Number(p.startDir) : 0);
    cur = cur || { x: depot[0], y: depot[1], dir: initDir, rot: initDir, del: [], trail: [[depot[0], depot[1]]], lostDrop: null };
    const delSet = new Set(cur.del || []);
    const cell = 64, pad = 34;
    const W = pad * 2 + (n - 1) * cell;
    const H = pad * 2 + (n - 1) * cell;

    let blocksBg = "";
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const bx = pad + c * cell + 11;
        const by = pad + r * cell + 11;
        const bw = cell - 22;
        const isPark = (r + c) % 3 === 1;
        if (isPark) {
          blocksBg += `<rect x="${bx}" y="${by}" width="${bw}" height="${bw}" rx="7" fill="#dcf4e4" stroke="#c2e8cf" stroke-width="1"/>`;
          blocksBg += `<circle cx="${bx + bw * 0.34}" cy="${by + bw * 0.42}" r="4.5" fill="#a7dfb9"/>`;
          blocksBg += `<circle cx="${bx + bw * 0.68}" cy="${by + bw * 0.62}" r="3.5" fill="#bce9ca"/>`;
        } else {
          blocksBg += `<rect x="${bx}" y="${by}" width="${bw}" height="${bw}" rx="6" fill="#eff3f9"/>`;
          blocksBg += `<rect x="${bx + 6}" y="${by + 6}" width="${bw - 12}" height="${(bw - 16) / 2}" rx="3" fill="#e2e8f3"/>`;
          blocksBg += `<rect x="${bx + 6}" y="${by + (bw + 4) / 2}" width="${(bw - 16) * 0.65}" height="${(bw - 16) / 2}" rx="3" fill="#e2e8f3"/>`;
        }
      }
    }

    let roadOuter = "", roadInner = "", laneDash = "";
    for (let r = 0; r < n; r++) {
      const y = pad + r * cell;
      roadOuter += `<line x1="${pad}" y1="${y}" x2="${W - pad}" y2="${y}" stroke="#8799b7" stroke-width="15" stroke-linecap="round"/>`;
      roadInner += `<line x1="${pad}" y1="${y}" x2="${W - pad}" y2="${y}" stroke="#b4c2d8" stroke-width="11.5" stroke-linecap="round"/>`;
      laneDash  += `<line x1="${pad}" y1="${y}" x2="${W - pad}" y2="${y}" stroke="#f3f6fc" stroke-width="1.4" stroke-dasharray="5 6" opacity="0.82"/>`;
    }
    for (let c = 0; c < n; c++) {
      const x = pad + c * cell;
      roadOuter += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${H - pad}" stroke="#8799b7" stroke-width="15" stroke-linecap="round"/>`;
      roadInner += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${H - pad}" stroke="#b4c2d8" stroke-width="11.5" stroke-linecap="round"/>`;
      laneDash  += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${H - pad}" stroke="#f3f6fc" stroke-width="1.4" stroke-dasharray="5 6" opacity="0.82"/>`;
    }

    let joints = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        joints += `<circle cx="${pad + c * cell}" cy="${pad + r * cell}" r="2.6" fill="#94a5c1"/>`;
      }
    }

    const dStr = _dlv2TrailPath(n, cur.trail);
    const trailSvg = `<g class="dlv2-trail-grp">` +
      `<path class="dlv2-trail-aura" d="${dStr}" fill="none" stroke="#3b82f6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.28" filter="url(#dlv2-glow-${pi})"/>` +
      `<path class="dlv2-trail-core" d="${dStr}" fill="none" stroke="#2563eb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.72"/>` +
    `</g>`;

    const obstacles = Array.isArray(cObj.obstacles) ? cObj.obstacles : (Array.isArray(p.obstacles) ? p.obstacles : []);
    const conesSvg = obstacles.map(([ox, oy]) => {
      const [cx, cy] = _dlv2Coords(n, [ox, oy]);
      return `<g class="dlv2-cone" transform="translate(${cx}, ${cy})">` +
        `<circle cx="0" cy="0" r="15" fill="#ff7a59" opacity="0.16"/>` +
        `<line x1="-15" y1="-6" x2="-11" y2="-4" stroke="#ff7a59" stroke-width="1.8" stroke-linecap="round"/>` +
        `<line x1="15" y1="-6" x2="11" y2="-4" stroke="#ff7a59" stroke-width="1.8" stroke-linecap="round"/>` +
        `<line x1="-16" y1="2" x2="-12" y2="2" stroke="#ff7a59" stroke-width="1.8" stroke-linecap="round"/>` +
        `<line x1="16" y1="2" x2="12" y2="2" stroke="#ff7a59" stroke-width="1.8" stroke-linecap="round"/>` +
        `<rect x="-11" y="7" width="22" height="4.2" rx="2" fill="#ff7a59" stroke="#1e293b" stroke-width="1.6"/>` +
        `<polygon points="-7.5,7 -3,-11 3,-11 7.5,7" fill="#ff7a59" stroke="#1e293b" stroke-width="1.7" stroke-linejoin="round"/>` +
        `<polygon points="-5.4,-1 5.4,-1 4.4,-5.2 -4.4,-5.2" fill="#ffffff"/>` +
        `<polygon points="-6.5,4.2 6.5,4.2 5.9,1.4 -5.9,1.4" fill="#ffffff"/>` +
      `</g>`;
    }).join("");

    const [dx, dy] = _dlv2Coords(n, depot);
    const depotSvg = `<g transform="translate(${dx}, ${dy})">` +
      `<rect x="-12.5" y="-12.5" width="25" height="25" rx="7.5" fill="#1e293b" stroke="#fff" stroke-width="2"/>` +
      `<text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">D</text>` +
    `</g>`;

    const housesSvg = targets.map(([tx, ty], ti) => {
      const done = delSet.has(ti);
      const [hx, hy] = _dlv2Coords(n, [tx, ty]);
      const baseCol = cObj.starTarget ? "#10b981" : "#3b82f6";
      return `<g class="dlv2-pin${done ? " is-done" : ""}" data-pin="${ti}" transform="translate(${hx}, ${hy})">` +
        `<circle class="dlv2-pin-aura" cx="0" cy="0" r="15.5" fill="${done ? "#10b981" : baseCol}" opacity="${done ? "0.22" : "0.18"}"/>` +
        `<circle class="dlv2-pin-bg" cx="0" cy="0" r="11" fill="${done ? "#10b981" : "#fff"}" stroke="${done ? "#fff" : baseCol}" stroke-width="2.4"/>` +
        `<circle class="dlv2-pin-dot" cx="0" cy="0" r="${cObj.starTarget ? "4.6" : "4.2"}" fill="${baseCol}" opacity="${done ? "0" : "1"}"/>` +
        `<path class="dlv2-pin-chk" d="M-4,0.3 L-1.1,3.2 L4.4,-2.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="${done ? "1" : "0"}"/>` +
      `</g>`;
    }).join("");

    const [mx, my] = _dlv2Coords(n, [cur.x, cur.y]);
    const rot = cur.rot != null ? Number(cur.rot) : (Number(cur.dir) || 0);
    const moverSvg = `<g class="dlv2-mover" style="transform:translate(${mx}px,${my}px)">` +
      `<circle cx="0" cy="0" r="12" fill="#fff" stroke="#1e293b" stroke-width="2.2"/>` +
      `<g class="dlv2-arrow" style="transform:rotate(${rot}deg)"><polygon points="-3.8,-4.6 6.8,0 -3.8,4.6 -1.4,0" fill="#1e293b"/></g>` +
    `</g>`;

    const lostLayer = `<g class="dlv2-lost-grp">${_dlv2LostMarkup(n, W, H, cur.lostDrop)}</g>`;

    return `<svg class="dlv2-svg" id="dlv2-svg-${pi}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Top-down delivery street map">` +
      `<defs><filter id="dlv2-glow-${pi}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter></defs>` +
      `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="#f8fafc"/>` +
      `${blocksBg}${roadOuter}${roadInner}${laneDash}${joints}${trailSvg}${depotSvg}${conesSvg}${housesSvg}${moverSvg}${lostLayer}` +
    `</svg>`;
  }

  /* Smooth in-place DOM/SVG animation update (ZERO outerHTML flicker) */
  function _blkFinalizeRun(pi, p, st, R, q) {
    const card = document.querySelector(`[data-br-beat="${pi}"]`);
    const fullSim = st.fullSim || st.sim;
    if (!fullSim) return;
    st.playing = false;
    st.seqRunning = false;
    st.seqAllDone = true;

    if (fullSim.ok) {
      st.done = true;
      st.praise = _pickPraise(pi);
      st.hideChallengeCard = false;
      if (p.postQlc && !st.qlc) {
        const opts = Array.isArray(p.postQlc.options) ? p.postQlc.options : [];
        const isTF = opts.length === 2 && String(opts[0]).trim().toLowerCase() === "true" && String(opts[1]).trim().toLowerCase() === "false";
        st.qlc = { pick: null, ok: false, tries: 0, order: isTF ? [0, 1] : _chkShuffle(opts.length) };
      }
      if (card) {
        card.classList.add("is-solved");
        const canvas = card.querySelector(".blk-canvas");
        const reduced = typeof calm === "function" && calm();
        if (canvas && !reduced && !(st.qlc && st.qlc.ok)) {
          const allLines = canvas.querySelectorAll(".blk-line");
          allLines.forEach((ln, li) => ln.style.setProperty("--fi", String(li)));
          canvas.classList.add("is-falling");
          const waitMs = Math.max(820, 680 + allLines.length * 70);
          setTimeout(() => {
            const qNow = _appCurQ();
            if (qNow) _repaintBeat(pi, qNow, R);
          }, waitMs);
          return;
        }
      }
    }
    const qNow = q || _appCurQ();
    if (qNow) _repaintBeat(pi, qNow, R);
    const mainBtn = document.getElementById("main");
    if (mainBtn && qNow) mainBtn.classList.toggle("off", brilliantLocked(qNow, R));
  }

  function _blkUpdateLive(pi, p, st, R, opts) {
    opts = opts || {};
    const card = document.querySelector(`[data-br-beat="${pi}"]`);
    const svg = document.getElementById(`dlv2-svg-${pi}`);
    if (!card || !svg || !st.sim) return;
    const cases = _blkCases(p);
    const cObj = cases[st.sc] || cases[0];
    const n = Number(cObj.gridSize || p.gridSize) || 4;
    const cell = 64, pad = 34;
    const W = pad * 2 + (n - 1) * cell;
    const H = W;
    const steps = st.sim.steps || [];
    const idx = Math.min(steps.length - 1, st.idx || 0);
    const cur = steps[idx];
    const isEnd = idx >= steps.length - 1;
    const activeRun = (st.caseResults && st.caseResults[st.sc]) || st.sim;

    /* 1. Glide courier & rotate arrow smoothly */
    const mover = svg.querySelector(".dlv2-mover");
    const arrow = svg.querySelector(".dlv2-arrow");
    if (mover) {
      const [mx, my] = _dlv2Coords(n, [cur.x, cur.y]);
      mover.style.transform = `translate(${mx}px,${my}px)`;
    }
    if (arrow) {
      const rot = cur.rot != null ? Number(cur.rot) : (Number(cur.dir) || 0);
      arrow.style.transform = `rotate(${rot}deg)`;
    }

    /* 2. Animate glowing translucent trail */
    const dStr = _dlv2TrailPath(n, cur.trail);
    const aura = svg.querySelector(".dlv2-trail-aura");
    const core = svg.querySelector(".dlv2-trail-core");
    if (aura && core) {
      const prevLen = st.prevTrailLen || 0;
      aura.setAttribute("d", dStr);
      core.setAttribute("d", dStr);
      if (dStr) {
        const totalLen = core.getTotalLength();
        if (totalLen > prevLen + 1) {
          [aura, core].forEach(el => {
            el.style.transition = "none";
            el.style.strokeDasharray = `${totalLen}`;
            el.style.strokeDashoffset = `${totalLen - prevLen}`;
          });
          void core.getBoundingClientRect();
          [aura, core].forEach(el => {
            el.style.transition = "stroke-dashoffset 360ms cubic-bezier(0.22, 1, 0.36, 1)";
            el.style.strokeDashoffset = "0";
          });
        }
        st.prevTrailLen = totalLen;
      } else {
        st.prevTrailLen = 0;
      }
    }

    /* 3. Update concentric SVG pins in-place */
    const delSet = new Set(cur.del || []);
    const baseCol = cObj.starTarget ? "#10b981" : "#3b82f6";
    svg.querySelectorAll(".dlv2-pin").forEach(pinEl => {
      const ti = Number(pinEl.dataset.pin);
      const done = delSet.has(ti);
      const wasDone = pinEl.classList.contains("is-done");
      pinEl.classList.toggle("is-done", done);
      if (done && !wasDone) {
        pinEl.classList.remove("pop");
        void pinEl.getBoundingClientRect();
        pinEl.classList.add("pop");
      }
      const pAura = pinEl.querySelector(".dlv2-pin-aura");
      const bg = pinEl.querySelector(".dlv2-pin-bg");
      const dot = pinEl.querySelector(".dlv2-pin-dot");
      const chk = pinEl.querySelector(".dlv2-pin-chk");
      if (pAura) { pAura.setAttribute("fill", done ? "#10b981" : baseCol); pAura.setAttribute("opacity", done ? "0.24" : "0.18"); }
      if (bg) { bg.setAttribute("fill", done ? "#10b981" : "#fff"); bg.setAttribute("stroke", done ? "#fff" : baseCol); }
      if (dot) dot.setAttribute("opacity", done ? "0" : "1");
      if (chk) chk.setAttribute("opacity", done ? "1" : "0");
    });

    /* 3b. Red Package Lost drop animation on the map */
    const lostGrp = svg.querySelector(".dlv2-lost-grp");
    if (lostGrp) {
      lostGrp.innerHTML = _dlv2LostMarkup(n, W, H, cur.lostDrop);
    }

    /* 4. Update top-right glowing orb Remaining counter & message bar */
    const rem = cur.rem != null ? cur.rem : Math.max(0, (cObj.targets || []).length - (cur.del || []).length);
    const remEl = card.querySelector("[data-dlv-rem]");
    const remWrap = card.querySelector("[data-dlv-rem-wrap]");
    const msgEl = card.querySelector("[data-dlv-msg]");
    if (remEl) remEl.textContent = String(rem);
    if (remWrap) remWrap.classList.toggle("is-zero", rem === 0);
    if (msgEl) {
      const gateTag = cur.gate
        ? `<span class="dlv2-inline-gate ${cur.gate.ok ? "ok" : "bad"}">${_esc(cur.gate.txt)}</span>`
        : "";
      const txt = isEnd
        ? (opts.hasMoreCases ? `${cObj.label}: ${activeRun.msg} — next scenario starting…` : (st.fullSim ? st.fullSim.msg : st.sim.msg))
        : cur.msg;
      const isOkEnd = opts.hasMoreCases ? !!activeRun.ok : !!(st.fullSim ? st.fullSim.ok : st.sim.ok);
      msgEl.innerHTML = `${gateTag}<span>${_md(txt)}</span>`;
      msgEl.className = "dlv2-msg" + (isEnd ? (isOkEnd ? " ok" : " bad") : (cur.bad ? " bad" : ""));
    }

    /* 5. Highlight active block / C-bracket line */
    card.querySelectorAll("[data-blk-ref]").forEach(el => {
      const refMatch = el.dataset.blkRef === cur.ref;
      const partMatch = !el.dataset.blkPart || el.dataset.blkPart === cur.part;
      el.classList.toggle("is-cur", refMatch && partMatch && !isEnd);
    });

    /* 6. Update active case tab status badge when this case finishes */
    if (isEnd) {
      const casePassed = !!activeRun.ok;
      st.caseStatuses = st.caseStatuses || {};
      st.caseStatuses[st.sc] = casePassed ? "ok" : "bad";
      const tabBtn = card.querySelector(`[data-a="br:blksc:${pi}:${st.sc}"]`);
      if (tabBtn) {
        tabBtn.classList.remove("is-running", "is-ok", "is-bad");
        tabBtn.classList.add(casePassed ? "is-ok" : "is-bad");
        const stSp = tabBtn.querySelector(".dlv2-cst");
        if (stSp) stSp.textContent = casePassed ? "✓" : "✗";
      }
      if (!opts.hasMoreCases) {
        _blkFinalizeRun(pi, p, st, R, _appCurQ());
      }
    }
  }

  function _blkPlayCase(pi, p, st, R, q, caseIdx, runSeq) {
    const cases = _blkCases(p);
    const fullSim = st.fullSim;
    if (!fullSim || !fullSim.caseRuns || !fullSim.caseRuns[caseIdx]) return;
    const cr = fullSim.caseRuns[caseIdx];
    const hasMore = !!(runSeq && caseIdx + 1 < cases.length);

    st.sc = caseIdx;
    st.sim = Object.assign({}, fullSim, { steps: cr.steps, caseOk: cr.ok, activeCaseIdx: caseIdx });
    st.idx = 0;
    st.prevTrailLen = 0;
    st.playing = true;
    st.caseStatuses = st.caseStatuses || {};
    st.caseStatuses[caseIdx] = "running";

    /* Reset SVG cleanly to step 0 of this scenario once, then animate steps in-place */
    _repaintBeat(pi, q, R);

    const advanceAfterCase = () => {
      if (hasMore) {
        const holdMs = (typeof calm === "function" && calm()) ? 320 : 900;
        _blkHoldTimer = setTimeout(() => {
          const curS = _appS();
          if (!curS || curS.scr !== "q" || curS.run !== R) { _blkStop(); st.playing = false; st.seqRunning = false; return; }
          _blkPlayCase(pi, p, st, R, q, caseIdx + 1, true);
        }, holdMs);
      }
    };

    if (cr.steps.length <= 1) {
      _blkUpdateLive(pi, p, st, R, { hasMoreCases: hasMore });
      advanceAfterCase();
      return;
    }

    _blkTimer = setInterval(() => {
      const curS = _appS();
      if (!curS || curS.scr !== "q" || curS.run !== R) { _blkStop(); st.playing = false; st.seqRunning = false; return; }
      st.idx++;
      if (st.idx >= cr.steps.length - 1) {
        st.idx = cr.steps.length - 1;
        clearInterval(_blkTimer);
        _blkTimer = null;
        _blkUpdateLive(pi, p, st, R, { hasMoreCases: hasMore });
        advanceAfterCase();
        return;
      }
      _blkUpdateLive(pi, p, st, R, { hasMoreCases: hasMore });
    }, 430);
  }

  function _renderConstruct(p, pi, br) {
    const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
    const cases = _blkCases(p);
    const cObj = cases[st.sc] || cases[0];
    const sim = st.sim;
    const idx = sim ? Math.min(sim.steps.length - 1, st.idx || 0) : 0;
    const cur = sim ? sim.steps[idx] : null;
    const targets = Array.isArray(cObj.targets) ? cObj.targets : [];
    const rem = cur ? (cur.rem != null ? cur.rem : Math.max(0, targets.length - cur.del.length)) : targets.length;
    const totalBlocks = _blkCountNodes(st.blocks);

    if (st.targetUid && !_blkFindNode(st.blocks, st.targetUid)) {
      st.targetUid = null;
      st.targetBranch = "children";
    }

    let lineNo = 1;
    const renderActRow = (node, depth) => {
      const ln = lineNo++;
      const indStyle = depth > 0 ? ` style="--ind:${depth}"` : "";
      return `<div class="blk-line${depth > 0 ? " is-ind" : ""}"${indStyle}>` +
        `<span class="blk-lno">${ln}</span>` +
        `<div class="blk-pill is-act" data-blk-ref="${node.uid}">` +
          `<span class="blk-ico is-act">${_actIcon(node.id)}</span>` +
          `<span class="blk-verb">${_esc(node.kw)}</span>` +
          `<span class="blk-arg">${_esc(node.label)}</span>` +
          `<button type="button" class="blk-rm" data-a="br:blkrm:${pi}:${node.uid}" aria-label="Remove block">${_BSVG.x}</button>` +
        `</div>` +
      `</div>`;
    };

    const renderNodeList = (list, depth) => (list || []).map(b => {
      if (b.kind === "act") return renderActRow(b, depth);
      const isTgtThen = st.targetUid === b.uid && st.targetBranch !== "elseChildren";
      const isTgtElse = st.targetUid === b.uid && st.targetBranch === "elseChildren";
      const isIf = b.ctrl === "if" || b.ctrl === "if_else";
      const hdLn = lineNo++;
      const indStyle = depth > 0 ? ` style="--ind:${depth}"` : "";
      let kidsHtml = "";
      if (b.children && b.children.length) {
        kidsHtml = renderNodeList(b.children, depth + 1);
      } else {
        const empLn = lineNo++;
        kidsHtml = `<div class="blk-line is-ind" style="--ind:${depth + 1}"><span class="blk-lno">${empLn}</span><div class="blk-drop-slot">Tap a block below to nest inside</div></div>`;
      }

      let elseHtml = "";
      if (b.ctrl === "if_else") {
        const elLn = lineNo++;
        let eKidsHtml = "";
        if (b.elseChildren && b.elseChildren.length) {
          eKidsHtml = renderNodeList(b.elseChildren, depth + 1);
        } else {
          const eEmpLn = lineNo++;
          eKidsHtml = `<div class="blk-line is-ind" style="--ind:${depth + 1}"><span class="blk-lno">${eEmpLn}</span><div class="blk-drop-slot">Tap a block for the else path</div></div>`;
        }
        elseHtml =
          `<div class="blk-line${depth > 0 ? " is-ind" : ""}"${indStyle} data-a="br:blktgt:${pi}:${b.uid}:elseChildren">` +
            `<span class="blk-lno">${elLn}</span>` +
            `<div class="blk-pill ctrl is-branch${isTgtElse ? " is-tgt-pill" : ""}" data-blk-ref="${b.uid}" data-blk-part="else">` +
              `<span class="blk-ico ctrl">${_BSVG.branch}</span>` +
              `<span class="blk-ckw">else</span>` +
              (isTgtElse ? `<span class="blk-nest-dot" title="Adding blocks inside else"></span>` : "") +
            `</div>` +
          `</div>` +
          `<div class="blk-rail${isTgtElse ? " is-tgt-rail" : ""}">${eKidsHtml}</div>`;
      }

      let footHtml = "";
      if (b.ctrl === "until") {
        const ftLn = lineNo++;
        footHtml = `<div class="blk-line${depth > 0 ? " is-ind" : ""}"${indStyle}><span class="blk-lno">${ftLn}</span>` +
          `<div class="blk-pill ctrl is-until-ft" data-blk-ref="${b.uid}" data-blk-part="foot">` +
            `<span class="blk-ico ctrl">${_BSVG.loop}</span>` +
            `<span class="blk-ckw">until</span>` +
            `<span class="blk-cond">${_esc(b.footerCond || "at target")}</span>` +
          `</div>` +
        `</div>`;
      }

      const condChip = b.label ? `<span class="blk-cond">${_esc(b.label)}</span>` : "";
      return `<div class="blk-group${isTgtThen ? " is-target" : ""}${isIf ? " is-if" : ""}">` +
        `<div class="blk-line${depth > 0 ? " is-ind" : ""}"${indStyle} data-a="br:blktgt:${pi}:${b.uid}:children">` +
          `<span class="blk-lno">${hdLn}</span>` +
          `<div class="blk-pill ctrl${isIf ? " is-branch" : ""}" data-blk-ref="${b.uid}" data-blk-part="head">` +
            `<span class="blk-ico ctrl">${_ctrlIcon(b.ctrl)}</span>` +
            `<span class="blk-ckw">${_esc(b.kw)}</span>` +
            condChip +
            (isTgtThen ? `<span class="blk-nest-dot" title="Adding blocks inside this container"></span>` : "") +
            `<button type="button" class="blk-rm" data-a="br:blkrm:${pi}:${b.uid}" aria-label="Remove block">${_BSVG.x}</button>` +
          `</div>` +
        `</div>` +
        `<div class="blk-rail">${kidsHtml}</div>` +
        elseHtml +
        footHtml +
      `</div>`;
    }).join("");

    let canvasHtml = "";
    if (!st.blocks.length) {
      canvasHtml = `<div class="blk-line"><span class="blk-lno">1</span><div class="blk-empty-slot">Tap blocks below to construct your algorithm</div></div>`;
    } else {
      canvasHtml = renderNodeList(st.blocks, 0);
      if (st.blocks.some(b => b.kind === "ctrl")) {
        const afterLn = lineNo++;
        canvasHtml += `<div class="blk-line">` +
          `<span class="blk-lno">${afterLn}</span>` +
          `<button type="button" class="blk-after-slot${st.targetUid == null ? " on" : ""}" data-a="br:blktgt:${pi}:root">` +
            `${_BSVG.plus}<span>${st.targetUid == null ? "Adding at main level" : "Place next block outside container"}</span>` +
          `</button>` +
        `</div>`;
      }
    }

    const ctrlBank = (p.bank || []).map((bk, i) => ({ bk, i })).filter(o => o.bk.kind === "ctrl");
    const actBank  = (p.bank || []).map((bk, i) => ({ bk, i })).filter(o => o.bk.kind !== "ctrl");

    const bankHtml =
      (ctrlBank.length
        ? `<div class="blk-bank-row"><span class="blk-bgrp">Control</span>${ctrlBank.map(({ bk, i }) => {
            const isIf = bk.ctrl === "if" || bk.ctrl === "if_else";
            return `<button type="button" class="blk-pick ctrl${isIf ? " is-branch" : ""}" data-a="br:blkadd:${pi}:${i}">${_ctrlIcon(bk.ctrl)}<span class="blk-ckw">${_esc(bk.kw)}</span>${bk.label ? `<span class="blk-cond sm">${_esc(bk.label)}</span>` : ""}</button>`;
          }).join("")}</div>`
        : "") +
      `<div class="blk-bank-row"><span class="blk-bgrp">Actions</span>${actBank.map(({ bk, i }) =>
        `<button type="button" class="blk-pick is-act" data-a="br:blkadd:${pi}:${i}">${_actIcon(bk.id)}<span class="blk-verb">${_esc(bk.kw)}</span><span class="blk-arg">${_esc(bk.label)}</span></button>`
      ).join("")}</div>`;

    const mapLeftHud = cases.length > 1
      ? `<div class="dlv2-cases">${cases.map((cs, si) => {
          const cst = (st.caseStatuses && st.caseStatuses[si]) || "";
          const stCls = cst === "running" ? " is-running" : cst === "ok" ? " is-ok" : cst === "bad" ? " is-bad" : "";
          const stSym = cst === "running" ? "●" : cst === "ok" ? "✓" : cst === "bad" ? "✗" : "";
          return `<button type="button" class="dlv2-ctab${st.sc === si ? " on" : ""}${stCls}" data-a="br:blksc:${pi}:${si}">` +
            `<span>${_esc(cs.label)}</span>` +
            (stSym ? `<i class="dlv2-cst" aria-hidden="true">${stSym}</i>` : "") +
          `</button>`;
        }).join("")}</div>`
      : `<span class="dlv2-district">${_esc(cObj.label || "Street Grid")}</span>`;

    const mapRightHud = `<div class="dlv2-rem${rem === 0 ? " is-zero" : ""}" data-dlv-rem-wrap>` +
      `<span class="dlv2-orb" aria-hidden="true"><i></i></span>` +
      `<span class="dlv2-rem-txt"><b data-dlv-rem>${rem}</b> left</span>` +
    `</div>`;

    const demoBtn = p.demoDrawback
      ? `<button type="button" class="blk-demo-btn" data-a="br:blkdemo:${pi}">${_BSVG.bolt}<span>${_esc(p.demoDrawback.label || "Watch wrong order")}</span></button>`
      : `<span class="blk-cnt-txt">${totalBlocks} block${totalBlocks === 1 ? "" : "s"}</span>`;

    const isChal = !!p.challenge;
    const solHtml = !isChal && st.showSol && Array.isArray(p.solution)
      ? `<div class="blk-sol-box"><b>Step-by-step:</b> ${p.solution.map((s, si) => `${si + 1}. ${_esc(s)}`).join(" · ")}</div>`
      : "";

    const fullSim = st.fullSim || sim;
    const runFinished = !!(fullSim && !st.playing && !st.seqRunning && st.seqAllDone);
    const needQlc = !!(p.postQlc && st.done && !(st.qlc && st.qlc.ok));
    const showChalResult = !!(runFinished && fullSim.ok && !st.hideChallengeCard);
    const optPct = (fullSim && fullSim.optPct) || 100;
    const praiseTxt = st.praise || _BR_PRAISE[pi % _BR_PRAISE.length];

    let rightPanelHtml = "";
    if (showChalResult && needQlc) {
      const qlc = p.postQlc;
      const qst = st.qlc || (st.qlc = {
        pick: null, ok: false, tries: 0,
        order: _chkShuffle((qlc.options || []).length)
      });
      const qOpts = Array.isArray(qlc.options) ? qlc.options : [];
      const qBtns = qst.order.map((origIdx, dispIdx) => {
        const picked = qst.pick === origIdx;
        let cls = "";
        if (qst.ok && origIdx === qlc.correct) cls = " ok";
        else if (picked && !qst.ok && qst.tries > 0) cls = " bad";
        else if (picked) cls = " sel";
        return `<button type="button" class="br-opt blk-qlc-opt${cls}" data-a="br:blkqlc:${pi}:${origIdx}" ${qst.ok ? "disabled" : ""}>` +
          `<span class="br-ok">${"ABCDEF"[dispIdx] || (dispIdx + 1)}</span><span>${_md(qOpts[origIdx])}</span>` +
        `</button>`;
      }).join("");
      let qFb = "";
      if (qst.tries > 0 && !qst.ok) {
        const diag = Array.isArray(qlc.optionFeedback) && qst.pick != null && qlc.optionFeedback[qst.pick]
          ? qlc.optionFeedback[qst.pick]
          : (qlc.hint || "Re-check what happened on the map and try again.");
        qFb = `<div class="br-fb bad"><b>Not quite — here's why:</b> ${_md(diag)}</div>`;
      }
      rightPanelHtml = `<div class="blk-panel blk-qlc-panel">` +
        `<div class="blk-pbar">` +
          `<span class="blk-sec-lbl blk-qlc-lbl">${_BSVG.check}<span>Code Passed · Quick Check</span></span>` +
          `<button type="button" class="lcp-tbtn" data-a="br:blkopt:${pi}">View Blocks</button>` +
        `</div>` +
        `<div class="blk-qlc-body">` +
          `<div class="blk-qlc-q">${_md(qlc.question || "")}</div>` +
          `<div class="br-opts">${qBtns}</div>` +
          qFb +
        `</div>` +
      `</div>`;
    } else if (showChalResult) {
      const qlcDoneNote = p.postQlc && st.qlc && st.qlc.ok && Array.isArray(p.postQlc.optionFeedback) && p.postQlc.optionFeedback[p.postQlc.correct]
        ? p.postQlc.optionFeedback[p.postQlc.correct]
        : (fullSim ? (isChal ? fullSim.optHint : fullSim.msg) : "");
      rightPanelHtml = `<div class="blk-panel blk-chal-panel">` +
        `<div class="blk-chal-body">` +
          `<div class="blk-done-stage">` +
            `${_FIREWORK_SVG}` +
            `<div class="blk-chal-badge blk-done-pop">${_BSVG.check}<span>DONE</span></div>` +
          `</div>` +
          `<div class="blk-praise-title">${_esc(praiseTxt)}</div>` +
          `<div class="blk-correct-tag">${_BSVG.check}<span>100% Correct</span></div>` +
          (isChal
            ? `<div class="blk-chal-bar"><i class="${optPct >= 100 ? "is-opt" : ""}" style="width:${optPct}%"></i></div>` +
              `<div class="blk-chal-pct"><b>${optPct}% Optimal</b><span>${_esc((fullSim && fullSim.optHeadline) || "")}</span></div>` +
              `<div class="blk-opt-why">${_md((fullSim && fullSim.optWhy) || "")}</div>` +
              ((fullSim && fullSim.optHint) ? `<div class="blk-opt-cta">${_md(fullSim.optHint)}</div>` : "") +
              (p.postQlc && st.qlc && st.qlc.ok ? `<p class="blk-chal-note">${_md(qlcDoneNote)}</p>` : "")
            : `<p class="blk-chal-note">${_md(qlcDoneNote)}</p>`) +
          `<div class="blk-chal-acts">` +
            `<button type="button" class="blk-chal-btn opt" data-a="br:blkopt:${pi}">${isChal ? "OPTIMIZE" : "BLOCKS"}</button>` +
            `<button type="button" class="blk-chal-btn go" data-a="main">CONTINUE</button>` +
          `</div>` +
        `</div>` +
      `</div>`;
    } else {
      rightPanelHtml = `<div class="blk-panel">` +
        `<div class="blk-pbar">` +
          `<span class="blk-sec-lbl">${isChal ? "Your Solution" : "Algorithm"}</span>` +
          demoBtn +
        `</div>` +
        `<div class="blk-canvas">${canvasHtml}</div>` +
        `<div class="blk-tray">${bankHtml}</div>` +
        `<div class="blk-acts">` +
          `<button type="button" class="btn blk-run-btn" data-a="br:blkrun:${pi}">${st.playing ? _BSVG.pause + "<span>Pause</span>" : _BSVG.play + (cases.length > 1 && p.runAllCases !== false ? "<span>Run All Cases</span>" : "<span>Run</span>")}</button>` +
          (!isChal && Array.isArray(p.solution) ? `<button type="button" class="blk-sol-btn" data-a="br:blksol:${pi}">${_BSVG.bulb}<span>${st.showSol ? "Hide" : "Solution"}</span></button>` : "") +
          `<button type="button" class="blk-sol-btn icon-only" data-a="br:blkclr:${pi}" aria-label="Clear blocks" title="Clear">${_BSVG.reset}</button>` +
        `</div>` +
        solHtml +
      `</div>`;
    }

    const activeCaseRun = st.caseResults && st.caseResults[st.sc];
    const msgText = sim
      ? (idx >= sim.steps.length - 1
          ? (st.seqAllDone && fullSim ? fullSim.msg : (activeCaseRun ? activeCaseRun.msg : sim.msg))
          : cur.msg)
      : (p.hintBanner || (isChal ? "No clues — assemble your solution, then press Run." : (cases.length > 1 ? `Assemble your blocks on the right, then press Run All Cases to test all ${cases.length} scenarios.` : "Assemble your blocks on the right, then press Run.")));
    const msgCls = sim && idx >= sim.steps.length - 1
      ? ((st.seqAllDone && fullSim ? fullSim.ok : (activeCaseRun ? activeCaseRun.ok : sim.ok)) ? " ok" : " bad")
      : (cur && cur.bad ? " bad" : "");

    const scorecardHtml = cases.length > 1 && st.caseResults && st.seqAllDone
      ? `<div class="dlv2-scorecard" role="region" aria-label="Scenario results">` +
          st.caseResults.map(cr =>
            `<button type="button" class="dlv2-sc-row ${cr.ok ? "ok" : "bad"}${st.sc === cr.idx ? " is-cur" : ""}" data-a="br:blksc:${pi}:${cr.idx}">` +
              `<i class="dlv2-sc-ic" aria-hidden="true">${cr.ok ? "✓" : "✗"}</i>` +
              `<span class="dlv2-sc-lbl"><b>${_esc(cr.label)}</b><small>${_esc(cr.ok ? "Passed cleanly" : cr.msg.replace(/\*\*/g, "").slice(0, 95) + (cr.msg.length > 95 ? "…" : ""))}</small></span>` +
            `</button>`
          ).join("") +
        `</div>`
      : "";

    const promptHtml = (p.context || p.task)
      ? `<div class="br-c-split">` +
          (p.context ? `<div class="br-c-ctx"><span class="br-c-plbl">SITUATION</span><span>${_md(p.context)}</span></div>` : "") +
          (p.task ? `<div class="br-c-task"><span class="br-c-plbl">YOUR TASK</span><span>${_md(p.task)}</span></div>` : "") +
        `</div>`
      : (p.prompt ? `<div class="br-btxt br-c-prompt">${_md(p.prompt)}</div>` : "");

    const solvedDone = !!(st.done && (!p.postQlc || (st.qlc && st.qlc.ok)));

    return `<div class="card br-beat br-exp br-construct-card${solvedDone ? " is-solved" : ""}" data-br-beat="${pi}">` +
      `<div class="br-bhd">` +
        (isChal ? `<span class="br-btag y">FINAL CHALLENGE</span>` : "") +
        (p.title ? `<b class="br-ctitle">${_md(p.title)}</b>` : "") +
        (solvedDone
          ? `<span class="br-done-pill">${_BSVG.check}<span>${isChal && fullSim ? fullSim.optPct + "% Best" : "Solved"}</span></span>`
          : (needQlc ? `<span class="br-req-pill">ANSWER QUICK CHECK</span>` : "")) +
      `</div>` +
      promptHtml +
      `<div class="dlv2-grid">` +
        `<div class="dlv2-col-map">` +
          `<div class="dlv2-map-card">` +
            `<div class="dlv2-mbar">${mapLeftHud}${mapRightHud}</div>` +
            `<div class="dlv2-map-inner">${_dlv2Svg(p, pi, cObj, cur)}</div>` +
          `</div>` +
          `<div class="dlv2-msg${msgCls}" data-dlv-msg><span>${_md(msgText)}</span></div>` +
          scorecardHtml +
        `</div>` +
        `<div class="dlv2-col-blk">${rightPanelHtml}</div>` +
      `</div>` +
    `</div>`;
  }


  /* ---------- Canvas Card-With-Depth & Liquid Two-Cup Swap (v2.6.25b) ---------- */
  const _cupAnims = {};
  let _cupRaf = null;

  function _cupStopAnim() {
    if (_cupRaf) { cancelAnimationFrame(_cupRaf); _cupRaf = null; }
  }

  function _cupColor(val) {
    if (!val) return null;
    const s = String(val).toLowerCase();
    if (s.includes("orange") || s.includes("mango") || s === "a" || s === "10" || s === "red") return { fill: "#ff7a59", dark: "#c4492b", hi: "#ffb39e" };
    if (s.includes("purple") || s.includes("grape") || s.includes("berry") || s === "b" || s === "25" || s === "blue") return { fill: "#6b8cff", dark: "#3a5fc4", hi: "#b3c7ff" };
    if (s.includes("green") || s.includes("lime") || s.includes("mint") || s === "c" || s === "50") return { fill: "#2fb5a3", dark: "#1d8174", hi: "#8de4d8" };
    return { fill: "#ffcb3d", dark: "#c98a00", hi: "#ffe89e" };
  }

  function _cupBankFor(p) {
    const la = p.labelA || "cup_A", lb = p.labelB || "cup_B";
    if (p.mode === "break") {
      return [
        { id: "b2a", from: "b", to: "a", kw: "POUR", label: `${lb} → ${la}` },
        { id: "a2b", from: "a", to: "b", kw: "POUR", label: `${la} → ${lb}` }
      ];
    }
    return [
      { id: "a2t", from: "a", to: "temp", kw: "POUR", label: `${la} → temp` },
      { id: "b2a", from: "b", to: "a",    kw: "POUR", label: `${lb} → ${la}` },
      { id: "t2b", from: "temp", to: "b", kw: "POUR", label: `temp → ${lb}` },
      { id: "b2t", from: "b", to: "temp", kw: "POUR", label: `${lb} → temp` },
      { id: "a2b", from: "a", to: "b",    kw: "POUR", label: `${la} → ${lb}` },
      { id: "t2a", from: "temp", to: "a", kw: "POUR", label: `temp → ${la}` }
    ];
  }

  function _cupSimulate(p, blocks) {
    const la = p.labelA || "cup_A", lb = p.labelB || "cup_B";
    const hasTemp = p.mode !== "break";
    const initA = p.a || "Orange", initB = p.b || "Purple";
    const state = { a: initA, b: initB, temp: null };
    const nameOf = k => k === "a" ? la : k === "b" ? lb : "temp";

    const steps = [{
      a: state.a, b: state.b, temp: state.temp,
      ref: null, pour: null, lost: null, bad: false,
      msg: `Start state: ${la} holds **${initA}**, ${lb} holds **${initB}**${hasTemp ? ", and **temp** is empty" : ""}. Assemble POUR blocks on the right and press Run.`
    }];

    let lost = null;
    let badMsg = "";
    let ok = true;

    for (let i = 0; i < (blocks || []).length; i++) {
      const blk = blocks[i];
      const srcVal = state[blk.from];
      const dstPrev = state[blk.to];
      const srcName = nameOf(blk.from);
      const dstName = nameOf(blk.to);

      if (!srcVal) {
        ok = false;
        badMsg = `Line ${i + 1} tried to pour from **${srcName}**, which is **empty**! You must copy a value into **${srcName}** before pouring it somewhere else.`;
        steps.push({ a: state.a, b: state.b, temp: state.temp, ref: blk.uid, pour: null, lost: null, bad: true, msg: badMsg });
        break;
      }

      const otherKeys = ["a", "b", "temp"].filter(k => k !== blk.to && (k !== "temp" || hasTemp));
      const backedUp = dstPrev != null && otherKeys.some(k => state[k] === dstPrev);

      if (dstPrev != null && dstPrev !== srcVal && !backedUp) {
        lost = dstPrev;
        state[blk.to] = srcVal;
        if (hasTemp && blk.from === "temp") state.temp = null;
        badMsg = `Data lost forever! Before line ${i + 1} ran, **${dstName}** held **${dstPrev}** and **${srcName}** held **${srcVal}**. Because a variable can only store **one value at a time**, running \`POUR ${srcName} → ${dstName}\` overwrote **${dstName}** with **${srcVal}** — permanently erasing **${dstPrev}**. Always save a value in a spare box (\`temp\`) before overwriting it!`;
        steps.push({
          a: state.a, b: state.b, temp: state.temp,
          ref: blk.uid, pour: { from: blk.from, to: blk.to, col: _cupColor(srcVal), overwrite: true },
          lost: { cup: blk.to, val: dstPrev }, bad: true, msg: badMsg
        });
        ok = false;
        break;
      }

      state[blk.to] = srcVal;
      if (hasTemp && blk.from === "temp") state.temp = null;
      const stepMsg = blk.to === "temp"
        ? `Line ${i + 1}: Safely backed up **${srcVal}** from **${srcName}** into **temp**. Now it is safe to overwrite **${srcName}** on the next line!`
        : `Line ${i + 1}: Copied **${srcVal}** from **${srcName}** into **${dstName}**. (${la} = **${state.a}**, ${lb} = **${state.b}**${hasTemp ? `, temp = **${state.temp || "empty"}**` : ""})`;
      steps.push({
        a: state.a, b: state.b, temp: state.temp,
        ref: blk.uid, pour: { from: blk.from, to: blk.to, col: _cupColor(srcVal), overwrite: false },
        lost: null, bad: false, msg: stepMsg
      });
    }

    const swapped = state.a === initB && state.b === initA;
    const isBreak = p.mode === "break";
    const passed = isBreak ? !!lost : (ok && swapped);
    let finalMsg = "";
    if (isBreak) {
      finalMsg = lost
        ? badMsg
        : (blocks.length ? `Try pouring **${lb}** directly into **${la}** (or **${la}** into **${lb}**) to see what happens when you overwrite a memory box without saving it first.` : steps[0].msg);
    } else if (passed) {
      finalMsg = `Swapped cleanly in ${blocks.length} block${blocks.length === 1 ? "" : "s"}! **${la}** now holds **${state.a}** and **${lb}** holds **${state.b}**. Because you saved the first value inside **temp** before overwriting, zero data was lost!`;
    } else if (!ok) {
      finalMsg = badMsg;
    } else if (!blocks.length) {
      finalMsg = steps[0].msg;
    } else {
      finalMsg = `Not swapped yet! Right now **${la}** holds **${state.a}** and **${lb}** holds **${state.b}** (we need **${la} = ${initB}** and **${lb} = ${initA}**). Check your block order and press Run again.`;
    }

    return { ok: passed, lost, swapped, steps, msg: finalMsg };
  }

  function _rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function _cupSyncAnim(pi, p, cur, animateChange) {
    const hasTemp = p.mode !== "break";
    const la = p.labelA || "cup_A", lb = p.labelB || "cup_B";
    let an = _cupAnims[pi];
    if (!an || an.hasTemp !== hasTemp) {
      an = _cupAnims[pi] = {
        hasTemp,
        labels: { a: la, b: lb, temp: "temp" },
        phase: 0,
        slots: {
          a:    { level: cur.a ? 0.72 : 0, target: cur.a ? 0.72 : 0, val: cur.a, col: _cupColor(cur.a), slosh: 0, shake: 0 },
          b:    { level: cur.b ? 0.72 : 0, target: cur.b ? 0.72 : 0, val: cur.b, col: _cupColor(cur.b), slosh: 0, shake: 0 },
          temp: { level: cur.temp ? 0.72 : 0, target: cur.temp ? 0.72 : 0, val: cur.temp, col: _cupColor(cur.temp), slosh: 0, shake: 0 }
        },
        pour: null,
        lost: cur.lost || null
      };
    } else {
      an.labels = { a: la, b: lb, temp: "temp" };
      ["a", "b", "temp"].forEach(k => {
        const sl = an.slots[k];
        const nv = cur[k];
        const nextLvl = nv ? 0.72 : 0;
        if (animateChange) {
          if (sl.val !== nv) sl.slosh = 1;
          sl.target = nextLvl;
          if (!nv && sl.level > 0.05) {
            /* keep previous color while draining out */
          } else {
            sl.col = _cupColor(nv);
          }
          sl.val = nv;
        } else {
          sl.level = nextLvl;
          sl.target = nextLvl;
          sl.val = nv;
          sl.col = _cupColor(nv);
          sl.slosh = 0;
          sl.shake = 0;
        }
      });
      if (animateChange && cur.pour) {
        an.pour = { from: cur.pour.from, to: cur.pour.to, col: cur.pour.col, overwrite: !!cur.pour.overwrite, t: 0 };
        if (an.slots[cur.pour.to]) an.slots[cur.pour.to].slosh = 1;
      } else if (!cur.pour) {
        an.pour = null;
      }
      an.lost = cur.lost || null;
      if (animateChange && an.lost && an.slots[an.lost.cup]) {
        an.slots[an.lost.cup].shake = 1;
      }
    }
    _cupStartLoop();
  }

  function _cupDrawOne(pi, dt) {
    const cv = document.getElementById(`cup-cv-${pi}`);
    const an = _cupAnims[pi];
    if (!cv || !an) return false;

    const W = 400;
    const H = an.hasTemp ? 220 : 176;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== W * dpr || cv.height !== H * dpr) {
      cv.width = W * dpr;
      cv.height = H * dpr;
    }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const isDark = document.documentElement.dataset.theme === "dark";
    const reduced = typeof calm === "function" && calm();

    /* Step animation physics */
    if (!reduced) {
      an.phase += dt * 3.0;
      ["a", "b", "temp"].forEach(k => {
        const sl = an.slots[k];
        sl.level += (sl.target - sl.level) * Math.min(1, dt * 8.5);
        if (Math.abs(sl.target - sl.level) < 0.004) sl.level = sl.target;
        if (sl.level < 0.01 && !sl.val) sl.col = null;
        sl.slosh = Math.max(0, sl.slosh - dt * 1.8);
        sl.shake = Math.max(0, sl.shake - dt * 2.6);
      });
      if (an.pour) {
        an.pour.t = Math.min(1, an.pour.t + dt * 1.85);
      }
    } else {
      ["a", "b", "temp"].forEach(k => {
        const sl = an.slots[k];
        sl.level = sl.target;
        sl.slosh = 0;
        sl.shake = 0;
      });
      if (an.pour) an.pour.t = 1;
    }

    /* Compact, simplistic Style 2 layout (Soft U-Cups with labels below) */
    const layout = an.hasTemp
      ? {
          temp: { x: 169, y: 18,  w: 62, h: 64 },
          a:    { x: 76,  y: 112, w: 70, h: 74 },
          b:    { x: 254, y: 112, w: 70, h: 74 }
        }
      : {
          a:    { x: 96,  y: 44,  w: 74, h: 80 },
          b:    { x: 230, y: 44,  w: 74, h: 80 }
        };

    /* Style 2: Soft U-Cup contour */
    const traceUCup = (x, y, w, h) => {
      const botR = w * 0.34;
      const tap = w * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.bezierCurveTo(x + w - tap * 0.3, y + h * 0.56, x + w - tap, y + h - botR * 0.3, x + w - botR, y + h);
      ctx.lineTo(x + botR, y + h);
      ctx.bezierCurveTo(x + tap, y + h - botR * 0.3, x + tap * 0.3, y + h * 0.56, x, y);
      ctx.closePath();
    };

    const drawUCup = (key, isTemp) => {
      const box = layout[key];
      const sl = an.slots[key];
      const isLost = !!(an.lost && an.lost.cup === key);
      const sx = sl.shake > 0 ? Math.sin(sl.shake * 28) * 4.5 * sl.shake : 0;
      const x = box.x + sx, y = box.y, w = box.w, h = box.h;

      /* 1. Stepped Gradis 3D Depth Extrusion (4px soft contour depth) */
      const depthCol = isLost
        ? (isDark ? "#7f1d1d" : "#fca5a5")
        : (isDark ? "#0a0f1f" : "#a8bce0");
      for (let d = 4; d >= 1; d--) {
        traceUCup(x + d, y + d, w, h);
        ctx.fillStyle = depthCol;
        ctx.fill();
      }

      /* 2. Minimalist U-Cup Body Fill */
      traceUCup(x, y, w, h);
      ctx.fillStyle = isLost
        ? (isDark ? "#3d1f21" : "#fff5f5")
        : (isTemp && sl.level < 0.02
            ? (isDark ? "#1a2340" : "#f8fafc")
            : (isDark ? "#1e294a" : "#ffffff"));
      ctx.fill();

      /* 3. Clipped Flat Liquid Fill + Subtle Top Wave */
      if (sl.level > 0.01 && sl.col) {
        ctx.save();
        traceUCup(x + 1.5, y + 1.5, w - 3, h - 2.5);
        ctx.clip();

        const fillH = sl.level * (h * 0.78);
        const topY = y + h - fillH;
        const amp = reduced ? 0 : (1.2 + sl.slosh * 3.8);

        ctx.beginPath();
        ctx.moveTo(x - 4, y + h + 2);
        for (let px = 0; px <= w + 8; px += 4) {
          const wy = topY + Math.sin((px / w) * Math.PI * 2 + an.phase) * amp;
          ctx.lineTo(x - 4 + px, wy);
        }
        ctx.lineTo(x + w + 4, y + h + 2);
        ctx.closePath();
        ctx.fillStyle = sl.col.fill;
        ctx.fill();

        /* Subtle lighter meniscus top edge */
        ctx.beginPath();
        for (let px = 0; px <= w + 8; px += 4) {
          const wy = topY + Math.sin((px / w) * Math.PI * 2 + an.phase) * amp;
          if (px === 0) ctx.moveTo(x - 4 + px, wy + 1);
          else ctx.lineTo(x - 4 + px, wy + 1);
        }
        ctx.strokeStyle = sl.col.hi;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
      }

      /* 4. Crisp 2px Soft U-Cup Border */
      ctx.save();
      traceUCup(x, y, w, h);
      if (isTemp && sl.level < 0.02 && !isLost) ctx.setLineDash([5, 4]);
      ctx.strokeStyle = isLost ? "#dc2626" : (isDark ? "#6b98ff" : "#1c2a5e");
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();

      /* 5. Value Text Centered Inside Cup */
      const hasLiq = sl.level > 0.25 && sl.val;
      const valTxt = sl.val ? String(sl.val) : "empty";
      ctx.font = hasLiq ? "800 12.5px 'DM Sans', system-ui, sans-serif" : "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const vy = y + h * 0.62;
      if (hasLiq) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
        ctx.fillText(valTxt, x + w / 2, vy + 1);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(valTxt, x + w / 2, vy);
      } else {
        ctx.fillStyle = isDark ? "#7d97d1" : "#94a3b8";
        ctx.fillText(valTxt, x + w / 2, y + h * 0.54);
      }

      /* 6. Clean Monospace Variable Label Below Cup */
      const lbl = an.labels[key] || key;
      ctx.font = "700 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillStyle = isLost ? "#dc2626" : (isDark ? "#cbd5e1" : "#334155");
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(lbl, x + w / 2 + 2, y + h + 9);

      /* 7. DATA LOST! Badge */
      if (isLost) {
        const bw = 82, bh = 20;
        const bx = Math.max(6, Math.min(W - bw - 6, x + w / 2 - bw / 2));
        const by = Math.max(3, y - 16);
        _rrect(ctx, bx, by, bw, bh, 10);
        ctx.fillStyle = "#dc2626";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.font = "800 9.5px 'DM Sans', system-ui, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("DATA LOST!", bx + bw / 2, by + bh / 2 + 0.5);
      }
    };

    if (an.hasTemp) drawUCup("temp", true);
    drawUCup("a", false);
    drawUCup("b", false);

    /* 8. Simplistic Animated Pour Arc */
    if (an.pour && layout[an.pour.from] && layout[an.pour.to]) {
      const fb = layout[an.pour.from], tb = layout[an.pour.to];
      const fx = fb.x + fb.w / 2, fy = fb.y - 2;
      const tx = tb.x + tb.w / 2, ty = tb.y - 2;
      const mx = (fx + tx) / 2;
      const my = Math.min(fy, ty) - 28;
      const streamCol = an.pour.overwrite ? "#dc2626" : ((an.pour.col && an.pour.col.fill) || "#3b82f6");
      const t = an.pour.t;

      ctx.save();
      ctx.beginPath();
      const segs = 24;
      const maxS = Math.max(1, Math.round(segs * t));
      for (let i = 0; i <= maxS; i++) {
        const u = i / segs;
        const iu = 1 - u;
        const px = iu * iu * fx + 2 * iu * u * mx + u * u * tx;
        const py = iu * iu * fy + 2 * iu * u * my + u * u * ty;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = streamCol;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -an.phase * 12;
      ctx.stroke();

      const iu = 1 - t;
      const hx = iu * iu * fx + 2 * iu * t * mx + t * t * tx;
      const hy = iu * iu * fy + 2 * iu * t * my + t * t * ty;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = streamCol;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    return true;
  }

  let _cupLastTs = 0;
  function _cupStartLoop() {
    if (_cupRaf) return;
    _cupLastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - _cupLastTs) / 1000));
      _cupLastTs = now;
      let anyAlive = false;
      Object.keys(_cupAnims).forEach(k => {
        if (_cupDrawOne(k, dt)) anyAlive = true;
      });
      if (anyAlive && !(typeof calm === "function" && calm())) {
        _cupRaf = requestAnimationFrame(tick);
      } else {
        _cupRaf = null;
      }
    };
    _cupRaf = requestAnimationFrame(tick);
  }

  function _cupMboxesHtml(p, cur) {
    const la = p.labelA || "cup_A", lb = p.labelB || "cup_B";
    const hasTemp = p.mode !== "break";
    const memBox = (name, val, isLostHere) => {
      const col = _cupColor(val);
      return `<div class="cup-mbox${isLostHere ? " is-lost" : ""}">` +
        `<i class="cup-mbar" style="background:${isLostHere ? "#dc2626" : (col ? col.fill : "#cbd5e1")}"></i>` +
        `<span class="cup-mname">${_esc(name)}</span>` +
        `<b class="cup-mval">${_esc(val || "empty")}</b>` +
      `</div>`;
    };
    return memBox(la, cur.a, cur.lost && cur.lost.cup === "a") +
      memBox(lb, cur.b, cur.lost && cur.lost.cup === "b") +
      (hasTemp ? memBox("temp", cur.temp, cur.lost && cur.lost.cup === "temp") : "");
  }

  function _cupUpdateLive(pi, p, st, R, q) {
    const card = document.querySelector(`[data-br-beat="${pi}"]`);
    if (!card || !st.sim) { _repaintBeat(pi, q, R); return; }
    const sim = st.sim;
    const idx = Math.min(sim.steps.length - 1, st.idx || 0);
    const cur = sim.steps[idx];
    const isEnd = idx >= sim.steps.length - 1;

    _cupSyncAnim(pi, p, cur, true);

    const mb = card.querySelector("[data-cup-mboxes]");
    if (mb) mb.innerHTML = _cupMboxesHtml(p, cur);

    const stEl = card.querySelector("[data-cup-status]");
    if (stEl) stEl.textContent = cur.lost ? "Overwritten!" : (st.done ? "Complete" : "Live State");

    const msgEl = card.querySelector("[data-cup-msg]");
    if (msgEl) {
      const txt = isEnd ? sim.msg : cur.msg;
      const cls = isEnd ? (sim.ok ? (p.mode === "break" ? " bad" : " ok") : " bad") : (cur.bad ? " bad" : "");
      msgEl.className = "dlv2-msg" + cls;
      msgEl.innerHTML = `<span>${_md(txt)}</span>`;
    }

    card.querySelectorAll("[data-cup-ref]").forEach(el => {
      el.classList.toggle("is-cur", el.dataset.cupRef === cur.ref && !isEnd);
    });

    const runBtn = card.querySelector(`[data-a="br:cuprun:${pi}"]`);
    if (runBtn) runBtn.innerHTML = st.playing ? (_BSVG.pause + "<span>Pause</span>") : (_BSVG.play + "<span>Run</span>");

    if (isEnd && st.done) {
      const goalEl = document.getElementById(`br-goal-${pi}`);
      if (goalEl) {
        goalEl.classList.add("ok");
        const ic = goalEl.querySelector(".br-g-ic");
        if (ic) { ic.classList.add("ok"); ic.innerHTML = `${_BSVG.check}<span>Discovered</span>`; }
      }
      const mainBtn = document.getElementById("main");
      if (mainBtn && q) mainBtn.classList.toggle("off", brilliantLocked(q, R));
    }
  }

  function _cupRender(p, pi, br) {
    const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
    const la = p.labelA || "cup_A", lb = p.labelB || "cup_B";
    const hasTemp = p.mode !== "break";
    const bank = _cupBankFor(p);
    const sim = st.sim;
    const idx = sim ? Math.min(sim.steps.length - 1, st.idx || 0) : 0;
    const cur = sim ? sim.steps[idx] : { a: st.a, b: st.b, temp: st.temp, ref: null, pour: null, lost: null, bad: false };
    const isEnd = !!(sim && idx >= sim.steps.length - 1);

    const linesHtml = !st.blocks.length
      ? `<div class="blk-line"><span class="blk-lno">1</span><div class="blk-empty-slot">Tap POUR blocks below to build your swap code</div></div>`
      : st.blocks.map((b, bi) =>
          `<div class="blk-line">` +
            `<span class="blk-lno">${bi + 1}</span>` +
            `<div class="blk-pill is-act${cur.ref === b.uid && !isEnd ? " is-cur" : ""}" data-cup-ref="${b.uid}">` +
              `<span class="blk-ico is-act">${_BSVG.pour}</span>` +
              `<span class="blk-verb">${_esc(b.kw)}</span>` +
              `<span class="blk-arg">${_esc(b.label)}</span>` +
              `<button type="button" class="blk-rm" data-a="br:cuprm:${pi}:${b.uid}" aria-label="Remove block">${_BSVG.x}</button>` +
            `</div>` +
          `</div>`
        ).join("");

    const bankHtml = `<div class="blk-bank-row"><span class="blk-bgrp">Pour</span>${bank.map((bk, bi) =>
      `<button type="button" class="blk-pick is-act" data-a="br:cupadd:${pi}:${bi}">${_BSVG.pour}<span class="blk-verb">${_esc(bk.kw)}</span><span class="blk-arg">${_esc(bk.label)}</span></button>`
    ).join("")}</div>`;

    const showSolBtn = p.showHints !== false && p.mode !== "break";
    const solHtml = showSolBtn && st.showSol
      ? `<div class="blk-sol-box"><b>3-step swap:</b> 1. POUR ${la} → temp · 2. POUR ${lb} → ${la} · 3. POUR temp → ${lb}</div>`
      : "";

    const msgTxt = sim ? (isEnd ? sim.msg : cur.msg) : (p.statusHint || (hasTemp ? "Assemble the POUR code blocks on the right so neither drink is lost, then press Run." : "Assemble a POUR block on the right and press Run to see what happens when you overwrite a memory box directly."));
    const msgCls = sim
      ? (isEnd ? (sim.ok ? (p.mode === "break" ? " bad" : " ok") : " bad") : (cur.bad ? " bad" : ""))
      : "";

    requestAnimationFrame(() => _cupSyncAnim(pi, p, cur, false));

    return `<div class="dlv2-grid cup-grid">` +
      `<div class="dlv2-col-map">` +
        `<div class="dlv2-map-card">` +
          `<div class="dlv2-mbar"><span class="dlv2-district">${hasTemp ? "3 CUPS (WITH TEMP)" : "2 CUPS"}</span><span class="blk-cnt-txt" data-cup-status>${cur.lost ? "Overwritten!" : (st.done ? "Complete" : "Live State")}</span></div>` +
          `<div class="cup-stage"><canvas class="cup-canvas" id="cup-cv-${pi}" width="400" height="${hasTemp ? 220 : 176}" aria-label="Variable memory cards with liquid"></canvas></div>` +
          `<div class="cup-mboxes" data-cup-mboxes>${_cupMboxesHtml(p, cur)}</div>` +
        `</div>` +
        `<div class="dlv2-msg${msgCls}" data-cup-msg><span>${_md(msgTxt)}</span></div>` +
      `</div>` +
      `<div class="dlv2-col-blk">` +
        `<div class="blk-panel">` +
          `<div class="blk-pbar"><span class="blk-sec-lbl">Swap Algorithm</span><span class="blk-cnt-txt">${st.blocks.length} block${st.blocks.length === 1 ? "" : "s"}</span></div>` +
          `<div class="blk-canvas">${linesHtml}</div>` +
          `<div class="blk-tray">${bankHtml}</div>` +
          `<div class="blk-acts">` +
            `<button type="button" class="btn blk-run-btn" data-a="br:cuprun:${pi}">${st.playing ? _BSVG.pause + "<span>Pause</span>" : _BSVG.play + "<span>Run</span>"}</button>` +
            (showSolBtn ? `<button type="button" class="blk-sol-btn" data-a="br:cupsol:${pi}">${_BSVG.bulb}<span>${st.showSol ? "Hide" : "Solution"}</span></button>` : "") +
            `<button type="button" class="blk-sol-btn icon-only" data-a="br:cupclr:${pi}" aria-label="Clear blocks" title="Clear">${_BSVG.reset}</button>` +
          `</div>` +
          solHtml +
        `</div>` +
      `</div>` +
    `</div>`;
  }

  /* ---------- Fluid Card-Merge Beat (kind: "merge") ---------- */
  function _renderMerge(p, pi, br) {
    const st = br.explores[pi] || (br.explores[pi] = { merged: false, done: !p.required });
    const stacks = Array.isArray(p.stacks) ? p.stacks : [
      ["MOVE forward", "DELIVER"],
      ["MOVE forward", "DELIVER"],
      ["MOVE forward", "DELIVER"]
    ];
    const count = stacks.length;
    const mid = (count - 1) / 2;
    const centerIdx = Math.floor(mid);
    const targetKw = p.mergedKw || `repeat ${count}`;
    const targetBody = Array.isArray(p.mergedBody) ? p.mergedBody : stacks[0];
    const isMerged = !!st.merged;

    const pillIcon = (it) => /deliver|drop/i.test(it) ? _BSVG.drop
      : /turn\s*left/i.test(it) ? _BSVG.turnL
      : /turn\s*right/i.test(it) ? _BSVG.turnR
      : /back/i.test(it) ? _BSVG.back
      : /forward|front/i.test(it) ? _BSVG.fwd
      : _BSVG.right;

    const cardsHtml = stacks.map((items, si) => {
      const isCenter = si === centerIdx;
      const off = si - mid;
      return `<div class="mrg-card${isCenter ? " is-center" : ""}" style="--si:${si};--off:${off}">` +
        `<div class="mrg-chead"><span class="mrg-snum">${si + 1}</span><small>Copy ${si + 1}</small></div>` +
        `<div class="mrg-cbody">${items.map(it =>
          `<div class="mrg-pill">${pillIcon(it)}<span>${_esc(it)}</span></div>`
        ).join("")}</div>` +
      `</div>`;
    }).join("");

    /* Ghost pills inside .mrg-enc-well auto-size the green container to match the fused card height exactly */
    const ghostPillsHtml = targetBody.map(it =>
      `<div class="mrg-pill" aria-hidden="true">${pillIcon(it)}<span>${_esc(it)}</span></div>`
    ).join("");

    const encloserHtml =
      `<div class="mrg-encloser" aria-hidden="${!isMerged}">` +
        `<div class="mrg-bhead">${_BSVG.loop}<span>${_esc(targetKw)}</span><em class="mrg-xbadge">×${count}</em></div>` +
        `<div class="mrg-enc-well"><div class="mrg-ghost-body">${ghostPillsHtml}</div></div>` +
      `</div>`;

    const afterText = p.afterNote || `All ${count} identical cards glided together into one card, and **${targetKw}** emerged from behind to enclose them! Next, you'll redo the previous delivery route using **${targetKw}**.`;

    return `<div class="card br-beat br-mrg${isMerged ? " is-merged" : ""}" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag t">VISUAL UPGRADE</span>${p.title ? `<b>${_md(p.title)}</b>` : ""}${st.done ? `<span class="br-done-pill">${_BSVG.check}<span>Folded</span></span>` : ""}</div>` +
      (p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : "") +
      `<div class="mrg-deck-stage${isMerged ? " is-merged" : ""}" style="--mrg-n:${count}">` +
        encloserHtml +
        `<div class="mrg-cards-layer">${cardsHtml}</div>` +
      `</div>` +
      `<div class="mrg-acts">` +
        `<button type="button" class="btn mrg-btn" data-a="br:mrg:${pi}">${isMerged ? "SPLIT CARDS BACK" : (p.button || "MERGE INTO REPEAT ›")}</button>` +
      `</div>` +
      `<div class="dlv2-msg ok mrg-after-note${isMerged ? " is-shown" : ""}"><span>${_md(afterText)}</span></div>` +
    `</div>`;
  }

  /* ---------- Explorer Widgets ---------- */
  function _initExplore(p) {
    const w = p.widget || "complexity";
    if (w === "delivery") {
      return { sc: 0, step: 0, playing: false, seenSc: {}, done: false };
    }
    if (w === "cupswap") {
      return {
        a: p.a || "Orange",
        b: p.b || "Purple",
        temp: null,
        initA: p.a || "Orange",
        initB: p.b || "Purple",
        blocks: [],
        sim: null,
        idx: 0,
        playing: false,
        showSol: false,
        lost: null,
        done: false
      };
    }
    if (w === "complexity") {
      return { n: p.initial != null ? Number(p.initial) : 8, done: false };
    }
    if (w === "binary_bits") {
      const bits = Array.isArray(p.initialBits) && p.initialBits.length === 8
        ? p.initialBits.map(x => x ? 1 : 0)
        : [0, 0, 0, 0, 0, 0, 0, 0];
      return { bits, done: false };
    }
    if (w === "box_model") {
      return {
        margin: p.margin != null ? Number(p.margin) : 14,
        border: p.border != null ? Number(p.border) : 4,
        padding: p.padding != null ? Number(p.padding) : 16,
        width: p.width != null ? Number(p.width) : 140,
        done: false
      };
    }
    if (w === "balance") {
      return {
        a: p.a != null ? Number(p.a) : 2,
        b: p.b != null ? Number(p.b) : 4,
        c: p.c != null ? Number(p.c) : 10,
        steps: [],
        done: false
      };
    }
    if (w === "slider_formula") {
      const vals = {};
      (p.sliders || []).forEach(sl => { vals[sl.name] = sl.value != null ? Number(sl.value) : Number(sl.min || 0); });
      return { vals, done: false };
    }
    return { done: false };
  }

  function _evalExploreDone(p, st) {
    const w = p.widget || "complexity";
    if (w === "cupswap") {
      if (st.sim && !st.playing && st.idx >= st.sim.steps.length - 1 && st.sim.ok) st.done = true;
      return;
    }
    if (w === "delivery") {
      const tr = _dlvBuildTrace(p, st.sc || 0);
      if (st.step >= tr.steps.length - 1) {
        st.seenSc = st.seenSc || {};
        st.seenSc[st.sc || 0] = true;
      }
      if (p.requireScenario != null) st.done = !!(st.seenSc && st.seenSc[p.requireScenario]);
      else st.done = !!(st.seenSc && Object.keys(st.seenSc).some(k => st.seenSc[k]));
      return;
    }
    if (w === "complexity") {
      if (p.goalN != null) st.done = st.n >= Number(p.goalN);
      else if (p.goalRatio != null) {
        const nlgn = st.n * Math.max(1, Math.log2(st.n));
        st.done = (st.n * st.n) / nlgn >= Number(p.goalRatio);
      } else st.done = true;
    } else if (w === "binary_bits") {
      const dec = st.bits.reduce((acc, b, i) => acc + (b ? (1 << (7 - i)) : 0), 0);
      st.done = p.target != null ? (dec === Number(p.target)) : true;
    } else if (w === "box_model") {
      const totalW = st.width + 2 * (st.padding + st.border);
      if (p.targetTotalWidth != null) st.done = totalW === Number(p.targetTotalWidth);
      else st.done = true;
    } else if (w === "balance") {
      st.done = (st.a === 1 && st.b === 0);
    } else if (w === "slider_formula") {
      if (p.goalExpr && typeof Proof !== "undefined" && typeof Proof.evalMathExpr === "function") {
        try { st.done = Boolean(Proof.evalMathExpr(p.goalExpr, st.vals)); } catch (_) { st.done = false; }
      } else st.done = true;
    }
  }

  function _renderExplore(p, pi, br) {
    const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
    _evalExploreDone(p, st);
    const w = p.widget || "complexity";

    function _expVisualHtml() {
      if (w === "complexity") {
        const n = st.n;
        const o1 = 1;
        const olog = Math.max(1, Math.round(Math.log2(Math.max(2, n)) * 10) / 10);
        const on = n;
        const onlog = Math.round(n * Math.log2(Math.max(2, n)));
        const on2 = n * n;
        const maxVal = Math.max(16, on2);
        const rows = [
          ["O(1)", o1, "#2fb5a3"],
          ["O(log n)", olog, "#5b8cff"],
          ["O(n)", on, "#ffcb3d"],
          ["O(n log n)", onlog, "#ff9f43"],
          ["O(n²)", on2, "#ff7a59"]
        ].map(([lbl, val, col]) => {
          const pct = Math.max(3, Math.min(100, Math.round((val / maxVal) * 100)));
          return `<div class="br-bar-row">` +
            `<span class="br-blbl">${lbl}</span>` +
            `<div class="br-btrk"><i style="width:${pct}%;background:${col}"></i></div>` +
            `<b class="br-bval">${val}</b>` +
          `</div>`;
        }).join("");
        const ratio = (on2 / Math.max(1, onlog)).toFixed(1);
        return `<div class="br-sl-hdr"><span>Input size <b>n = ${n}</b></span><span class="br-ratio">n² is <b>${ratio}×</b> slower than n log n</span></div>` +
          `<div class="br-bars">${rows}</div>`;
      }
      if (w === "box_model") {
        const totalW = st.width + 2 * (st.padding + st.border);
        const outerW = totalW + 2 * st.margin;
        return `<div class="br-bm-stage">` +
          `<div class="br-bm-m" style="padding:${st.margin}px">` +
            `<span class="br-bm-tag">margin ${st.margin}</span>` +
            `<div class="br-bm-b" style="padding:${st.border}px">` +
              `<div class="br-bm-p" style="padding:${st.padding}px">` +
                `<div class="br-bm-c" style="width:${st.width}px">content<br>${st.width}px</div>` +
              `</div>` +
            `</div>` +
          `</div>` +
        `</div>` +
        `<div class="br-bread"><span class="br-rpill${st.done && p.targetTotalWidth != null ? " ok" : ""}">Rendered Box: <b>${totalW}px</b></span><span class="br-rpill">With Margin: <b>${outerW}px</b></span></div>`;
      }
      if (w === "slider_formula") {
        const readsHtml = (p.readouts || []).map(rd => {
          let val = "—";
          if (typeof Proof !== "undefined" && typeof Proof.evalMathExpr === "function") {
            try {
              const v = Proof.evalMathExpr(rd.expr, st.vals);
              val = typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100)) : String(v);
            } catch (_) {}
          }
          return `<span class="br-rpill">${_esc(rd.label)} <b>${_esc(val)}</b></span>`;
        }).join("");
        return `<div class="br-bread">${readsHtml}</div>`;
      }
      return "";
    }

    let body = "";
    if (w === "delivery") {
      body = _dlvRender(p, pi, br);
    } else if (w === "cupswap") {
      body = _cupRender(p, pi, br);
    } else if (w === "complexity") {
      body = `<div class="br-exp-vis" id="br-vis-${pi}">${_expVisualHtml()}</div>` +
        `<div class="br-sl-row"><input type="range" class="ab-scrub" min="${p.min || 2}" max="${p.max || 64}" value="${st.n}" data-br-exp="${pi}" data-br-key="n" aria-label="Input size n"></div>`;
    } else if (w === "binary_bits") {
      const weights = [128, 64, 32, 16, 8, 4, 2, 1];
      const dec = st.bits.reduce((acc, b, i) => acc + (b ? weights[i] : 0), 0);
      const hex = "0x" + dec.toString(16).toUpperCase().padStart(2, "0");
      const bitsHtml = st.bits.map((b, i) =>
        `<div class="br-bcol">` +
          `<small>${weights[i]}</small>` +
          `<button type="button" class="br-bit${b ? " on" : ""}" data-a="br:bit:${pi}:${i}" aria-pressed="${!!b}">${b}</button>` +
        `</div>`
      ).join("");
      body = `<div class="br-bits">${bitsHtml}</div>` +
        `<div class="br-bread">` +
          `<span class="br-rpill">DECIMAL <b>${dec}</b></span>` +
          `<span class="br-rpill">HEX <b>${hex}</b></span>` +
          (p.target != null ? `<span class="br-rpill${st.done ? " ok" : ""}">TARGET <b>${p.target}</b></span>` : "") +
        `</div>`;
    } else if (w === "box_model") {
      const sliders = [
        ["margin", "Margin", 0, 28, st.margin],
        ["border", "Border", 0, 12, st.border],
        ["padding", "Padding", 0, 28, st.padding],
        ["width", "Content width", 80, 200, st.width]
      ].map(([k, lbl, mn, mx, val]) =>
        `<label class="br-msl"><span>${lbl}: <b data-br-val="${pi}:${k}">${val}px</b></span><input type="range" class="ab-scrub" min="${mn}" max="${mx}" step="2" value="${val}" data-br-exp="${pi}" data-br-key="${k}"></label>`
      ).join("");
      body = `<div class="br-exp-vis" id="br-vis-${pi}">${_expVisualHtml()}</div>` +
        `<div class="br-msls">${sliders}</div>`;
    } else if (w === "balance") {
      const lhs = (st.a === 1 ? "x" : st.a === -1 ? "-x" : `${st.a}x`) +
        (st.b > 0 ? ` + ${st.b}` : st.b < 0 ? ` − ${Math.abs(st.b)}` : "");
      const rhs = String(st.c);
      const ops = [
        ["sub:1", "− 1"], ["sub:2", "− 2"], ["sub:4", "− 4"],
        ["add:2", "+ 2"], ["div:2", "÷ 2"], ["div:3", "÷ 3"], ["reset", "↻ Reset"]
      ].map(([op, lbl]) =>
        `<button type="button" class="br-opbtn${op === "reset" ? " rst" : ""}" data-a="br:bal:${pi}:${op}">${lbl}</button>`
      ).join("");
      body = `<div class="br-scale${st.done ? " solved" : ""}">` +
        `<div class="br-pans">` +
          `<div class="br-pan"><small>LEFT SIDE</small><b>${_esc(lhs)}</b></div>` +
          `<span class="br-eq">=</span>` +
          `<div class="br-pan"><small>RIGHT SIDE</small><b>${_esc(rhs)}</b></div>` +
        `</div>` +
        `<div class="br-beam"><i></i></div>` +
        `<div class="br-fulcrum">▲</div>` +
      `</div>` +
      `<div class="br-ops">${ops}</div>` +
      (st.steps.length ? `<div class="br-bhist">Operations applied to both sides: ${st.steps.map(s => `<code>${_esc(s)}</code>`).join(" → ")}</div>` : "");
    } else if (w === "slider_formula") {
      const slidersHtml = (p.sliders || []).map(sl => {
        const val = st.vals[sl.name];
        return `<label class="br-msl"><span>${_esc(sl.label || sl.name)}: <b data-br-val="${pi}:${_esc(sl.name)}">${val}</b></span>` +
          `<input type="range" class="ab-scrub" min="${sl.min}" max="${sl.max}" step="${sl.step || 1}" value="${val}" data-br-exp="${pi}" data-br-key="${_esc(sl.name)}"></label>`;
      }).join("");
      body = `<div class="br-exp-vis" id="br-vis-${pi}">${_expVisualHtml()}</div><div class="br-msls">${slidersHtml}</div>`;
    }

    const goalHtml = p.goal
      ? `<div class="br-goal${st.done ? " ok" : ""}" id="br-goal-${pi}">${st.done ? `<span class="br-g-ic ok">${_BSVG.check}<span>Discovered</span></span> ` : `<span class="br-g-ic">${_BSVG.target}<span>Try it</span></span> `}${_md(p.goal)}</div>`
      : "";

    return `<div class="card br-beat br-exp" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag">INTERACTIVE EXPLORER</span>${p.title ? `<b>${_md(p.title)}</b>` : ""}</div>` +
      (p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : "") +
      body +
      goalHtml +
    `</div>`;
  }

  /* ---------- Concept Briefing Beat (kind: "intro", GPS-1.0 Stage 1) ---------- */
  function _renderIntro(p, pi) {
    const badge = p.badge || "NEW CONCEPT";
    const previewHtml = p.previewCode
      ? `<div class="br-intro-prev">` +
          (typeof codePanel === "function"
            ? codePanel(p.previewCode, { lang: p.previewLang || "pseudo" })
            : `<pre class="br-intro-pre">${_esc(p.previewCode)}</pre>`) +
        `</div>`
      : "";

    return `<div class="card br-beat br-intro" data-br-beat="${pi}">` +
      `<div class="br-bhd">` +
        `<span class="br-btag">${_esc(badge)}</span>` +
        (p.title ? `<b class="br-intro-title">${_md(p.title)}</b>` : "") +
      `</div>` +
      `<div class="br-intro-grid">` +
        (p.goal ? `<div class="br-intro-row is-goal"><span class="br-intro-lbl">WHAT YOU'LL USE</span><div class="br-intro-txt">${_md(p.goal)}</div></div>` : "") +
        (p.why ? `<div class="br-intro-row is-why"><span class="br-intro-lbl">WHY YOU NEED IT</span><div class="br-intro-txt">${_md(p.why)}</div></div>` : "") +
        (p.body ? `<div class="br-intro-txt">${_md(p.body)}</div>` : "") +
      `</div>` +
      previewHtml +
      (Array.isArray(p.defineElements) && p.defineElements.length && !(_isAct1Discovery() && !p.showUpfrontDefinitions)
        ? `<div class="br-intro-defs">` +
            `<div class="br-defs-hd">ELEMENTS YOU WILL USE</div>` +
            `<div class="br-defs-list">${p.defineElements.map(d =>
              `<div class="br-def-item"><b>${_esc(d.term)}</b><span>${_md(d.definition)}</span></div>`
            ).join("")}</div>` +
          `</div>`
        : "") +
      (p.keyIdea ? `<div class="br-intro-key"><span class="br-intro-kic">${_BSVG.bulb}<span>KEY IDEA</span></span><div>${_md(p.keyIdea)}</div></div>` : "") +
    `</div>`;
  }

  /* ---------- Inline Micro-Check Beat (Randomized Options + Per-Option Diagnostic Feedback) ---------- */
  function _chkShuffle(len) {
    const arr = Array.from({ length: len }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const _CHK_ROLE_TAG = {
    predict: "PREDICT FIRST",
    trace: "TRACE THE CODE",
    eipe: "PLAIN ENGLISH",
    why: "WHY IT WORKS",
    transfer: "APPLY IT",
    qlc: "CHECK YOUR CODE"
  };

  function _renderCheck(p, pi, br) {
    const st = br.checks[pi] || (br.checks[pi] = { pick: null, val: "", ok: false, tries: 0, order: null });
    let inputHtml = "";
    if (p.checkType === "numeric") {
      const cls = st.tries ? (st.ok ? " ok" : " bad") : "";
      inputHtml = `<div class="br-numrow">` +
        `<input type="text" inputmode="decimal" class="inp mono br-nin${cls}" data-br-num="${pi}" value="${_esc(st.val || "")}" placeholder="Type number…" ${st.ok ? "readonly" : ""}>` +
        `<button type="button" class="btn br-chkbtn" data-a="br:chknum:${pi}" ${st.ok ? "disabled" : ""}>CHECK</button>` +
      `</div>`;
    } else {
      const opts = Array.isArray(p.options) ? p.options : ["True", "False"];
      const isTF = opts.length === 2 && String(opts[0]).trim().toLowerCase() === "true" && String(opts[1]).trim().toLowerCase() === "false";
      if (!Array.isArray(st.order) || st.order.length !== opts.length) {
        st.order = isTF ? [0, 1] : _chkShuffle(opts.length);
      }
      inputHtml = `<div class="br-opts">${st.order.map((origIdx, dispIdx) => {
        const o = opts[origIdx];
        const picked = st.pick === origIdx;
        let cls = "";
        if (st.ok && origIdx === p.correct) cls = " ok";
        else if (picked && !st.ok && st.tries > 0) cls = " bad";
        else if (picked) cls = " sel";
        return `<button type="button" class="br-opt${cls}" data-a="br:chkopt:${pi}:${origIdx}" ${st.ok ? "disabled" : ""}>` +
          `<span class="br-ok">${"ABCDEF"[dispIdx] || (dispIdx + 1)}</span><span>${_md(o)}</span>` +
        `</button>`;
      }).join("")}</div>`;
    }

    const optDiag = Array.isArray(p.optionFeedback) && st.pick != null ? p.optionFeedback[st.pick] : "";
    let fbHtml = "";
    if (st.ok) {
      const rightTxt = optDiag || p.explanation || "";
      fbHtml = `<div class="br-fb ok"><b class="br-inline">${_BSVG.check}<span>Spot on!</span></b>${rightTxt ? ` ${_md(rightTxt)}` : ""}</div>`;
    } else if (st.tries > 0) {
      const wrongTxt = optDiag || p.hint || "";
      fbHtml = `<div class="br-fb bad"><b>${optDiag ? "Not quite — here's why:" : "Not quite — try again!"}</b>${wrongTxt ? ` ${_md(wrongTxt)}` : ""}</div>`;
    }

    const roleTag = p.badge || (p.role && _CHK_ROLE_TAG[String(p.role).toLowerCase()]) || "QUICK CHECK";
    const qBodyHtml = (p.context || p.task)
      ? `<div class="br-c-split br-chk-split">` +
          (p.context ? `<div class="br-c-ctx"><span class="br-c-plbl">SITUATION</span><span>${_md(p.context)}</span></div>` : "") +
          (p.task ? `<div class="br-c-task"><span class="br-c-plbl">QUESTION</span><span>${_md(p.task)}</span></div>` : "") +
        `</div>`
      : `<div class="br-btxt">${_md(p.question || "")}</div>`;

    return `<div class="card br-beat br-chk${st.ok ? " is-done" : ""}" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag y">${_esc(roleTag)}</span>${st.ok ? `<span class="br-done-pill">${_BSVG.check}<span>Solved</span></span>` : `<span class="br-req-pill">SOLVE TO CONTINUE</span>`}</div>` +
      qBodyHtml +
      inputHtml +
      fbHtml +
    `</div>`;
  }

  /* ---------- Tap-to-Reveal Insight Beat ---------- */
  function _renderReveal(p, pi, br) {
    const open = !!br.reveals[pi];
    return `<div class="card br-beat br-rev${open ? " open" : ""}" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag t">PREDICT &amp; REVEAL</span>${p.title ? `<b>${_md(p.title)}</b>` : ""}</div>` +
      (p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : "") +
      (open
        ? `<div class="br-rev-body">${_md(p.body || "")}</div>`
        : `<button type="button" class="btn w br-revbtn" data-a="br:rev:${pi}">${_esc(p.button || "TAP TO REVEAL INSIGHT ›")}</button>`) +
    `</div>`;
  }

  /* ---------- End-of-Lesson Recap Beat (kind: "recap", GPS v1.1 + Act 1 Definition Gate) ---------- */
  function _renderRecap(p, pi, br) {
    const st = br.recaps[pi] || (br.recaps[pi] = { checked: {}, picks: {}, order: null, gatePassed: false });
    const defs = Array.isArray(p.definitions) ? p.definitions : [];
    const objs = Array.isArray(p.objectives) ? p.objectives : [];
    const doneCount = objs.filter((_, oi) => !!st.checked[oi]).length;
    const useGate = _isAct1Discovery() && defs.length > 0;

    let defsHtml = "";
    let rewardHtml = "";
    if (useGate) {
      if (!Array.isArray(st.order) || st.order.length !== defs.length) st.order = _chkShuffle(defs.length);
      const solvedCount = defs.filter((_, di) => st.picks && st.picks[di] === di).length;
      const allSolved = solvedCount === defs.length;
      if (allSolved && !st.gatePassed) {
        st.gatePassed = true;
        if (typeof global.GradisAct1 !== "undefined") global.GradisAct1.awardForLesson(_curLessonId());
      }
      const itemsHtml = defs.map((d, di) => {
        const picked = st.picks ? st.picks[di] : null;
        const isOk = picked === di;
        const isBad = picked != null && picked !== di;
        const btns = st.order.map(ti => {
          const tCls = (isOk && ti === di) ? " is-ok" : (picked === ti && isBad ? " is-bad" : "");
          return `<button type="button" class="a1-dg-opt${tCls}" data-a="br:defpick:${pi}:${di}:${ti}"${isOk ? " disabled" : ""}>${_esc(defs[ti].term)}</button>`;
        }).join("");
        const remHtml = isBad
          ? `<div class="a1-dg-rem"><span>Not quite — revisit the interactive experience to deduce the term.</span><button type="button" class="a1-dg-revbtn" data-a="br:defreview:${pi}">REVISIT STEP</button></div>`
          : "";
        return `<div class="a1-dg-item${isOk ? " ok" : isBad ? " bad" : ""}">` +
          `<div class="a1-dg-def">${_md(d.definition)}</div>` +
          `<div class="a1-dg-opts">${btns}</div>` +
          remHtml +
        `</div>`;
      }).join("");
      defsHtml = `<div class="a1-dgate">` +
        `<div class="a1-dgate-hd"><span class="lbl">DEFINITION GATE · DERIVE FROM EXPERIENCE</span><span class="br-recap-cnt">${solvedCount} / ${defs.length}</span></div>` +
        `<div class="a1-dgate-sub">Match each concept you just experienced to its term to earn this lesson's Logic Chip and restore a Snake Memory.</div>` +
        itemsHtml +
      `</div>`;
      if (allSolved && typeof global.GradisAct1 !== "undefined") {
        rewardHtml = global.GradisAct1.recapRewardCardHtml(_curLessonId());
      }
    } else if (defs.length) {
      defsHtml = `<div class="br-recap-sec">` +
        `<div class="br-defs-hd">KEY TERMS &amp; DEFINITIONS</div>` +
        `<div class="br-defs-list">${defs.map(d =>
          `<div class="br-def-item"><b>${_esc(d.term)}</b><span>${_md(d.definition)}</span></div>`
        ).join("")}</div>` +
      `</div>`;
    }

    const objsHtml = objs.length
      ? `<div class="br-recap-sec">` +
          `<div class="br-recap-ohd">` +
            `<span class="br-defs-hd">LEARNING OBJECTIVES — VALIDATE YOUR UNDERSTANDING</span>` +
            `<span class="br-recap-cnt">${doneCount} / ${objs.length}</span>` +
          `</div>` +
          `<div class="br-obj-list">${objs.map((o, oi) => {
            const on = !!st.checked[oi];
            const label = typeof o === "string" ? o : (o.text || "");
            return `<button type="button" class="br-obj-row${on ? " is-on" : ""}" role="checkbox" aria-checked="${on}" data-a="br:recapobj:${pi}:${oi}">` +
              `<span class="br-obj-radio" aria-hidden="true"><i></i></span>` +
              `<span class="br-obj-txt">${_md(label)}</span>` +
            `</button>`;
          }).join("")}</div>` +
        `</div>`
      : "";

    return `<div class="card br-beat br-recap" data-br-beat="${pi}">` +
      `<div class="br-bhd">` +
        `<span class="br-btag t">LESSON RECAP</span>` +
        (p.title ? `<b>${_md(p.title)}</b>` : "") +
      `</div>` +
      (p.summary ? `<div class="br-btxt">${_md(p.summary)}</div>` : "") +
      defsHtml +
      rewardHtml +
      objsHtml +
    `</div>`;
  }

  /* ---------- Embedded C Memory Beat ---------- */
  let _cmBeatTimer = null;
  function _cmBeatStop() { if (_cmBeatTimer) { clearInterval(_cmBeatTimer); _cmBeatTimer = null; } }

  function _renderCMemBeat(p, pi, br) {
    if (typeof CMem === "undefined") return "";
    let st = br.cmems[pi];
    if (!st) {
      const run = CMem.run(p.code || "");
      st = br.cmems[pi] = { run, step: 0, mode: "hood", playing: false };
    }
    const steps = st.run.steps || [];
    const cur = steps[st.step] || null;
    const isGuided = st.mode === "guided";
    const curL = cur ? cur.l : 0;

    setTimeout(() => {
      const host = document.getElementById("br-cm-" + pi);
      if (host && cur) CMem.drawArrows(host, cur);
    }, 0);

    const playLbl = st.playing
      ? `${_BSVG.pause}<span>Pause</span>`
      : (steps.length && st.step >= steps.length - 1 ? `${_BSVG.reset}<span>Replay</span>` : `${_BSVG.play}<span>Play</span>`);

    const footerCtrl = `<div class="blk-acts cm-acts">` +
      `<button type="button" class="btn blk-run-btn" data-a="br:cmstep:${pi}:play">${playLbl}</button>` +
      `<button type="button" class="blk-sol-btn icon-only" data-a="br:cmstep:${pi}:prev" aria-label="Previous step"${st.step <= 0 ? " disabled" : ""}>${_BSVG.prev}</button>` +
      `<span class="cm-step-cnt">${steps.length ? (st.step + 1) + " / " + steps.length : "0 / 0"}</span>` +
      `<button type="button" class="blk-sol-btn icon-only" data-a="br:cmstep:${pi}:next" aria-label="Next step"${st.step >= steps.length - 1 ? " disabled" : ""}>${_BSVG.next}</button>` +
      `<button type="button" class="blk-sol-btn icon-only" data-a="br:cmstep:${pi}:rst" aria-label="Reset" title="Reset">${_BSVG.reset}</button>` +
    `</div>`;

    const codePanel = typeof CMem.codePanelHtml === "function"
      ? CMem.codePanelHtml(p.code, curL, { title: "C Code", footerHtml: footerCtrl })
      : "";

    return `<div class="card br-beat br-construct-card br-cm" data-br-beat="${pi}">` +
      `<div class="br-bhd">` +
        `<span class="br-ctitle">${p.title ? _md(p.title) : "Pointer & Memory Stepper"}</span>` +
      `</div>` +
      (p.prompt ? `<div class="br-btxt br-c-prompt">${_md(p.prompt)}</div>` : "") +
      `<div class="dlv2-grid cm-split cm-br-grid">` +
        `<div class="dlv2-col-map" id="br-cm-${pi}">${CMem.stageHtml(cur, { mode: st.mode })}</div>` +
        `<div class="dlv2-col-blk">${codePanel}</div>` +
      `</div>` +
    `</div>`;
  }

  /* ---------- Exam-Style Per-Section Segments & Single-Screen Body ---------- */
  function brilliantSegs(q, R) {
    if (!isBrilliantPage(q) || !R) return "";
    const br = _brState(q, R);
    const curIdx = Math.max(0, Math.min(q.parts.length - 1, br.shown - 1));
    return q.parts.map((p, i) => {
      let c = "";
      if (i === curIdx) c = "cur";
      else if (i < curIdx) c = "ok";
      else if (!_isBeatLocked(p, i, br) && ((p.kind === "construct" || p.kind === "explore") && br.explores[i] && br.explores[i].done)) c = "ok";
      return `<i class="${c}"></i>`;
    }).join("");
  }

  function brilliantHasPrev(q, R) {
    if (!isBrilliantPage(q) || !R) return false;
    const br = _brState(q, R);
    return br.shown > 1;
  }

  function brilliantBody(q, R) {
    const br = _brState(q, R);
    const total = q.parts.length;
    const curIdx = Math.max(0, Math.min(total - 1, br.shown - 1));
    const p = q.parts[curIdx];
    let inner = "";
    if (p.kind === "intro") inner = _renderIntro(p, curIdx);
    else if (p.kind === "construct") inner = _renderConstruct(p, curIdx, br);
    else if (p.kind === "merge") inner = _renderMerge(p, curIdx, br);
    else if (p.kind === "explore") inner = _renderExplore(p, curIdx, br);
    else if (p.kind === "check") inner = _renderCheck(p, curIdx, br);
    else if (p.kind === "reveal") inner = _renderReveal(p, curIdx, br);
    else if (p.kind === "cmem") inner = _renderCMemBeat(p, curIdx, br);
    else if (p.kind === "recap") inner = _renderRecap(p, curIdx, br);
    else if (_isAct1Beat(p.kind) && typeof global.GradisAct1 !== "undefined") inner = global.GradisAct1.renderBeat(p, curIdx, br, idx => _repaintBeat(idx, q, R));
    else if (p.kind === "stepper" && typeof stepperCard === "function") inner = stepperCard({ id: q.id + "_s" + curIdx, stepper: p.stepper }, R);
    else if (p.kind === "steps") {
      inner = `<div class="tsteps">${p.items.map((x, k) => `<div class="tst"><span class="tn">${k + 1}</span><div>${_md(x.say)}</div></div>`).join("")}</div>`;
    } else if (p.kind === "flow" && typeof flowCard === "function") {
      inner = flowCard(q, R);
    } else if (typeof sumBlock === "function") {
      inner = sumBlock(p);
    }
    return `<div class="br-lesson br-single"><div class="br-slot br-in">${inner}</div></div>`;
  }

  /* ---------- Actions & Live Slider Handlers ---------- */
  function _repaintBeat(pi, q, R) {
    const br = _brState(q, R);
    const p = q.parts[pi];
    const el = document.querySelector(`[data-br-beat="${pi}"]`);
    if (!p || !el) {
      if (typeof renderQ === "function") renderQ();
      return;
    }
    if (p.kind === "intro") el.outerHTML = _renderIntro(p, pi);
    else if (p.kind === "construct") el.outerHTML = _renderConstruct(p, pi, br);
    else if (p.kind === "merge") el.outerHTML = _renderMerge(p, pi, br);
    else if (p.kind === "explore") el.outerHTML = _renderExplore(p, pi, br);
    else if (p.kind === "check") el.outerHTML = _renderCheck(p, pi, br);
    else if (p.kind === "reveal") el.outerHTML = _renderReveal(p, pi, br);
    else if (p.kind === "cmem") el.outerHTML = _renderCMemBeat(p, pi, br);
    else if (p.kind === "recap") el.outerHTML = _renderRecap(p, pi, br);
    else if (_isAct1Beat(p.kind) && typeof global.GradisAct1 !== "undefined") el.outerHTML = global.GradisAct1.renderBeat(p, pi, br, idx => _repaintBeat(idx, q, R));

    const btn = document.getElementById("main");
    if (btn) btn.classList.toggle("off", brilliantLocked(q, R));
  }

  function brilliantAction(v) {
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q || !isBrilliantPage(q)) return false;
    const br = _brState(q, R);
    const parts = v.split(":");
    const cmd = parts[0];


    if (cmd === "prevstep") {
      _dlvStop(); _blkStop(); _cupStop(); _cupStopAnim(); _mrgStop(); _cmBeatStop(); if (typeof global.GradisAct1 !== "undefined") global.GradisAct1.stopEngines();
      if (br.shown > 1) {
        br.shown--;
        if (typeof renderQ === "function") renderQ();
        requestAnimationFrame(() => {
          const body = document.querySelector(".body");
          if (body) body.scrollTop = 0;
        });
      }
      return true;
    }
    if (cmd === "blktgt") {
      const pi = +parts[1], uid = parts[2], branch = parts[3] || "children";
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      st.targetUid = uid === "root" ? null : uid;
      st.targetBranch = branch === "elseChildren" ? "elseChildren" : "children";
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blksc") {
      const pi = +parts[1], si = +parts[2];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      _blkStop();
      st.sc = si;
      st.playing = false;
      st.seqRunning = false;
      st.prevTrailLen = 0;
      if (st.caseResults && st.caseResults[si]) {
        const cr = st.caseResults[si];
        st.sim = Object.assign({}, st.fullSim || st.sim, { steps: cr.steps, caseOk: cr.ok, activeCaseIdx: si });
        st.idx = Math.max(0, cr.steps.length - 1);
      } else {
        st.sim = null;
      }
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blkqlc") {
      const pi = +parts[1], oi = +parts[2];
      const p = q.parts[pi];
      if (!p || !p.postQlc) return true;
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      const qlc = p.postQlc;
      const qst = st.qlc || (st.qlc = { pick: null, ok: false, tries: 0, order: _chkShuffle((qlc.options || []).length) });
      if (qst.ok) return true;
      qst.pick = oi;
      qst.tries++;
      qst.ok = oi === qlc.correct;
      if (typeof Sfx !== "undefined" && typeof Sfx.answer === "function") Sfx.answer(q, { got: qst.ok ? 1 : 0, max: 1 });
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blkadd") {
      const pi = +parts[1], bki = +parts[2];
      const p = q.parts[pi];
      const bk = p && p.bank && p.bank[bki];
      if (!bk) return true;
      _blkStop();
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      const parent = st.targetUid ? _blkFindNode(st.blocks, st.targetUid) : null;
      const pushInto = (node) => {
        if (parent && parent.kind === "ctrl") {
          const listKey = (parent.ctrl === "if_else" && st.targetBranch === "elseChildren") ? "elseChildren" : "children";
          parent[listKey] = Array.isArray(parent[listKey]) ? parent[listKey] : [];
          parent[listKey].push(node);
        } else {
          st.blocks.push(node);
        }
      };
      if (bk.kind === "ctrl") {
        const node = {
          uid: _newUid(), kind: "ctrl", ctrl: bk.ctrl, times: bk.times, cond: bk.cond,
          kw: bk.kw, label: bk.label || "", footerCond: bk.footerCond || "",
          children: [],
          elseChildren: bk.ctrl === "if_else" ? [] : undefined
        };
        /* Allow nesting an if/if_else inside a loop container */
        const canNestInParent = parent && parent.kind === "ctrl" && (bk.ctrl === "if" || bk.ctrl === "if_else") && (parent.ctrl === "repeat" || parent.ctrl === "while" || parent.ctrl === "until");
        if (canNestInParent) pushInto(node);
        else st.blocks.push(node);
        st.targetUid = node.uid;
        st.targetBranch = "children";
      } else {
        const node = { uid: _newUid(), kind: "act", id: bk.id, kw: bk.kw, label: bk.label || "" };
        pushInto(node);
      }
      st.sim = null; st.fullSim = null; st.caseResults = null; st.caseStatuses = {}; st.seqRunning = false; st.seqAllDone = false; st.playing = false; st.prevTrailLen = 0;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blkrm") {
      const pi = +parts[1], uid = parts[2];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      _blkStop();
      st.blocks = _blkRemoveNode(st.blocks, uid);
      if (st.targetUid && !_blkFindNode(st.blocks, st.targetUid)) {
        st.targetUid = null;
        st.targetBranch = "children";
      }
      st.sim = null; st.fullSim = null; st.caseResults = null; st.caseStatuses = {}; st.seqRunning = false; st.seqAllDone = false; st.playing = false; st.prevTrailLen = 0;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blkrmc") {
      const pi = +parts[1], cUid = parts[3] || parts[2];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      _blkStop();
      st.blocks = _blkRemoveNode(st.blocks, cUid);
      st.sim = null; st.fullSim = null; st.caseResults = null; st.caseStatuses = {}; st.seqRunning = false; st.seqAllDone = false; st.playing = false; st.prevTrailLen = 0;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blkclr") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const prevSc = br.explores[pi] ? br.explores[pi].sc : 0;
      _blkStop();
      br.explores[pi] = _blkInit(p);
      br.explores[pi].sc = prevSc;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blksol") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      st.showSol = !st.showSol;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "blkopt") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      st.hideChallengeCard = true;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "mrg") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = { merged: false, done: false });
      _mrgStop();
      st.merged = !st.merged;
      if (st.merged) st.done = true;

      /* Mutate live DOM classes in-place so CSS smoothly interpolates every frame without DOM replacement */
      const card = document.querySelector(`[data-br-beat="${pi}"]`);
      if (card) {
        card.classList.toggle("is-merged", st.merged);
        const stage = card.querySelector(".mrg-deck-stage");
        if (stage) stage.classList.toggle("is-merged", st.merged);
        const enc = card.querySelector(".mrg-encloser");
        if (enc) enc.setAttribute("aria-hidden", String(!st.merged));
        const btn = card.querySelector(".mrg-btn");
        if (btn) btn.textContent = st.merged ? "SPLIT CARDS BACK" : ((p && p.button) || "MERGE INTO REPEAT ›");
        const note = card.querySelector(".mrg-after-note");
        if (note) note.classList.toggle("is-shown", st.merged);
        const hd = card.querySelector(".br-bhd");
        if (st.done && hd && !hd.querySelector(".br-done-pill")) {
          hd.insertAdjacentHTML("beforeend", `<span class="br-done-pill">${_BSVG.check}<span>Folded</span></span>`);
        }
        const mainBtn = document.getElementById("main");
        if (mainBtn) mainBtn.classList.toggle("off", brilliantLocked(q, R));
      } else {
        _repaintBeat(pi, q, R);
      }
      return true;
    }
    if (cmd === "cupadd") {
      const pi = +parts[1], bi = +parts[2];
      const p = q.parts[pi];
      const bank = _cupBankFor(p);
      const bk = bank[bi];
      if (!bk) return true;
      _cupStop();
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      if (st.blocks.length >= 6) { if (typeof toast === "function") toast("MAX 6 BLOCKS"); return true; }
      st.blocks.push({ uid: _newUid(), id: bk.id, from: bk.from, to: bk.to, kw: bk.kw, label: bk.label });
      st.sim = null; st.idx = 0; st.playing = false;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "cuprm") {
      const pi = +parts[1], uid = parts[2];
      const p = q.parts[pi];
      _cupStop();
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      st.blocks = (st.blocks || []).filter(b => b.uid !== uid);
      st.sim = null; st.idx = 0; st.playing = false;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "cupclr") {
      const pi = +parts[1];
      const p = q.parts[pi];
      _cupStop();
      br.explores[pi] = _initExplore(p);
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "cupsol") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      st.showSol = !st.showSol;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "cuprun") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      if (st.playing) {
        _cupStop(); st.playing = false;
        const btn = document.querySelector(`[data-a="br:cuprun:${pi}"]`);
        if (btn) btn.innerHTML = _BSVG.play + "<span>Run</span>";
        return true;
      }
      const sim = _cupSimulate(p, st.blocks);
      st.sim = sim;
      st.idx = 0;
      st.playing = true;
      /* Reset canvas smoothly to step 0 without destroying the canvas node */
      _cupSyncAnim(pi, p, sim.steps[0], false);
      _cupUpdateLive(pi, p, st, R, q);
      if (sim.steps.length <= 1) {
        st.playing = false;
        _evalExploreDone(p, st);
        _cupUpdateLive(pi, p, st, R, q);
        return true;
      }
      _cupTimer = setInterval(() => {
        const curS = _appS();
        if (!curS || curS.scr !== "q" || curS.run !== R) { _cupStop(); st.playing = false; return; }
        st.idx++;
        if (st.idx >= sim.steps.length - 1) {
          st.idx = sim.steps.length - 1;
          _cupStop();
          st.playing = false;
          const last = sim.steps[st.idx];
          st.a = last.a; st.b = last.b; st.temp = last.temp;
          st.lost = sim.lost;
          _evalExploreDone(p, st);
          _cupUpdateLive(pi, p, st, R, q);
          return;
        }
        _cupUpdateLive(pi, p, st, R, q);
      }, 820);
      return true;
    }
    if (cmd === "blkdemo") {
      const pi = +parts[1];
      const p = q.parts[pi];
      if (!p || !p.demoDrawback) return true;
      _blkStop();
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      st.sc = p.demoDrawback.caseIdx != null ? p.demoDrawback.caseIdx : 1;
      const cloneNode = (b) => b.kind === "ctrl"
        ? { uid: _newUid(), kind: "ctrl", ctrl: b.ctrl, times: b.times, cond: b.cond, kw: b.kw, label: b.label || "", footerCond: b.footerCond || "", children: (b.children || []).map(cloneNode), elseChildren: Array.isArray(b.elseChildren) ? b.elseChildren.map(cloneNode) : undefined }
        : { uid: _newUid(), kind: "act", id: b.id, kw: b.kw, label: b.label || "" };
      st.blocks = (p.demoDrawback.blocks || []).map(cloneNode);
      st.targetUid = null;
      st.sim = null; st.fullSim = null; st.caseResults = null; st.caseStatuses = {}; st.seqRunning = false; st.seqAllDone = false; st.playing = false; st.prevTrailLen = 0;
      _repaintBeat(pi, q, R);
      return brilliantAction(`blkrun:${pi}`);
    }
    if (cmd === "blkrun") {
      const pi = +parts[1];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _blkInit(p));
      const cases = _blkCases(p);
      const runSeq = cases.length > 1 && p.runAllCases !== false;

      if (st.playing || st.seqRunning) {
        _blkStop();
        st.playing = false;
        st.seqRunning = false;
        const btn = document.querySelector(`[data-a="br:blkrun:${pi}"]`);
        if (btn) btn.innerHTML = _BSVG.play + (runSeq ? "<span>Run All Cases</span>" : "<span>Run</span>");
        return true;
      }

      const startCase = runSeq ? 0 : (st.sc || 0);
      const fullSim = _blkSimulate(p, st.blocks, startCase);
      st.fullSim = fullSim;
      st.caseResults = fullSim.caseRuns;
      st.caseStatuses = {};
      cases.forEach((_, ci) => { st.caseStatuses[ci] = "pending"; });
      st.seqRunning = runSeq;
      st.seqAllDone = false;

      if (window.innerWidth < 740) {
        const body = document.querySelector(".body.br-body");
        if (body) body.scrollTo({ top: 0, behavior: (typeof calm === "function" && calm()) ? "auto" : "smooth" });
      }
      _blkPlayCase(pi, p, st, R, q, startCase, runSeq);
      return true;
    }

    if (cmd === "chkopt") {
      const pi = +parts[1], oi = +parts[2];
      const p = q.parts[pi];
      if (!p) return true;
      const st = br.checks[pi] || (br.checks[pi] = { pick: null, val: "", ok: false, tries: 0 });
      if (st.ok) return true;
      st.pick = oi;
      st.tries++;
      st.ok = oi === p.correct;
      if (typeof Sfx !== "undefined" && typeof Sfx.answer === "function") Sfx.answer(q, { got: st.ok ? 1 : 0, max: 1 });
      _repaintBeat(pi, q, R);
      return true;
    }

    if (cmd === "chknum") {
      const pi = +parts[1];
      const p = q.parts[pi];
      if (!p) return true;
      const st = br.checks[pi] || (br.checks[pi] = { pick: null, val: "", ok: false, tries: 0 });
      const val = parseFloat(String(st.val || "").replace(",", "."));
      st.tries++;
      const tol = Number(p.tolerance) || 1e-6;
      st.ok = isFinite(val) && Math.abs(val - Number(p.correct)) <= tol;
      if (typeof Sfx !== "undefined" && typeof Sfx.answer === "function") Sfx.answer(q, { got: st.ok ? 1 : 0, max: 1 });
      _repaintBeat(pi, q, R);
      return true;
    }

    if (cmd === "rev") {
      const pi = +parts[1];
      br.reveals[pi] = true;
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "recapobj") {
      const pi = +parts[1], oi = +parts[2];
      const st = br.recaps[pi] || (br.recaps[pi] = { checked: {} });
      st.checked[oi] = !st.checked[oi];
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "defpick") {
      const pi = +parts[1], di = +parts[2], ti = +parts[3];
      const p = q.parts[pi];
      if (!p || !Array.isArray(p.definitions)) return true;
      const st = br.recaps[pi] || (br.recaps[pi] = { checked: {}, picks: {}, order: null, gatePassed: false });
      st.picks = st.picks || {};
      st.picks[di] = ti;
      const ok = ti === di;
      if (typeof Sfx !== "undefined" && typeof Sfx.answer === "function") Sfx.answer(q, { got: ok ? 1 : 0, max: 1 });
      if (p.definitions.every((_, idx) => st.picks[idx] === idx) && !st.gatePassed) {
        st.gatePassed = true;
        if (typeof global.GradisAct1 !== "undefined") global.GradisAct1.awardForLesson(_curLessonId());
      }
      _repaintBeat(pi, q, R);
      return true;
    }
    if (cmd === "defreview") {
      const targetIdx = q.parts.findIndex(pt => pt && (pt.kind === "construct" || pt.kind === "explore" || pt.kind === "stepper" || pt.kind === "act1_snake"));
      br.shown = targetIdx >= 0 ? targetIdx + 1 : 1;
      if (typeof renderQ === "function") renderQ();
      return true;
    }


    if (cmd === "dlvsc") {
      const pi = +parts[1], si = +parts[2];
      const p = q.parts[pi];
      if (!p) return true;
      _dlvStop();
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      st.sc = si;
      st.step = 0;
      st.playing = false;
      _evalExploreDone(p, st);
      _repaintBeat(pi, q, R);
      return true;
    }

    if (cmd === "dlv") {
      const pi = +parts[1], act = parts[2];
      const p = q.parts[pi];
      if (!p) return true;
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      const tr = _dlvBuildTrace(p, st.sc || 0);
      if (act === "rst") {
        _dlvStop(); st.playing = false; st.step = 0;
        _repaintBeat(pi, q, R);
        return true;
      }
      if (act === "next") {
        _dlvStop(); st.playing = false;
        st.step = Math.min(tr.steps.length - 1, st.step + 1);
        _evalExploreDone(p, st);
        _repaintBeat(pi, q, R);
        return true;
      }
      if (act === "play") {
        if (st.playing) {
          _dlvStop(); st.playing = false; _repaintBeat(pi, q, R);
          return true;
        }
        if (st.step >= tr.steps.length - 1) st.step = 0;
        st.playing = true;
        _repaintBeat(pi, q, R);
        _dlvTimer = setInterval(() => {
          const curS = _appS();
          if (!curS || curS.scr !== "q" || curS.run !== R) { _dlvStop(); st.playing = false; return; }
          const trNow = _dlvBuildTrace(p, st.sc || 0);
          if (st.step >= trNow.steps.length - 1) {
            _dlvStop(); st.playing = false;
            _evalExploreDone(p, st);
            _repaintBeat(pi, q, R);
            return;
          }
          st.step++;
          _evalExploreDone(p, st);
          _repaintBeat(pi, q, R);
        }, 820);
        return true;
      }
      return true;
    }

    if (cmd === "bit") {
      const pi = +parts[1], bi = +parts[2];
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      st.bits[bi] = st.bits[bi] ? 0 : 1;
      _evalExploreDone(p, st);
      _repaintBeat(pi, q, R);
      return true;
    }

    if (cmd === "bal") {
      const pi = +parts[1], op = parts[2], k = Number(parts[3] || 0);
      const p = q.parts[pi];
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      if (op === "reset") {
        br.explores[pi] = _initExplore(p);
      } else if (op === "sub") {
        st.b -= k; st.c -= k; st.steps.push(`− ${k}`);
      } else if (op === "add") {
        st.b += k; st.c += k; st.steps.push(`+ ${k}`);
      } else if (op === "div" && k !== 0) {
        if (st.a % k === 0 && st.b % k === 0 && st.c % k === 0) {
          st.a /= k; st.b /= k; st.c /= k; st.steps.push(`÷ ${k}`);
        } else {
          if (typeof toast === "function") toast(`ALL TERMS MUST DIVIDE CLEANLY BY ${k}`);
          return true;
        }
      }
      _evalExploreDone(p, br.explores[pi]);
      _repaintBeat(pi, q, R);
      return true;
    }

    if (cmd === "cmmode") {
      const pi = +parts[1], m = parts[2] === "guided" ? "guided" : "hood";
      if (br.cmems[pi]) br.cmems[pi].mode = m;
      _repaintBeat(pi, q, R);
      return true;
    }

    if (cmd === "cmstep") {
      const pi = +parts[1], dir = parts[2];
      const st = br.cmems[pi];
      if (!st) return true;
      const n = (st.run.steps || []).length;
      if (dir === "play") {
        if (st.playing) {
          _cmBeatStop();
          st.playing = false;
          _repaintBeat(pi, q, R);
          return true;
        }
        if (n && st.step >= n - 1) st.step = 0;
        st.playing = true;
        _repaintBeat(pi, q, R);
        _cmBeatStop();
        _cmBeatTimer = setInterval(() => {
          const curS = _appS();
          if (!curS || curS.scr !== "q" || curS.run !== R || !document.getElementById("br-cm-" + pi)) {
            _cmBeatStop();
            st.playing = false;
            return;
          }
          if (st.step >= n - 1) {
            _cmBeatStop();
            st.playing = false;
            _repaintBeat(pi, q, R);
            return;
          }
          st.step++;
          _repaintBeat(pi, q, R);
        }, 950);
        return true;
      }
      _cmBeatStop();
      st.playing = false;
      if (dir === "rst") st.step = 0;
      else if (dir === "prev") st.step = Math.max(0, st.step - 1);
      else if (dir === "next") st.step = Math.min(n - 1, st.step + 1);
      _repaintBeat(pi, q, R);
      return true;
    }

    return false;
  }

  document.addEventListener("input", e => {
    const el = e.target;
    if (!el || !el.dataset) return;
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q || !isBrilliantPage(q)) return;
    const br = _brState(q, R);

    if (el.dataset.brExp != null) {
      const pi = +el.dataset.brExp;
      const key = el.dataset.brKey;
      const p = q.parts[pi];
      if (!p) return;
      const st = br.explores[pi] || (br.explores[pi] = _initExplore(p));
      if (p.widget === "slider_formula") st.vals[key] = Number(el.value);
      else st[key] = Number(el.value);
      _evalExploreDone(p, st);
      /* In-place visual update so the range slider DOM node stays intact during smooth dragging */
      const visHost = document.getElementById("br-vis-" + pi);
      const tmp = document.createElement("div");
      tmp.innerHTML = _renderExplore(p, pi, br);
      const freshVis = tmp.querySelector("#br-vis-" + pi);
      if (visHost && freshVis) visHost.innerHTML = freshVis.innerHTML;
      const valLbl = document.querySelector(`[data-br-val="${pi}:${key}"]`);
      if (valLbl) valLbl.textContent = p.widget === "box_model" ? (el.value + "px") : el.value;
      const goalEl = document.getElementById("br-goal-" + pi);
      const freshGoal = tmp.querySelector("#br-goal-" + pi);
      if (goalEl && freshGoal) {
        goalEl.className = freshGoal.className;
        goalEl.innerHTML = freshGoal.innerHTML;
      }
      const mainBtn = document.getElementById("main");
      if (mainBtn) mainBtn.classList.toggle("off", brilliantLocked(q, R));
      return;
    }
    if (el.dataset.brNum != null) {
      const pi = +el.dataset.brNum;
      const st = br.checks[pi] || (br.checks[pi] = { pick: null, val: "", ok: false, tries: 0 });
      st.val = el.value;
    }
  });

  function brilliantCheck(p) {
    if (!p || typeof p !== "object") return "empty beat";
    if (p.kind === "intro") {
      if (!p.title && !p.goal && !p.body) return "intro beat needs title, goal, or body";
      return null;
    }
    if (p.kind === "check") {
      if (!p.question) return "check beat needs question";
      if (p.checkType !== "numeric" && (!Array.isArray(p.options) || p.correct == null)) return "check beat needs options and correct";
      return null;
    }
    if (p.kind === "explore") {
      if (!p.widget) return "explore beat needs widget";
      return null;
    }
    if (p.kind === "reveal") {
      if (!p.body) return "reveal beat needs body";
      return null;
    }
    if (p.kind === "cmem") {
      if (!p.code) return "cmem beat needs code";
      return null;
    }
    if (p.kind === "construct") {
      if (!Array.isArray(p.bank) || !p.bank.length) return "construct beat needs bank";
      return null;
    }
    if (p.kind === "recap") {
      if (!Array.isArray(p.objectives) && !Array.isArray(p.definitions)) return "recap beat needs objectives or definitions";
      return null;
    }
    return null;
  }

  global.Brilliant = {
    isBrilliantPage,
    more: brilliantMore,
    locked: brilliantLocked,
    advance: brilliantAdvance,
    segs: brilliantSegs,
    hasPrev: brilliantHasPrev,
    body: brilliantBody,
    action: brilliantAction,
    check: brilliantCheck,
    KINDS: BR_KINDS
  };
  global.isBrilliantPage = isBrilliantPage;
  global.brilliantAction = brilliantAction;
})(window);
