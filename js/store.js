/* Data: subjects and quizzes are loaded from subjects-manifest.json and subjects/<Subject>/<quiz>.json */
const DATA={},IMGS={},SUBJ=[],SUBS=SUBJ;
let HIST=[];
let S={scr:"home",dash:"day",from:"home",q:"",flt:"all",subj:null,quiz:null,mode:"study",mark:"overall",run:null,tab:"home",warn:0};
const K_RES="gradis.v1.results",K_RUN="gradis.v1.run",K_STUDY="gradis.v1.study";
const PAL=[["#5b8cff","#3a5fc4"],["#2fb5a3","#1d8174"],["#ff7a59","#c4492b"],["#ffcb3d","#c98a00"],["#4cc46a","#2e8f48"],["#c58bff","#8f56d6"],["#2fa8e0","#1d79a8"],["#ff9f43","#c4701c"],["#ff6fa5","#c43d73"],["#6c7bd6","#4553a8"]];
const SV=(p)=>`<svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={check:SV('<rect x="7" y="7" width="26" height="26" rx="6"/><path d="M13 20l5 5 9-10"/>'),book:SV('<path d="M8 9a3 3 0 0 1 3-3h20v26H11a3 3 0 0 0-3 3zM8 32V9"/>'),flask:SV('<path d="M15 5h10M17 5v11L8 32a3 3 0 0 0 2.6 4.5h18.8A3 3 0 0 0 32 32L23 16V5"/>'),chip:SV('<rect x="10" y="10" width="20" height="20" rx="3"/><path d="M16 4v6M24 4v6M16 30v6M24 30v6M4 16h6M4 24h6M30 16h6M30 24h6"/>'),calc:SV('<rect x="9" y="5" width="22" height="30" rx="4"/><path d="M14 12h12M14 20h2M20 20h2M14 27h2M20 27h2"/>')};
const REQ={single:["options","correct"],multiple:["options","correct"],truefalse:["correct"],fill:["blanks"],short:["accepted"],numeric:["correct"],matching:["left","right","pairs"],ordering:["items","correctOrder"],labelling:["image","labels","targets"],grid:["columns","rows"],assertion:["assertion","reason","correct"],structured:["parts"],code:["code","blocks","answers"],bugline:["code","bugs"],bugfix:["code","bug"],flowchart:["nodes"],er:["diagram"],uml:["diagram"],net:["diagram"],graph:["diagram"],draw:["build"],table:["table"],sql:["tables","answer"],growth:["chart"],exec:["fn","tests","solution"],math:["answer"],plot:["graph"],chartfill:["chart"],circuit:["circuit"],kmap:["minterms"],journal:["entries"],bits:["mode"],acirc:["mode"],sim:["sim"],case:["text"],classify:["groups","items"],subnet:["ip"],packet:["mode"],taccount:["accounts"],tb:["balances"],statement:["rows"],timing:["timing"],tree:["tree"],venn:["sets"],stepline:["steps","bugs"],stepfix:["steps","bug","options","correct"]};
const chLabel=(n,k)=>{const s=SUBJ.find(x=>x.n===n),t=s&&s.chn[k];return t?k+" · "+t:k};
const chName=(n,k)=>{const s=SUBJ.find(x=>x.n===n);return s&&s.chn[k]||""};
const lastStudied=n=>{const h=HIST.find(x=>x.s===n);return h?dayLbl(h.ago,h.ts):null};
const sub=n=>SUBJ.find(s=>s.n===n)||{n,c:"#8a94a6",d:"#5d6678",g:(n||"?")[0].toUpperCase()};
const real=n=>!!(DATA[n]&&DATA[n].length)||!!(getSubject(n)&&getSubject(n).files.length);

async function getJSON(u){const r=await fetch(encPath(u));if(!r.ok)throw new Error(u+" ("+r.status+")");return r.json()}
function normQ(q,i,where){
  q=Object.assign({},q);q.type=q.type||"single";q.marks=Number(q.marks)||1;q.explanation=q.explanation||"";q.id=q.id||("q"+(i+1));
  if(!TYPES[q.type]){console.warn(where,"question",i+1,"unknown type",q.type);return null}
  const miss=REQ[q.type].filter(k=>q[k]==null);
  if(miss.length){console.warn(where,"question",i+1,"("+q.type+") is missing",miss.join(", "));return null}
  const bad=qcheck(q);if(bad){console.warn(where,"question",i+1,"("+q.type+")",bad);return null}
  if(q.type==="grid"&&!q.rows.some(r=>r.some(c=>c.answer))){console.warn(where,"question",i+1,"table has no blank cells");return null}
  return q}
function normQuiz(raw,name,file){
  const qz=Object.assign({title:file,description:"",difficulty:"",level:"",topic:"",timerType:"wholeQuiz",confidence:false,instructions:[]},raw);
  qz.qid=name+"/"+file;
  /* lesson pages ("teach") are kept apart from the questions and put back, in position, in Study mode */
 /* a structured question (stem + lettered parts) becomes one run item per part; each part carries the stem and shared material */
  const flat=[];(raw.questions||[]).forEach(q=>{if(q&&q.type==="structured"&&Array.isArray(q.parts)&&q.parts.length&&q.parts.every(p=>p&&p.type)){const sid=q.id||("s"+(flat.length+1)),ps=Array.isArray(q.parts)?q.parts:[];
    if(!q.question||!ps.length){S.warn++;console.warn(qz.qid,"structured question needs question and parts");return}
    ps.forEach((p,pi)=>{const lab=p.label||String.fromCharCode(97+pi);flat.push(Object.assign({},p,{id:sid+"."+lab,stem:q.question,sfig:{table:q.table,code:q.code,language:q.language,diagram:q.diagram,diagramType:q.diagramType,image:q.image},sid,pi,pn:ps.length,label:"Part ("+lab+")",calculator:p.calculator!=null?p.calculator:q.calculator,keep:q.keep,studyOnly:q.studyOnly,examOnly:q.examOnly}))})}else flat.push(q)});
  const real=[],tch=[];flat.forEach(q=>{if(q&&q.type==="teach"){const t=normTeach(q,qz.qid,tch.length);if(t){t.at=real.length+1;tch.push(t)}else S.warn++}else real.push(q)});
  const before=real.length;qz.teach=tch;
  qz.questions=real.map((q,i)=>normQ(q,i,qz.qid)).filter(Boolean);
  S.warn+=before-qz.questions.length;
  if(!qz.totalTime)qz.totalTime=qz.timerType==="perQuestion"?45:Math.max(60,qz.questions.length*60);
  return qz}
function imagePaths(o,out){if(Array.isArray(o))o.forEach(x=>imagePaths(x,out));else if(o&&typeof o==="object")for(const[k,v]of Object.entries(o)){if(k==="image"&&typeof v==="string")out.add(v);else imagePaths(v,out)}return out}
// --- Chargement paresseux des matières (v2.0.2) ---

function getSubject(subOrName) {
  if (!subOrName) return null;
  if (typeof subOrName === "object" && (subOrName.name || subOrName.n)) return subOrName;
  return SUBS.find(s => s.name === subOrName || s.n === subOrName) || null;
}

/**
 * Boot ultra-rapide : charge uniquement subjects-manifest.json (0 JSON de matière au démarrage).
 */
async function loadAll() {
  const man = await getJSON("subjects-manifest.json");
  const source = man.subjects || man;
  const list = Array.isArray(source)
    ? source.map(entry => [entry.name, entry])
    : Object.entries(source);
  SUBS.length = 0;
  Object.keys(DATA).forEach(name => delete DATA[name]);
  S.warn = 0;

  for (const [name, raw] of list) {
    const entry = Array.isArray(raw) ? { quizzes: raw } : (raw || {});
    const files = Array.isArray(entry.files) ? entry.files : (entry.quizzes || []);
    const color = entry.color || "";
    const dark = entry.dark || entry.accent || "";
    const sub = {
      name,
      n: name,
      color,
      accent: dark,
      tint: entry.tint || "",
      icon: entry.icon || "",
      desc: entry.desc || entry.description || "",
      c: color || "#8a94a6",
      d: dark || "#5d6678",
      ic: ICONS[entry.icon] || null,
      g: entry.glyph || name[0].toUpperCase(),
      book: typeof entry.book === "string"
        ? entry.book
        : (entry.book ? "subjects/" + name + "/" + entry.book : ""),
      files,
      fileCount: files.length,
      quizCount: typeof entry.quizCount === "number"
        ? entry.quizCount
        : files.filter(file => !/(?:s\d+|sum\d+)(?:\.json)?$/i.test(file)).length,
      chapterCount: typeof entry.chapterCount === "number" ? entry.chapterCount : null,
      sample: !!entry.sample,
      hidden: !!entry.hidden,
      chn: entry.chapters && typeof entry.chapters === "object" && !Array.isArray(entry.chapters) ? entry.chapters : {},
      items: [],
      quizzes: [],
      summaries: [],
      loaded: false,
      _loading: null
    };
    SUBS.push(sub);
    DATA[name] = [];
  }

  return SUBS;
}

/**
 * Charge les JSON d'une seule matière à la demande, par lots parallèles de 8, avec cache mémoire.
 */
async function loadSubject(subOrName) {
  const sub = getSubject(subOrName);
  if (!sub) return null;
  if (sub.loaded) return sub;
  if (sub._loading) return sub._loading;

  sub._loading = (async () => {
    const items = [];
    const BATCH_SIZE = 8;
    const files = sub.files || [];

    for (let i = 0; i < files.length; i += BATCH_SIZE) {
      const batch = files.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async file => {
          const stem = file.replace(/\.json$/i, "");
          const path = "subjects/" + sub.name + "/" + (/\.json$/i.test(file) ? file : file + ".json");
          try {
            const raw = await getJSON(path);
            const kind = raw.kind || (Array.isArray(raw.blocks) ? "summary" : "quiz");
            const data = kind === "summary" ? normSummary(raw, sub.name, stem) : normQuiz(raw, sub.name, stem);
            if (!data || (kind !== "summary" && !data.questions.length)) {
              S.warn++;
              return null;
            }
            return { kind, file: stem, path, data, chapter: raw.chapter || 1, order: raw.order || 0 };
          } catch (e) {
            console.warn("Could not load quiz", sub.name, stem, e.message);
            S.warn++;
            return null;
          }
        })
      );

      for (const item of results) {
        if (item) items.push(item);
      }
    }

    if (files.length > 0 && items.length === 0) {
      sub._loading = null;
      throw new Error("OFFLINE_SUBJECT_UNAVAILABLE");
    }

    const quizzes = [];
    const summaries = [];
    const pending = [];
    for (const item of items) {
      if (item.kind === "summary") {
        summaries.push(item.data);
        pending.push(item.data);
        continue;
      }
      const quiz = item.data;
      quiz.file = item.file;
      const readySummaries = pending.splice(0);
      quiz.pre = readySummaries.concat(quiz.teach || []).sort((a, b) => a.at - b.at);
      quiz.notes = quiz.chapter ? summaries.filter(summary => summary.chapter === quiz.chapter) : readySummaries.slice();
      quizzes.push(quiz);
    }
    if (pending.length) {
      S.warn += pending.length;
      console.warn(sub.name, "a summary has no quiz after it and was ignored");
    }
    sub.items = items;
    sub.quizzes = quizzes;
    sub.summaries = summaries;
    DATA[sub.name] = quizzes;
    sub.quizCount = quizzes.length;
    sub.loaded = true;
    sub._loading = null;
    return sub;
  })();

  try {
    return await sub._loading;
  } catch (e) {
    sub._loading = null;
    throw e;
  }
}

/**
 * Calcule la progression d'une matière à partir de HIST + métadonnées manifeste (sans charger les JSON).
 */
function subjectStats(sub) {
  const hist = typeof HIST !== "undefined" && Array.isArray(HIST) ? HIST : [];
  const name = sub.name || sub.n;
  const subHist = hist.filter(h => (h.sub || h.s || h.subject) === name);
  const doneFiles = new Set(subHist.map(h => h.file || h.quiz || (h.q && h.q.split("/").pop())).filter(Boolean));
  const total = sub.loaded
    ? (sub.quizzes || []).length
    : (sub.quizCount != null ? sub.quizCount : sub.fileCount);
  return {
    done: doneFiles.size,
    total,
    attempts: subHist.length
  };
}

/**
 * Version paresseuse de nextUp() : fonctionne immédiatement sur SCR.home sans que SUBS soit chargé.
 * Retourne { sub, quiz } si la matière est déjà en mémoire, ou { sub, quiz: null, lazy: true } sinon.
 */
function nextUpLazy() {
  if (!SUBS.length) return null;
  const hist = typeof HIST !== "undefined" && Array.isArray(HIST) ? HIST : [];

  let targetSub = null;
  if (hist.length) {
    const last = hist[0];
    targetSub = getSubject(last.sub || last.s || last.subject);
  }
  if (!targetSub) targetSub = SUBS[0];

  if (targetSub.loaded && targetSub.quizzes.length && typeof nextUp === "function") {
    const next = nextUp();
    if (next) {
      const nextSub = getSubject(next.s);
      if (nextSub) return { sub: nextSub, quiz: next.qz, lazy: false };
    }
  }
  if (targetSub.loaded && targetSub.quizzes.length) {
    const done = new Set(
      hist
        .filter(h => (h.sub || h.s || h.subject) === targetSub.name)
        .map(h => h.file || h.quiz || (h.q && h.q.split("/").pop()))
    );
    const nextQuiz = targetSub.quizzes.find(q => !done.has(q.file)) || targetSub.quizzes[0];
    return { sub: targetSub, quiz: nextQuiz, lazy: false };
  }

  return { sub: targetSub, quiz: null, lazy: true };
}

/* Results: saved on this device */
function hydrate(h){const d=new Date(h.ts),t=new Date();const a=Math.max(0,Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5));h.ago=a;h.d=dayLbl(a,h.ts);return h}

/* Day, week, streak and combo rules: one place, used by every screen */
const dayNum=ts=>{const d=new Date(ts);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const weekNum=ts=>Math.floor((dayNum(ts)+3)/7); /* calendar weeks, Monday first */
const inWeek=(h,off)=>weekNum(h.ts)===weekNum(Date.now())-(off||0);
let _pa=null;
/* How many days ago was the last day (before today) on which a quiz was answered? null if none */
function prevActiveAgo(){const k=HIST.length+":"+(HIST[0]&&HIST[0].id)+":"+dayNum(Date.now());if(_pa&&_pa.k===k)return _pa.v;let m=null;HIST.forEach(h=>{if(h.ago>0&&(m==null||h.ago<m))m=h.ago});_pa={k,v:m};return m}
/* Day streak: consecutive days with a quiz. lit = answered today, ice = alive but not yet today, out = lost, none = never started */
function streakInfo(){const days=[...new Set(HIST.map(h=>dayNum(h.ts)).concat(STUDY.map(e=>dayNum(e.ts))))].sort((a,b)=>a-b),t=dayNum(Date.now());
 let best=0,run=0,prev=null;days.forEach(d=>{run=prev!=null&&d-prev===1?run+1:1;if(run>best)best=run;prev=d});
 const last=days.length?days[days.length-1]:null,alive=last!=null&&t-last<=1,cur=alive?run:0;
 return{cur,best:Math.max(best,cur),state:!days.length?"none":last===t?"lit":alive?"ice":"out",today:last===t}}
/* Combo: answers in a row without a failure (wrong, partly right or blank all break it). Per quiz we keep [lead,max,end,n]:
   lead = right answers before the first failure, max = longest run inside, end = run still going at the end, n = questions. */
const COMBO_DAYS=3;
function comboOf(res){let lead=0,run=0,max=0,failed=false;res.forEach(r=>{if(r.got>=r.max){run++;if(!failed)lead++;if(run>max)max=run}else{run=0;failed=true}});return[lead,max,run,res.length]}
/* The combo across quizzes, rebuilt from results (oldest first). It ends after more than COMBO_DAYS days without answering. */
function comboInfo(){let run=0,best=0,bestTs=null,last=null;
 const up=(v,ts)=>{if(v>best){best=v;bestTs=ts}};
 HIST.slice().reverse().forEach(h=>{const c=h.cb;if(!c||!c[3])return;const[lead,mx,end,n]=c;
  if(last!=null&&dayNum(h.ts)-dayNum(last)>COMBO_DAYS)run=0;
  if(lead===n)run+=n;else{up(run+lead,h.ts);run=end}
  up(mx,h.ts);up(run,h.ts);last=h.ts});
 const gap=last==null?null:dayNum(Date.now())-dayNum(last),alive=gap!=null&&gap<=COMBO_DAYS;
 return{cur:alive?run:0,best:Math.max(best,alive?run:0),bestTs,left:alive?COMBO_DAYS-gap:0,state:last==null?"none":!alive?"out":gap>=COMBO_DAYS-1&&run>0?"fading":"live"}}
/* Study log: Study has no marks, so it is not a result. It only remembers that you studied (day streak, the "studied" tick on a quiz). Kept on this device. */
let STUDY=[];
function loadStudy(){try{STUDY=JSON.parse(localStorage.getItem(K_STUDY)||"[]").filter(e=>e&&e.ts)}catch(e){STUDY=[]}}
function studyPing(done){const R=S.run;if(!R||R.redo)return;const day=dayNum(Date.now());let e=STUDY.find(x=>x.q===R.qz.qid&&dayNum(x.ts)===day);if(!e){e={ts:Date.now(),s:S.subj,q:R.qz.qid,done:false};STUDY.push(e)}if(done)e.done=true;try{localStorage.setItem(K_STUDY,JSON.stringify(STUDY.slice(-400)))}catch(x){console.error("Could not save study activity:",x)}if(typeof syncBuddyUnlocks==="function")syncBuddyUnlocks()}
function logFocusStudy(mins) {
  const m = Math.max(1, Number(mins) || 15);
  STUDY.push({ ts: Date.now(), s: "Focus", q: "focus/" + m + "m", done: true });
  try {
    localStorage.setItem(K_STUDY, JSON.stringify(STUDY.slice(-400)));
  } catch (x) {
    console.error("Could not save focus study activity:", x);
  }
  if (typeof syncBuddyUnlocks === "function") syncBuddyUnlocks();
}
const studied=qz=>STUDY.some(e=>e.q===qz.qid&&e.done);
function saveHist(){try{localStorage.setItem(K_RES,JSON.stringify(HIST.map(({ago,d,...r})=>r)))}catch(e){}}
function loadHist(){try{const a=JSON.parse(localStorage.getItem(K_RES)||"[]");HIST=a.filter(h=>h&&h.ts&&h.p!=null).map(hydrate).sort((x,y)=>y.ts-x.ts);let fix=0;HIST.forEach(h=>{if(!h.id){h.id=legacyId(h);fix++}});if(fix)saveHist()}catch(e){HIST=[]}}
function addResult(r){r.ts=Date.now();r.id=r.ts.toString(36)+Math.random().toString(36).slice(2,6);HIST.unshift(hydrate(r));if(HIST.length>500)HIST.length=500;saveHist();if(typeof syncBuddyUnlocks==="function")syncBuddyUnlocks()}
function exportResults(){const text=JSON.stringify({app:"gradis",version:1,exported:new Date().toISOString(),results:HIST.map(({ago,d,...r})=>r)},null,2),name="gradis-results-"+new Date().toISOString().slice(0,10)+".json";
 const download=()=>{const blob=new Blob([text],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
 const P=window.Capacitor&&window.Capacitor.Plugins;
 if(isNative()&&P&&P.Filesystem&&P.Share){P.Filesystem.writeFile({path:name,data:text,directory:"CACHE",encoding:"utf8"}).then(r=>P.Share.share({title:"Gradis results",files:[r.uri]})).catch(e=>{if(!(e&&/cancel/i.test(e.message||"")))download()});return}
 download()}

/* Quiz in progress: saved so it can be resumed */
function persistRun(){const R=S.run;if(!R||S.scr!=="q"||R.redo||R.lab||R.sprint||R.mistakes||R.mixed||R.mock||R.chapfix)return;try{localStorage.setItem(K_RUN,JSON.stringify({subj:S.subj,qid:R.qz.qid,mode:R.mode,inst:!!R.inst,seed:R.seed,i:R.i,ans:R.ans,res:R.res,conf:R.conf,stu:R.stu,checked:R.checked,left:R.left,t:R.t,ts:Date.now()}))}catch(e){console.error("Could not save quiz progress:",e)}}
function clearRun(){try{localStorage.removeItem(K_RUN)}catch(e){}}
function savedRun(){try{const s=JSON.parse(localStorage.getItem(K_RUN)||"null");if(!s)return null;if(s.mode==="practice")s.mode="study";s.sub=s.subj;s.file=(s.qid||"").split("/").pop();const qz=(DATA[s.subj]||[]).find(z=>z.qid===s.qid);if(!qz)return s;s.qz=runQuiz(qz,s.mode,s.seed);if(s.i>=s.qz.questions.length)return null;return s}catch(e){return null}}
function resumeRun(){const s=savedRun();if(!s||!s.qz){toast("NOTHING TO RESUME");return scr("home")}
  S.subj=s.subj;S.from="home";S.quiz=s.qz;S.mode=s.mode;
  S.run={seed:s.seed,inst:!!s.inst,qz:s.qz,mode:s.mode,i:s.i,ans:s.ans,res:s.res||[],conf:s.conf||[],stu:s.stu||{},checked:!!s.checked,left:s.left,hint:false,ui:{},t:s.t||0};
  if(typeof buddyOnQuizStart==="function")buddyOnQuizStart({exam:s.mode==="exam"});clearInterval(S.tm);S.tm=setInterval(tick,1000);scr("q")}

/* ---------- Unified Mastery Engine & Mistake Frequency Tracker (v2.3.0) ---------- */
const K_MISTAKES = "gradis.v1.mistakes"; // Legacy v2.2.1 key (migrated read-only on first boot)
const K_MASTERY = "gradis.v1.mastery";
let _MASTERY = null;

function mistakeKey(qid, id) {
  return String(qid || "") + "::" + String(id || "");
}
const masteryKey = mistakeKey;

function loadMastery() {
  if (_MASTERY !== null) return _MASTERY;
  let map = {};
  try {
    const rawStr = localStorage.getItem(K_MASTERY);
    if (rawStr) {
      const parsed = JSON.parse(rawStr);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        map = parsed;
      }
    } else {
      /* One-time lossless migration from legacy v2.2.1 gradis.v1.mistakes */
      const legacy = JSON.parse(localStorage.getItem(K_MISTAKES) || "[]");
      if (Array.isArray(legacy) && legacy.length) {
        const boxToScore = { 1: 10, 2: 35, 3: 55 };
        legacy.forEach(m => {
          if (!m || !m.key || !m.sub || !m.qid || !m.id) return;
          const b = Number(m.box) || 1;
          const misses = Math.max(1, Number(m.misses) || 1);
          map[m.key] = {
            sub: m.sub,
            qid: m.qid,
            f: m.file || (String(m.qid).split("/").pop() || ""),
            id: m.id,
            a: misses + Math.max(0, b - 1),
            p: Math.max(0, b - 1),
            m: misses,
            ms: b === 1 ? 1 : 0,
            s: boxToScore[b] || 10,
            t: Number(m.lastFix) || Number(m.lastMiss) || Date.now()
          };
        });
        try {
          localStorage.setItem(K_MASTERY, JSON.stringify(map));
        } catch (e) {
          console.warn("Could not save migrated Gradis Mastery store:", e);
        }
      }
    }
  } catch (e) {
    console.warn("Could not read Gradis Mastery store:", e);
    map = {};
  }
  _MASTERY = map;
  return _MASTERY;
}

function saveMastery() {
  try {
    localStorage.setItem(K_MASTERY, JSON.stringify(_MASTERY || {}));
  } catch (e) {
    console.error("Could not save Gradis Mastery store:", e);
  }
}

function masteryGet(qid, id) {
  const map = loadMastery();
  return map[masteryKey(qid, id)] || null;
}

/**
 * Dynamic effective mastery with gentle forgetting decay after 7 inactive days.
 * Never artificially boosts low scores (<= 40) upward.
 */
function masteryEffective(entry, now) {
  if (!entry) return 0;
  const s = Math.max(0, Math.min(100, Number(entry.s) || 0));
  if (s <= 40) return s;
  const days = Math.max(0, ((now || Date.now()) - (Number(entry.t) || 0)) / 864e5);
  const decay = Math.max(0, days - 7) * 1.5;
  return Math.max(40, s - decay);
}

/**
 * Classifies a question into: "new" | "weak" (Don't Know) | "known" | "mastered".
 */
function masteryBucket(entry, now) {
  if (!entry || !(Number(entry.a) > 0)) return "new";
  const eff = masteryEffective(entry, now);
  if (eff < 65) return "weak";
  if (eff < 90) return "known";
  return "mastered";
}

function isStubbornMistake(entry, now) {
  return !!entry && (Number(entry.m) || 0) >= 3 && masteryEffective(entry, now) < 65;
}

/**
 * Records an attempt and updates mastery using:
 *   - 30-minute anti-cramming zero floor + 12-hour full-credit spacing ramp
 *   - Mistake-history drag D(m) = max(0.60, 1 - 0.08 * m)
 *   - Lighter base gain for self-rated Flashcards (22) vs graded Quizzes/Drills (35)
 * Returns "logged" | "upgraded" | "mastered" | "refreshed" | null.
 */
function masteryRecord(subjName, qz, q, isCorrect, opts) {
  if (!subjName || !qz || !q || !q.id) return null;
  if (typeof isPage === "function" && isPage(q)) return null;
  const source = (opts && opts.source) || "quiz";
  const isFlash = source === "flash";
  const map = loadMastery();
  const qid = qz.qid || (subjName + "/" + (qz.file || ""));
  const file = qz.file || (qid.split("/").pop() || "");
  const key = masteryKey(qid, q.id);
  const now = Date.now();

  let entry = map[key];
  if (!entry) {
    entry = { sub: subjName, qid, f: file, id: q.id, a: 0, p: 0, m: 0, ms: 0, s: 0, t: 0 };
    map[key] = entry;
  }

  const prevS = Number(entry.s) || 0;
  const prevEff = entry.a > 0 ? masteryEffective(entry, now) : 0;
  const dtHours = entry.a > 0 ? Math.max(0, (now - (Number(entry.t) || 0)) / 36e5) : 999;

  if (isCorrect) {
    const base = isFlash ? 22 : 35;
    const cap = isFlash ? 20 : 25;
    const ack = isFlash ? 6 : 10;
    const drag = Math.max(0.60, 1 - 0.08 * (Number(entry.m) || 0));

    let delta = 0;
    if (entry.a === 0) {
      delta = Math.round(base * drag);
    } else if (dtHours < 0.5) {
      /* 30-min anti-cramming floor (only tiny immediate-fix ack if score < cap) */
      delta = prevS < cap ? Math.min(ack, cap - prevS) : 0;
    } else {
      const spacing = Math.min(1, dtHours / 12);
      delta = Math.round(base * spacing * drag);
    }

    entry.s = Math.min(100, prevS + delta);
    entry.a = (Number(entry.a) || 0) + 1;
    entry.p = (Number(entry.p) || 0) + 1;
    entry.ms = 0;
    entry.t = now;
    saveMastery();

    if ((entry.m > 0 && prevEff < 65 && entry.s >= 65) || (prevEff < 90 && entry.s >= 90)) {
      return "mastered";
    }
    return delta > 0 ? "upgraded" : "refreshed";
  }

  /* Wrong answer */
  entry.s = isFlash
    ? Math.max(0, Math.floor(0.55 * prevS) - 12)
    : Math.max(0, Math.floor(0.50 * prevS) - 15);
  entry.a = (Number(entry.a) || 0) + 1;
  entry.m = (Number(entry.m) || 0) + 1;
  entry.ms = (Number(entry.ms) || 0) + 1;
  entry.t = now;
  saveMastery();
  return "logged";
}

/* Backwards-compatible Mistake Vault wrappers powered by gradis.v1.mastery */
function mistakeRecord(subjName, qz, q, isCorrect, opts) {
  return masteryRecord(subjName, qz, q, isCorrect, opts);
}

function mistakePrune(key) {
  const map = loadMastery();
  if (map[key]) {
    delete map[key];
    saveMastery();
  }
}

function allMistakes(subjName) {
  const now = Date.now();
  const map = loadMastery();
  const out = [];
  Object.keys(map).forEach(key => {
    const e = map[key];
    if (!e || !e.qid || String(e.qid).startsWith("sum/")) return;
    if (subjName && e.sub !== subjName) return;
    const eff = masteryEffective(e, now);
    if ((Number(e.m) || 0) > 0 && eff < 65) {
      out.push({
        key,
        sub: e.sub,
        qid: e.qid,
        file: e.f || (String(e.qid).split("/").pop() || ""),
        id: e.id,
        box: eff < 25 ? 1 : eff < 45 ? 2 : 3,
        misses: Number(e.m) || 1,
        streakMiss: Number(e.ms) || 0,
        mastery: Math.round(eff),
        stubborn: (Number(e.m) || 0) >= 3,
        lastMiss: Number(e.t) || 0,
        s: Number(e.s) || 0,
        t: Number(e.t) || 0
      });
    }
  });
  return out;
}

function dueMistakes(subjName) {
  const now = Date.now();
  return allMistakes(subjName)
    .filter(item => {
      if (item.streakMiss > 0) return true; // Fresh miss is always immediately due
      const waitHrs = item.s < 25 ? 0 : item.s < 45 ? 12 : 24;
      return (now - item.t) >= waitHrs * 36e5;
    })
    .sort((a, b) => (a.mastery - b.mastery) || (b.misses - a.misses) || (a.t - b.t));
}

/* ---------- Active Momentum Tracker for Fast Drills (v2.3.0) ---------- */
const K_MOMENTUM = "gradis.v1.momentum";
const MOM_IDLE_RESET_MS = 15 * 60 * 1000; // Reset after 15 mins of inactivity

function _loadMomentumRaw() {
  try {
    const raw = JSON.parse(localStorage.getItem(K_MOMENTUM) || "null");
    if (raw && typeof raw === "object") {
      return {
        activeMs: Number(raw.activeMs) || 0,
        drills: Number(raw.drills) || 0,
        tier: Math.max(1, Math.min(3, Number(raw.tier) || 1)),
        lastAcc: raw.lastAcc != null ? Number(raw.lastAcc) : 1,
        lastActive: Number(raw.lastActive) || 0
      };
    }
  } catch (e) {
    console.warn("Could not read Gradis Momentum:", e);
  }
  return { activeMs: 0, drills: 0, tier: 1, lastAcc: 1, lastActive: 0 };
}

function _saveMomentum(m) {
  try {
    localStorage.setItem(K_MOMENTUM, JSON.stringify(m));
  } catch (e) {
    console.error("Could not save Gradis Momentum:", e);
  }
}

/**
 * Logs active study/answering engagement (capped at 45s per interaction so idle time never inflates momentum).
 */
function momentumPingAnswer() {
  const now = Date.now();
  let m = _loadMomentumRaw();
  if (!m.lastActive || (now - m.lastActive) > MOM_IDLE_RESET_MS) {
    m = { activeMs: 15000, drills: 0, tier: 1, lastAcc: 1, lastActive: now };
  } else {
    const dt = Math.min(45000, Math.max(3000, now - m.lastActive));
    m.activeMs += dt;
    m.lastActive = now;
  }
  const desired = (m.drills >= 3 || m.activeMs >= 15 * 60 * 1000) ? 3
    : (m.drills >= 1 || m.activeMs >= 6 * 60 * 1000) ? 2 : 1;
  if (desired > m.tier && m.lastAcc >= 0.5) m.tier = desired;
  _saveMomentum(m);
  return m;
}

/**
 * Updates momentum when a Fast Drill, Mistake Fixer, Mixed Drill, or Flashcard deck finishes.
 * Frustration safety valve: never increases drill size if accuracy on this drill was < 50%.
 */
function momentumCompleteDrill(ok, total) {
  const now = Date.now();
  let m = _loadMomentumRaw();
  if (!m.lastActive || (now - m.lastActive) > MOM_IDLE_RESET_MS) {
    m = { activeMs: 0, drills: 0, tier: 1, lastAcc: 1, lastActive: now };
  }
  const acc = total > 0 ? (ok / total) : 0;
  m.drills = (Number(m.drills) || 0) + 1;
  m.activeMs += Math.min(180000, Math.max(30000, (total || 4) * 15000));
  m.lastAcc = acc;
  m.lastActive = now;

  const desired = (m.drills >= 3 || m.activeMs >= 15 * 60 * 1000) ? 3
    : (m.drills >= 1 || m.activeMs >= 6 * 60 * 1000) ? 2 : 1;
  if (desired > m.tier) {
    if (acc >= 0.5) m.tier = desired;
  } else {
    m.tier = desired;
  }
  _saveMomentum(m);
  return momentumInfo();
}

function momentumInfo() {
  const now = Date.now();
  const m = _loadMomentumRaw();
  if (!m.lastActive || (now - m.lastActive) > MOM_IDLE_RESET_MS) {
    return { tier: 1, size: 4, label: "Warm-up", drills: 0, activeMins: 0 };
  }
  const tier = Math.max(1, Math.min(3, m.tier));
  const sizes = { 1: 4, 2: 6, 3: 8 };
  const labels = { 1: "Warm-up", 2: "In Flow", 3: "Peak Flow" };
  return {
    tier,
    size: sizes[tier],
    label: labels[tier],
    drills: m.drills,
    activeMins: Math.round(m.activeMs / 60000)
  };
}

/* ---------- Exam Countdown & Daily Rhythm (v2.2.2) ---------- */
const K_GOAL = "gradis.v1.goal";

function loadGoal() {
  try {
    const raw = JSON.parse(localStorage.getItem(K_GOAL) || "null");
    if (raw && typeof raw === "object" && raw.date) {
      return {
        name: String(raw.name || "Target Exam").slice(0, 48),
        date: String(raw.date),
        daily: Math.max(1, Math.min(5, Number(raw.daily) || 1))
      };
    }
  } catch (e) {
    console.warn("Could not read Gradis Exam Goal:", e);
  }
  return null;
}

function saveGoal(goal) {
  try {
    if (!goal || !goal.date) {
      localStorage.removeItem(K_GOAL);
    } else {
      localStorage.setItem(K_GOAL, JSON.stringify({
        name: String(goal.name || "Target Exam").trim().slice(0, 48) || "Target Exam",
        date: String(goal.date),
        daily: Math.max(1, Math.min(5, Number(goal.daily) || 1))
      }));
    }
  } catch (e) {
    console.error("Could not save Gradis Exam Goal:", e);
  }
}

function clearGoal() {
  saveGoal(null);
}

function goalDaysLeft(goal) {
  if (!goal || !goal.date) return null;
  const parts = String(goal.date).split("-").map(Number);
  if (parts.length !== 3 || parts.some(n => !isFinite(n))) return null;
  const targetUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((targetUtc - todayUtc) / 864e5);
}

function todaySessionsCount() {
  const today = dayNum(Date.now());
  const examToday = (typeof HIST !== "undefined" && Array.isArray(HIST))
    ? HIST.filter(h => dayNum(h.ts) === today).length
    : 0;
  const studyToday = (typeof STUDY !== "undefined" && Array.isArray(STUDY))
    ? STUDY.filter(e => e && e.done && dayNum(e.ts) === today).length
    : 0;
  return examToday + studyToday;
}

/* ---------- Topic Mastery Heatmap & Smart "Today's Plan" (v2.3.2) ---------- */

/**
 * Computes mastery status for one chapter (array of quiz objects) by combining
 * per-question Mastery Engine entries (gradis.v1.mastery) with legacy HIST scores.
 * Returns { total, seen, mastered, known, weak, due, stubborn, score, coverage, status }.
 */
function chapterMasteryStats(subName, quizzes) {
  const now = Date.now();
  const list = Array.isArray(quizzes) ? quizzes : [];
  let total = 0, seen = 0, mastered = 0, known = 0, weak = 0, due = 0, stubborn = 0, effSum = 0;

  list.forEach(qz => {
    (qz.questions || []).forEach(q => {
      if (typeof isPage === "function" && isPage(q)) return;
      total++;
      const entry = typeof masteryGet === "function" ? masteryGet(qz.qid, q.id) : null;
      if (!entry || !(Number(entry.a) > 0)) return;
      seen++;
      const eff = typeof masteryEffective === "function" ? masteryEffective(entry, now) : (Number(entry.s) || 0);
      effSum += eff;
      const bkt = typeof masteryBucket === "function" ? masteryBucket(entry, now) : "weak";
      if (bkt === "mastered") mastered++;
      else if (bkt === "known") known++;
      else weak++;

      if (typeof isStubbornMistake === "function" && isStubbornMistake(entry, now)) stubborn++;

      if ((Number(entry.m) || 0) > 0 && eff < 65) {
        const waitHrs = (Number(entry.ms) || 0) > 0 ? 0 : (Number(entry.s) || 0) < 25 ? 0 : (Number(entry.s) || 0) < 45 ? 12 : 24;
        if ((now - (Number(entry.t) || 0)) >= waitHrs * 36e5) due++;
      }
    });
  });

  /* Fallback to HIST best quiz scores if chapter was studied before v2.3.0 mastery tracking */
  const histScores = list
    .map(qz => {
      const hs = (typeof HIST !== "undefined" ? HIST : []).filter(h => h.q === qz.qid);
      return hs.length ? Math.max(...hs.map(h => h.p)) : null;
    })
    .filter(v => v != null);

  if (seen === 0 && !histScores.length) {
    return { total, seen: 0, mastered: 0, known: 0, weak: 0, due: 0, stubborn: 0, score: null, coverage: 0, status: "unseen" };
  }

  const score = seen > 0
    ? Math.round(effSum / seen)
    : Math.round(histScores.reduce((a, b) => a + b, 0) / histScores.length);
  const coverage = total > 0
    ? (seen > 0 ? seen / total : histScores.length / Math.max(1, list.length))
    : 0;

  let status = "solid";
  if (score < 55 || stubborn > 0 || due >= 2) {
    status = "shaky";
  } else if (score >= 85 && coverage >= 0.4 && due === 0) {
    status = "mastered";
  }

  return { total, seen, mastered, known, weak, due, stubborn, score, coverage, status };
}

/**
 * Returns chapter-by-chapter mastery rows for a loaded subject.
 * Returns null if the subject is not loaded or has fewer than 2 chapters.
 */
function subjectHeatmapData(subName) {
  const qs = (typeof DATA !== "undefined" && DATA[subName]) || [];
  if (!qs.length || typeof quizGroups !== "function") return null;
  const gs = quizGroups(qs);
  if (gs.length < 2 || !gs.every(g => g.k)) return null;

  const chapters = gs.map((g, gi) => {
    const st = chapterMasteryStats(subName, g.items.map(x => x.qz));
    const m = /^Chapter\s+(\d+)$/i.exec(g.k);
    const short = m ? ("Ch " + m[1]) : (g.k.length > 10 ? g.k.slice(0, 9) + "…" : g.k);
    return Object.assign({ gi, key: g.k, short, quizCount: g.items.length }, st);
  });

  const started = chapters.filter(c => c.status !== "unseen");
  const readiness = started.length
    ? Math.round(started.reduce((a, c) => a + (c.score || 0), 0) / chapters.length)
    : 0;
  const weakest = started
    .slice()
    .sort((a, b) => (a.score - b.score) || (b.due - a.due) || (b.stubborn - a.stubborn))[0] || null;

  return { sub: subName, chapters, readiness, weakest, startedCount: started.length };
}

/**
 * Computes the Smart 3-Step "Today's Plan" directly from live offline state
 * (HIST, STUDY, dueMistakes, momentumInfo, loadGoal) with zero extra storage keys.
 */
function todayPlanInfo() {
  const hist = (typeof HIST !== "undefined" && Array.isArray(HIST)) ? HIST : [];
  const study = (typeof STUDY !== "undefined" && Array.isArray(STUDY)) ? STUDY : [];
  const dueAll = typeof dueMistakes === "function" ? dueMistakes() : [];
  const goal = typeof loadGoal === "function" ? loadGoal() : null;

  if (!hist.length && !dueAll.length && !goal) return null;

  const today = dayNum(Date.now());
  const todayExams = hist.filter(h => dayNum(h.ts) === today);
  const todayStudy = study.filter(e => e && e.done && dayNum(e.ts) === today);

  /* Pick focus subject: due mistake subject -> nextUp subject -> latest HIST -> first real subject */
  const nu = typeof nextUpLazy === "function" ? nextUpLazy() : null;
  const focusSub = (dueAll[0] && dueAll[0].sub)
    || (nu && nu.sub && (nu.sub.name || nu.sub.n))
    || (hist[0] && hist[0].s)
    || (Array.isArray(SUBJ) && SUBJ.find(x => !x.hidden && !x.sample && x.files && x.files.length) || {}).n
    || "";

  /* Step 1: Clear due mistakes OR 60s Flashcard warm-up */
  const didRecallToday = todayStudy.some(e => {
    const q = String(e.q || "");
    return q.startsWith("mistakes/") || q.startsWith("flash/") || q.startsWith("chapterfix/");
  });
  let step1;
  if (dueAll.length > 0) {
    step1 = {
      done: false,
      title: `Clear ${dueAll.length} due mistake${dueAll.length > 1 ? "s" : ""}`,
      sub: "Spaced review · Mistake Vault",
      act: "mistakes",
      cta: "FIX ›"
    };
  } else if (didRecallToday || todayExams.length > 0) {
    step1 = {
      done: true,
      title: "Mistake vault clear",
      sub: "Zero due mistakes today",
      act: focusSub ? `flash:${focusSub}` : "tab:subjects",
      cta: "DONE"
    };
  } else {
    step1 = {
      done: false,
      title: "60s Flashcards recall",
      sub: focusSub ? `${focusSub} · 10 smart cards` : "Quick active recall",
      act: focusSub ? `flash:${focusSub}` : "tab:subjects",
      cta: "FLIP ›"
    };
  }

  /* Step 2: Momentum-scaled Fast Drill / Mixed / Focus session */
  const didDrillToday = todayStudy.some(e => {
    const q = String(e.q || "");
    return q.startsWith("sprint/") || q.startsWith("mixed/") || q.startsWith("focus/");
  });
  const mom = typeof momentumInfo === "function" ? momentumInfo() : { size: 4, label: "Warm-up" };
  const step2 = {
    done: didDrillToday,
    title: didDrillToday ? "Daily rhythm drill done" : `${mom.size}-Q ${mom.label} Drill`,
    sub: didDrillToday ? "Momentum active · keep rolling" : (focusSub ? `Adaptive mix · ${focusSub}` : "Adaptive warm-up"),
    act: "sprint",
    cta: didDrillToday ? "AGAIN" : "GO ›"
  };

  /* Step 3: Strengthen weakest quiz or advance next chapter */
  const didTargetToday = todayExams.length > 0 || todayStudy.some(e => {
    const q = String(e.q || "");
    return q && !q.startsWith("sprint/") && !q.startsWith("mistakes/") && !q.startsWith("flash/") && !q.startsWith("focus/");
  });

  let weakTarget = null;
  if (hist.length) {
    const bySub = {};
    hist.forEach(h => {
      const name = h.s;
      if (name && typeof real === "function" && real(name)) (bySub[name] = bySub[name] || []).push(h);
    });
    const weakSub = Object.keys(bySub)
      .map(name => ({ name, avg: bySub[name].reduce((a, h) => a + h.p, 0) / bySub[name].length }))
      .sort((a, b) => a.avg - b.avg)[0];
    if (weakSub) {
      const w = bySub[weakSub.name].slice().sort((a, b) => a.p - b.p)[0];
      if (w && w.p < 80) {
        const file = (w.q && w.q.split("/").pop()) || "";
        weakTarget = { sub: weakSub.name, title: w.t || "Weakest quiz", p: w.p, file };
      }
    }
  }

  let step3;
  if (weakTarget) {
    step3 = {
      done: didTargetToday,
      title: didTargetToday ? "Target topic practised" : `Boost ${weakTarget.sub}`,
      sub: didTargetToday ? "Solid exam prep today" : `${weakTarget.title} · best ${weakTarget.p}%`,
      act: `weak:${encodeURIComponent(weakTarget.sub)}:${encodeURIComponent(weakTarget.file)}`,
      cta: didTargetToday ? "DONE" : "RETRY ›"
    };
  } else {
    step3 = {
      done: didTargetToday,
      title: didTargetToday ? "Chapter progress logged" : (focusSub ? `Next quiz in ${focusSub}` : "Take a chapter quiz"),
      sub: didTargetToday ? "Great consistency today" : "Keep advancing your chapters",
      act: nu ? "continue" : "tab:subjects",
      cta: didTargetToday ? "DONE" : "GO ›"
    };
  }

  const steps = [step1, step2, step3];
  const doneCount = steps.filter(s => s.done).length;
  const daysLeft = goal && typeof goalDaysLeft === "function" ? goalDaysLeft(goal) : null;
  const meta = (goal && daysLeft != null && daysLeft >= 0)
    ? `${doneCount}/3 DONE · ${daysLeft === 0 ? "EXAM DAY" : daysLeft + "D LEFT"}`
    : `${doneCount}/3 DONE`;

  return { steps, doneCount, total: 3, allDone: doneCount === 3, meta };
}
