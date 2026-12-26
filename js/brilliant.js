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

  const BR_KINDS = new Set(["check", "explore", "reveal", "cmem"]);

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
        cmems: {}     /* pi -> { run, step, mode } */
      };
    }
    return R.ui.br;
  }

  function _isBeatLocked(p, pi, br) {
    if (!p) return false;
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
      br.shown++;
      if (typeof renderQ === "function") renderQ();
      requestAnimationFrame(() => {
        const body = document.querySelector(".body");
        if (body) body.scrollTo({ top: body.scrollHeight, behavior: (typeof calm === "function" && calm()) ? "auto" : "smooth" });
      });
      return true;
    }
    return false;
  }

  /* ---------- Explorer Widgets ---------- */
  function _initExplore(p) {
    const w = p.widget || "complexity";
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
    if (w === "complexity") {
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
      ? `<div class="br-goal${st.done ? " ok" : ""}" id="br-goal-${pi}">${st.done ? "✓ DISCOVERED: " : "🎯 TRY IT: "}${_md(p.goal)}</div>`
      : "";

    return `<div class="card br-beat br-exp" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag">INTERACTIVE EXPLORER</span>${p.title ? `<b>${_esc(p.title)}</b>` : ""}</div>` +
      (p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : "") +
      body +
      goalHtml +
    `</div>`;
  }

  /* ---------- Inline Micro-Check Beat ---------- */
  function _renderCheck(p, pi, br) {
    const st = br.checks[pi] || { pick: null, val: "", ok: false, tries: 0 };
    let inputHtml = "";
    if (p.checkType === "numeric") {
      const cls = st.tries ? (st.ok ? " ok" : " bad") : "";
      inputHtml = `<div class="br-numrow">` +
        `<input type="text" inputmode="decimal" class="inp mono br-nin${cls}" data-br-num="${pi}" value="${_esc(st.val || "")}" placeholder="Type number…" ${st.ok ? "readonly" : ""}>` +
        `<button type="button" class="btn br-chkbtn" data-a="br:chknum:${pi}" ${st.ok ? "disabled" : ""}>CHECK</button>` +
      `</div>`;
    } else {
      const opts = Array.isArray(p.options) ? p.options : ["True", "False"];
      inputHtml = `<div class="br-opts">${opts.map((o, oi) => {
        const picked = st.pick === oi;
        let cls = "";
        if (st.ok && oi === p.correct) cls = " ok";
        else if (picked && !st.ok && st.tries > 0) cls = " bad";
        else if (picked) cls = " sel";
        return `<button type="button" class="br-opt${cls}" data-a="br:chkopt:${pi}:${oi}" ${st.ok ? "disabled" : ""}>` +
          `<span class="br-ok">${"ABCD"[oi] || (oi + 1)}</span><span>${_md(o)}</span>` +
        `</button>`;
      }).join("")}</div>`;
    }

    let fbHtml = "";
    if (st.ok) {
      fbHtml = `<div class="br-fb ok"><b>✓ Spot on!</b>${p.explanation ? ` ${_md(p.explanation)}` : ""}</div>`;
    } else if (st.tries > 0) {
      fbHtml = `<div class="br-fb bad"><b>Not quite — try again!</b>${p.hint ? ` ${_md(p.hint)}` : ""}</div>`;
    }

    return `<div class="card br-beat br-chk${st.ok ? " is-done" : ""}" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag y">QUICK CHECK</span>${st.ok ? `<span class="br-done-pill">✓ SOLVED</span>` : `<span class="br-req-pill">SOLVE TO CONTINUE</span>`}</div>` +
      `<div class="br-btxt">${_md(p.question || "")}</div>` +
      inputHtml +
      fbHtml +
    `</div>`;
  }

  /* ---------- Tap-to-Reveal Insight Beat ---------- */
  function _renderReveal(p, pi, br) {
    const open = !!br.reveals[pi];
    return `<div class="card br-beat br-rev${open ? " open" : ""}" data-br-beat="${pi}">` +
      `<div class="br-bhd"><span class="br-btag t">PREDICT &amp; REVEAL</span>${p.title ? `<b>${_esc(p.title)}</b>` : ""}</div>` +
      (p.prompt ? `<div class="br-btxt">${_md(p.prompt)}</div>` : "") +
      (open
        ? `<div class="br-rev-body">${_md(p.body || "")}</div>`
        : `<button type="button" class="btn w br-revbtn" data-a="br:rev:${pi}">${_esc(p.button || "TAP TO REVEAL INSIGHT ›")}</button>`) +
    `</div>`;
  }

  /* ---------- Embedded C Memory Beat ---------- */
  function _renderCMemBeat(p, pi, br) {
    if (typeof CMem === "undefined") return "";
    let st = br.cmems[pi];
    if (!st) {
      const run = CMem.run(p.code || "");
      st = br.cmems[pi] = { run, step: 0, mode: p.mode === "guided" ? "guided" : "hood" };
    }
    const steps = st.run.steps || [];
    const cur = steps[st.step] || null;
    const isGuided = st.mode === "guided";
    const lines = String(p.code || "").split("\n");
    const curL = cur ? cur.l : 0;
    const codeRows = lines.map((ln, idx) =>
      `<div class="cl${idx + 1 === curL ? " sel" : ""}"><i class="ln">${idx + 1}</i><span class="cc">${CMem.highlight(ln) || " "}</span></div>`
    ).join("");

    setTimeout(() => {
      const host = document.getElementById("br-cm-" + pi);
      if (host && cur) CMem.drawArrows(host, cur);
    }, 0);

    return `<div class="card br-beat br-cm" data-br-beat="${pi}">` +
      `<div class="stw-hd">` +
        `<div class="stw-title"><span class="stw-badge">C MEMORY</span>${p.title ? `<b>${_esc(p.title)}</b>` : ""}</div>` +
        `<div class="ab-tog">` +
          `<button type="button" class="ab-btn${!isGuided ? " on" : ""}" data-a="br:cmmode:${pi}:hood">UNDER THE HOOD</button>` +
          `<button type="button" class="ab-btn${isGuided ? " on" : ""}" data-a="br:cmmode:${pi}:guided">GUIDED</button>` +
        `</div>` +
      `</div>` +
      `<div id="br-cm-${pi}">${CMem.stageHtml(cur, { mode: st.mode })}</div>` +
      `<div class="codebox stw-code"><div class="chd">C CODE${curL ? " · LINE " + curL : ""}</div><div class="csc"><div class="cp">${codeRows}</div></div></div>` +
      `<div class="stw-ctrl">` +
        `<button type="button" class="stw-cbtn" data-a="br:cmstep:${pi}:rst">⏮</button>` +
        `<button type="button" class="stw-cbtn" data-a="br:cmstep:${pi}:prev"${st.step <= 0 ? " disabled" : ""}>‹</button>` +
        `<span class="stw-cnt">${steps.length ? (st.step + 1) + " / " + steps.length : "0 / 0"}</span>` +
        `<button type="button" class="stw-cbtn" data-a="br:cmstep:${pi}:next"${st.step >= steps.length - 1 ? " disabled" : ""}>›</button>` +
      `</div>` +
    `</div>`;
  }

  /* ---------- Main Lesson Page Renderer ---------- */
  function brilliantBody(q, R) {
    const br = _brState(q, R);
    const total = q.parts.length;
    const shown = Math.max(1, Math.min(total, br.shown));
    const pct = Math.round((shown / total) * 100);

    const header = `<div class="card sumh br-hero">` +
      `<div class="br-prog-row"><span class="br-btag">INTERACTIVE LESSON</span><span class="br-bcnt">STEP ${shown} OF ${total}</span></div>` +
      `<div class="br-pbar"><i style="width:${pct}%"></i></div>` +
      `<h2>${_md(q.title)}</h2>` +
      (q.intro ? `<p>${_md(q.intro)}</p>` : "") +
    `</div>`;

    let beats = "";
    for (let i = 0; i < shown; i++) {
      const p = q.parts[i];
      const freshCls = i === shown - 1 ? " br-in" : "";
      let inner = "";
      if (p.kind === "explore") inner = _renderExplore(p, i, br);
      else if (p.kind === "check") inner = _renderCheck(p, i, br);
      else if (p.kind === "reveal") inner = _renderReveal(p, i, br);
      else if (p.kind === "cmem") inner = _renderCMemBeat(p, i, br);
      else if (p.kind === "stepper" && typeof stepperCard === "function") inner = stepperCard({ id: q.id + "_s" + i, stepper: p.stepper }, R);
      else if (p.kind === "steps") {
        inner = `<div class="tsteps">${p.items.map((x, k) => `<div class="tst"><span class="tn">${k + 1}</span><div>${_md(x.say)}</div></div>`).join("")}</div>`;
      } else if (p.kind === "flow" && typeof flowCard === "function") {
        inner = flowCard(q, R);
      } else if (typeof sumBlock === "function") {
        inner = sumBlock(p);
      }
      beats += `<div class="br-slot${freshCls}">${inner}</div>`;
    }

    return `<div class="br-lesson">${header}${beats}</div>`;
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
    if (p.kind === "explore") el.outerHTML = _renderExplore(p, pi, br);
    else if (p.kind === "check") el.outerHTML = _renderCheck(p, pi, br);
    else if (p.kind === "reveal") el.outerHTML = _renderReveal(p, pi, br);
    else if (p.kind === "cmem") el.outerHTML = _renderCMemBeat(p, pi, br);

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
    return null;
  }

  global.Brilliant = {
    isBrilliantPage,
    more: brilliantMore,
    locked: brilliantLocked,
    advance: brilliantAdvance,
    body: brilliantBody,
    action: brilliantAction,
    check: brilliantCheck,
    KINDS: BR_KINDS
  };
  global.isBrilliantPage = isBrilliantPage;
  global.brilliantAction = brilliantAction;
})(window);
