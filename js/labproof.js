/* ==========================================================================
   v2.6.7 - Proof & Counterexample Builder Lab (SCR.labproof)
   Two-pane interactive workbench using lkFrame + lkRefresh("labproof").
   Left pane: Visual Proof Chain (reorder + justify) OR Counterexample Truth Gate.
   Right pane: 7 curated presets (3 proofs, 4 counterexamples) + Logic Guide.
   ========================================================================== */
const PRF_PRESETS = [
  {
    id: "even-sum",
    mode: "proof",
    title: "Sum of two even integers",
    kindLabel: "DIRECT PROOF",
    claim: "If $a$ and $b$ are even integers, then $a + b$ is even.",
    rules: ["Assumption (Given)", "Definition of even integer", "Algebraic factoring", "Closure of integers & definition of even"],
    steps: [
      { text: "Assume $a$ and $b$ are arbitrary even integers.", rule: "Assumption (Given)", fixedRule: true },
      { text: "Then $a = 2k$ and $b = 2m$ for some integers $k, m \\in \\mathbb{Z}$.", rule: "Definition of even integer" },
      { text: "Add them: $a + b = 2k + 2m = 2(k + m)$.", rule: "Algebraic factoring" },
      { text: "Since $k + m \\in \\mathbb{Z}$, $a + b$ is an even integer. $\\blacksquare$", rule: "Closure of integers & definition of even" }
    ]
  },
  {
    id: "sqrt2-irrational",
    mode: "proof",
    title: "Irrationality of √2",
    kindLabel: "PROOF BY CONTRADICTION",
    claim: "$\\sqrt{2}$ cannot be written as a reduced fraction $p/q$.",
    rules: ["Assume the negation", "Square both sides", "Even square implies even root", "Contradiction with lowest terms"],
    steps: [
      { text: "Suppose for contradiction that $\\sqrt{2} = p/q$ in lowest terms ($\\gcd(p,q)=1$).", rule: "Assume the negation", fixedRule: true },
      { text: "Squaring gives $2 = p^2/q^2$, so $p^2 = 2q^2$, meaning $p^2$ is even.", rule: "Square both sides" },
      { text: "Thus $p$ is even ($p = 2k$), giving $4k^2 = 2q^2 \\Rightarrow q^2 = 2k^2$, so $q$ is also even.", rule: "Even square implies even root" },
      { text: "Both $p$ and $q$ are divisible by $2$, contradicting $\\gcd(p,q)=1$. Hence $\\sqrt{2}$ is irrational. $\\blacksquare$", rule: "Contradiction with lowest terms" }
    ]
  },
  {
    id: "gauss-induction",
    mode: "proof",
    title: "Gauss sum (Induction)",
    kindLabel: "MATHEMATICAL INDUCTION",
    claim: "For all $n \\ge 1$, $1 + 2 + \\dots + n = \\frac{n(n+1)}{2}$.",
    rules: ["Base case (n = 1)", "Inductive hypothesis", "Add (k + 1) to both sides", "Factor & conclude by induction"],
    steps: [
      { text: "For $n = 1$: LHS $= 1$ and RHS $= \\frac{1(2)}{2} = 1$, so $P(1)$ holds.", rule: "Base case (n = 1)", fixedRule: true },
      { text: "Assume $P(k)$ holds for some $k \\ge 1$: $1 + \\dots + k = \\frac{k(k+1)}{2}$.", rule: "Inductive hypothesis" },
      { text: "Then $(1 + \\dots + k) + (k + 1) = \\frac{k(k+1)}{2} + (k + 1)$.", rule: "Add (k + 1) to both sides" },
      { text: "Factoring gives $\\frac{(k+1)(k+2)}{2}$, proving $P(k+1)$. By induction, $P(n)$ holds for all $n \\ge 1$. $\\blacksquare$", rule: "Factor & conclude by induction" }
    ]
  },
  {
    id: "euler-prime",
    mode: "counterexample",
    title: "Euler's prime formula",
    claim: "For every non-negative integer $n$, $n^2 + n + 41$ is a prime number.",
    premise: "isInt(n) && n >= 0",
    premiseLabel: "$n \\in \\mathbb{Z},\\ n \\ge 0$",
    conclusion: "isPrime(n*n + n + 41)",
    conclusionLabel: "$n^2 + n + 41$ is prime",
    vars: [{ name: "n", label: "Non-negative integer n", type: "int", min: 0, max: 1000, quick: [0, 1, 5, 39, 40, 41] }],
    watch: [
      { label: "n² + n + 41", expr: "n*n + n + 41" },
      { label: "isPrime", expr: "isPrime(n*n + n + 41)" }
    ]
  },
  {
    id: "freshman-dream",
    mode: "counterexample",
    title: "(a + b)² = a² + b²",
    claim: "For all real numbers $a$ and $b$, $(a + b)^2 = a^2 + b^2$.",
    premise: "true",
    premiseLabel: "$a, b \\in \\mathbb{R}$",
    conclusion: "(a + b)^2 == a^2 + b^2",
    conclusionLabel: "$(a+b)^2 = a^2 + b^2$",
    vars: [
      { name: "a", label: "Real number a", type: "num", quick: [0, 1, 2, -1] },
      { name: "b", label: "Real number b", type: "num", quick: [0, 1, 3, 2] }
    ],
    watch: [
      { label: "(a + b)²", expr: "(a + b)^2" },
      { label: "a² + b²", expr: "a^2 + b^2" }
    ]
  },
  {
    id: "divides-product",
    mode: "counterexample",
    title: "If a | bc then a | b or a | c",
    claim: "For positive integers $a, b, c$: if $a$ divides $b \\cdot c$, then $a$ divides $b$ or $a$ divides $c$.",
    premise: "a > 0 && b > 0 && c > 0 && divides(a, b*c)",
    premiseLabel: "$a,b,c \\in \\mathbb{Z}^+$ and $a \\mid bc$",
    conclusion: "divides(a, b) || divides(a, c)",
    conclusionLabel: "$a \\mid b$ or $a \\mid c$",
    vars: [
      { name: "a", label: "Divisor a", type: "int", min: 1, quick: [2, 4, 6] },
      { name: "b", label: "Factor b", type: "int", min: 1, quick: [2, 3, 4] },
      { name: "c", label: "Factor c", type: "int", min: 1, quick: [2, 3, 6] }
    ],
    watch: [
      { label: "b · c", expr: "b*c" },
      { label: "a | bc", expr: "divides(a, b*c)" },
      { label: "a | b", expr: "divides(a, b)" },
      { label: "a | c", expr: "divides(a, c)" }
    ]
  },
  {
    id: "sqrt-sum",
    mode: "counterexample",
    title: "√(a² + b²) = a + b",
    claim: "For all positive numbers $a$ and $b$, $\\sqrt{a^2 + b^2} = a + b$.",
    premise: "a > 0 && b > 0",
    premiseLabel: "$a > 0$ and $b > 0$",
    conclusion: "sqrt(a^2 + b^2) == a + b",
    conclusionLabel: "$\\sqrt{a^2 + b^2} = a + b$",
    vars: [
      { name: "a", label: "Positive a", type: "num", quick: [1, 3, 5] },
      { name: "b", label: "Positive b", type: "num", quick: [1, 4, 12] }
    ],
    watch: [
      { label: "√(a² + b²)", expr: "sqrt(a^2 + b^2)" },
      { label: "a + b", expr: "a + b" }
    ]
  }
];

