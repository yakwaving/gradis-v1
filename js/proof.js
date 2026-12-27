/* ==========================================================================
   v2.6.7 - Visual Proof & Counterexample Builder Engine + `proof` Question Type
   Supports:
     1. mode: "proof" — Interactive proof chain assembly (reorderable steps +
        justification rule matching) with live visual deduction arrows.
     2. mode: "counterexample" — Safe mathematical expression evaluator with
        Hypothesis / Conclusion Truth Gate to test & verify counterexamples.
   ========================================================================== */
(function (global) {
  "use strict";

  const _esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const _fmt = s => typeof md === "function" ? md(String(s == null ? "" : s)) : _esc(s);
  const _appS = () => (typeof S !== "undefined" ? S : null);
  const _appCurQ = () => (typeof curQ === "function" ? curQ() : null);

  /* ---------- Safe Mathematical Expression Evaluator (No eval) ---------- */
  function _isPrime(n) {
    if (typeof n !== "number" || !Number.isInteger(n) || n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }

  function _gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b) { const t = a % b; a = b; b = t; }
    return a;
  }

  const MATH_FUNCS = {
    abs: x => Math.abs(x),
    sqrt: x => Math.sqrt(x),
    floor: x => Math.floor(x),
    ceil: x => Math.ceil(x),
    round: x => Math.round(x),
    min: (...a) => Math.min(...a),
    max: (...a) => Math.max(...a),
    pow: (a, b) => Math.pow(a, b),
    sin: x => Math.sin(x),
    cos: x => Math.cos(x),
    gcd: (a, b) => _gcd(a, b),
    isprime: x => _isPrime(x),
    iseven: x => Number.isInteger(x) && x % 2 === 0,
    isodd: x => Number.isInteger(x) && Math.abs(x % 2) === 1,
    isint: x => typeof x === "number" && Number.isInteger(x),
    divides: (a, b) => a !== 0 && Number.isInteger(a) && Number.isInteger(b) && (b % a === 0),
    mod: (a, b) => b === 0 ? NaN : ((a % b) + Math.abs(b)) % Math.abs(b)
  };

  function _lexExpr(src) {
    const toks = [];
    let i = 0, n = src.length;
    while (i < n) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] || ""))) {
        let j = i;
        while (j < n && /[0-9.]/.test(src[j])) j++;
        toks.push({ t: "NUM", v: parseFloat(src.slice(i, j)) });
        i = j; continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
        const w = src.slice(i, j);
        const low = w.toLowerCase();
        if (low === "true" || low === "false") toks.push({ t: "BOOL", v: low === "true" });
        else if (low === "and") toks.push({ t: "OP", v: "&&" });
        else if (low === "or") toks.push({ t: "OP", v: "||" });
        else if (low === "not") toks.push({ t: "OP", v: "!" });
        else toks.push({ t: "ID", v: w });
        i = j; continue;
      }
      const two = src.slice(i, i + 2);
      if (["&&", "||", "==", "!=", "<=", ">="].includes(two)) {
        toks.push({ t: "OP", v: two }); i += 2; continue;
      }
      if ("≤≥≠".includes(ch)) {
        toks.push({ t: "OP", v: ch === "≤" ? "<=" : ch === "≥" ? ">=" : "!=" }); i++; continue;
      }
      if ("+-*/%^=<>!(),.".includes(ch)) {
        toks.push({ t: ch === "(" || ch === ")" || ch === "," ? ch : "OP", v: ch === "=" ? "==" : ch });
        i++; continue;
      }
      throw new Error(`Unexpected symbol "${ch}"`);
    }
    toks.push({ t: "EOF", v: "" });
    return toks;
  }

  function evalMathExpr(expr, env) {
    const toks = _lexExpr(String(expr || ""));
    let pos = 0;
    const peek = () => toks[pos];
    const next = () => toks[pos++];

    function pOr() {
      let l = pAnd();
      while (peek().t === "OP" && peek().v === "||") { next(); const r = pAnd(); l = Boolean(l) || Boolean(r); }
      return l;
    }
    function pAnd() {
      let l = pNot();
      while (peek().t === "OP" && peek().v === "&&") { next(); const r = pNot(); l = Boolean(l) && Boolean(r); }
      return l;
    }
    function pNot() {
      if (peek().t === "OP" && peek().v === "!") { next(); return !pNot(); }
      return pCmp();
    }
    function pCmp() {
      let l = pAdd();
      while (peek().t === "OP" && ["==", "!=", "<", "<=", ">", ">="].includes(peek().v)) {
        const op = next().v, r = pAdd();
        if (op === "==") l = (typeof l === "number" && typeof r === "number") ? Math.abs(l - r) < 1e-9 : l === r;
        else if (op === "!=") l = (typeof l === "number" && typeof r === "number") ? Math.abs(l - r) >= 1e-9 : l !== r;
        else if (op === "<") l = l < r;
        else if (op === "<=") l = l <= r;
        else if (op === ">") l = l > r;
        else if (op === ">=") l = l >= r;
      }
      return l;
    }
    function pAdd() {
      let l = pMul();
      while (peek().t === "OP" && (peek().v === "+" || peek().v === "-")) {
        const op = next().v, r = pMul();
        l = op === "+" ? Number(l) + Number(r) : Number(l) - Number(r);
      }
      return l;
    }
    function pMul() {
      let l = pPow();
      while (peek().t === "OP" && (peek().v === "*" || peek().v === "/" || peek().v === "%")) {
        const op = next().v, r = pPow();
        if (op === "*") l = Number(l) * Number(r);
        else if (op === "/") l = Number(r) === 0 ? NaN : Number(l) / Number(r);
        else l = Number(r) === 0 ? NaN : Number(l) % Number(r);
      }
      return l;
    }
    function pPow() {
      let l = pUnary();
      if (peek().t === "OP" && peek().v === "^") { next(); return Math.pow(Number(l), Number(pPow())); }
      return l;
    }
    function pUnary() {
      if (peek().t === "OP" && peek().v === "-") { next(); return -Number(pUnary()); }
      if (peek().t === "OP" && peek().v === "+") { next(); return +Number(pUnary()); }
      return pPrimary();
    }
    function pPrimary() {
      const tk = peek();
      if (tk.t === "NUM" || tk.t === "BOOL") { next(); return tk.v; }
      if (tk.t === "ID") {
        next();
        if (peek().t === "(") {
          next();
          const args = [];
          if (peek().t !== ")") {
            args.push(pOr());
            while (peek().t === ",") { next(); args.push(pOr()); }
          }
          if (peek().t === ")") next();
          const fn = MATH_FUNCS[tk.v.toLowerCase()];
          if (!fn) throw new Error(`Unknown function ${tk.v}`);
          return fn(...args);
        }
        if (env && Object.prototype.hasOwnProperty.call(env, tk.v)) return env[tk.v];
        if (tk.v.toLowerCase() === "pi") return Math.PI;
        if (tk.v.toLowerCase() === "e") return Math.E;
        throw new Error(`Unknown variable ${tk.v}`);
      }
      if (tk.t === "(") {
        next();
        const v = pOr();
        if (peek().t === ")") next();
        return v;
      }
      throw new Error(`Unexpected token "${tk.v}"`);
    }
    return pOr();
  }

  /* ---------- Counterexample Evaluation ---------- */
  function evaluateCounterexample(spec, rawVals) {
    const vars = Array.isArray(spec.vars) ? spec.vars : [];
    const env = {};
    for (let i = 0; i < vars.length; i++) {
      const v = vars[i];
      const raw = rawVals && rawVals[v.name] != null ? String(rawVals[v.name]).trim() : "";
      if (raw === "") return { ready: false, err: `Enter a value for ${v.name}.` };
      const num = Number(raw);
      if (!isFinite(num)) return { ready: false, err: `"${raw}" is not a valid number for ${v.name}.` };
      if (v.type === "int" && !Number.isInteger(num)) {
        return { ready: false, err: `${v.name} must be a whole integer.` };
      }
      if (v.min != null && num < v.min) return { ready: false, err: `${v.name} must be at least ${v.min}.` };
      if (v.max != null && num > v.max) return { ready: false, err: `${v.name} must be at most ${v.max}.` };
      env[v.name] = num;
    }

    let premOk = true, concOk = false;
    const details = [];
    try {
      premOk = spec.premise ? Boolean(evalMathExpr(spec.premise, env)) : true;
      concOk = Boolean(evalMathExpr(spec.conclusion, env));
      if (Array.isArray(spec.watch)) {
        spec.watch.forEach(w => {
          const val = evalMathExpr(w.expr, env);
          details.push({ label: w.label, val: typeof val === "boolean" ? (val ? "TRUE" : "FALSE") : (Number.isInteger(val) ? String(val) : String(Math.round(val * 10000) / 10000)) });
        });
      }
    } catch (e) {
      return { ready: false, err: String(e.message || e) };
    }

    let status = "supports";
    let verdict = "Claim holds for this input — not a counterexample yet. Try another value!";
    if (!premOk) {
      status = "vacuous";
      verdict = "Hypothesis is FALSE for this input, so it does not test the claim.";
    } else if (!concOk) {
      status = "disproved";
      verdict = "✓ Valid Counterexample! Hypothesis is TRUE while Conclusion is FALSE — claim disproved.";
    }

    return { ready: true, err: "", env, premOk, concOk, status, verdict, isCounterexample: premOk && !concOk, details };
  }

  /* ---------- Proof Evaluation ---------- */
  function evaluateProof(spec, state) {
    const steps = Array.isArray(spec.steps) ? spec.steps : [];
    const order = (state && Array.isArray(state.order) && state.order.length === steps.length)
      ? state.order
      : steps.map((_, i) => i);
    const rules = (state && state.rules) || {};
    const orderFixed = !!spec.orderFixed;
    const checks = order.map((stepIdx, pos) => {
      const s = steps[stepIdx];
      const posOk = orderFixed ? true : (stepIdx === pos);
      const needsRule = !!(s && s.rule && !s.fixedRule);
      const picked = rules[stepIdx] || "";
      const ruleOk = !needsRule || picked === s.rule;
      return { pos, stepIdx, posOk, ruleOk, needsRule, picked, expectedRule: s ? s.rule : "", ok: posOk && ruleOk };
    });
    const correctCount = checks.filter(c => c.ok).length;
    return { checks, correctCount, total: checks.length, allOk: checks.length > 0 && correctCount === checks.length };
  }

  /* ---------- Shared HTML Renderers (used by both Quiz & Proof Lab) ---------- */
  function _shuffleOrder(n, seed) {
    const arr = Array.from({ length: n }, (_, i) => i);
    if (n <= 1) return arr;
    let s = (seed || 17) >>> 0;
    for (let i = n - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((v, i) => v === i)) [arr[0], arr[1]] = [arr[1], arr[0]];
    return arr;
  }

  function proofInit(q) {
    if (q.mode === "counterexample") {
      const vals = {};
      (q.vars || []).forEach(v => { vals[v.name] = v.default != null ? String(v.default) : ""; });
      return { vals, tested: false, last: null };
    }
    const n = (q.steps || []).length;
    const order = q.orderFixed ? Array.from({ length: n }, (_, i) => i) : _shuffleOrder(n, (q.title || q.id || "").length * 31 + n);
    const rules = {};
    (q.steps || []).forEach((s, i) => { if (s.fixedRule && s.rule) rules[i] = s.rule; });
    return { order, rules };
  }

  function renderProofChain(spec, state, opts) {
    opts = opts || {};
    const steps = Array.isArray(spec.steps) ? spec.steps : [];
    const ruleBank = Array.isArray(spec.rules) ? spec.rules : [...new Set(steps.map(s => s.rule).filter(Boolean))];
    const order = (state && Array.isArray(state.order) && state.order.length === steps.length)
      ? state.order
      : steps.map((_, i) => i);
    const rules = (state && state.rules) || {};
    const ev = opts.checked ? evaluateProof(spec, state) : null;
    const locked = !!opts.locked;
    const prefix = opts.prefix || "prf";

    const claimHtml = spec.claim
      ? `<div class="prf-claim"><span class="prf-tag">${_esc(spec.kindLabel || "THEOREM TO PROVE")}</span><div class="prf-ctext">${_fmt(spec.claim)}</div></div>`
      : "";

    const cards = order.map((stepIdx, pos) => {
      const s = steps[stepIdx];
      const chk = ev ? ev.checks[pos] : null;
      const cls = chk ? (chk.ok ? " is-ok" : " is-bad") : "";
      const needsRule = !!(s.rule && !s.fixedRule);
      const curRule = rules[stepIdx] || "";

      const moveBtns = (!spec.orderFixed && !locked)
        ? `<div class="prf-mv">` +
            `<button type="button" class="prf-mbtn" data-a="${prefix}:up:${pos}" ${pos === 0 ? "disabled" : ""} aria-label="Move step up">▲</button>` +
            `<button type="button" class="prf-mbtn" data-a="${prefix}:dn:${pos}" ${pos === order.length - 1 ? "disabled" : ""} aria-label="Move step down">▼</button>` +
          `</div>`
        : "";

      let ruleHtml = "";
      if (s.fixedRule && s.rule) {
        ruleHtml = `<div class="prf-rfix"><span class="prf-rlbl">JUSTIFICATION</span><b>${_esc(s.rule)}</b></div>`;
      } else if (needsRule) {
        const pills = ruleBank.map((r, ri) => {
          const on = curRule === r;
          const rCls = chk && on ? (chk.ruleOk ? " ok" : " bad") : (on ? " on" : "");
          return `<button type="button" class="prf-rpill${rCls}" data-a="${prefix}:rule:${stepIdx}:${ri}" ${locked ? "disabled" : ""}>${_esc(r)}</button>`;
        }).join("");
        ruleHtml = `<div class="prf-rpick"><span class="prf-rlbl">JUSTIFICATION</span><div class="prf-rpills">${pills}</div>` +
          (chk && !chk.ruleOk ? `<div class="prf-rfix-note">Expected: <b>${_esc(chk.expectedRule)}</b></div>` : "") +
        `</div>`;
      }

      const posNote = chk && !chk.posOk ? `<div class="prf-pnote">Belongs at Step ${stepIdx + 1}</div>` : "";
      const linkArrow = pos < order.length - 1
        ? `<div class="prf-arrow${chk ? (chk.ok ? " ok" : " bad") : ""}" aria-hidden="true"><span>↓</span></div>`
        : "";

      return `<div class="prf-step${cls}">` +
        `<div class="prf-shd">` +
          `<span class="prf-num">${pos + 1}</span>` +
          `<div class="prf-stmt">${_fmt(s.text)}</div>` +
          moveBtns +
        `</div>` +
        ruleHtml +
        posNote +
      `</div>${linkArrow}`;
    }).join("");

    return `${claimHtml}<div class="prf-chain">${cards}</div>`;
  }

  function renderCounterexampleBox(spec, state, opts) {
    opts = opts || {};
    const vars = Array.isArray(spec.vars) ? spec.vars : [];
    const vals = (state && state.vals) || {};
    const ev = state && state.last ? state.last : null;
    const locked = !!opts.locked;
    const prefix = opts.prefix || "prf";

    const claimHtml = `<div class="prf-claim is-cx">` +
      `<span class="prf-tag">CLAIM TO DISPROVE</span>` +
      `<div class="prf-ctext">${_fmt(spec.claim || "")}</div>` +
      `<div class="prf-meta-row">` +
        (spec.premiseLabel ? `<span class="prf-mchip"><b>Hypothesis:</b> ${_fmt(spec.premiseLabel)}</span>` : "") +
        (spec.conclusionLabel ? `<span class="prf-mchip"><b>Conclusion:</b> ${_fmt(spec.conclusionLabel)}</span>` : "") +
      `</div>` +
    `</div>`;

    const inputs = vars.map(v => {
      const val = vals[v.name] != null ? vals[v.name] : "";
      const quicks = Array.isArray(v.quick) && !locked
        ? `<div class="prf-quicks">${v.quick.map(qv =>
            `<button type="button" class="prf-qchip${String(val) === String(qv) ? " on" : ""}" data-a="${prefix}:qval:${_esc(v.name)}:${_esc(qv)}">${_esc(v.name)} = ${_esc(qv)}</button>`
          ).join("")}</div>`
        : "";
      return `<div class="prf-vrow">` +
        `<label class="prf-vlbl"><span>${_esc(v.label || v.name)}</span>` +
          `<input type="text" inputmode="decimal" class="prf-vin" data-prf-var="${_esc(v.name)}" data-prf-prefix="${prefix}" value="${_esc(val)}" placeholder="${_esc(v.placeholder || "Enter number")}" ${locked ? "readonly" : ""}>` +
        `</label>${quicks}` +
      `</div>`;
    }).join("");

    let gateHtml = "";
    if (ev && ev.err) {
      gateHtml = `<div class="prf-err">${_esc(ev.err)}</div>`;
    } else if (ev && ev.ready) {
      const detHtml = ev.details && ev.details.length
        ? `<div class="prf-dets">${ev.details.map(d => `<span class="prf-dchip"><b>${_esc(d.label)}:</b> ${_esc(d.val)}</span>`).join("")}</div>`
        : "";
      gateHtml = `<div class="prf-gate st-${ev.status}">` +
        `<div class="prf-gboxes">` +
          `<div class="prf-gbox ${ev.premOk ? "t" : "f"}"><small>HYPOTHESIS</small><b>${ev.premOk ? "TRUE ✓" : "FALSE ✗"}</b></div>` +
          `<span class="prf-garr">⟹</span>` +
          `<div class="prf-gbox ${ev.concOk ? "t" : "f"}"><small>CONCLUSION</small><b>${ev.concOk ? "TRUE ✓" : "FALSE ✗"}</b></div>` +
        `</div>` +
        detHtml +
        `<div class="prf-verdict">${_esc(ev.verdict)}</div>` +
      `</div>`;
    }

    return `${claimHtml}<div class="prf-inputs">${inputs}</div>` +
      (locked ? "" : `<div class="prf-trow"><button type="button" class="btn w prf-testbtn" data-a="${prefix}:test"><svg class="lsvg" style="display:inline-block;vertical-align:-2px;margin-right:5px" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.2 1.8L3.6 9h4l-.8 5.2L12.4 7h-4l.8-5.2z"/></svg>TEST CANDIDATE</button></div>`) +
      gateHtml;
  }

  /* ---------- Quiz Question Type UI & Actions ---------- */
  function proofUI(q, a, ch, R) {
    if (q.mode === "counterexample") {
      if (ch && a && !a.last) a.last = evaluateCounterexample(q, a.vals);
      return `<div class="prf-wrap">${renderCounterexampleBox(q, a, { checked: ch, locked: ch, prefix: "prf" })}</div>`;
    }
    return `<div class="prf-wrap">${renderProofChain(q, a, { checked: ch, locked: ch, prefix: "prf" })}</div>`;
  }

  function proofAction(v) {
    const appS = _appS();
    const R = appS && appS.run;
    if (!R || appS.scr !== "q") return false;
    const q = _appCurQ();
    if (!q || q.type !== "proof") return false;
    const a = R.ans[R.i];

    if (v.startsWith("up:") || v.startsWith("dn:")) {
      const pos = +v.slice(3);
      const tgt = v.startsWith("up:") ? pos - 1 : pos + 1;
      if (tgt < 0 || tgt >= a.order.length) return true;
      [a.order[pos], a.order[tgt]] = [a.order[tgt], a.order[pos]];
      if (typeof save === "function") save();
      if (typeof renderQ === "function") renderQ();
      return true;
    }
    if (v.startsWith("rule:")) {
      const parts = v.split(":");
      const stepIdx = +parts[1], ruleIdx = +parts[2];
      const ruleBank = Array.isArray(q.rules) ? q.rules : [...new Set((q.steps || []).map(s => s.rule).filter(Boolean))];
      a.rules[stepIdx] = ruleBank[ruleIdx] || "";
      if (typeof save === "function") save();
      if (typeof renderQ === "function") renderQ();
      return true;
    }
    if (v.startsWith("qval:")) {
      const rest = v.slice(5);
      const sep = rest.indexOf(":");
      if (sep > 0) {
        const nm = rest.slice(0, sep), val = rest.slice(sep + 1);
        a.vals[nm] = val;
        a.last = evaluateCounterexample(q, a.vals);
        a.tested = true;
        if (typeof save === "function") save();
        if (typeof renderQ === "function") renderQ();
      }
      return true;
    }
    if (v === "test") {
      a.last = evaluateCounterexample(q, a.vals);
      a.tested = true;
      if (typeof save === "function") save();
      if (typeof renderQ === "function") renderQ();
      return true;
    }
    return false;
  }

  /* Live input syncing for counterexample text fields inside SCR.q */
  document.addEventListener("input", e => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.prfVar || el.dataset.prfPrefix !== "prf") return;
    const appS = _appS();
    const R = appS && appS.run;
    const q = _appCurQ();
    if (!R || !q || q.type !== "proof") return;
    const a = R.ans[R.i];
    if (a && a.vals) {
      a.vals[el.dataset.prfVar] = el.value;
      a.last = null;
    }
  });

  /* ---------- Non-Destructive Integration Hooks into Gradis ---------- */
  function _installHooks() {
    if (typeof global.qcheck === "function" && !global.qcheck._prfHook) {
      const orig = global.qcheck;
      const wrapped = function (q) {
        if (q && q.type === "proof") {
          if (q.mode === "counterexample") {
            if (!Array.isArray(q.vars) || !q.vars.length || !q.conclusion) return "counterexample proof needs vars and conclusion";
            return null;
          }
          if (!Array.isArray(q.steps) || q.steps.length < 2) return "proof question needs at least 2 steps";
          return null;
        }
        return orig.apply(this, arguments);
      };
      wrapped._prfHook = true;
      global.qcheck = wrapped;
    }

    if (typeof global.answered === "function" && !global.answered._prfHook) {
      const orig = global.answered;
      const wrapped = function (q, a) {
        if (q && q.type === "proof") {
          if (q.mode === "counterexample") {
            return !!(a && a.vals && (q.vars || []).every(v => String(a.vals[v.name] || "").trim() !== ""));
          }
          if (!a || !Array.isArray(a.order)) return false;
          return (q.steps || []).every((s, i) => !(s.rule && !s.fixedRule) || !!(a.rules && a.rules[i]));
        }
        return orig.apply(this, arguments);
      };
      wrapped._prfHook = true;
      global.answered = wrapped;
    }

    if (typeof global.mark === "function" && !global.mark._prfHook) {
      const orig = global.mark;
      const wrapped = function (q, a) {
        if (q && q.type === "proof") {
          const max = Number(q.marks) || 1;
          if (q.mode === "counterexample") {
            const ev = evaluateCounterexample(q, a && a.vals);
            if (a) a.last = ev;
            return { got: ev.isCounterexample ? max : 0, max };
          }
          const ev = evaluateProof(q, a);
          const got = ev.allOk ? max : (q.scoring === "partial" ? Math.round((ev.correctCount / ev.total) * max * 10) / 10 : 0);
          return { got, max };
        }
        return orig.apply(this, arguments);
      };
      wrapped._prfHook = true;
      global.mark = wrapped;
    }

    if (typeof global.showA === "function" && !global.showA._prfHook) {
      const orig = global.showA;
      const wrapped = function (q, a) {
        if (q && q.type === "proof") {
          if (q.mode === "counterexample") {
            return (q.vars || []).map(v => `${v.name} = ${(a && a.vals && a.vals[v.name]) || "—"}`).join(", ");
          }
          const ev = evaluateProof(q, a);
          return `${ev.correctCount}/${ev.total} proof steps valid`;
        }
        return orig.apply(this, arguments);
      };
      wrapped._prfHook = true;
      global.showA = wrapped;
    }

    if (typeof global.showC === "function" && !global.showC._prfHook) {
      const orig = global.showC;
      const wrapped = function (q) {
        if (q && q.type === "proof") {
          if (q.mode === "counterexample") return q.sampleCounterexample || "Any input where Hypothesis is TRUE and Conclusion is FALSE";
          return (q.steps || []).map((s, i) => `${i + 1}) ${s.text}${s.rule ? ` [${s.rule}]` : ""}`).join(" → ");
        }
        return orig.apply(this, arguments);
      };
      wrapped._prfHook = true;
      global.showC = wrapped;
    }
  }

  _installHooks();
  document.addEventListener("DOMContentLoaded", _installHooks);
  window.addEventListener("load", _installHooks);

  global.Proof = {
    evalMathExpr,
    evaluateCounterexample,
    evaluateProof,
    renderProofChain,
    renderCounterexampleBox
  };
  global.proofInit = proofInit;
  global.proofUI = proofUI;
  global.proofAction = proofAction;
})(window);
