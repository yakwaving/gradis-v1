function stemCard(q){const f=q.sfig||{};let h=`<div class="card stem"><div class="stl">${q.label||"PART"} · ${q.pi+1} OF ${q.pn}</div>${md(q.stem)}`;
 if(f.table&&f.table.cols)h+=`<table class="stt"><thead><tr>${f.table.cols.map(c=>`<th>${md(String(c))}</th>`).join("")}</tr></thead><tbody>${(f.table.rows||[]).map(r=>`<tr>${r.map(c=>`<td>${md(String(c))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
 if(f.code)h+=codePanel(f.code,{lang:f.language});
 if(f.diagram)h+=dmDia({diagram:f.diagram,diagramType:f.diagramType});
 if(f.image)h+=`<div class="qimg">${imgHtml(f.image)}</div>`;
 return h+"</div>"}
const inst=R=>!!R&&R.mode==="exam"&&!!R.inst;
function startRun(){const qz=S.quiz,whole=qz.timerType==="wholeQuiz";
 const seed=(Math.random()*2147483646|0)+1,rq=runQuiz(qz,S.mode,seed);S.run={seed,inst:S.mode==="exam"&&S.mark==="instant",qz:rq,mode:S.mode,i:0,ans:rq.questions.map(q=>initA(q)),res:[],conf:[],stu:{},checked:false,left:qz.totalTime,hint:false,ui:{},t:0,flags:{},qTime:rq.questions.map(()=>0)};
 if(typeof buddyOnQuizStart==="function")buddyOnQuizStart({exam:S.mode==="exam"});clearInterval(S.tm);S.tm=setInterval(tick,1000);scr("q")}

function _shuffleArr(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function startSprint(subjName) {
  let sub = subjName && typeof getSubject === "function" ? getSubject(subjName) : null;
  const nu = !sub && typeof nextUpLazy === "function" ? nextUpLazy() : null;
  if (!sub && nu && nu.sub) sub = nu.sub;
  if (!sub && Array.isArray(SUBJ) && SUBJ.length) {
    sub = SUBJ.find(x => !x.hidden && !x.sample && x.files && x.files.length)
      || SUBJ.find(x => !x.hidden && x.files && x.files.length)
      || SUBJ[0];
  }
  if (!sub) { toast("PICK A SUBJECT FIRST"); return scr("subjects"); }

  try {
    if (!sub.loaded) { toast("LOADING FAST DRILL…"); await loadSubject(sub); }
    const name = sub.name || sub.n;
    const qs = sub.quizzes || DATA[name] || [];
    if (!qs.length) { toast("NO QUIZZES AVAILABLE"); return scr("subjects"); }

    const mom = typeof momentumInfo === "function"
      ? momentumInfo()
      : { tier: 1, size: 4, label: "Warm-up" };
    const targetSize = mom.size;
    const now = Date.now();

    const newPool = [];
    const weakPool = [];
    const knownPool = [];

    qs.forEach(qz => {
      (qz.questions || []).forEach(q => {
        if (isPage(q) || q.examOnly) return;
        const entry = typeof masteryGet === "function" ? masteryGet(qz.qid, q.id) : null;
        const bkt = typeof masteryBucket === "function" ? masteryBucket(entry, now) : "new";
        const eff = entry && typeof masteryEffective === "function" ? masteryEffective(entry, now) : 0;
        const wrapped = Object.assign({}, q, {
          _mSub: name,
          _mQid: qz.qid,
          _mFile: qz.file || "",
          _mBucket: bkt === "mastered" ? "known" : bkt,
          _mMisses: entry ? (Number(entry.m) || 0) : 0,
          _mMastery: Math.round(eff),
          _mStubborn: typeof isStubbornMistake === "function" ? isStubbornMistake(entry, now) : false,
          _mLast: entry ? (Number(entry.t) || 0) : 0
        });
        if (bkt === "new") newPool.push(wrapped);
        else if (bkt === "weak") weakPool.push(wrapped);
        else knownPool.push(wrapped);
      });
    });

    if (!newPool.length && !weakPool.length && !knownPool.length) {
      toast("NO QUESTIONS READY");
      return openSubject(sub);
    }

    /* Rank buckets: weak = lowest mastery & highest misses; known = stalest first; new = shuffled */
    _shuffleArr(newPool);
    weakPool.sort((a, b) => (a._mMastery - b._mMastery) || (b._mMisses - a._mMisses) || (a._mLast - b._mLast));
    knownPool.sort((a, b) => (a._mLast - b._mLast) || (a._mMastery - b._mMastery));

    /* Exact adaptive mix: 20/30/50 when new concepts exist; 40/60 fallback when no new concepts remain */
    const QUOTAS = newPool.length > 0
      ? { 4: [1, 1, 2], 6: [1, 2, 3], 8: [2, 2, 4] }[targetSize] || [1, 1, 2]
      : { 4: [2, 2, 0], 6: [2, 4, 0], 8: [3, 5, 0] }[targetSize] || [2, 2, 0];

    const take = (pool, n) => pool.splice(0, Math.min(n, pool.length));
    const selKnown = take(knownPool, QUOTAS[0]);
    const selWeak = take(weakPool, QUOTAS[1]);
    const selNew = take(newPool, QUOTAS[2]);

    /* Clean overflow cascade so we always reach targetSize when questions exist */
    const totalPicked = () => selKnown.length + selWeak.length + selNew.length;
    const fillFrom = (pool, dest) => {
      while (totalPicked() < targetSize && pool.length) dest.push(pool.shift());
    };
    fillFrom(weakPool, selWeak);
    fillFrom(newPool, selNew);
    fillFrom(knownPool, selKnown);

    /* Confidence Sandwich ordering: open with 1 Known (or gentle New), tough Weak in middle, avoid ending on hardest leech */
    const ordered = [];
    if (selKnown.length) ordered.push(selKnown.shift());
    else if (selNew.length) ordered.push(selNew.shift());

    const tail = selNew.length ? selNew.pop() : (selKnown.length ? selKnown.pop() : null);
    const middle = [];
    while (selWeak.length || selNew.length || selKnown.length) {
      if (selWeak.length) middle.push(selWeak.shift());
      if (selNew.length) middle.push(selNew.shift());
      if (selKnown.length) middle.push(selKnown.shift());
    }
    ordered.push(...middle);
    if (tail) ordered.push(tail);

    const seed = (Math.random() * 2147483646 | 0) + 1;
    const totalSecs = ordered.length * 30;
    const rq = {
      qid: "sprint/" + name,
      title: `${name} · ${mom.label} Drill`,
      description: `Adaptive ${ordered.length}-question fast drill`,
      difficulty: "adaptive",
      level: "",
      topic: name,
      timerType: "wholeQuiz",
      totalTime: totalSecs,
      confidence: false,
      instructions: [],
      pre: [],
      teach: [],
      notes: [],
      questions: ordered
    };
    S.subj = name;
    S.quiz = qs[0];
    S.mode = "study";
    S.from = "home";
    S.run = {
      seed,
      inst: false,
      sprint: true,
      momTier: mom.tier,
      momLabel: mom.label,
      qz: rq,
      mode: "study",
      i: 0,
      ans: rq.questions.map(q => initA(q)),
      res: [],
      conf: [],
      stu: {},
      checked: false,
      left: totalSecs,
      hint: false,
      ui: {},
      t: 0
    };
    if (typeof buddyOnQuizStart === "function") buddyOnQuizStart({ sprint: true });
    clearInterval(S.tm);
    S.tm = setInterval(tick, 1000);
    scr("q");
  } catch (e) {
    console.warn("Could not start fast drill:", e);
    toast("COULD NOT LOAD DRILL");
  }
}

async function startMistakeDrill(subjName) {
  const due = typeof dueMistakes === "function" ? dueMistakes(subjName || null) : [];
  if (!due.length) {
    toast(subjName ? "NO DUE MISTAKES IN " + subjName.toUpperCase() : "NO MISTAKES DUE RIGHT NOW");
    return;
  }
  const targetEntries = due.slice(0, 6);
  const neededSubs = [...new Set(targetEntries.map(m => m.sub))];
  try {
    for (const sName of neededSubs) {
      const sObj = typeof getSubject === "function" ? getSubject(sName) : null;
      if (sObj && !sObj.loaded) {
        toast("LOADING MISTAKES…");
        await loadSubject(sObj);
      }
    }
    const picked = [];
    for (const entry of targetEntries) {
      const qs = DATA[entry.sub] || [];
      const qz = qs.find(z => z.qid === entry.qid || z.file === entry.file);
      const found = qz && qz.questions ? qz.questions.find(q => q.id === entry.id) : null;
      if (found && !isPage(found)) {
        picked.push(Object.assign({}, found, {
          _mSub: entry.sub,
          _mQid: qz.qid,
          _mFile: qz.file || entry.file,
          _mBox: entry.box || 1,
          _mMisses: entry.misses || 1,
          _mMastery: entry.mastery || 0,
          _mStubborn: !!entry.stubborn
        }));
      } else if (typeof mistakePrune === "function") {
        mistakePrune(entry.key);
      }
    }
    if (!picked.length) {
      toast("MISTAKES ALREADY CLEARED");
      return scr(subjName ? "list" : "home");
    }
    const seed = (Math.random() * 2147483646 | 0) + 1;
    const title = subjName ? `${subjName} · Mistake Fixer` : "Mistake Vault";
    const rq = {
      qid: "mistakes/" + (subjName || "all"),
      title,
      description: "Fix your past mistakes",
      difficulty: "review",
      level: "",
      topic: subjName || "Mixed",
      timerType: "wholeQuiz",
      totalTime: 0,
      confidence: false,
      instructions: [],
      pre: [],
      teach: [],
      notes: [],
      questions: picked
    };
    S.subj = subjName || picked[0]._mSub;
    S.quiz = rq;
    S.mode = "study";
    S.from = subjName ? "list" : "home";
    S.run = {
      seed,
      inst: false,
      mistakes: true,
      mSub: subjName || null,
      mFixed: 0,
      mMastered: 0,
      qz: rq,
      mode: "study",
      i: 0,
      ans: rq.questions.map(q => initA(q)),
      res: [],
      conf: [],
      stu: {},
      checked: false,
      left: 0,
      hint: false,
      ui: {},
      t: 0
    };
    if (typeof buddyOnQuizStart === "function") buddyOnQuizStart({ mistakes: true });
    clearInterval(S.tm);
    scr("q");
  } catch (e) {
    console.warn("Could not start mistake drill:", e);
    toast("COULD NOT LOAD MISTAKES");
  }
}

async function startMixedDrill(subjName) {
  const sObj = typeof getSubject === "function" ? getSubject(subjName || S.subj) : null;
  if (!sObj) { toast("PICK A SUBJECT FIRST"); return scr("subjects"); }
  try {
    if (!sObj.loaded) { toast("LOADING MIXED DRILL…"); await loadSubject(sObj); }
    const name = sObj.name || sObj.n;
    const qs = sObj.quizzes || DATA[name] || [];
    if (!qs.length) { toast("NO QUIZZES AVAILABLE"); return scr("list"); }

    const gs = typeof quizGroups === "function" ? quizGroups(qs) : [];
    const buckets = (gs.length >= 2 ? gs.map(g => g.items.map(x => x.qz)) : qs.map(z => [z]));

    const scored = buckets.map(list => {
      const scores = list.map(z => typeof bestOf === "function" ? bestOf(z) : null).filter(v => v != null);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : -1;
      const pool = [];
      list.forEach(qz => {
        (qz.questions || []).forEach(q => {
          if (!isPage(q) && !q.examOnly) {
            pool.push(Object.assign({}, q, { _mSub: name, _mQid: qz.qid, _mFile: qz.file }));
          }
        });
      });
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return { avg, pool };
    }).filter(b => b.pool.length > 0).sort((a, b) => a.avg - b.avg);

    const TARGET = 8;
    const picked = [];
    let guard = 0;
    while (picked.length < TARGET && guard < 40) {
      let added = false;
      for (const b of scored) {
        if (picked.length >= TARGET) break;
        if (b.pool.length) { picked.push(b.pool.pop()); added = true; }
      }
      if (!added) break;
      guard++;
    }

    if (!picked.length) { toast("NO QUESTIONS READY"); return scr("list"); }

    const seed = (Math.random() * 2147483646 | 0) + 1;
    const rq = {
      qid: "mixed/" + name,
      title: `${name} · Mixed Drill`,
      description: "Interleaved questions across chapters",
      difficulty: "mixed",
      level: "",
      topic: name,
      timerType: "wholeQuiz",
      totalTime: 0,
      confidence: false,
      instructions: [],
      pre: [],
      teach: [],
      notes: [],
      questions: picked
    };
    S.subj = name;
    S.quiz = rq;
    S.mode = "study";
    S.from = "list";
    S.run = {
      seed,
      inst: false,
      mixed: true,
      mSub: name,
      qz: rq,
      mode: "study",
      i: 0,
      ans: rq.questions.map(q => initA(q)),
      res: [],
      conf: [],
      stu: {},
      checked: false,
      left: 0,
      hint: false,
      ui: {},
      t: 0
    };
    if (typeof buddyOnQuizStart === "function") buddyOnQuizStart({ mixed: true });
    clearInterval(S.tm);
    scr("q");
  } catch (e) {
    console.warn("Could not start mixed drill:", e);
    toast("COULD NOT LOAD MIXED DRILL");
  }
}

let _mockDraft = null;

function _mockChaptersOf(qs) {
  const groups = typeof quizGroups === "function" ? quizGroups(qs) : [];
  return groups.length >= 2 && groups.every(g => g.k)
    ? groups
    : [{ k: "All Topics", items: qs.map((qz, i) => ({ qz, i })) }];
}

function _mockEligible(q) {
  return !isPage(q) && !q.studyOnly;
}

function _mockAvailable(groups, selected) {
  return groups
    .filter(g => selected.includes(g.k))
    .reduce((n, g) => n + g.items.reduce((m, x) => m + (x.qz.questions || []).filter(_mockEligible).length, 0), 0);
}

function _renderMockModal() {
  const d = _mockDraft;
  if (!d) return "";
  const total = _mockAvailable(d.groups, d.selected);
  const target = d.length > 0 ? Math.min(d.length, total) : total;
  const mins = Math.max(1, Math.round((target * (d.pace || 60)) / 60));
  const allSelected = d.selected.length === d.groups.length;
  return `<div class="mock-modal">
    <div class="mock-head"><div><span class="lbl">TIMED EXAM SIMULATOR</span><h3>${esc(d.subj)}</h3></div><button class="iconb" data-a="keep" aria-label="Close">${icoX}</button></div>
    <div class="bdr-stage" style="margin:10px 0 12px">${typeof buddySvg === "function" ? buddySvg("exammode") : ""}</div>
    <div class="mock-group"><div class="mock-label">PAPER LENGTH</div></div>
    <div class="mock-lengths">${[[15, "15 Qs"], [25, "25 Qs"], [40, "40 Qs"], [0, "ALL"]].map(([n, lb]) => `<button type="button" class="mock-chip${d.length === n ? " on" : ""}" aria-pressed="${d.length === n}" data-a="mock:len:${n}">${lb}</button>`).join("")}</div>
    <div class="mock-group"><div class="mock-label">EXAM PACE</div></div>
    <div class="mock-lengths">${[[60, "STANDARD · 1m/Q"], [45, "STRICT · 45s/Q"]].map(([p, lb]) => `<button type="button" class="mock-chip${(d.pace || 60) === p ? " on" : ""}" aria-pressed="${(d.pace || 60) === p}" data-a="mock:pace:${p}">${lb}</button>`).join("")}</div>
    <div class="mock-group"><div class="mock-label">CHAPTERS (${d.selected.length}/${d.groups.length})</div><button type="button" class="mock-chip${allSelected ? " on" : ""}" aria-pressed="${allSelected}" data-a="mock:all">ALL</button></div>
    <div class="mock-chapters" role="group" aria-label="Mock exam chapters">${d.groups.map((g, i) => `<button type="button" class="mock-chip${d.selected.includes(g.k) ? " on" : ""}" aria-pressed="${d.selected.includes(g.k)}" data-a="mock:ch:${i}">${esc(g.k)}</button>`).join("")}</div>
    <div class="mock-summary"><b>${target} question${target === 1 ? "" : "s"} · ${mins} min timed</b> (${total} eligible) · No hints</div>
    <button class="btn" data-a="mock:go"${total ? "" : " disabled"}>START MOCK EXAM ›</button>
  </div>`;
}

function _showMockModal() {
  modal(_renderMockModal());
  const shell = document.querySelector(".modal .card");
  if (shell) shell.classList.add("mock-shell");
}

async function openMockModal(subjName) {
  const sObj = typeof getSubject === "function" ? getSubject(subjName || S.subj) : null;
  if (!sObj) { toast("PICK A SUBJECT FIRST"); return; }
  try {
    if (!sObj.loaded) { toast("LOADING MOCK EXAM…"); await loadSubject(sObj); }
    const name = sObj.name || sObj.n;
    const qs = sObj.quizzes || DATA[name] || [];
    if (!qs.length) { toast("NO QUIZZES AVAILABLE"); return; }
    const groups = _mockChaptersOf(qs);
    _mockDraft = { subj: name, groups, selected: groups.map(g => g.k), length: 15, pace: 60 };
    S.subj = name;
    S.from = "list";
    _showMockModal();
  } catch (e) {
    console.warn("Could not open mock exam builder:", e);
    toast("COULD NOT LOAD MOCK EXAM");
  }
}

function mockAction(v) {
  if (v.startsWith("open:")) { openMockModal(v.slice(5)); return true; }
  if (v.startsWith("fixchap:")) {
    startChapterFix(S.subj, decodeURIComponent(v.slice(8)));
    return true;
  }
  if (!_mockDraft) return false;
  if (v === "all") {
    _mockDraft.selected = _mockDraft.selected.length === _mockDraft.groups.length
      ? []
      : _mockDraft.groups.map(g => g.k);
  } else if (v.startsWith("len:")) {
    _mockDraft.length = Number(v.slice(4)) || 0;
  } else if (v.startsWith("pace:")) {
    _mockDraft.pace = Number(v.slice(5)) === 45 ? 45 : 60;
  } else if (v.startsWith("ch:")) {
    const g = _mockDraft.groups[Number(v.slice(3))];
    if (!g) return true;
    _mockDraft.selected = _mockDraft.selected.includes(g.k)
      ? _mockDraft.selected.filter(k => k !== g.k)
      : _mockDraft.selected.concat(g.k);
  } else if (v === "go") {
    startMockExam();
    return true;
  } else {
    return false;
  }
  _showMockModal();
  return true;
}

async function startMockExam() {
  const d = _mockDraft;
  if (!d) return;
  const sObj = typeof getSubject === "function" ? getSubject(d.subj) : null;
  if (!sObj) { closeModal(); toast("SUBJECT NOT FOUND"); return; }
  try {
    if (!sObj.loaded) await loadSubject(sObj);
    const qs = sObj.quizzes || DATA[d.subj] || [];
    const groups = _mockChaptersOf(qs);
    const buckets = groups.filter(g => d.selected.includes(g.k)).map(g => {
      const pool = [];
      g.items.forEach(({ qz }) => (qz.questions || []).forEach(q => {
        if (_mockEligible(q)) pool.push(Object.assign({}, q, {
          _mSub: d.subj,
          _mQid: qz.qid,
          _mFile: qz.file || "",
          _mChap: g.k
        }));
      }));
      return { pool: _shuffleArr(pool) };
    });
    const available = buckets.reduce((n, b) => n + b.pool.length, 0);
    const limit = d.length > 0 ? d.length : available;
    const target = Math.min(limit, available);
    const picked = [];
    while (picked.length < target) {
      let added = false;
      for (const bucket of buckets) {
        if (picked.length >= target) break;
        if (bucket.pool.length) { picked.push(bucket.pool.pop()); added = true; }
      }
      if (!added) break;
    }
    if (!picked.length) { toast("SELECT CHAPTERS WITH QUESTIONS"); return; }
    _shuffleArr(picked);
    const seed = (Math.random() * 2147483646 | 0) + 1;
    const qz = {
      qid: `mock/${d.subj}`,
      title: `${d.subj} · Mock Exam`,
      description: "A balanced, timed mock exam",
      difficulty: "mixed",
      level: "",
      topic: d.subj,
      timerType: "wholeQuiz",
      totalTime: Math.max(60, picked.length * (d.pace || 60)),
      confidence: false,
      instructions: ["Answer each question under timed conditions.", "Hints are unavailable in Mock Exam mode."],
      pre: [],
      teach: [],
      notes: [],
      questions: picked
    };
    const rq = runQuiz(qz, "exam", seed);
    S.subj = d.subj;
    S.quiz = rq;
    S.mode = "exam";
    S.mark = "overall";
    S.from = "list";
    S.run = {
      seed,
      inst: false,
      mock: true,
      qz: rq,
      mode: "exam",
      i: 0,
      ans: rq.questions.map(q => initA(q)),
      res: [],
      conf: [],
      stu: {},
      checked: false,
      left: rq.totalTime,
      hint: false,
      ui: {},
      t: 0,
      flags: {},
      qTime: rq.questions.map(() => 0)
    };
    _mockDraft = null;
    closeModal();
    if (typeof buddyOnQuizStart === "function") buddyOnQuizStart({ exam: true, mock: true });
    clearInterval(S.tm);
    S.tm = setInterval(tick, 1000);
    scr("q");
  } catch (e) {
    console.warn("Could not start mock exam:", e);
    toast("COULD NOT START MOCK EXAM");
  }
}

async function startChapterFix(subjName, chapKey) {
  const sObj = typeof getSubject === "function" ? getSubject(subjName || S.subj) : null;
  if (!sObj) { toast("PICK A SUBJECT FIRST"); return; }
  try {
    if (!sObj.loaded) { toast("LOADING CHAPTER DRILL…"); await loadSubject(sObj); }
    const name = sObj.name || sObj.n;
    const qs = sObj.quizzes || DATA[name] || [];
    const groups = _mockChaptersOf(qs);
    const group = groups.find(g => g.k === chapKey) || groups[0];
    if (!group) { toast("CHAPTER NOT FOUND"); return; }
    const now = Date.now();
    const pool = [];
    group.items.forEach(({ qz }) => (qz.questions || []).forEach(q => {
      if (!isPage(q) && !q.examOnly) {
        const entry = typeof masteryGet === "function" ? masteryGet(qz.qid, q.id) : null;
        const eff = entry && typeof masteryEffective === "function" ? masteryEffective(entry, now) : 0;
        const misses = entry ? (Number(entry.m) || 0) : 0;
        pool.push(Object.assign({}, q, {
          _mSub: name,
          _mQid: qz.qid,
          _mFile: qz.file || "",
          _mChap: group.k,
          _mMastery: Math.round(eff),
          _mMisses: misses,
          _mStubborn: typeof isStubbornMistake === "function" ? isStubbornMistake(entry, now) : false
        }));
      }
    }));
    if (!pool.length) { toast("NO PRACTICE QUESTIONS READY"); return; }
    _shuffleArr(pool);
    pool.sort((a, b) => (a._mMastery - b._mMastery) || (b._mMisses - a._mMisses));
    const picked = pool.slice(0, 8);
    const seed = (Math.random() * 2147483646 | 0) + 1;
    const rq = {
      qid: `chapterfix/${name}/${encodeURIComponent(group.k)}`,
      title: `${name} · ${group.k} Fix`,
      description: "A focused practice drill for your weakest chapter",
      difficulty: "review",
      level: "",
      topic: group.k,
      timerType: "wholeQuiz",
      totalTime: 0,
      confidence: false,
      instructions: [],
      pre: [],
      teach: [],
      notes: [],
      questions: picked
    };
    S.subj = name;
    S.quiz = rq;
    S.mode = "study";
    S.from = "list";
    S.run = {
      seed,
      inst: false,
      mistakes: true,
      chapfix: true,
      mSub: name,
      mChap: group.k,
      qz: rq,
      mode: "study",
      i: 0,
      ans: rq.questions.map(q => initA(q)),
      res: [],
      conf: [],
      stu: {},
      checked: false,
      left: 0,
      hint: false,
      ui: {},
      t: 0
    };
    if (typeof buddyOnQuizStart === "function") buddyOnQuizStart({ mistakes: true });
    clearInterval(S.tm);
    scr("q");
  } catch (e) {
    console.warn("Could not start chapter drill:", e);
    toast("COULD NOT LOAD CHAPTER DRILL");
  }
}

/* ---------- Mastery-Driven Offline Flashcards (v2.3.0) ---------- */
const FC_TYPES = new Set(["single", "multiple", "truefalse", "fill", "short", "numeric", "assertion"]);

function _fcCardFromQuestion(subName, qz, q) {
  if (!q || isPage(q) || !FC_TYPES.has(q.type)) return null;
  let front = "";
  if (q.type === "assertion") {
    front = `**Assertion:** ${q.assertion}\n\n**Reason:** ${q.reason}`;
  } else if (q.type === "fill") {
    front = String(q.question || "").replace(/\{\{(\d)\}\}/g, "______");
  } else {
    front = String(q.question || "");
  }
  const back = typeof showC === "function" ? showC(q) : "";
  if (!front.trim() || !String(back).trim()) return null;
  return {
    sub: subName,
    qid: qz.qid,
    file: qz.file || "",
    id: q.id,
    baseTag: qz.chapter || qz.topic || "RECALL",
    front,
    back: String(back),
    explain: q.explanation || "",
    rawQ: q
  };
}

function _fcCardsFromSummaries(subName, summaries) {
  const out = [];
  (summaries || []).forEach((sm, si) => {
    (sm.blocks || []).forEach((b, bi) => {
      if (!b || !b.kind) return;
      if (!["remember", "formula", "hint"].includes(b.kind)) return;
      const title = b.title || sm.title || "";
      const body = Array.isArray(b.items) ? b.items.map(x => "• " + x).join("\n") : (b.text || b.body || "");
      if (!title || !body) return;
      out.push({
        sub: subName,
        qid: "sum/" + subName,
        file: "",
        id: `sum_${si}_${bi}`,
        baseTag: b.kind === "formula" ? "FORMULA" : "KEY FACT",
        front: `Recall: **${title}**`,
        back: body,
        explain: "",
        rawQ: { id: `sum_${si}_${bi}` }
      });
    });
  });
  return out;
}

async function startFlashcards(subjName) {
  const sObj = typeof getSubject === "function" ? getSubject(subjName || S.subj) : null;
  if (!sObj) { toast("PICK A SUBJECT FIRST"); return scr("subjects"); }
  try {
    if (!sObj.loaded) { toast("BUILDING FLASHCARDS…"); await loadSubject(sObj); }
    const name = sObj.name || sObj.n;
    const qs = sObj.quizzes || DATA[name] || [];
    const now = Date.now();
    const allCards = [];

    qs.forEach(qz => {
      (qz.questions || []).forEach(q => {
        const c = _fcCardFromQuestion(name, qz, q);
        if (c) allCards.push(c);
      });
    });
    allCards.push(..._fcCardsFromSummaries(name, sObj.summaries));

    if (!allCards.length) {
      toast("NO FLASHCARDS AVAILABLE FOR THIS SUBJECT");
      return scr("list");
    }

    const weakPool = [];
    const newPool = [];
    const refreshPool = [];
    const refreshBackup = [];

    allCards.forEach(c => {
      const entry = typeof masteryGet === "function" ? masteryGet(c.qid, c.id) : null;
      const bkt = typeof masteryBucket === "function" ? masteryBucket(entry, now) : "new";
      const eff = entry && typeof masteryEffective === "function" ? masteryEffective(entry, now) : 0;
      const misses = entry ? (Number(entry.m) || 0) : 0;
      const hrs = entry && entry.t ? Math.max(0, (now - entry.t) / 36e5) : 999;
      const days = hrs / 24;
      const recentPen = (entry && entry.t && (now - entry.t) < 10 * 60 * 1000) ? 40 : 0;

      c.bucket = bkt;
      c.mastery = Math.round(eff);
      c.misses = misses;
      c.stubborn = typeof isStubbornMistake === "function" ? isStubbornMistake(entry, now) : false;

      if (bkt === "new") {
        c.tag = "NEW · " + c.baseTag;
        c.kindCls = "b";
        newPool.push(c);
      } else if (bkt === "weak") {
        c.pWeak = (100 - eff) + 12 * misses + 8 * Math.min(14, days) - recentPen;
        c.tag = c.stubborn ? `STUBBORN · ${misses}×` : (misses > 0 ? "WEAK SPOT" : "LEARNING");
        c.kindCls = "c";
        c.isDue = true;
        weakPool.push(c);
      } else {
        c.pRefresh = hrs + 2 * (100 - eff);
        c.tag = "MEMORY CHECK";
        c.kindCls = "t";
        c.isRefresh = true;
        if (hrs >= 24) refreshPool.push(c);
        else refreshBackup.push(c);
      }
    });

    /* Rank: Weak by highest priority; Refreshers by stalest first; New shuffled */
    weakPool.sort((a, b) => b.pWeak - a.pWeak);
    refreshPool.sort((a, b) => b.pRefresh - a.pRefresh);
    refreshBackup.sort((a, b) => b.pRefresh - a.pRefresh);
    _shuffleArr(newPool);

    /* Deck mix (10 cards): 60% Weak / 30% New / 10% Refresher (or 80% Weak / 20% Refresher when no New) */
    const DECK_SIZE = 10;
    const hasNew = newPool.length > 0;
    const qWeak = hasNew ? 6 : 8;
    const qNew = hasNew ? 3 : 0;
    const qRef = hasNew ? 1 : 2;

    const take = (pool, n) => pool.splice(0, Math.min(n, pool.length));
    const selWeak = take(weakPool, qWeak);
    const selNew = take(newPool, qNew);
    const selRef = take(refreshPool, qRef);
    if (!selRef.length && refreshBackup.length) selRef.push(refreshBackup.shift());

    /* Overflow cascade: Missing Weak -> New -> Refresher; Missing New -> Weak -> Refresher */
    const pickedCount = () => selWeak.length + selNew.length + selRef.length;
    const fill = (pool, dest) => {
      while (pickedCount() < DECK_SIZE && pool.length) dest.push(pool.shift());
    };
    fill(weakPool, selWeak);
    fill(newPool, selNew);
    fill(refreshPool, selRef);
    fill(refreshBackup, selRef);

    /* Ordering: Card 1 = Refresher (fast opening win), then Weak -> Weak -> New rhythm */
    const deck = [];
    if (selRef.length) deck.push(selRef.shift());
    while (selWeak.length || selNew.length || selRef.length) {
      if (selWeak.length) deck.push(selWeak.shift());
      if (selWeak.length) deck.push(selWeak.shift());
      if (selNew.length) deck.push(selNew.shift());
      if (selRef.length) deck.push(selRef.shift());
    }

    S.subj = name;
    S.from = "list";
    S.run = {
      flash: true,
      mSub: name,
      qz: { qid: "flash/" + name, title: `${name} · Flashcards`, questions: [] },
      mode: "study",
      cards: deck,
      i: 0,
      flipped: false,
      ratings: [],
      mood: "flashcards",
      msg: deck[0].isRefresh
        ? "Quick memory check first—let's keep mastered facts fresh!"
        : "Say the answer in your head first, then tap to flip!",
      t: 0
    };
    clearInterval(S.tm);
    scr("flash");
  } catch (e) {
    console.warn("Could not build flashcards:", e);
    toast("COULD NOT LOAD FLASHCARDS");
  }
}

function flashFlip() {
  const R = S.run;
  if (!R || !R.flash) return;
  R.flipped = !R.flipped;
  if (typeof buzz === "function") buzz(6);
  if (typeof Sfx !== "undefined" && typeof Sfx.flip === "function") Sfx.flip();
  scr("flash");
}

function flashRate(gotIt) {
  const R = S.run;
  if (!R || !R.flash) return;
  const card = R.cards[R.i];
  const ok = !!gotIt;
  R.ratings[R.i] = ok ? "ok" : "bad";

  if (card && card.rawQ && typeof masteryRecord === "function") {
    masteryRecord(card.sub, { qid: card.qid, file: card.file }, card.rawQ, ok, { source: "flash" });
  }
  if (typeof momentumPingAnswer === "function") momentumPingAnswer();
  if (typeof studyPing === "function") studyPing(false);
  if (typeof buzz === "function") buzz(ok ? 8 : 14);

  if (R.i >= R.cards.length - 1) {
    const okCount = R.ratings.filter(x => x === "ok").length;
    const missIdx = [];
    R.ratings.forEach((v, idx) => { if (v !== "ok") missIdx.push(idx); });
    R.sres = { n: R.cards.length, ok: okCount, miss: missIdx };
    if (typeof momentumCompleteDrill === "function") momentumCompleteDrill(okCount, R.cards.length);
    if (typeof studyPing === "function") studyPing(true);
    if (typeof buddyOnQuizFinish === "function") buddyOnQuizFinish();
    return scr("done");
  }

  R.i++;
  R.flipped = false;
  const nextCard = R.cards[R.i];
  R.mood = ok ? "cheer" : "encourage";
  R.msg = nextCard && nextCard.isRefresh
    ? "Quick memory check—do you still know this mastered one?"
    : ok
      ? "Clean recall! Next card—keep the flow going."
      : "No worries—saved to your weak spots so it comes back soon!";
  scr("flash");
}

/* ---------- Timed Exam Flag-for-Review & Navigator (v2.4.1) ---------- */
/* Flags and the navigator belong to timed exams where you may move around: not "As I go" marking, not per-question timers. */
const flagsOn = R => !!R && !R.lab && R.mode === "exam" && !R.inst && R.qz.timerType !== "perQuestion";

function flaggedIndices(R) {
  if (!R || !R.flags) return [];
  return Object.keys(R.flags).filter(k => R.flags[k]).map(Number).sort((a, b) => a - b);
}

function toggleFlag() {
  const R = S.run;
  if (!flagsOn(R) || S.scr !== "q" || isPage(curQ())) return;
  R.flags = R.flags || {};
  const on = !R.flags[R.i];
  if (on) R.flags[R.i] = true;
  else delete R.flags[R.i];

  const btn = document.getElementById("q-flag-btn");
  if (btn) {
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Remove review flag" : "Flag question for review");
    btn.innerHTML = `${icoFlag(on)}<span>${on ? "FLAGGED" : "FLAG"}</span>`;
  }
  const segs = document.querySelectorAll(".qtop .segs i");
  if (segs[R.i]) segs[R.i].classList.toggle("flg", on);
  if (typeof buzz === "function") buzz(6);
  persistRun();
}

function openFlagNav() {
  const R = S.run;
  if (!flagsOn(R) || S.scr !== "q") return;
  const flgs = flaggedIndices(R);
  const realCount = R.qz.questions.filter(q => !isPage(q)).length || 1;
  const targetPerQ = R.qz.timerType === "wholeQuiz" && R.qz.totalTime ? Math.round(R.qz.totalTime / realCount) : 0;
  const cells = R.qz.questions.map((q, idx) => {
    if (isPage(q)) return "";
    const isCur = idx === R.i;
    const isFlg = !!(R.flags && R.flags[idx]);
    const isAns = answered(q, R.ans[idx]);
    const qt = R.qTime && Number(R.qTime[idx]) || 0;
    const cls = `qn-cell${isCur ? " cur" : ""}${isFlg ? " flg" : ""}${isAns ? " ans" : ""}`;
    return `<button type="button" class="${cls}" data-a="qjump:${idx}" aria-label="Question ${idx + 1}${isFlg ? ", flagged" : ""}${isAns ? ", answered" : ", unanswered"}${qt ? ", " + fmtSec(qt) : ""}"><span>${idx + 1}</span>${qt ? `<small class="qn-t">${fmtSec(qt).trim()}</small>` : ""}${isFlg ? '<i class="qn-dot"></i>' : ""}</button>`;
  }).join("");

  modal(
    `<div class="qn-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">EXAM NAVIGATOR · ${flgs.length} FLAGGED${targetPerQ ? " · TARGET " + fmtSec(targetPerQ).trim() + "/Q" : ""}</span>` +
        `<h3>Jump to Question</h3>` +
      `</div>` +
      `<div class="qn-leg"><span><i class="c-ans"></i>Answered</span><span><i class="c-flg"></i>Flagged</span><span><i class="c-cur"></i>Current</span></div>` +
      `<div class="qn-grid">${cells}</div>` +
      `<button class="btn w" data-a="keep" style="margin-bottom:0">CLOSE</button>` +
    `</div>`
  );
}

function jumpToQuestion(idx) {
  const R = S.run;
  if (!R || S.scr !== "q") return;
  const n = Number(idx);
  if (!isFinite(n) || n < 0 || n >= R.qz.questions.length) return;
  if (R.mode === "exam" && (R.inst || R.qz.timerType === "perQuestion")) {
    toast("NO GOING BACK IN THIS MODE");
    return;
  }
  closeModal();
  R.sx = null;
  R.i = n;
  R.hint = false;
  R.ui = {};
  R.checked = (R.mode === "study" && studyDone(R, R.i));
  persistRun();
  renderQ();
}

/* ---------- Exam-Day Cram Mode (Bookmarks + Stubborn Mistakes + Formulas) ---------- */
async function startCramMode(subjName) {
  const sObj = typeof getSubject === "function" ? getSubject(subjName || S.subj) : null;
  if (!sObj) { toast("PICK A SUBJECT FIRST"); return scr("subjects"); }
  try {
    if (!sObj.loaded) { toast("BUILDING CRAM DECK…"); await loadSubject(sObj); }
    const name = sObj.name || sObj.n;
    const qs = sObj.quizzes || DATA[name] || [];
    const now = Date.now();
    const bmkList = typeof allBookmarks === "function" ? allBookmarks(name) : [];
    const bmkSet = new Set(bmkList.map(b => b.key));

    const savedCards = [];
    const stubbornCards = [];
    const weakCards = [];

    qs.forEach(qz => {
      (qz.questions || []).forEach(q => {
        const c = _fcCardFromQuestion(name, qz, q);
        if (!c) return;
        const key = masteryKey(qz.qid, q.id);
        const entry = typeof masteryGet === "function" ? masteryGet(qz.qid, q.id) : null;
        const eff = entry && typeof masteryEffective === "function" ? masteryEffective(entry, now) : 0;
        const misses = entry ? (Number(entry.m) || 0) : 0;
        const stubborn = typeof isStubbornMistake === "function" ? isStubbornMistake(entry, now) : false;

        c.mastery = Math.round(eff);
        c.misses = misses;
        c.stubborn = stubborn;

        if (bmkSet.has(key)) {
          c.tag = "SAVED";
          c.kindCls = "y";
          c.isSaved = true;
          savedCards.push(c);
        } else if (stubborn) {
          c.tag = `STUBBORN · ${misses}×`;
          c.kindCls = "c";
          c.isDue = true;
          stubbornCards.push(c);
        } else if (misses > 0 && eff < 65) {
          c.tag = "WEAK SPOT";
          c.kindCls = "c";
          c.isDue = true;
          weakCards.push(c);
        }
      });
    });

    const formulaCards = _fcCardsFromSummaries(name, sObj.summaries).map(c => {
      c.tag = c.baseTag;
      c.kindCls = "b";
      return c;
    });

    stubbornCards.sort((a, b) => (b.misses - a.misses) || (a.mastery - b.mastery));
    weakCards.sort((a, b) => (a.mastery - b.mastery) || (b.misses - a.misses));

    const deck = [];
    const pushUnique = (list, limit) => {
      const seen = new Set(deck.map(x => masteryKey(x.qid, x.id)));
      let added = 0;
      for (const item of list) {
        if (deck.length >= 16 || added >= limit) break;
        const k = masteryKey(item.qid, item.id);
        if (!seen.has(k)) { seen.add(k); deck.push(item); added++; }
      }
    };

    pushUnique(savedCards, 8);
    pushUnique(stubbornCards, 6);
    pushUnique(formulaCards, 6);
    pushUnique(weakCards, 6);

    if (!deck.length) {
      toast("STAR QUESTIONS OR STUDY FIRST TO BUILD CRAM DECK");
      return;
    }

    S.subj = name;
    S.from = "list";
    S.run = {
      flash: true,
      cram: true,
      mSub: name,
      qz: { qid: "cram/" + name, title: `${name} · Exam-Day Cram`, questions: [] },
      mode: "study",
      cards: deck,
      i: 0,
      flipped: false,
      ratings: [],
      mood: "flashcards",
      msg: `Exam-day cram: ${savedCards.length} saved · ${stubbornCards.length} stubborn · ${Math.min(6, formulaCards.length)} formulas`,
      t: 0
    };
    clearInterval(S.tm);
    scr("flash");
  } catch (e) {
    console.warn("Could not start cram mode:", e);
    toast("COULD NOT LOAD CRAM DECK");
  }
}


/* ---------- Custom Offline Deck Runner (v2.4.2) ---------- */
function startCustomDeck(deckId) {
  const deck = typeof getDeck === "function" ? getDeck(deckId) : null;
  if (!deck || !Array.isArray(deck.cards) || !deck.cards.length) {
    toast("ADD AT LEAST ONE CARD FIRST");
    return;
  }
  const now = Date.now();
  const qid = "deck/" + deck.id;
  const subTag = deck.subject || "Custom";

  const weakPool = [];
  const newPool = [];
  const knownPool = [];

  deck.cards.forEach(c => {
    const entry = typeof masteryGet === "function" ? masteryGet(qid, c.id) : null;
    const bkt = typeof masteryBucket === "function" ? masteryBucket(entry, now) : "new";
    const eff = entry && typeof masteryEffective === "function" ? masteryEffective(entry, now) : 0;
    const misses = entry ? (Number(entry.m) || 0) : 0;
    const card = {
      sub: subTag,
      qid,
      file: deck.id,
      id: c.id,
      front: c.front,
      back: c.back,
      explain: c.hint || "",
      rawQ: { id: c.id },
      mastery: Math.round(eff),
      misses,
      bucket: bkt
    };
    if (bkt === "weak") {
      card.tag = misses >= 3 ? `STUBBORN · ${misses}×` : (misses > 0 ? "WEAK SPOT" : "LEARNING");
      card.kindCls = "c";
      card.isDue = true;
      weakPool.push(card);
    } else if (bkt === "new") {
      card.tag = deck.subject ? deck.subject.toUpperCase() : "NEW CARD";
      card.kindCls = "b";
      newPool.push(card);
    } else {
      card.tag = "MEMORY CHECK";
      card.kindCls = "t";
      card.isRefresh = true;
      knownPool.push(card);
    }
  });

  weakPool.sort((a, b) => (a.mastery - b.mastery) || (b.misses - a.misses));
  knownPool.sort((a, b) => a.mastery - b.mastery);

  /* Order: start with 1 refresher if available, then weak + new + remaining refreshers */
  const ordered = [];
  if (knownPool.length) ordered.push(knownPool.shift());
  while (weakPool.length || newPool.length || knownPool.length) {
    if (weakPool.length) ordered.push(weakPool.shift());
    if (newPool.length) ordered.push(newPool.shift());
    if (knownPool.length) ordered.push(knownPool.shift());
  }

  S.subj = subTag;
  S.from = "decks";
  S.run = {
    flash: true,
    customDeck: true,
    deckId: deck.id,
    mSub: deck.title,
    qz: { qid, title: deck.title, questions: [] },
    mode: "study",
    cards: ordered,
    i: 0,
    flipped: false,
    ratings: [],
    mood: "flashcards",
    msg: ordered[0].isRefresh
      ? "Quick memory check first—let's keep your custom cards sharp!"
      : "Say the answer in your head first, then tap to flip!",
    t: 0
  };
  clearInterval(S.tm);
  scr("flash");
}

function buddySkipQuestion(){
 const R=S.run;
 if(!R||R.mode!=="study"||R.checked)return;
 const st=R.stu[R.i]||(R.stu[R.i]={n:0});
 st.done=true;st.ok=false;st.wrong=false;st.skipped=true;
 R.res[R.i]=mark(curQ(),R.ans[R.i]);
 next();
}
function initA(q){switch(q.type){case"circuit":return lcInit(q);case"kmap":return kmInit(q);case"journal":case"taccount":case"tb":case"statement":return axInit(q);case"bits":case"subnet":case"packet":return nwInit(q);case"acirc":return ecInit(q);case"case":case"classify":return lwInit(q);case"sim":return psInit(q);case"timing":return tmInit(q);case"chartfill":return cfInit(q);case"tree":return treeInit(q);case"venn":return vennInit(q);case"plot":return plotInit(q);case"multiple":return[];case"fill":return q.blanks.map(()=>"");case"numeric":return{v:"",u:q.unit||""};case"matching":return{};case"ordering":return q.items.map((_,i)=>q.items.length-1-i);case"labelling":return{};case"grid":return{};case"code":return{};case"bugline":case"stepline":return[];case"bugfix":case"stepfix":return{l:null,f:null};case"math":return{v:""};case"flowchart":return{shapes:{},text:{}};case"er":case"uml":case"net":case"graph":return diaInit(q);case"draw":return{nodes:[],edges:[],n:0};case"table":return q.slots&&q.slots.length?{}:[];case"sql":return q.starter||"";case"growth":return q.slots?{}:q.find?[]:null;case"exec":case"pseudo":return q.starter||"";case"proof":return typeof proofInit==="function"?proofInit(q):{};case"cmem":return typeof cmemInit==="function"?cmemInit(q):{};case"structured":return{x:q.parts.map(()=>""),t:q.parts.map(p=>p.markScheme.map(()=>false)),show:false};default:return null}}
function tick(){const R=S.run;if(!R||S.scr!=="q")return;{const md=document.querySelector(".modal");if(md&&!md.querySelector(".qn-mod"))return}
 if(R.sprint){R.t++;if(R.left>0)R.left--;const e=$("tm");if(e){e.lastChild.textContent=R.left>0?fmtT(R.left):"NO RUSH";e.classList.toggle("calm-end",R.left<=0)}return}
 if(R.mode==="study"||(inst(R)&&R.checked))return;R.t++;R.left--;if(!isPage(curQ())){R.qTime=R.qTime||[];R.qTime[R.i]=(Number(R.qTime[R.i])||0)+1}if(R.t%5===0)persistRun();const e=$("tm");if(e){e.lastChild.textContent=fmtT(Math.max(0,R.left));e.classList.toggle("u",R.left<=10)}
 if(R.left<=0){if(R.qz.timerType==="perQuestion"){toast("TIME UP");next(true)}else{toast("TIME UP");closeModal();finish()}}}
/* Live combo (Practice only): the combo carried in from earlier quizzes, then this quiz's answers so far. Exam hides right/wrong, so it never shows there. */
const fbIcon=(st,f)=>st==="ok"?kit("check",{size:22,c:"#157060",still:!f}):st==="bad"?kit("cross",{size:19,c:"#b53a1e",still:!f}):ST[st][1];
function liveCombo(R){let run=comboInfo().cur;R.res.forEach(r=>{if(r)run=r.got>=r.max?run+1:0});return run}
function cbBar(R){if(!inst(R))return"";const n=liveCombo(R),x=R.cbx&&R.cbx.i===R.i&&R.checked?R.cbx:null,fresh=x&&!x.s;if(x)x.s=1;
 if(x&&x.k==="end")return `<div class="cbr"><div class="cbc end${fresh?" fresh":""}">${FX.bolt("#c3cde8")}COMBO ENDED · ${x.n}</div></div>`;
 if(n<2)return"";
 return `<div class="cbr"><div class="cbc${x?" "+x.k:""}${fresh?" fresh":""}">${FX.bolt("#ffcb3d")}<b>${n}</b>COMBO</div></div>`}
const sxc=(R,v)=>R&&R.sx&&R.sx.i===R.i&&R.sx.v===v?" sn":"";
const curQ=()=>S.run?S.run.qz.questions[S.run.i]:null;
function _logMistakeFor(R, q, isCorrect) {
  if (!R || R.lab || !q || isPage(q) || typeof masteryRecord !== "function") return;
  const subName = q._mSub || S.subj;
  const qzRef = { qid: q._mQid || (R.qz && R.qz.qid), file: q._mFile || (R.qz && R.qz.file) };
  const status = masteryRecord(subName, qzRef, q, isCorrect, { source: "quiz" });
  if (typeof momentumPingAnswer === "function") momentumPingAnswer();
  if (R.mistakes && isCorrect) {
    if (status === "upgraded" || status === "mastered") R.mFixed = (R.mFixed || 0) + 1;
    if (status === "mastered") R.mMastered = (R.mMastered || 0) + 1;
  }
}
function mainAct(){const R=S.run,q=curQ();const needC=R.qz.confidence&&R.mode!=="study";
 if(R.mode==="study")return studyAct(R,q);
 if(!R.checked&&(!answered(q,R.ans[R.i])||(needC&&R.conf[R.i]==null))){const b=$("main");b.classList.remove("nope");void b.offsetWidth;b.classList.add("nope");toast(!answered(q,R.ans[R.i])?"ANSWER FIRST":"PICK HOW SURE YOU ARE");return}
 if(q.type==="exec"&&!R.checked&&!execReady(q,R.ans[R.i])){toast("RUNNING TESTS");execRun(q,R.ans[R.i]||"").then(()=>{if(S.run===R)mainAct()});return}

 if(inst(R)&&!R.checked){const before=liveCombo(R);R.sx=null;R.fbx={i:R.i,s:0};R.checked=true;const m=mark(q,R.ans[R.i]);R.res[R.i]=m;_logMistakeFor(R,q,m.got>=m.max);if(!R.lab&&typeof buddyOnAnswer==="function")buddyOnAnswer(m.got>=m.max);Sfx.answer(q,m);const after=liveCombo(R);R.cbx=after>before?{k:after>=5&&after%5===0?"ms":"up",n:after,i:R.i}:before>=3?{k:"end",n:before,i:R.i}:null;renderQ();return}
 if(R.mode==="exam"&&!inst(R)&&R.i===R.qz.questions.length-1&&!R.flagWarned){
  const flgs=flaggedIndices(R);
  if(flgs.length){
   modal(
    `<div class="qn-mod">`+
     `<div class="bdr-head"><span class="bd-tag">FLAGGED FOR REVIEW</span><h3>Check ${flgs.length} flagged question${flgs.length>1?"s":""}?</h3></div>`+
     `<p class="bdr-sub">You flagged Q${flgs.map(i=>i+1).join(", Q")} during this exam. Want to jump back before submitting?</p>`+
     `<button class="btn" data-a="qjump:${flgs[0]}">REVIEW Q${flgs[0]+1} ›</button>`+
     `<button class="btn w" data-a="flag:finish" style="margin-bottom:0">FINISH EXAM NOW</button>`+
    `</div>`
   );
   R.flagWarned=true;
   return;
  }
 }
 next()}
/* ---------- Study: answer, Check, feedback without marks. A first miss gives a hint and a second try; a second miss (or SHOW) gives the answer. ---------- */
const studyDone=(R,i)=>!!(R.stu&&R.stu[i]&&R.stu[i].done);
function studyAct(R,q){
 if(typeof TP!=="undefined"&&TP.skip){TP.all=true;TP.skip();return}
 if(isPage(q)){if(q.type==="teach"&&typeof Brilliant!=="undefined"&&Brilliant.isBrilliantPage(q)){if(Brilliant.advance(q,R))return;return next()}if(q.type==="teach"&&teachMore(q,R)){R.ui.ts=(R.ui.ts||0)+1;renderQ();const b=document.querySelector(".body");if(b)b.scrollTo({top:b.scrollHeight,behavior:calm()?"auto":"smooth"});return}return next()}
 if(R.checked)return next();
 if(!answered(q,R.ans[R.i])){const b=$("main");b.classList.remove("nope");void b.offsetWidth;b.classList.add("nope");toast("ANSWER FIRST");return}
 if(q.type==="exec"&&!execReady(q,R.ans[R.i])){toast("RUNNING TESTS");execRun(q,R.ans[R.i]||"").then(()=>{if(S.run===R)studyAct(R,q)});return}
 const st=R.stu[R.i]||(R.stu[R.i]={n:0}),res=mark(q,R.ans[R.i]),full=res.got>=res.max;st.n++;R.res[R.i]=res;R.sx=null;
 const mEntry=typeof masteryGet==="function"?masteryGet(q._mQid||(R.qz&&R.qz.qid),q.id):null;
 const isStubborn=!!q._mStubborn||(typeof isStubbornMistake==="function"&&isStubbornMistake(mEntry));
 if(!R.lab&&typeof buddyOnAnswer==="function")buddyOnAnswer(full,{repeated:!full&&st.n>=2,stubborn:!full&&isStubborn});Sfx.answer(q,res);studyPing();
 if(full||st.n>=2){_logMistakeFor(R,q,full);st.done=true;st.ok=full&&st.n===1;st.late=full&&st.n>1;st.wrong=false;R.checked=true;R.fbx={i:R.i,s:0};R.hint=false}
 else{st.wrong=true;if(q.hint)R.hint=true}
 renderQ()}
function studyShow(){const R=S.run,q=curQ();if(!R||R.mode!=="study"||R.checked||isPage(q))return;
 const st=R.stu[R.i]||(R.stu[R.i]={n:0});st.done=true;st.shown=true;st.ok=false;st.wrong=false;R.res[R.i]=mark(q,R.ans[R.i]);_logMistakeFor(R,q,false);R.checked=true;R.fbx={i:R.i,s:0};R.hint=false;R.sx=null;studyPing();renderQ()}
/* replay only the questions that were not right first time */
function redoMissed(){const R=S.run;if(!R||!R.sres||!R.sres.miss.length)return;
 const qs=R.sres.miss.map(i=>R.qz.questions[i]),rq=Object.assign({},R.qz,{questions:qs,pre:[],redo:true});
 S.run={qz:rq,mode:"study",i:0,ans:qs.map(q=>initA(q)),res:[],conf:[],stu:{},checked:false,left:0,hint:false,ui:{},t:0,redo:true};scr("q")}
function prev(){const R=S.run;if(R.i<=0||inst(R))return;R.sx=null;R.i--;R.hint=false;R.ui={};R.checked=(R.mode==="study"&&studyDone(R,R.i));renderQ(-1)}
function next(force){const R=S.run;if(R&&R.lab){labRebuild();return}R.sx=null;if(!R.res[R.i]||(R.mode==="exam"&&!R.inst))R.res[R.i]=mark(curQ(),R.ans[R.i]);if(R.i>=R.qz.questions.length-1)return finish();R.i++;R.checked=(R.mode==="study"&&studyDone(R,R.i));R.hint=false;R.ui={};if(R.qz.timerType==="perQuestion")R.left=R.qz.totalTime;if(!R.lab&&typeof buddyOnNextQuestion==="function")buddyOnNextQuestion();renderQ(true)}
function finish(){const R=S.run;clearInterval(S.tm);R.qz.questions.forEach((q,i)=>{if(!R.res[i]||(R.mode==="exam"&&!R.inst))R.res[i]=mark(q,R.ans[i])});
 if(R.mode==="exam"&&!R.inst&&!R.lab){R.qz.questions.forEach((q,i)=>{_logMistakeFor(R,q,R.res[i].got>=R.res[i].max)})}
 if(R.mode==="study"){if(!R.sprint&&!R.mistakes&&!R.mixed)clearRun();const miss=[];let n=0,ok=0;R.qz.questions.forEach((q,i)=>{if(isPage(q))return;n++;const t=R.stu[i];if(t&&t.ok)ok++;else miss.push(i)});R.sres={n,ok,miss};if(!R.redo)studyPing(true);if(typeof isLesson==="function"&&isLesson(R.qz)&&typeof markLessonDone==="function")markLessonDone(S.subj,R.qz.qid);if(typeof buddyOnQuizFinish==="function")buddyOnQuizFinish();if((R.sprint||R.mistakes||R.mixed)&&typeof momentumCompleteDrill==="function")R.momAfter=momentumCompleteDrill(ok,n);scr("done");return}
 const got=R.res.reduce((a,r)=>a+r.got,0),max=R.res.reduce((a,r)=>a+r.max,0);R.got=got;R.max=max;R.pct=Math.round(got/max*100);
 R.cal=R.conf.length?R.qz.questions.reduce((a,q,i)=>{const c=R.conf[i];if(c==null)return a;const right=R.res[i].got>=R.res[i].max;return a+[[.5,1,2],[0,-1,-2]][right?0:1][c]},0):null;
 const pb=comboInfo().best,prevP=HIST.filter(h=>h.s===S.subj).map(h=>h.p);addResult({s:S.subj,q:R.qz.qid,t:R.qz.title,ch:R.qz.chapter||null,p:R.pct,got:R.got,max:R.max,m:R.mock?"mock":R.inst?"practice":R.mode,cal:R.cal,cb:comboOf(R.res)});if(typeof buddyOnQuizFinish==="function")buddyOnQuizFinish();R.cbq=comboOf(R.res)[1];R.cbRec=comboInfo().best>pb&&comboInfo().best>=5;syncNow();if(!R.mock)clearRun();Sfx.result(R.pct,prevP);scr("result");Ads.afterQuiz(R.mode)}
/* ---------- question screen ---------- */
function renderQ(slide){const A=$("app"),old=slide?A.firstElementChild:null;A.innerHTML=SCR.q();if(slide)slideIn(A,old,slide!==-1);bind();if(typeof matchLines==="function"){matchLines();ordFlip()}if(typeof flowMount==="function"){const fq=flCur();if(fq&&$("fl"))flowMount(fq,S.run)}if(typeof tpAnimate==="function")tpAnimate();if(typeof sbarSync==="function"){sbarSync();wkFit()}persistRun();const b=document.querySelector(".body");if(b&&S.run.keepScroll){b.scrollTop=S.run.keepScroll}}
/* ---------- Desktop Adaptive Question Layout Router (v2.6.0) ---------- */
const Q_WIDE_TYPES = new Set([
  "matching", "grid", "labelling", "flowchart", "er", "uml", "net", "graph",
  "draw", "table", "sql", "growth", "exec", "pseudo", "plot", "chartfill", "circuit",
  "kmap", "journal", "taccount", "tb", "statement", "bits", "subnet", "packet",
  "acirc", "sim", "timing", "tree", "venn", "proof", "cmem"
]);
function qLayoutMode(q, R) {
  if (R && R.lab) return "lab";
  if (!q) return "split";
  if (q.type === "fill") return "single";
  if (Q_WIDE_TYPES.has(q.type)) return "wide";
  return "split";
}
function qRightLabel(q) {
  if (!q) return "YOUR ANSWER";
  if (q.type === "single" || q.type === "assertion") return "CHOOSE ONE OPTION";
  if (q.type === "multiple") return "CHOOSE ALL THAT APPLY";
  if (q.type === "truefalse") return "TRUE OR FALSE";
  if (q.type === "ordering") return "ARRANGE IN ORDER";
  if (q.type === "code") return "BUILD THE CODE";
  if (q.type === "bugline" || q.type === "bugfix" || q.type === "stepline" || q.type === "stepfix") return "SPOT & FIX";
  return "YOUR ANSWER";
}
function _qNoteHtml(qid, id, act) {
  if (!qid || !id || typeof getNote !== "function") return "";
  const n = getNote(qid, id);
  const tagLbl = n && n.tag ? ((NOTE_TAGS.find(x => x[0] === n.tag) || [])[1] || n.tag.toUpperCase()) : "";
  if (n && (n.text || n.tag)) {
    return `<div class="qn-note">` +
      `<div class="qn-nhd"><span class="qn-nlbl">${icoNote}<span>YOUR NOTE</span></span>${tagLbl ? `<span class="chip nt-tag t-${esc(n.tag)}">${esc(tagLbl)}</span>` : ""}<button type="button" class="qn-nedit" data-a="${act}">EDIT</button></div>` +
      `${n.text ? `<div class="qn-ntxt">${md(n.text)}</div>` : ""}` +
    `</div>`;
  }
  return `<button type="button" class="qn-nadd" data-a="${act}">${icoNote}<span>LOG WHY I MISSED IT / ADD NOTE</span></button>`;
}
SCR.q=()=>{const R=S.run,q=curQ(),a=R.ans[R.i],qz=R.qz,N=qz.questions.length,ch=R.checked,rs=R.res[R.i]||mark(q,a),conf=qz.confidence&&R.mode!=="study";
 const fresh=!!(R.checked&&R.fbx&&R.fbx.i===R.i&&!R.fbx.s);if(fresh)R.fbx.s=1;
 const segs=qz.questions.map((_,i)=>{let c=i<R.i?"d":i===R.i?"cur":"";if(isPage(qz.questions[i]))c+=" sm";else if(R.mode==="study"&&studyDone(R,i)&&(i<R.i||ch&&i===R.i)){const t=R.stu[i];c=t.ok?"ok":t.late?"part":"bad"}else if(inst(R)&&R.res[i]&&(i<R.i||ch&&i===R.i))c=stateOf(R.res[i]);if(R.flags&&R.flags[i])c+=" flg";return `<i class="${c}"></i>`}).join("");
 const nav=flagsOn(R);
 const navWrap=nav?`<button type="button" class="segs segs-btn" data-a="flag:nav" aria-label="Open question navigator">${segs}</button>`:`<div class="segs">${segs}</div>`;
 const tmr=R.sprint?`<div class="tmr spr${R.left<=0?" calm-end":""}" id="tm">${icoClock}<span>${R.left>0?fmtT(R.left):"NO RUSH"}</span></div>`:R.mistakes?`<div class="tmr mvk">FIX</div>`:R.mixed?`<div class="tmr mix">MIXED</div>`:R.mode==="study"?`<div class="tmr" style="background:var(--blu)">STUDY</div>`:`<div class="tmr${R.left<=10?" u":""}" id="tm">${icoClock}<span>${fmtT(Math.max(0,R.left))}</span></div>`;
 const img=q.image&&q.type!=="labelling"?`<div class="qimg">${imgHtml(q.image)}</div>`:"";
 let fb="";
 if(R.mode==="study"){const t=R.stu[R.i]||{};
  if(R.checked){fb=t.ok?`<div class="fb ok"><h3>${fbIcon("ok",fresh)} Right</h3><p>${md(q.explanation)}</p></div>`:t.late?`<div class="fb ok"><h3>${fbIcon("ok",fresh)} Right this time</h3><p>${md(q.explanation)}</p></div>`:`<div class="fb bad"><h3>${t.shown?"Here is the answer":fbIcon("bad",fresh)+" Not quite"}</h3><div class="ac">Answer: ${md(showC(q))}</div><p>${md(q.explanation)}</p></div>`}
  else if(t.wrong){const part=rs.got>0;fb=`<div class="fb part"><h3>${part?"Nearly there":"Not quite"}</h3><p>${part?"Part of it is right. Have another go.":"Have another go."}</p></div>`}}
 else if(R.checked){const st=stateOf(rs),cc=conf&&R.conf[R.i]===2?(st==="ok"?["ok","Certain and right. Nailed it."]:["bad","Certain but off. Worth a recheck."]):null;fb=`<div class="fb ${st}"><h3>${fbIcon(st,fresh)} ${ST[st][0]}<em>${fmt(rs.got)}/${rs.max}</em></h3>${cc?`<div class="cc ${cc[0]}">${cc[1]}</div>`:""}${st!=="ok"?`<div class="ac">Answer: ${md(showC(q))}</div>`:""}<p>${md(q.explanation)}</p></div>`}
 if(R.checked&&!R.lab&&!isPage(q)){const nQid=q._mQid||(qz&&qz.qid);if(nQid&&q.id)fb+=_qNoteHtml(nQid,q.id,"note:q")}
 const hint=q.hint&&R.mode==="study"&&!ch&&!R.hint?`<button class="btn w hint" data-a="hint">HINT</button>`:"";
 const confH=conf?`<div class="conf${R.checked?" lock":""}"><span class="lbl">HOW SURE ARE YOU?</span><div class="row">${[["GUESS","+0.5 / 0",1],["FAIRLY SURE","+1 / −1",2],["CERTAIN","+2 / −2",3]].map((c,i)=>`<button class="${R.conf[R.i]===i?"on":""}${R.checked&&R.conf[R.i]===i&&i===2?(stateOf(rs)==="ok"?" cok":" cbad"):""}" data-a="conf:${i}"><span class="bars">${[0,1,2].map(k=>`<i style="height:${5+k*4}px;${k<=i?"":"opacity:.4"}"></i>`).join("")}</span>${c[0]}<small>${c[1]}</small></button>`).join("")}</div></div>`:"";
 const ready=R.checked||(answered(q,a)&&(!conf||R.conf[R.i]!=null));
 const qp=qpos(R),pvB=R.i>0&&!inst(R)&&!(R.mode==="exam"&&qz.timerType==="perQuestion")?`<button class="btn w pv" data-a="prev" aria-label="Previous">‹</button>`:"";
 if(isPage(q)){const tc=q.type==="teach",isBr=tc&&typeof Brilliant!=="undefined"&&Brilliant.isBrilliantPage(q),brLock=isBr&&Brilliant.locked(q,R),brMore=tc&&teachMore(q,R),brLabel=tc?(brMore?"CONTINUE ›":(R.i===N-1?"FINISH LESSON ✓":"CONTINUE ›")):"GOT IT ›",topSegs=isBr&&N===1&&typeof Brilliant.segs==="function"?Brilliant.segs(q,R):segs,brPv=isBr&&typeof Brilliant.hasPrev==="function"&&Brilliant.hasPrev(q,R)?`<button class="btn w pv" data-a="br:prevstep" aria-label="Previous section">‹</button>`:pvB,metaHtml=isBr?"":`<div class="qmeta"><span class="chip b">SUMMARY</span>${qp.n?`<span class="chip">${qp.n} QUESTIONS AHEAD</span>`:""}</div>`;return `<div class="scr${isBr?" is-br-scr":""}"><div class="qtop"><div class="qtop-in"><button class="iconb" data-a="quit" aria-label="Close">${icoX}</button><div class="segs">${topSegs}</div>${tmr}</div></div>${!R.lab&&typeof buddyQuizBar==="function"?buddyQuizBar():""}
<div class="body${isBr?" br-body":""}">${metaHtml}${tc?teachBody(q,R):sumBody(q)}</div>
<div class="qfoot"><div class="qfoot-in"><div class="frow">${brPv}<button class="btn${brLock?" off":""}" id="main" data-a="main">${brLabel}</button></div></div></div></div>`}
 const hasPad=!R.lab&&typeof scratchHasInk==="function"&&scratchHasInk();
 const padBtn=!R.lab?`<button type="button" class="q-act-btn pad${hasPad?" has":""}" id="q-pad-btn" data-a="pad:open" aria-label="Open rough-work scratchpad" title="Rough-work scratchpad">${icoPen}</button>`:"";
 const bmkQid=q._mQid||(qz&&qz.qid);
 const isBmk=!R.lab&&bmkQid&&q.id&&typeof isBookmarked==="function"&&isBookmarked(bmkQid,q.id);
 const bmkBtn=!R.lab&&bmkQid&&q.id?`<button type="button" class="q-act-btn${isBmk?" on":""}" id="q-bmk-btn" data-a="bmk:q" aria-pressed="${!!isBmk}" aria-label="${isBmk?"Remove bookmark":"Bookmark question"}">${icoStar(isBmk)}</button>`:"";
 const isFlg=!!(R.flags&&R.flags[R.i]);
 const flgBtn=nav?`<button type="button" class="q-act-btn flg${isFlg?" on":""}" id="q-flag-btn" data-a="flag:tog" aria-pressed="${isFlg}" aria-label="${isFlg?"Remove review flag":"Flag question for review"}">${icoFlag(isFlg)}<span>${isFlg?"FLAGGED":"FLAG"}</span></button>`:"";
 const lbl=R.mode==="study"?(R.checked?(R.i===N-1?"DONE":"NEXT ›"):(R.stu[R.i]&&R.stu[R.i].wrong?"CHECK AGAIN":"CHECK")):inst(R)&&!R.checked?"CHECK":R.i===N-1?"FINISH":"NEXT ›";
 const qMode=qLayoutMode(q,R);
 const qMetaHtml=`<div class="qmeta"><span class="chip n">${qp.i} / ${qp.n}</span><span class="chip">${esc(q.label||TYPES[q.type])}</span>${(() => {
  const me = !R.lab && typeof masteryGet === "function" ? masteryGet(q._mQid || (qz && qz.qid), q.id) : null;
  const stubborn = !!q._mStubborn || (typeof isStubbornMistake === "function" && isStubbornMistake(me));
  const mCnt = (me && me.m) || q._mMisses || 0;
  if (stubborn) return `<span class="chip c mastery-tag">STUBBORN · ${mCnt}×</span>`;
  if (R.sprint && q._mBucket) {
    const lbl = q._mBucket === "weak" ? "WEAK SPOT" : q._mBucket === "known" ? "REFRESH" : "NEW";
    return `<span class="chip mastery-tag ${q._mBucket === "weak" ? "c" : q._mBucket === "known" ? "t" : "b"}">${lbl}</span>`;
  }
  return "";
})()}${calcOn(q,qz)?`<button class="chip nt" data-a="calco">CALC</button>`:""}${stOn(q)?`<button class="chip nt" data-a="statso">STATS</button>`:""}${R.mode==="study"?"":`<span class="chip y">${q.marks} MARK${q.marks>1?"S":""}</span>`}${R.mode==="study"&&qz.notes&&qz.notes.length?`<button class="chip nt" data-a="notes">${gicon("menu_book","width:14px;height:14px")} NOTES</button>`:""}${padBtn}${bmkBtn}${flgBtn}</div>`;
 const qPromptHtml=q.type==="assertion"?`<div class="assert"><div class="qq"><b>ASSERTION</b>${md(q.assertion)}</div><div class="qq r"><b>REASON</b>${md(q.reason)}</div></div>`:`<div class="card qcard">${q.type==="fill"?fillQ(q,a,ch,rs):md(q.question)}${img}</div>`;
 return `<div class="scr${fresh?" fxn":""}"><div class="qtop"><div class="qtop-in"><button class="iconb" data-a="quit" aria-label="Close">${icoX}</button>${navWrap}${tmr}</div></div>${cbBar(R)}${!R.lab&&typeof buddyQuizBar==="function"?buddyQuizBar():""}
<div class="body qbody qm-${qMode}"><div class="qws">${R.lab?"":qMetaHtml}<div class="qpg${R.lab?" labq":""} qpg-${qMode}"><div class="qpl">${R.lab?labPanel(R)+qMetaHtml:""}${q.stem?stemCard(q):""}${qPromptHtml}
${R.hint&&q.hint?`<div class="hbox">${gicon("lightbulb","width:18px;height:18px;display:inline-block;vertical-align:-3px;margin-right:4px")} ${md(q.hint)}</div>`:""}
${q.flow||!replayable(q)?flowCard(q,R):""}${q.stepper&&typeof stepperCard==="function"?stepperCard(q,R):""}${typeof lgFigure==="function"?lgFigure(q,R):""}${typeof axFigure==="function"?axFigure(q,R):""}${typeof nwFigure==="function"?nwFigure(q,R):""}${typeof ecFigure==="function"?ecFigure(q,R):""}${typeof psFigure==="function"?psFigure(q,R):""}${q.chart&&q.chart.kind&&q.type!=="growth"&&q.type!=="chartfill"?stCard(q.chart,stId(q,R),{}):""}${q.graph&&q.type!=="plot"?plCard(q.graph,plId(q,R),{hint:q.graph.interactive===false?"":undefined,mode:"trace"}):""}</div><div class="qpr">${qMode==="split"?`<div class="qpr-lbl">${qRightLabel(q)}</div>`:""}${wkWrap(q,R,q.labview?"":typeUI(q,a,ch,R))}${q.flow||!replayable(q)?"":flowCard(q,R)}${R.mode==="study"&&!ch&&!(R.lab&&q.labview)?`<button class="shwl" data-a="show">Show the answer</button>`:""}${fb}</div></div></div></div>
<div class="qfoot"${R.lab&&q.labview?' style="display:none"':""}><div class="qfoot-in">${confH}<div class="frow">${pvB}${hint}${calcBtn(q,qz)}<button class="btn${!ready?" off":""}" id="main" data-a="main">${lbl}</button></div></div></div></div>`};
const gapW=v=>Math.max(92,Math.min(240,String(v||"").length*13+40));
function fillQ(q,a,ch,rs){const nb=q.blanks.length;return md(q.question).replace(/\{\{(\d)\}\}([.,;:!?)]*)/g,(_,k,p)=>{const i=k-1,v=a[i]||"",ok=ch&&q.blanks[i].answers.map(norm).includes(norm(v));const inp=`<input class="gap${v?" has":""}${ch?(ok?" ok":" bad"):""}" data-gap="${i}" placeholder="${k}" enterkeyhint="${i===nb-1?"done":"next"}" style="width:${gapW(v)}px" value="${esc(v)}" ${ch?"readonly":""} autocomplete="off" autocapitalize="off">`;const fix=ch&&!ok?`<span class="gfix">${esc(q.blanks[i].answers[0])}</span>`:"";return `<span class="gw">${inp}${fix}${p}</span>`})}
function typeUI(q,a,ch,R){const lock=ch?" lock":"";
 switch(q.type){
 case"single":return q.options.map((o,i)=>{let c=a===i?" sel":"";if(ch){c=i===q.correct?" ok":a===i?" bad":""}return `<button class="opt${c}${lock}${sxc(R,i)}" data-a="pick:${i}"><span class="k">${"ABCDEF"[i]}</span>${oHtml(o)}</button>`}).join("");
 case"multiple":return `<div class="note">Choose all that apply · ${q.scoring==="partial"?"+1 per right pick, −1 per wrong pick":"all or nothing"}</div>`+q.options.map((o,i)=>{const on=(a||[]).includes(i);let c=on?" sel":"";if(ch){c=q.correct.includes(i)?(on?" ok":" miss"):on?" bad":""}const sn=on?sxc(R,i):"";return `<button class="opt${c}${lock}${sn}" data-a="tog:${i}"><span class="k cb">${on||ch&&q.correct.includes(i)?kit("check",{size:20,c:"currentColor",still:!sn}):""}</span>${oHtml(o)}</button>`}).join("");
 case"truefalse":return `<div class="tf">${[[true,"True","check"],[false,"False","cross"]].map(([v,t,s])=>{let c=a===v?" sel":"";if(ch)c=v===q.correct?" ok":a===v?" bad":"";const sn=sxc(R,v);return `<button class="opt${c}${lock}${sn}" data-a="tf:${v}"><span class="k">${kit(s,{size:30,c:"currentColor",still:!sn})}</span>${t}</button>`}).join("")}</div>`;
 case"fill":return `<div class="note">Type into each gap · capital letters don't matter</div>`;
 case"short":return `<input class="inp${ch?(mark(q,a).got?" ok":" bad"):""}" id="sh" placeholder="Type your answer" value="${esc(a||"")}" ${ch?"readonly":""} autocomplete="off" autocapitalize="off">`;
 case"numeric":{const rs=ch?mark(q,a):null,full=ch&&rs.got>=rs.max,tol=q.tolerance&&q.tolerance.value?(q.tolerance.mode==="percent"?"±"+q.tolerance.value+"%":"±"+q.tolerance.value):"";
  return `<div class="nbox"><input class="nin${ch?(rs.got>0?" ok":" bad"):""}" id="nv" inputmode="decimal" enterkeyhint="done" placeholder="?" value="${esc(a.v)}" ${ch?"readonly":""}>${q.unit!=null?`<input class="nin u${ch?(full?" ok":" bad"):""}" id="nu" placeholder="unit" value="${esc(a.u)}" ${ch?"readonly":""} autocapitalize="off">`:""}</div><div class="note" style="margin-top:10px">${q.unit?"Include the unit · right number, wrong unit = half marks":"Type a number · decimals use a point"}${tol?" · within "+tol+" counts":""}</div>`}
 case"matching":return matchUI(q,a,ch,R);
 case"ordering":return `<div class="note">Drag the handle, or use the arrows</div><div id="ol">${ordHtml(q,a,ch,-1)}</div>`;
 case"labelling":return labUI(q,a,ch,R);
 case"grid":return gridUI(q,a,ch);
 case"code":return codeUI(q,a,ch,R);
 case"bugline":case"bugfix":return bugUI(q,a,ch,R);
 case"math":return mathUI(q,a,ch,R);
 case"stepline":case"stepfix":return stepUI(q,a,ch,R);
 case"flowchart":return flowUI(q,a,ch,R);
 case"er":case"uml":case"net":case"graph":return diaUI(q,a,ch,R);
 case"draw":return drawUI(q,a,ch,R);
 case"table":return tableUI(q,a,ch,R);
 case"sql":return sqlUI(q,a,ch,R);
 case"growth":return growUI(q,a,ch,R);
 case"plot":return plotUI(q,a,ch,R);
 case"chartfill":return chartfillUI(q,a,ch,R);
 case"circuit":return circuitUI(q,a,ch,R);
 case"kmap":return kmapUI(q,a,ch,R);
 case"journal":case"taccount":case"tb":case"statement":return axUI(q,a,ch,R);
 case"bits":case"subnet":case"packet":return nwUI(q,a,ch,R);
 case"acirc":return ecUI(q,a,ch,R);
 case"case":case"classify":return lwUI(q,a,ch,R);case"sim":return psUI(q,a,ch,R);
 case"timing":return timingUI(q,a,ch,R);
 case"tree":return treeUI(q,a,ch,R);
 case"venn":return vennUI(q,a,ch,R);
 case"exec":return execUI(q,a,ch,R);
 case"pseudo":return typeof pseudoUI==="function"?pseudoUI(q,a,ch,R):"";
 case"proof":return typeof proofUI==="function"?proofUI(q,a,ch,R):"";
 case"cmem":return typeof cmemUI==="function"?cmemUI(q,a,ch,R):"";
 case"assertion":return Object.keys(ASR).map(k=>{let c=a===k?" sel":"";if(ch)c=k===q.correct?" ok":a===k?" bad":"";return `<button class="opt${c}${lock}${sxc(R,k)}" data-a="as:${k}"><span class="k">${k}</span>${ASR[k]}</button>`}).join("");
 case"structured":return structUI(q,a,R)}return""}
const MC=["#5b8cff","#ff7a59","#2fb5a3","#c58bff","#ffb400","#ff6fb5"];
function matchUI(q,a,ch,R){const ui=R.ui,rev={};Object.entries(a).forEach(([l,r])=>rev[r]=+l);
 const rs=ui.rs||(ui.rs=q.right.map((_,i)=>i).sort((x,y)=>(x*5+2)%7-(y*5+2)%7));
 const L=q.left.map((t,i)=>{const p=a[i]!=null;let c=(p?" p":"")+(ui.l===i?" act":"");if(ch)c=" p "+(q.pairs.some(([l,r])=>l===i&&a[i]===r)?"ok":"bad");return `<button class="mi${c}${p?sxc(R,i):""}" style="--pc:${MC[i]}" data-a="ml:${i}"><span class="pn" style="background:${MC[i]}">${"ABCDEF"[i]}</span>${esc(t)}${p?`<span class="b">${rs.indexOf(a[i])+1}</span>`:""}</button>`}).join("");
 const Rr=rs.map((ri,pos)=>{const l=rev[ri];const p=l!=null;let c=p?" p":"";if(ch&&p)c+=q.pairs.some(([x,y])=>x===l&&y===ri)?" ok":" bad";return `<button class="mi${c}${p?sxc(R,l):""}" style="--pc:${p?MC[l]:"#d4def5"}" data-a="mr:${ri}"><span class="pn" style="background:#1c2a5e">${pos+1}</span>${esc(q.right[ri])}${p?`<span class="b">${"ABCDEF"[l]}</span>`:""}</button>`}).join("");
 return `<div class="note">Tap a term, then its match. Tap a matched term to undo.</div><div class="mt"><svg class="mln"></svg><div>${L}</div><div>${Rr}</div></div>`}
function ordHtml(q,a,ch,drag){return a.map((it,pos)=>{let c=pos===drag?" drag":"";if(ch)c=" "+(it===q.correctOrder[pos]?"ok":"bad");return `<div class="ord${c}" data-pos="${pos}" data-it="${it}"><span class="n">${pos+1}</span><span class="t">${md(q.items[it])}</span>${ch&&it!==q.correctOrder[pos]?`<span class="gfix" style="flex:none;margin:0">→ ${q.correctOrder.indexOf(it)+1}</span>`:""}${ch?"":`<span class="ar"><button data-a="up:${pos}" aria-label="Up">${gicon("keyboard_arrow_up")}</button><button data-a="dn:${pos}" aria-label="Down">${gicon("keyboard_arrow_down")}</button></span><span class="hd" data-h="${pos}">${gicon("drag_indicator")}</span>`}</div>`}).join("")}
function labUI(q,a,ch,R){const used=Object.values(a),labels=q.labels.concat(q.decoys||[]).sort((x,y)=>x.length-y.length);
 return `<div class="note">Tap a label, then tap its spot on the diagram${q.decoys&&q.decoys.length?" · one label is a decoy":""}</div><div class="card" style="padding:10px;margin-bottom:14px"><div class="dia">${imgHtml(q.image)}${q.targets.map((t,i)=>{const v=a[i];let c=v?" f"+sxc(R,i):"";if(ch&&v)c+=v===t.answer?" ok":" bad";if(R.ui.t===i)c+=" sel";return `<button class="dot${c}" style="left:${t.x}%;top:${t.y}%" data-a="dot:${i}">${v||i+1}</button>`}).join("")}</div></div><div class="tray">${labels.filter(l=>!used.includes(l)).map(l=>`<button class="lab${R.ui.l===l?" sel":""}" data-a="lab:${esc(l)}">${esc(l)}</button>`).join("")||'<span class="note" style="margin:auto">All labels placed</span>'}</div><div style="height:14px"></div>`}
/* In-place dropdown: the field stays put, the options unfold beneath it (pushing what is below down), and choosing one folds it back up with the value in the field. */
function ddHtml(k,v,choices,cls,ch){return `<div class="dd" data-dd="${esc(k)}"><button type="button" class="ddb ${cls}" data-a="ddt:${esc(k)}" aria-haspopup="listbox" aria-expanded="false"${ch?" disabled":""}><span class="ddv">${v?esc(v):"–"}</span><i class="ddc">${gicon("keyboard_arrow_down")}</i></button><div class="ddp"><div class="ddw"><div class="ddl" role="listbox">${choices.map(o=>`<button type="button" role="option" class="ddo${v===o?" on":""}" data-a="ddp:${esc(k)}:${esc(o)}">${esc(o)}</button>`).join("")}<button type="button" class="ddo clr" data-a="ddp:${esc(k)}:">Clear</button></div></div></div></div>`}
function gridUI(q,a,ch){return `<div class="gridw"><table class="g"><tr>${q.columns.map(c=>`<th>${esc(c)}</th>`).join("")}</tr>${q.rows.map((row,ri)=>`<tr>${row.map((c,ci)=>{if(c.given!=null)return `<td class="gv">${esc(c.given)}</td>`;const k=ri+","+ci,v=a[k]||"",ok=ch&&c.answer.map(norm).includes(norm(v));const cls=ch?(ok?"ok":"bad"):"";if(c.choices)return `<td>${ddHtml(k,v,c.choices,cls,ch)}${ch&&!ok?`<small>${esc(c.answer[0])}</small>`:""}</td>`;return `<td><input data-g="${k}" class="${cls}" value="${esc(v)}" ${ch?"readonly":""} inputmode="text" autocomplete="off">${ch&&!ok?`<small>${esc(c.answer[0])}</small>`:""}</td>`}).join("")}</tr>`).join("")}</table></div>`}
function structUI(q,a,R){const sh=a.show;return `<div class="note">Write your answers, then self-mark against the scheme · automatic AI marking is planned for later</div>`+q.parts.map((p,i)=>`<div class="card part"><h4><span>${esc(p.label)}</span><div style="flex:1">${md(p.question)}</div><span class="chip y" style="margin-left:6px">${p.marks}</span></h4><textarea data-st="${i}" placeholder="Your answer…" ${sh?"readonly":""}>${esc(a.x[i]||"")}</textarea>${sh?`<div class="ms">${p.markScheme.map((m,k)=>`<button class="${a.t[i][k]?"t":""}" data-a="tick:${i}:${k}"><i>${a.t[i][k]?"✓":""}</i>${esc(m)}</button>`).join("")}</div>`:""}</div>`).join("")+(sh?`<div class="note" style="text-align:center">Tap each point you made · max ${q.marks} marks · you scored ${fmt(mark(q,a).got)}</div>`:`<button class="btn w" style="width:100%;margin-bottom:8px" data-a="scheme">SHOW MARK SCHEME & SELF-MARK</button>`)}