let prfLab = null;

function _prfLabSelect(idx) {
  const p = PRF_PRESETS[idx] || PRF_PRESETS[0];
  prfLab = {
    idx,
    preset: p,
    state: proofInit(p),
    checked: false,
    history: []
  };
}

function prfOpen() {
  if (!prfLab) _prfLabSelect(0);
  scr("labproof");
}

function _prfLabPaper() {
  const p = prfLab.preset;
  const st = prfLab.state;
  const modeBar = `<div class="ab-tog prf-mtog" role="group" aria-label="Lab mode">` +
    `<button type="button" class="ab-btn${p.mode === "proof" ? " on" : ""}" data-prfl="mode" data-m="proof">PROOF BUILDER</button>` +
    `<button type="button" class="ab-btn${p.mode === "counterexample" ? " on" : ""}" data-prfl="mode" data-m="counterexample">COUNTEREXAMPLE LAB</button>` +
  `</div>`;

  if (p.mode === "proof") {
    const ev = prfLab.checked ? Proof.evaluateProof(p, st) : null;
    const banner = ev
      ? `<div class="prf-lab-res ${ev.allOk ? "ok" : "bad"}">${ev.allOk ? "✓ Q.E.D.! Every step and justification is logically valid." : `${ev.correctCount} of ${ev.total} steps valid — check highlighted links.`}</div>`
      : "";
    return `${modeBar}${banner}${Proof.renderProofChain(p, st, { checked: prfLab.checked, locked: false, prefix: "prfl" })}`;
  }

  const histHtml = prfLab.history.length
    ? `<div class="prf-hist"><div class="prf-hlbl">TESTED CANDIDATES</div>${prfLab.history.slice(0, 6).map(h =>
        `<div class="prf-hrow st-${h.status}"><span>${esc(h.input)}</span><b>${h.status === "disproved" ? "✓ COUNTEREXAMPLE" : h.status === "vacuous" ? "VACUOUS" : "HOLDS"}</b></div>`
      ).join("")}</div>`
    : "";

  return `${modeBar}${Proof.renderCounterexampleBox(p, st, { checked: false, locked: false, prefix: "prfl" })}${histHtml}`;
}

