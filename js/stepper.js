/* ==========================================================================
   v2.6.6 - Embeddable Interactive Algorithm Stepper Windows
            Supports q.stepper (on Quiz questions) and { kind:"stepper" }
            inside Lesson (teach) pages. Live execution via Pseudo.run(),
            UNDER THE HOOD (default) <-> GUIDED beginner abstraction switch,
            interactive input presets, FLIP card-swap arc motion, scrubber,
            and optional Predict-Next active recall checkpoints.
   ========================================================================== */
(function (global) {
  "use strict";

  const ST_SPEEDS = [
    { label: "½×", ms: 1350 },
    { label: "1×", ms: 780 },
    { label: "2×", ms: 320 }
  ];

  let _stTimer = null;
  let _stPrevStep = null;

  const _appS = () => (typeof S !== "undefined" ? S : null);
  const _appCurQ = () => (typeof curQ === "function" ? curQ() : null);

  function _stStopTimer() {
    if (_stTimer) {
      clearInterval(_stTimer);
      _stTimer = null;
    }
  }

  function _stActiveBeatIdx(q, R) {
    if (!q || q.type !== "teach" || !Array.isArray(q.parts)) return -1;
    const br = R && R.ui && R.ui.br && R.ui.br.id === q.id ? R.ui.br : null;
    if (br) {
      const idx = Math.max(0, Math.min(q.parts.length - 1, (br.shown || 1) - 1));
      if (q.parts[idx] && q.parts[idx].kind === "stepper" && q.parts[idx].stepper) return idx;
    }
    return q.parts.findIndex(x => x && x.kind === "stepper" && x.stepper);
  }

  function _stKey(q, R) {
    const base = (q && (q.id || q.question || q.title)) || "st";
    const bi = _stActiveBeatIdx(q, R);
    return bi >= 0 ? `${base}_s${bi}` : base;
  }

  function _stCfg(q, R) {
    if (!q) return null;
    if (q.stepper && typeof q.stepper === "object") return q.stepper;
    const bi = _stActiveBeatIdx(q, R);
    if (bi >= 0 && q.parts[bi] && q.parts[bi].stepper) return q.parts[bi].stepper;
    return null;
  }

  function _applyPreset(cfg, presetIdx) {
    let code = String(cfg.code || "");
    const presets = Array.isArray(cfg.presets) ? cfg.presets : [];
    const pr = presets[presetIdx];
    if (!pr) return code;
    if (typeof pr.code === "string") return pr.code;
    if (pr.vars && typeof pr.vars === "object") {
      Object.keys(pr.vars).forEach(k => {
        const valStr = typeof pr.vars[k] === "string" ? pr.vars[k] : JSON.stringify(pr.vars[k]);
        const re = new RegExp(`^([ \\t]*${k.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}[ \\t]*(?:←|<-|=)[ \\t]*)(.+)$`, "m");
        if (re.test(code)) code = code.replace(re, `$1${valStr}`);
      });
    }
    return code;
  }

  function _stBuild(cfg, st) {
    const code = _applyPreset(cfg, st.preset);
    const run = typeof Pseudo !== "undefined" ? Pseudo.run(code, { structure: cfg.structure || undefined }) : null;
    const rawSteps = (run && run.steps) || [];
    const guidedSteps = (typeof Pseudo !== "undefined" && typeof Pseudo.buildGuidedSteps === "function")
      ? Pseudo.buildGuidedSteps(rawSteps)
      : rawSteps;
    st.code = code;
    st.res = run;
    st.rawSteps = rawSteps;
    st.guidedSteps = guidedSteps;
    st.step = 0;
    st.ask = null;
    st.askDone = {};
    st.askFb = "";
  }

  function _stAllowGuided(cfg) {
    if (!cfg) return false;
    if (cfg.guided === false) return false;
    if (cfg.guided === true) return true;
    const blob = String(cfg.title || "") + "\n" + String(cfg.code || "");
    if (typeof Pseudo !== "undefined" && typeof Pseudo.isSearchSort === "function") return Pseudo.isSearchSort(blob);
    return /\b(sort|search)\b/i.test(blob);
  }

  function _stEnsure(q, R) {
    const cfg = _stCfg(q, R);
    if (!cfg) return null;
    const key = _stKey(q, R);
    if (!R.ui.st || R.ui.st.key !== key) {
      _stStopTimer();
      _stPrevStep = null;
      const allowG = _stAllowGuided(cfg);
      const initMode = allowG && cfg.mode === "guided" ? "guided" : "hood";
      R.ui.st = {
        key,
        allowGuided: allowG,
        mode: initMode,
        preset: 0,
        sp: 1,
        codeOpen: initMode === "hood",
        playing: false,
        step: 0,
        ask: null,
        askDone: {},
        askFb: ""
      };
      _stBuild(cfg, R.ui.st);
    }
    return R.ui.st;
  }

  function _stSteps(st) {
    return st.mode === "guided" ? st.guidedSteps : st.rawSteps;
  }

  function _stMaybePredict(cfg, st, nextIdx) {
    if (!cfg.predict || st.askDone[nextIdx]) return null;
    const list = _stSteps(st);
    const cur = list[st.step];
    const nxt = list[nextIdx];
    if (!cur || !nxt) return null;

    /* 1. Swap prediction right after an array comparison (works in both GUIDED and UNDER THE HOOD) */
    if (cur.kind === "cond" && cur.arr && cur.hi && cur.hi.length >= 2) {
      const [p, q] = cur.hi;
      let willSwap = nxt.kind === "swap" || !!(nxt.swapPair);
      if (!willSwap) {
        for (let k = nextIdx; k < Math.min(list.length, nextIdx + 5); k++) {
          const stepK = list[k];
          if (stepK.kind === "cond" || stepK.kind === "loop") break;
          if (stepK.kind === "swap" || stepK.swapPair || (stepK.chg && stepK.chg.some(idx => idx === p || idx === q))) {
            willSwap = true;
            break;
          }
        }
      }
      return {
        idx: nextIdx,
        q: `Comparing ${cur.arr[p]} and ${cur.arr[q]} — what happens next?`,
        options: ["Swap them", "Keep them as they are"],
        answer: willSwap ? 0 : 1
      };
    }

    /* 2. Binary Search half prediction */
    if (cur.kind === "cond" && cur.arr && cur.ptrs && cur.ptrs.low != null && cur.ptrs.high != null && cur.ptrs.mid != null && nxt.ptrs) {
      if (nxt.found && nxt.found.length) return null;
      if (nxt.ptrs.low > cur.ptrs.low) {
        return {
          idx: nextIdx,
          q: `After checking A[${cur.ptrs.mid}] (${cur.arr[cur.ptrs.mid]}), which half stays active?`,
          options: ["Left half", "Right half"],
          answer: 1
        };
      }
      if (nxt.ptrs.high < cur.ptrs.high) {
        return {
          idx: nextIdx,
          q: `After checking A[${cur.ptrs.mid}] (${cur.arr[cur.ptrs.mid]}), which half stays active?`,
          options: ["Left half", "Right half"],
          answer: 0
        };
      }
    }
    return null;
  }

  const _STSVG = {
    play:  `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2L12.8 8l-8.3 4.8V3.2z"/></svg>`,
    pause: `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.8" y="3" width="3" height="10" rx="1"/><rect x="9.2" y="3" width="3" height="10" rx="1"/></svg>`,
    prev:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`,
    next:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`,
    reset: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2L3 6.5"/><path d="M3 3.2v3.3h3.3"/></svg>`,
    code:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`
  };

  function _stCodeHtml(st, curStep) {
    const lines = String(st.code || "").split("\n");
    const curL = curStep ? curStep.l : 0;
    const badge = curL ? `<span class="lcp-badge is-live">Line ${curL}</span>` : `<span class="lcp-meta">${lines.length} lines</span>`;
    const bodyHtml = typeof lkCodeBlocksHtml === "function"
      ? lkCodeBlocksHtml(st.code, { lang: "pseudo", curLine: curL, hl: typeof pseudoHighlight === "function" ? pseudoHighlight : null })
      : `<div class="cd-code ps-code lcp-body csc">${lines.map((ln, idx) => `<div class="cd-ln${idx + 1 === curL ? " on" : ""}"><i>${idx + 1}</i><code>${typeof pseudoHighlight === "function" ? pseudoHighlight(ln) : esc(ln)}</code></div>`).join("")}</div>`;
    return `<div class="blk-panel lcp-panel stw-code">` +
      `<div class="blk-pbar lcp-bar"><span class="lcp-lbl">${_STSVG.code}<span>Algorithm · Pseudocode</span></span><div class="lcp-r">${badge}</div></div>` +
      bodyHtml +
    `</div>`;
  }

  function _stInnerHtml(cfg, st) {
    const list = _stSteps(st);
    const total = list.length;
    const cur = total ? list[Math.max(0, Math.min(total - 1, st.step))] : null;
    const isGuided = st.mode === "guided";

    const presets = Array.isArray(cfg.presets) && cfg.presets.length
      ? `<div class="stw-pres">${cfg.presets.map((p, i) =>
          `<button type="button" class="stw-pre${st.preset === i ? " on" : ""}" data-a="st:pre:${i}">${esc(p.label || ("Case " + (i + 1)))}</button>`
        ).join("")}</div>`
      : "";

    const stageHtml = cur && typeof Pseudo !== "undefined" && typeof Pseudo.structureStageHtml === "function"
      ? Pseudo.structureStageHtml({ step: cur, mode: st.mode, showScalars: true, compact: true })
      : `<div class="lb-hint">Press play to step through this algorithm.</div>`;

    const noteBar = !isGuided && cur && cur.note
      ? `<div class="cm-msgbar stw-note">${esc(cur.note)}</div>`
      : "";

    const codeSection = isGuided
      ? `<div class="stw-peek-row"><button type="button" class="stw-peek" data-a="st:code">${st.codeOpen ? "Hide pseudocode" : "Peek at pseudocode"}</button></div>${st.codeOpen ? _stCodeHtml(st, cur) : ""}`
      : _stCodeHtml(st, cur);

    const askHtml = st.ask
      ? `<div class="stw-ask"><div class="stw-aq">${esc(st.ask.q)}</div><div class="stw-ao">${st.ask.options.map((o, i) =>
          `<button type="button" class="stw-abtn" data-a="st:ans:${i}">${esc(o)}</button>`
        ).join("")}</div></div>`
      : (st.askFb ? `<div class="stw-afb">${esc(st.askFb)}</div>` : "");

    const scrubHtml = total > 1
      ? `<div class="stw-scw"><input type="range" class="ab-scrub" min="0" max="${total - 1}" value="${st.step}" data-st-scrub="1" aria-label="Algorithm step scrubber"></div>`
      : "";

    const playLbl = st.playing
      ? `${_STSVG.pause}<span>Pause</span>`
      : (total && st.step >= total - 1 ? `${_STSVG.reset}<span>Replay</span>` : `${_STSVG.play}<span>Play</span>`);

    const showTog = _stAllowGuided(cfg);
    const togHtml = showTog
      ? `<div class="ab-tog" role="group" aria-label="View detail level">` +
          `<button type="button" class="ab-btn${!isGuided ? " on" : ""}" data-a="st:mode:hood">Under the Hood</button>` +
          `<button type="button" class="ab-btn${isGuided ? " on" : ""}" data-a="st:mode:guided">Guided</button>` +
        `</div>`
      : "";
    return `<div class="stw-hd">` +
        `<div class="stw-title"><span class="stw-badge">${esc(cfg.badge || "STEPPER")}</span>${cfg.title ? `<b>${esc(cfg.title)}</b>` : ""}</div>` +
        togHtml +
      `</div>` +
      presets +
      `<div class="stw-stage" id="stw-stage">${stageHtml}</div>` +
      noteBar +
      askHtml +
      codeSection +
      scrubHtml +
      `<div class="stw-ctrl">` +
        `<button type="button" class="blk-sol-btn icon-only" data-a="st:rst" aria-label="Restart" title="Restart">${_STSVG.reset}</button>` +
        `<button type="button" class="blk-sol-btn icon-only" data-a="st:prev" aria-label="Previous step"${st.step <= 0 ? " disabled" : ""}>${_STSVG.prev}</button>` +
        `<button type="button" class="btn blk-run-btn stw-play-btn" data-a="st:play" aria-label="${st.playing ? "Pause" : "Play"}">${playLbl}</button>` +
        `<button type="button" class="blk-sol-btn icon-only" data-a="st:next" aria-label="Next step"${st.step >= total - 1 ? " disabled" : ""}>${_STSVG.next}</button>` +
        `<button type="button" class="blk-sol-btn" data-a="st:spd" aria-label="Playback speed">${ST_SPEEDS[st.sp].label}</button>` +
        `<span class="cm-step-cnt">${total ? (st.step + 1) + " / " + total : "0 / 0"}</span>` +
      `</div>`;
  }

  function stepperCard(q, R) {
    const cfg = _stCfg(q, R);
    if (!cfg) return "";
    if (R && R.mode === "exam" && !cfg.examVisible) return "";
    const st = _stEnsure(q, R);
    if (!st) return "";
    return `<div class="card stw-box" id="stw-box">${_stInnerHtml(cfg, st)}</div>`;
  }

  function _stRepaint(q, R, animate) {
    const box = $("stw-box");
    const cfg = _stCfg(q, R);
    if (!box || !cfg || !R.ui.st) return;
    const st = R.ui.st;
    const list = _stSteps(st);
    const cur = list[st.step] || null;
    box.innerHTML = _stInnerHtml(cfg, st);
    const csc = box.querySelector(".stw-code .csc");
    const sel = csc && csc.querySelector(".cd-ln.on");
    if (csc && sel) {
      const top = sel.offsetTop - Math.max(0, (csc.clientHeight - sel.offsetHeight) / 2);
      csc.scrollTop = Math.max(0, top);
    }
    if (animate && typeof Pseudo !== "undefined" && typeof Pseudo.animateStage === "function") {
      Pseudo.animateStage($("stw-stage"), _stPrevStep, cur);
    }
    _stPrevStep = cur;
  }

  function _stTick(q, R) {
    const appS = _appS();
    const cfg = _stCfg(q, R);
    const st = R && R.ui && R.ui.st;
    if (!appS || appS.scr !== "q" || appS.run !== R || !cfg || !st || !$("stw-box")) {
      _stStopTimer();
      if (st) st.playing = false;
      return;
    }
    const curList = _stSteps(st);
    if (st.step >= curList.length - 1) {
      _stStopTimer();
      st.playing = false;
      _stRepaint(q, R, false);
      return;
    }
    const nextIdx = st.step + 1;
    const pred = _stMaybePredict(cfg, st, nextIdx);
    if (pred) {
      _stStopTimer();
      st.playing = false;
      st.resumeAfterAsk = true;
      st.ask = pred;
      st.askFb = "";
      _stRepaint(q, R, false);
      return;
    }
    _stPrevStep = curList[st.step] || null;
    st.step = nextIdx;
    st.askFb = "";
    _stRepaint(q, R, true);
  }

  function _stStartPlay(q, R) {
    const cfg = _stCfg(q, R);
    const st = R.ui.st;
    if (!cfg || !st) return;
    const list = _stSteps(st);
    if (!list.length) return;
    if (st.step >= list.length - 1) {
      st.step = 0;
      st.ask = null;
      st.askDone = {};
      st.askFb = "";
      _stPrevStep = list[0];
    }
    _stStopTimer();
    st.playing = true;
    st.resumeAfterAsk = false;
    _stRepaint(q, R, false);
    _stTimer = setInterval(() => _stTick(q, R), ST_SPEEDS[st.sp].ms);
    setTimeout(() => { if (st.playing && _stTimer) _stTick(q, R); }, 140);
  }

  function stepperAct(v) {
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q) return;
    const cfg = _stCfg(q, R);
    if (!cfg) return;
    const st = _stEnsure(q, R);
    const list = _stSteps(st);

    if (v === "rst") {
      _stStopTimer();
      st.playing = false;
      st.step = 0;
      st.ask = null;
      st.askDone = {};
      st.askFb = "";
      _stPrevStep = list[0] || null;
      _stRepaint(q, R, false);
      return;
    }
    if (v === "prev") {
      _stStopTimer();
      st.playing = false;
      st.ask = null;
      st.askFb = "";
      st.step = Math.max(0, st.step - 1);
      _stRepaint(q, R, false);
      return;
    }
    if (v === "next") {
      _stStopTimer();
      st.playing = false;
      if (st.step >= list.length - 1) return;
      const nextIdx = st.step + 1;
      const pred = _stMaybePredict(cfg, st, nextIdx);
      if (pred) {
        st.ask = pred;
        st.askFb = "";
        _stRepaint(q, R, false);
        return;
      }
      _stPrevStep = list[st.step] || null;
      st.step = nextIdx;
      st.askFb = "";
      _stRepaint(q, R, true);
      return;
    }
    if (v === "play") {
      if (st.playing) {
        _stStopTimer();
        st.playing = false;
        _stRepaint(q, R, false);
      } else {
        st.ask = null;
        _stStartPlay(q, R);
      }
      return;
    }
    if (v === "spd") {
      st.sp = (st.sp + 1) % ST_SPEEDS.length;
      if (st.playing) _stStartPlay(q, R);
      else _stRepaint(q, R, false);
      return;
    }
    if (v === "code") {
      st.codeOpen = !st.codeOpen;
      _stRepaint(q, R, false);
      return;
    }
    if (v.startsWith("mode:")) {
      if (!_stAllowGuided(cfg)) return true;
      const nextMode = v.slice(5) === "guided" ? "guided" : "hood";
      if (nextMode === st.mode) return;
      _stStopTimer();
      st.playing = false;
      st.ask = null;
      st.askFb = "";
      if (nextMode === "guided") {
        st.step = Pseudo.mapRawToGuided(st.guidedSteps, st.step);
        st.codeOpen = false;
      } else {
        st.step = Pseudo.mapGuidedToRaw(st.guidedSteps, st.step);
        st.codeOpen = true;
      }
      st.mode = nextMode;
      _stPrevStep = _stSteps(st)[st.step] || null;
      _stRepaint(q, R, false);
      return;
    }
    if (v.startsWith("pre:")) {
      const idx = +v.slice(4);
      _stStopTimer();
      st.playing = false;
      st.preset = idx;
      _stBuild(cfg, st);
      _stPrevStep = _stSteps(st)[0] || null;
      _stRepaint(q, R, false);
      return;
    }
    if (v.startsWith("ans:")) {
      const pick = +v.slice(4);
      if (!st.ask) return;
      const ok = pick === st.ask.answer;
      const targetIdx = st.ask.idx;
      st.askDone[targetIdx] = 1;
      st.askFb = ok
        ? "✓ Spot on! Watch it happen."
        : `Not quite — it's "${st.ask.options[st.ask.answer]}". Watch why:`;
      const shouldResume = !!st.resumeAfterAsk;
      st.resumeAfterAsk = false;
      st.ask = null;
      _stPrevStep = list[st.step] || null;
      st.step = targetIdx;
      _stRepaint(q, R, true);
      if (shouldResume && st.step < list.length - 1) {
        st.playing = true;
        _stStopTimer();
        _stRepaint(q, R, false);
        _stTimer = setInterval(() => _stTick(q, R), ST_SPEEDS[st.sp].ms);
      }
      return;
    }
  }

  function stepperCheck(cfg) {
    if (!cfg || typeof cfg !== "object") return "stepper must be an object";
    if (typeof cfg.code !== "string" || !cfg.code.trim()) return "stepper needs pseudocode in `code`";
    return null;
  }

  /* Range scrubber live input inside #stw-box */
  document.addEventListener("input", e => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.stScrub) return;
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q || !R.ui.st) return;
    _stStopTimer();
    R.ui.st.playing = false;
    R.ui.st.ask = null;
    R.ui.st.askFb = "";
    R.ui.st.step = +el.value;
    _stRepaint(q, R, false);
  });

  global.stepperCard = stepperCard;
  global.stepperAct = stepperAct;
  global.stepperCheck = stepperCheck;
  global.stepperStop = _stStopTimer;
})(window);