function _prfLabDocks() {
  const p = prfLab.preset;
  if (p.mode === "proof") {
    return [`<div class="cd-bt">` +
      `<button type="button" class="lb-add cd-go pri" data-prfl="check">${LSVG.check}<span>Check Proof</span></button>` +
      `<button type="button" class="lb-dk" data-prfl="shuffle">${LSVG.shuffle}<span>Shuffle</span></button>` +
      `<button type="button" class="lb-dk" data-prfl="solve">${LSVG.eye}<span>Reveal</span></button>` +
    `</div>`];
  }
  return [`<div class="cd-bt">` +
    `<button type="button" class="lb-add cd-go pri" data-prfl="test">${LSVG.bolt}<span>Test Candidate</span></button>` +
    `<button type="button" class="lb-dk" data-prfl="reset">${LSVG.reset}<span>Clear</span></button>` +
  `</div>`];
}

function _prfLabSecs() {
  const p = prfLab.preset;
  const proofBtns = PRF_PRESETS.map((x, i) => ({ x, i })).filter(o => o.x.mode === "proof").map(({ x, i }) =>
    `<button type="button" class="lb-sg${prfLab.idx === i ? " on" : ""}" data-prfl="ex" data-i="${i}">${esc(x.title)}</button>`
  ).join("");
  const cxBtns = PRF_PRESETS.map((x, i) => ({ x, i })).filter(o => o.x.mode === "counterexample").map(({ x, i }) =>
    `<button type="button" class="lb-sg${prfLab.idx === i ? " on" : ""}" data-prfl="ex" data-i="${i}">${esc(x.title)}</button>`
  ).join("");

  const _g = s => typeof md === "function" ? md(s) : esc(s);
  const guide = `<div class="prf-guide">` +
    `<div>${_g("**Direct Proof:** Assume $P$, apply definitions & algebra, arrive at $Q$.")}</div>` +
    `<div>${_g("**Contradiction:** Assume $\\neg Q$, derive an impossible statement, conclude $Q$.")}</div>` +
    `<div>${_g("**Induction:** Prove Base Case $P(1)$, then show $P(k) \\Rightarrow P(k+1)$.")}</div>` +
    `<div>${_g("**Counterexample:** One input where Hypothesis is **TRUE** and Conclusion is **FALSE** disproves any universal claim!")}</div>` +
  `</div>`;

  return [
    ["pr", "Proof presets", "⊢", "#4f7cff", `<div class="lb-seg">${proofBtns}</div>`],
    ["cx", "Counterexample presets", "≠", "#e94f37", `<div class="lb-seg">${cxBtns}</div>`],
    ["gd", "Logic guide", "?", "#2fbfa5", guide]
  ];
}

SCR.labproof = () => {
  if (!prfLab) _prfLabSelect(0);
  const p = prfLab.preset;
  const html = lkFrame({
    id: "labproof",
    name: "Proof & Counterexample Builder",
    paper: _prfLabPaper(),
    docks: _prfLabDocks(),
    read: "prfrd",
    secs: _prfLabSecs(),
    open: { pr: p.mode === "proof", cx: p.mode === "counterexample", gd: false }
  });
  lkAfter(() => {
    const rd = $("prfrd");
    if (rd) {
      rd.innerHTML = p.mode === "proof"
        ? `<span class="lb-chip">Mode: Visual Proof Chain</span><span class="lb-chip">Steps: ${p.steps.length}</span>`
        : `<span class="lb-chip">Mode: Counterexample Truth Gate</span><span class="lb-chip">Tested: ${prfLab.history.length}</span>`;
    }
  });
  return html;
};

document.addEventListener("click", e => {
  if (!prfLab || S.scr !== "labproof") return;
  const el = e.target.closest && e.target.closest("[data-prfl],[data-a^='prfl:']");
  if (!el) return;

  const act = el.dataset.prfl;
  if (act === "ex") {
    _prfLabSelect(+el.dataset.i);
    lkRefresh("labproof");
    return;
  }
  if (act === "mode") {
    const targetMode = el.dataset.m;
    const idx = PRF_PRESETS.findIndex(x => x.mode === targetMode);
    if (idx >= 0) { _prfLabSelect(idx); lkRefresh("labproof"); }
    return;
  }
  if (act === "check") {
    prfLab.checked = true;
    lkRefresh("labproof");
    return;
  }
  if (act === "shuffle") {
    prfLab.state = proofInit(prfLab.preset);
    prfLab.checked = false;
    lkRefresh("labproof");
    return;
  }
  if (act === "solve") {
    const p = prfLab.preset;
    prfLab.state.order = p.steps.map((_, i) => i);
    prfLab.state.rules = {};
    p.steps.forEach((s, i) => { if (s.rule) prfLab.state.rules[i] = s.rule; });
    prfLab.checked = true;
    lkRefresh("labproof");
    return;
  }
  if (act === "test") {
    const ev = Proof.evaluateCounterexample(prfLab.preset, prfLab.state.vals);
    prfLab.state.last = ev;
    if (ev.ready) {
      const sig = Object.entries(ev.env).map(([k, v]) => `${k}=${v}`).join(", ");
      prfLab.history.unshift({ input: sig, status: ev.status });
    }
    lkRefresh("labproof");
    return;
  }
  if (act === "reset") {
    prfLab.state = proofInit(prfLab.preset);
    prfLab.history = [];
    lkRefresh("labproof");
    return;
  }

  const da = el.dataset.a || "";
  if (da.startsWith("prfl:")) {
    const v = da.slice(5);
    const st = prfLab.state;
    const p = prfLab.preset;
    if (v.startsWith("up:") || v.startsWith("dn:")) {
      const pos = +v.slice(3);
      const tgt = v.startsWith("up:") ? pos - 1 : pos + 1;
      if (tgt >= 0 && tgt < st.order.length) {
        [st.order[pos], st.order[tgt]] = [st.order[tgt], st.order[pos]];
        prfLab.checked = false;
        lkRefresh("labproof");
      }
      return;
    }
    if (v.startsWith("rule:")) {
      const parts = v.split(":");
      const stepIdx = +parts[1], ruleIdx = +parts[2];
      st.rules[stepIdx] = p.rules[ruleIdx] || "";
      prfLab.checked = false;
      lkRefresh("labproof");
      return;
    }
    if (v.startsWith("qval:")) {
      const rest = v.slice(5), sep = rest.indexOf(":");
      if (sep > 0) {
        st.vals[rest.slice(0, sep)] = rest.slice(sep + 1);
        const ev = Proof.evaluateCounterexample(p, st.vals);
        st.last = ev;
        if (ev.ready) {
          const sig = Object.entries(ev.env).map(([k, v]) => `${k}=${v}`).join(", ");
          prfLab.history.unshift({ input: sig, status: ev.status });
        }
        lkRefresh("labproof");
      }
      return;
    }
    if (v === "test") {
      const ev = Proof.evaluateCounterexample(p, st.vals);
      st.last = ev;
      if (ev.ready) {
        const sig = Object.entries(ev.env).map(([k, v]) => `${k}=${v}`).join(", ");
        prfLab.history.unshift({ input: sig, status: ev.status });
      }
      lkRefresh("labproof");
      return;
    }
  }
});

document.addEventListener("input", e => {
  const el = e.target;
  if (!el || !el.dataset || !el.dataset.prfVar || el.dataset.prfPrefix !== "prfl" || !prfLab) return;
  prfLab.state.vals[el.dataset.prfVar] = el.value;
  prfLab.state.last = null;
});
