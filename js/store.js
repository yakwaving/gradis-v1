/* Data: subjects and quizzes are loaded from subjects-manifest.json and subjects/<Subject>/<quiz>.json */
const DATA={},IMGS={},SUBJ=[],SUBS=SUBJ,ALL_SUBS=[],ARCHIVED_SUBS=[];
let HIST=[];
let S={scr:"home",dash:"day",from:"home",q:"",flt:"all",subj:null,quiz:null,mode:"exam",mark:"overall",run:null,tab:"home",warn:0,chTab:{}};
const K_RES="gradis.v1.results",K_RUN="gradis.v1.run",K_STUDY="gradis.v1.study",K_LESSONS="gradis.v1.lessons",K_SHOW_ARCH="gradis.v1.showArchived";
const PAL=[["#5b8cff","#3a5fc4"],["#2fb5a3","#1d8174"],["#ff7a59","#c4492b"],["#ffcb3d","#c98a00"],["#4cc46a","#2e8f48"],["#c58bff","#8f56d6"],["#2fa8e0","#1d79a8"],["#ff9f43","#c4701c"],["#ff6fa5","#c43d73"],["#6c7bd6","#4553a8"]];
const SV=(p)=>`<svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS={check:SV('<rect x="7" y="7" width="26" height="26" rx="6"/><path d="M13 20l5 5 9-10"/>'),book:SV('<path d="M8 9a3 3 0 0 1 3-3h20v26H11a3 3 0 0 0-3 3zM8 32V9"/>'),flask:SV('<path d="M15 5h10M17 5v11L8 32a3 3 0 0 0 2.6 4.5h18.8A3 3 0 0 0 32 32L23 16V5"/>'),chip:SV('<rect x="10" y="10" width="20" height="20" rx="3"/><path d="M16 4v6M24 4v6M16 30v6M24 30v6M4 16h6M4 24h6M30 16h6M30 24h6"/>'),calc:SV('<rect x="9" y="5" width="22" height="30" rx="4"/><path d="M14 12h12M14 20h2M20 20h2M14 27h2M20 27h2"/>')};
const REQ={single:["options","correct"],multiple:["options","correct"],truefalse:["correct"],fill:["blanks"],short:["accepted"],numeric:["correct"],matching:["left","right","pairs"],ordering:["items","correctOrder"],labelling:["image","labels","targets"],grid:["columns","rows"],assertion:["assertion","reason","correct"],structured:["parts"],code:["code","blocks","answers"],bugline:["code","bugs"],bugfix:["code","bug"],flowchart:["nodes"],er:["diagram"],uml:["diagram"],net:["diagram"],graph:["diagram"],draw:["build"],table:["table"],sql:["tables","answer"],growth:["chart"],exec:["fn","tests","solution"],pseudo:["tests"],proof:["mode"],cmem:["code"],math:["answer"],plot:["graph"],chartfill:["chart"],circuit:["circuit"],kmap:["minterms"],journal:["entries"],bits:["mode"],acirc:["mode"],sim:["sim"],case:["text"],classify:["groups","items"],subnet:["ip"],packet:["mode"],taccount:["accounts"],tb:["balances"],statement:["rows"],timing:["timing"],tree:["tree"],venn:["sets"],stepline:["steps","bugs"],stepfix:["steps","bug","options","correct"]};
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
  const qz=Object.assign({title:file,description:"",difficulty:"",level:"",topic:"",kind:"quiz",duration:"",tags:[],prerequisites:[],timerType:"wholeQuiz",confidence:false,instructions:[]},raw);
  qz.kind=raw&&raw.kind==="lesson"?"lesson":"quiz";
  qz.qid=name+"/"+file;
  /* lesson pages ("teach") are kept apart from the questions and put back, in position, in Study mode */
 /* a structured question (stem + lettered parts) becomes one run item per part; each part carries the stem and shared material */
  const flat=[];(raw.questions||[]).forEach(q=>{if(q&&q.type==="structured"&&Array.isArray(q.parts)&&q.parts.length&&q.parts.every(p=>p&&p.type)){const sid=q.id||("s"+(flat.length+1)),ps=Array.isArray(q.parts)?q.parts:[];
    if(!q.question||!ps.length){S.warn++;console.warn(qz.qid,"structured question needs question and parts");return}
    ps.forEach((p,pi)=>{const lab=p.label||String.fromCharCode(97+pi);flat.push(Object.assign({},p,{id:sid+"."+lab,stem:q.question,sfig:{table:q.table,code:q.code,language:q.language,diagram:q.diagram,diagramType:q.diagramType,image:q.image},sid,pi,pn:ps.length,label:"Part ("+lab+")",calculator:p.calculator!=null?p.calculator:q.calculator,keep:q.keep,studyOnly:q.studyOnly,examOnly:q.examOnly}))})}else flat.push(q)});
  const real=[],tch=[];flat.forEach(q=>{if(q&&q.type==="teach"){const t=normTeach(q,qz.qid,tch.length,qz.title);if(t){t.at=real.length+1;tch.push(t)}else S.warn++}else real.push(q)});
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
  return SUBS.find(s => s.name === subOrName || s.n === subOrName)
    || ALL_SUBS.find(s => s.name === subOrName || s.n === subOrName)
    || null;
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
  ALL_SUBS.length = 0;
  ARCHIVED_SUBS.length = 0;
  SUBS.length = 0;
  Object.keys(DATA).forEach(name => delete DATA[name]);
  S.warn = 0;

  const activeSet = Array.isArray(man.active) ? new Set(man.active.map(x => String(x).toLowerCase())) : null;

  for (const [name, raw] of list) {
    const entry = Array.isArray(raw) ? { quizzes: raw } : (raw || {});
    const files = Array.isArray(entry.files) ? entry.files : (entry.quizzes || []);
    const color = entry.color || "";
    const dark = entry.dark || entry.accent || "";
    const isArch = entry.archived === true || (activeSet !== null && entry.archived !== false && !activeSet.has(name.toLowerCase()));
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
      archived: isArch,
      prerequisites: Array.isArray(entry.prerequisites) ? entry.prerequisites : [],
      chapterPrereqs: entry.chapterPrereqs && typeof entry.chapterPrereqs === "object" && !Array.isArray(entry.chapterPrereqs) ? entry.chapterPrereqs : {},
      chn: entry.chapters && typeof entry.chapters === "object" && !Array.isArray(entry.chapters) ? entry.chapters : {},
      items: [],
      quizzes: [],
      summaries: [],
      loaded: false,
      _loading: null
    };
    ALL_SUBS.push(sub);
    DATA[name] = [];
  }

  rebuildActiveSubs();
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
            if (!data || (kind !== "summary" && !data.questions.length && !(data.kind === "lesson" && data.teach && data.teach.length))) {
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
  const validFiles = Array.isArray(sub.files) && sub.files.length
    ? new Set(sub.files.map(f => String(f).replace(/\.json$/i, "")))
    : null;
  const keep = stem => !validFiles || validFiles.has(String(stem).replace(/\.json$/i, ""));
  const subHist = hist.filter(h => {
    if ((h.sub || h.s || h.subject) !== name) return false;
    const stem = h.file || h.quiz || (h.q && h.q.split("/").pop());
    return !stem || keep(stem);
  });
  const doneFiles = new Set(
    subHist.map(h => h.file || h.quiz || (h.q && h.q.split("/").pop())).filter(s => s && keep(s))
  );
  if (typeof loadLessons === "function") {
    const lmap = loadLessons();
    Object.keys(lmap).forEach(qid => {
      const rec = lmap[qid];
      if ((rec && rec.s === name) || qid.startsWith(name + "/")) {
        const stem = qid.split("/").pop();
        if (stem && keep(stem)) doneFiles.add(stem);
      }
    });
  }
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
function studyPing(done){const R=S.run;if(!R||R.redo)return;const day=dayNum(Date.now());let e=STUDY.find(x=>x.q===R.qz.qid&&dayNum(x.ts)===day);if(!e){e={ts:Date.now(),s:S.subj,q:R.qz.qid,done:false};STUDY.push(e)}if(done)e.done=true;try{localStorage.setItem(K_STUDY,JSON.stringify(STUDY.slice(-400)))}catch(x){console.error("Could not save study activity:",x)}if(typeof syncBuddyUnlocks==="function")syncBuddyUnlocks({notify:true})}
function logFocusStudy(mins, subjName) {
  const m = Math.max(1, Number(mins) || 15);
  const tag = String(subjName || "").trim() || "Focus";
  STUDY.push({ ts: Date.now(), s: tag, q: "focus/" + m + "m", done: true });
  try {
    localStorage.setItem(K_STUDY, JSON.stringify(STUDY.slice(-400)));
  } catch (x) {
    console.error("Could not save focus study activity:", x);
  }
  if (typeof syncBuddyUnlocks === "function") syncBuddyUnlocks({notify:true});
}
const studied=qz=>STUDY.some(e=>e.q===qz.qid&&e.done);
function saveHist(){try{localStorage.setItem(K_RES,JSON.stringify(HIST.map(({ago,d,...r})=>r)))}catch(e){}}
function loadHist(){try{const a=JSON.parse(localStorage.getItem(K_RES)||"[]");HIST=a.filter(h=>h&&h.ts&&h.p!=null).map(hydrate).sort((x,y)=>y.ts-x.ts);let fix=0;HIST.forEach(h=>{if(!h.id){h.id=legacyId(h);fix++}});if(fix)saveHist()}catch(e){HIST=[]}}
function addResult(r){r.ts=Date.now();r.id=r.ts.toString(36)+Math.random().toString(36).slice(2,6);HIST.unshift(hydrate(r));if(HIST.length>500)HIST.length=500;saveHist();if(typeof syncBuddyUnlocks==="function")syncBuddyUnlocks({notify:true})}
function exportResults(){const text=JSON.stringify({app:"gradis",version:1,exported:new Date().toISOString(),results:HIST.map(({ago,d,...r})=>r)},null,2),name="gradis-results-"+new Date().toISOString().slice(0,10)+".json";
 const download=()=>{const blob=new Blob([text],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
 const P=window.Capacitor&&window.Capacitor.Plugins;
 if(isNative()&&P&&P.Filesystem&&P.Share){P.Filesystem.writeFile({path:name,data:text,directory:"CACHE",encoding:"utf8"}).then(r=>P.Share.share({title:"Gradis results",files:[r.uri]})).catch(e=>{if(!(e&&/cancel/i.test(e.message||"")))download()});return}
 download()}

/* Quiz in progress: saved so it can be resumed */
function persistRun(){const R=S.run;if(!R||S.scr!=="q"||R.redo||R.lab||R.sprint||R.mistakes||R.mixed||R.mock||R.chapfix)return;try{localStorage.setItem(K_RUN,JSON.stringify({subj:S.subj,qid:R.qz.qid,mode:R.mode,inst:!!R.inst,seed:R.seed,i:R.i,ans:R.ans,res:R.res,conf:R.conf,stu:R.stu,checked:R.checked,left:R.left,t:R.t,flags:R.flags||{},qTime:R.qTime||[],ts:Date.now()}))}catch(e){console.error("Could not save quiz progress:",e)}}
function clearRun(){try{localStorage.removeItem(K_RUN)}catch(e){}}
function savedRun(){try{const s=JSON.parse(localStorage.getItem(K_RUN)||"null");if(!s)return null;if(s.mode==="practice")s.mode="study";s.sub=s.subj;s.file=(s.qid||"").split("/").pop();const qz=(DATA[s.subj]||[]).find(z=>z.qid===s.qid);if(!qz)return s;s.qz=runQuiz(qz,s.mode,s.seed);if(s.i>=s.qz.questions.length)return null;return s}catch(e){return null}}
function resumeRun(){const s=savedRun();if(!s||!s.qz){toast("NOTHING TO RESUME");return scr("home")}
  S.subj=s.subj;S.from="home";S.quiz=s.qz;S.mode=s.mode;
  S.run={seed:s.seed,inst:!!s.inst,qz:s.qz,mode:s.mode,i:s.i,ans:s.ans,res:s.res||[],conf:s.conf||[],stu:s.stu||{},checked:!!s.checked,left:s.left,hint:false,ui:{},t:s.t||0,flags:(s.flags&&typeof s.flags==="object")?s.flags:{},qTime:Array.isArray(s.qTime)?s.qTime:s.qz.questions.map(()=>0)};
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
    return q.startsWith("mistakes/") || q.startsWith("flash/") || q.startsWith("cram/") || q.startsWith("deck/") || q.startsWith("chapterfix/");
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
    return q && !q.startsWith("sprint/") && !q.startsWith("mistakes/") && !q.startsWith("flash/") && !q.startsWith("cram/") && !q.startsWith("deck/") && !q.startsWith("focus/");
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


/* ---------- 28-Day Study Consistency Map (v2.4.4) ---------- */
function consistencyMapData() {
  const today = dayNum(Date.now());
  const dow = (today + 3) % 7; // 0 = Mon .. 6 = Sun
  const startDay = today - dow - 21; // 4 full Mon-Sun weeks (28 days)

  const counts = {};
  (typeof HIST !== "undefined" && Array.isArray(HIST) ? HIST : []).forEach(h => {
    if (!h || !h.ts) return;
    const d = dayNum(h.ts);
    if (d < startDay || d > today) return;
    const rec = counts[d] || (counts[d] = { exams: 0, study: 0 });
    rec.exams++;
  });
  (typeof STUDY !== "undefined" && Array.isArray(STUDY) ? STUDY : []).forEach(e => {
    if (!e || !e.ts) return;
    const d = dayNum(e.ts);
    if (d < startDay || d > today) return;
    const rec = counts[d] || (counts[d] = { exams: 0, study: 0 });
    rec.study++;
  });

  const days = [];
  let activeDays = 0;
  let totalSessions = 0;

  for (let i = 0; i < 28; i++) {
    const d = startDay + i;
    const fut = d > today;
    const rec = counts[d] || { exams: 0, study: 0 };
    const total = fut ? 0 : (rec.exams + rec.study);
    const lvl = fut ? -1 : (total === 0 ? 0 : total === 1 ? 1 : total <= 3 ? 2 : 3);
    if (!fut && total > 0) {
      activeDays++;
      totalSessions += total;
    }
    const dt = new Date(d * 864e5);
    const label = dt.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    days.push({
      idx: i,
      day: d,
      label,
      isToday: d === today,
      fut,
      exams: rec.exams,
      study: rec.study,
      total,
      lvl
    });
  }

  return { days, activeDays, totalSessions, elapsedDays: 22 + dow };
}

/* ---------- Question Bookmarks (v2.4.1) ---------- */
const K_BOOKMARKS = "gradis.v1.bookmarks";
let _BOOKMARKS = null;

function loadBookmarks() {
  if (_BOOKMARKS !== null) return _BOOKMARKS;
  let map = {};
  try {
    const raw = JSON.parse(localStorage.getItem(K_BOOKMARKS) || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) map = raw;
  } catch (e) {
    console.warn("Could not read Gradis Bookmarks:", e);
    map = {};
  }
  _BOOKMARKS = map;
  return _BOOKMARKS;
}

function saveBookmarks() {
  try {
    localStorage.setItem(K_BOOKMARKS, JSON.stringify(_BOOKMARKS || {}));
  } catch (e) {
    console.error("Could not save Gradis Bookmarks:", e);
  }
}

function isBookmarked(qid, id) {
  if (!qid || !id) return false;
  return !!loadBookmarks()[masteryKey(qid, id)];
}

function toggleBookmark(subName, qid, file, id) {
  if (!subName || !qid || !id) return false;
  const map = loadBookmarks();
  const key = masteryKey(qid, id);
  if (map[key]) {
    delete map[key];
    saveBookmarks();
    return false;
  }
  map[key] = {
    sub: subName,
    qid,
    f: file || (String(qid).split("/").pop() || ""),
    id,
    t: Date.now()
  };
  saveBookmarks();
  return true;
}

function allBookmarks(subjName) {
  const map = loadBookmarks();
  return Object.keys(map)
    .map(key => Object.assign({ key }, map[key]))
    .filter(x => x && x.sub && x.qid && x.id && (!subjName || x.sub === subjName))
    .sort((a, b) => (Number(b.t) || 0) - (Number(a.t) || 0));
}


/* ---------- Custom Offline Decks & Peer .json Sharing (v2.4.2) ---------- */
const K_DECKS = "gradis.v1.decks";
let _DECKS = null;

function _cleanDeckCard(c, idx) {
  if (!c || typeof c !== "object") return null;
  const front = String(c.front || "").trim().slice(0, 600);
  const back = String(c.back || "").trim().slice(0, 1200);
  const hint = String(c.hint || "").trim().slice(0, 400);
  if (!front || !back) return null;
  const id = (typeof c.id === "string" && c.id.trim()) ? c.id.trim().slice(0, 40) : ("c" + (idx + 1) + "_" + Math.random().toString(36).slice(2, 6));
  return { id, front, back, hint };
}

function loadDecks() {
  if (_DECKS !== null) return _DECKS;
  let list = [];
  try {
    const raw = JSON.parse(localStorage.getItem(K_DECKS) || "[]");
    if (Array.isArray(raw)) {
      list = raw.filter(d => d && typeof d === "object" && typeof d.id === "string" && typeof d.title === "string" && Array.isArray(d.cards));
    }
  } catch (e) {
    console.warn("Could not read Gradis Custom Decks:", e);
    list = [];
  }
  _DECKS = list.sort((a, b) => (Number(b.updated) || 0) - (Number(a.updated) || 0));
  return _DECKS;
}

function saveDecks() {
  try {
    localStorage.setItem(K_DECKS, JSON.stringify(_DECKS || []));
  } catch (e) {
    console.error("Could not save Gradis Custom Decks:", e);
  }
}

function getDeck(id) {
  if (!id) return null;
  return loadDecks().find(d => d.id === id) || null;
}

function saveDeck(draft) {
  if (!draft || typeof draft !== "object") return null;
  const title = String(draft.title || "").trim().slice(0, 80);
  if (!title) return null;
  const subject = String(draft.subject || "").trim().slice(0, 48);
  const cards = (Array.isArray(draft.cards) ? draft.cards : [])
    .map((c, i) => _cleanDeckCard(c, i))
    .filter(Boolean)
    .slice(0, 200);
  if (!cards.length) return null;

  const list = loadDecks();
  const now = Date.now();
  const existing = draft.id ? list.find(d => d.id === draft.id) : null;

  if (existing) {
    existing.title = title;
    existing.subject = subject;
    existing.cards = cards;
    existing.updated = now;
    list.sort((a, b) => (Number(b.updated) || 0) - (Number(a.updated) || 0));
    saveDecks();
    return existing;
  }

  const created = {
    id: "dk_" + now.toString(36) + Math.random().toString(36).slice(2, 6),
    title,
    subject,
    created: now,
    updated: now,
    cards
  };
  list.unshift(created);
  saveDecks();
  return created;
}

function deleteDeck(id) {
  const list = loadDecks();
  const idx = list.findIndex(d => d.id === id);
  if (idx < 0) return false;
  list.splice(idx, 1);
  saveDecks();
  return true;
}

function deckMasterySummary(deck) {
  if (!deck || !Array.isArray(deck.cards) || !deck.cards.length) {
    return { total: 0, seen: 0, mastered: 0, weak: 0, pct: 0 };
  }
  const qid = "deck/" + deck.id;
  const now = Date.now();
  let seen = 0, mastered = 0, weak = 0, sum = 0;
  deck.cards.forEach(c => {
    const entry = typeof masteryGet === "function" ? masteryGet(qid, c.id) : null;
    if (!entry || !(Number(entry.a) > 0)) return;
    seen++;
    const eff = typeof masteryEffective === "function" ? masteryEffective(entry, now) : (Number(entry.s) || 0);
    sum += eff;
    const bkt = typeof masteryBucket === "function" ? masteryBucket(entry, now) : "weak";
    if (bkt === "mastered" || bkt === "known") mastered++;
    else weak++;
  });
  return {
    total: deck.cards.length,
    seen,
    mastered,
    weak,
    pct: seen ? Math.round(sum / deck.cards.length) : 0
  };
}

function exportDeckJson(id) {
  const deck = getDeck(id);
  if (!deck) { toast("DECK NOT FOUND"); return; }
  try {
    const payload = {
      app: "gradis-deck",
      schema: 1,
      appVersion: typeof APP_VERSION !== "undefined" ? APP_VERSION : "2.4.2",
      exportedAt: new Date().toISOString(),
      deck: {
        title: deck.title,
        subject: deck.subject || "",
        cards: deck.cards.map(c => ({ id: c.id, front: c.front, back: c.back, hint: c.hint || "" }))
      }
    };
    const json = JSON.stringify(payload, null, 2);
    const slug = deck.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "deck";
    const filename = `gradis-deck-${slug}.json`;
    const webSave = () => {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast("DECK EXPORTED (.JSON)");
    };
    const P = window.Capacitor && window.Capacitor.Plugins;
    if (typeof isNative === "function" && isNative() && P && P.Filesystem && P.Share) {
      P.Filesystem.writeFile({ path: filename, data: json, directory: "CACHE", encoding: "utf8" })
        .then(r => P.Share.share({ title: deck.title + " · Gradis Deck", files: [r.uri] }))
        .then(() => toast("DECK READY TO SHARE"))
        .catch(e => { if (!(e && /cancel/i.test(e.message || ""))) webSave(); });
      return;
    }
    webSave();
  } catch (e) {
    console.error("Deck export failed:", e);
    toast("COULD NOT EXPORT DECK");
  }
}

function validateDeckPayload(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "This file is not a valid Gradis deck." };
  }
  const src = (raw.app === "gradis-deck" && raw.deck && typeof raw.deck === "object")
    ? raw.deck
    : (typeof raw.title === "string" && Array.isArray(raw.cards) ? raw : null);
  if (!src) {
    return { ok: false, error: "Unrecognized deck format. Pick a Gradis .json deck file." };
  }
  const title = String(src.title || "").trim().slice(0, 80);
  if (!title) return { ok: false, error: "Deck is missing a title." };
  const subject = String(src.subject || "").trim().slice(0, 48);
  const cards = (Array.isArray(src.cards) ? src.cards : [])
    .map((c, i) => _cleanDeckCard(c, i))
    .filter(Boolean)
    .slice(0, 200);
  if (!cards.length) {
    return { ok: false, error: "Deck has no valid flashcards." };
  }
  return { ok: true, deck: { title, subject, cards } };
}

function importDeckPayload(validDeck) {
  if (!validDeck || !validDeck.title || !Array.isArray(validDeck.cards) || !validDeck.cards.length) return null;
  return saveDeck({
    title: validDeck.title,
    subject: validDeck.subject || "",
    cards: validDeck.cards
  });
}


/* ---------- Personal Error Logbook & Question Notes (v2.5.1) ---------- */
const K_NOTES = "gradis.v1.notes";
const NOTE_TAGS = [
  ["concept", "CONCEPT"],
  ["formula", "FORMULA"],
  ["misread", "MISREAD"],
  ["careless", "CARELESS"]
];
let _NOTES = null;

function loadNotes() {
  if (_NOTES !== null) return _NOTES;
  let map = {};
  try {
    const raw = JSON.parse(localStorage.getItem(K_NOTES) || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) map = raw;
  } catch (e) {
    console.warn("Could not read Gradis Notes:", e);
    map = {};
  }
  _NOTES = map;
  return _NOTES;
}

function saveNotes() {
  try {
    localStorage.setItem(K_NOTES, JSON.stringify(_NOTES || {}));
  } catch (e) {
    console.error("Could not save Gradis Notes:", e);
  }
}

function getNote(qid, id) {
  if (!qid || !id) return null;
  return loadNotes()[masteryKey(qid, id)] || null;
}

function setNote(subName, qid, file, id, text, tag, qSnippet) {
  if (!subName || !qid || !id) return null;
  const cleanText = String(text || "").trim().slice(0, 800);
  const validTags = NOTE_TAGS.map(t => t[0]);
  const cleanTag = validTags.includes(tag) ? tag : "";
  const map = loadNotes();
  const key = masteryKey(qid, id);
  if (!cleanText && !cleanTag) {
    delete map[key];
    saveNotes();
    return null;
  }
  const prev = map[key];
  const cleanSnip = String(qSnippet || (prev && prev.qs) || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
  map[key] = {
    sub: subName,
    qid,
    f: file || (String(qid).split("/").pop() || ""),
    id,
    text: cleanText,
    tag: cleanTag,
    qs: cleanSnip,
    t: Date.now()
  };
  saveNotes();
  return map[key];
}

function deleteNoteByKey(key) {
  if (!key) return false;
  const map = loadNotes();
  if (!map[key]) return false;
  delete map[key];
  saveNotes();
  return true;
}

function allNotes(opts) {
  const tag = opts && opts.tag ? opts.tag : "all";
  const sub = opts && opts.sub ? opts.sub : null;
  const map = loadNotes();
  return Object.keys(map)
    .map(key => Object.assign({ key }, map[key]))
    .filter(n => n && n.sub && n.qid && n.id && (n.text || n.tag))
    .filter(n => (!sub || n.sub === sub) && (tag === "all" || n.tag === tag))
    .sort((a, b) => (Number(b.t) || 0) - (Number(a.t) || 0));
}

function noteTagCounts() {
  const counts = { all: 0, concept: 0, formula: 0, misread: 0, careless: 0 };
  allNotes().forEach(n => {
    counts.all++;
    if (n.tag && n.tag in counts) counts[n.tag]++;
  });
  return counts;
}


/* ---------- Subject Formula & Key-Facts Cheat Sheet (v2.5.3) ---------- */
const SHEET_KINDS = [
  ["formula", "FORMULAS"],
  ["remember", "REMEMBER"],
  ["dont", "TRAPS"],
  ["hint", "TIPS"],
  ["note", "MY NOTES"]
];

function subjectCheatSheetData(subName) {
  const sObj = typeof getSubject === "function" ? getSubject(subName) : null;
  const items = [];
  const counts = { all: 0, formula: 0, remember: 0, dont: 0, hint: 0, note: 0 };

  if (sObj && Array.isArray(sObj.summaries)) {
    sObj.summaries.forEach((sm, si) => {
      const chap = sm.chapter ? String(sm.chapter) : "General";
      const smTitle = sm.title || "";
      (sm.blocks || []).forEach((b, bi) => {
        if (!b || !b.kind) return;
        let kind = b.kind;
        if (kind === "format" || kind === "example" || kind === "text") kind = "remember";
        if (!(kind in counts)) return;
        const title = String(b.title || smTitle || "").trim();
        const body = Array.isArray(b.items)
          ? b.items.map(x => "• " + String(x)).join("\n")
          : String(b.text || b.body || "").trim();
        if (!title && !body) return;
        const id = `s_${si}_${bi}`;
        items.push({
          id,
          chap,
          kind,
          title: title || (kind === "formula" ? "Formula" : "Key Point"),
          body,
          search: (chap + " " + title + " " + body).toLowerCase()
        });
        counts.all++;
        counts[kind]++;
      });
    });
  }

  /* Include personal Error Logbook notes for this subject */
  if (typeof allNotes === "function") {
    allNotes({ sub: subName }).forEach((n, ni) => {
      const tagLbl = n.tag ? n.tag.toUpperCase() : "NOTE";
      const title = n.qs || ("Personal Note · " + tagLbl);
      const body = n.text || ("Tagged as " + tagLbl);
      items.push({
        id: "n_" + ni,
        chap: "My Error Logbook",
        kind: "note",
        tag: n.tag || "",
        title,
        body,
        search: ("my error logbook " + tagLbl + " " + title + " " + body).toLowerCase()
      });
      counts.all++;
      counts.note++;
    });
  }

  return { items, counts };
}

/* ---------- Offline Subject Manager (v2.3.3) ---------- */
const OFFLINE_CACHE_NAME = "gradis-offline-v1";
const OFFLINE_MAP = {}; // { [subName]: { cached, total, ready, busy, pct } }

function _encAssetUrl(p) {
  if (!p) return "";
  return typeof encPath === "function" ? encPath(p) : encodeURI(String(p));
}

/* Same path rule as loadSubject(): sub.files holds file stems, stored at subjects/<name>/<file>.json */
function _resolveSubFile(sub, f) {
  const name = sub.name || sub.n;
  return "subjects/" + name + "/" + (/\.json$/i.test(f) ? f : f + ".json");
}

function subjectAssetUrls(sub) {
  if (!sub) return [];
  const urls = [];
  const add = u => {
    if (!u || typeof u !== "string") return;
    const clean = _encAssetUrl(u);
    if (clean && !urls.includes(clean)) urls.push(clean);
  };
  (sub.files || []).forEach(f => {
    if (typeof f === "string") add(_resolveSubFile(sub, f));
  });
  /* sub.book is already a full path (see loadAll) and book.js fetches encodeURI(sub.book) */
  if (typeof sub.book === "string" && sub.book) add(sub.book);
  return urls;
}

function offlineSubInfo(subOrName) {
  const sub = typeof getSubject === "function" ? getSubject(subOrName) : null;
  if (!sub) return { cached: 0, total: 0, ready: false, busy: false, pct: 0 };
  const name = sub.name || sub.n;
  if (OFFLINE_MAP[name]) return OFFLINE_MAP[name];
  const total = subjectAssetUrls(sub).length;
  return { cached: 0, total, ready: false, busy: false, pct: 0 };
}

function offlineSummary() {
  const realSubs = (typeof SUBJ !== "undefined" ? SUBJ : []).filter(x => !x.hidden && !x.sample && x.files && x.files.length);
  const readyCount = realSubs.filter(x => offlineSubInfo(x).ready).length;
  return { readyCount, totalReal: realSubs.length };
}

/* Scans only the persistent offline cache (not the app-shell cache), so SAVE and REMOVE are truthful. Never run at boot. */
async function refreshOfflineStatus() {
  if (typeof caches === "undefined" || !Array.isArray(SUBJ)) return;
  try {
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    let changed = false;
    const subs = SUBJ.filter(x => !x.hidden && x.files && x.files.length);
    for (const sub of subs) {
      const name = sub.name || sub.n;
      const prev = OFFLINE_MAP[name];
      if (prev && prev.busy) continue; // a download is updating this one live
      const urls = subjectAssetUrls(sub);
      if (!urls.length) continue;
      let cached = 0;
      for (const u of urls) {
        const hit = await cache.match(u);
        if (hit) cached++;
      }
      const next = {
        cached,
        total: urls.length,
        ready: cached >= urls.length,
        busy: false,
        pct: Math.round((cached / urls.length) * 100)
      };
      if (!prev || prev.cached !== next.cached || prev.total !== next.total || prev.ready !== next.ready) changed = true;
      OFFLINE_MAP[name] = next;
    }
    if (changed && typeof S !== "undefined" && S.scr === "subjects") {
      const sl = document.getElementById("sl");
      if (sl && typeof subRows === "function") sl.innerHTML = subRows();
    }
    const ob = typeof document !== "undefined" ? document.getElementById("off-hdr-btn") : null;
    if (ob) {
      const sum = offlineSummary();
      ob.textContent = `OFFLINE · ${sum.readyCount}/${sum.totalReal}`;
    }
  } catch (e) {
    console.warn("Could not check offline cache status:", e);
  }
}

async function downloadSubjectOffline(subName, onProgress) {
  const sub = typeof getSubject === "function" ? getSubject(subName) : null;
  if (!sub) return false;
  const name = sub.name || sub.n;
  const urls = subjectAssetUrls(sub);
  if (!urls.length) { toast("NOTHING TO DOWNLOAD"); return false; }
  if (!navigator.onLine) { toast("CONNECT TO INTERNET FIRST"); return false; }
  if (typeof caches === "undefined") { toast("OFFLINE STORAGE UNAVAILABLE"); return false; }

  const st = OFFLINE_MAP[name] || { cached: 0, total: urls.length, ready: false, busy: false, pct: 0 };
  if (st.busy) return false;
  st.busy = true;
  st.total = urls.length;
  st.cached = 0;
  st.pct = 0;
  OFFLINE_MAP[name] = st;
  if (typeof onProgress === "function") onProgress(st);

  try {
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    let done = 0;
    let failed = 0;
    const BATCH = 4;
    const imgs = new Set();

    for (let i = 0; i < urls.length; i += BATCH) {
      const slice = urls.slice(i, i + BATCH);
      await Promise.all(slice.map(async u => {
        try {
          let hit = await cache.match(u);
          if (!hit) {
            const resp = await fetch(u, { cache: "no-cache" });
            if (resp && resp.ok) {
              await cache.put(u, resp.clone());
              hit = resp;
            } else {
              failed++;
            }
          }
          /* quizzes may point at images: keep them too (best effort, not counted) */
          if (hit && /\.json$/i.test(u) && typeof imagePaths === "function") {
            try { imagePaths(await hit.clone().json(), imgs); } catch (_) {}
          }
        } catch (_) {
          failed++;
        } finally {
          done++;
          st.cached = Math.max(0, done - failed);
          st.pct = Math.round((done / urls.length) * 100);
          if (typeof onProgress === "function") onProgress(st);
        }
      }));
    }

    for (const p of imgs) {
      const iu = _encAssetUrl(p);
      try {
        if (!(await cache.match(iu))) {
          const ir = await fetch(iu);
          if (ir && ir.ok) await cache.put(iu, ir);
        }
      } catch (_) {}
    }

    st.busy = false;
    st.ready = failed === 0 && st.cached >= urls.length;
    st.pct = Math.round((st.cached / urls.length) * 100);
    OFFLINE_MAP[name] = st;
    if (typeof onProgress === "function") onProgress(st);

    if (st.ready) {
      toast(`${name.toUpperCase()} SAVED OFFLINE ✓`);
    } else {
      toast(`PARTIAL DOWNLOAD (${st.cached}/${urls.length})`);
    }
    return st.ready;
  } catch (e) {
    console.warn("Offline download failed:", e);
    st.busy = false;
    OFFLINE_MAP[name] = st;
    if (typeof onProgress === "function") onProgress(st);
    toast("DOWNLOAD FAILED");
    return false;
  }
}

async function removeSubjectOffline(subName) {
  const sub = typeof getSubject === "function" ? getSubject(subName) : null;
  if (!sub || typeof caches === "undefined") return;
  const name = sub.name || sub.n;
  const urls = subjectAssetUrls(sub);
  try {
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    await Promise.all(urls.map(u => cache.delete(u)));
    delete OFFLINE_MAP[name];
    await refreshOfflineStatus();
    toast(`${name.toUpperCase()} REMOVED FROM OFFLINE`);
  } catch (e) {
    console.warn("Could not remove offline subject:", e);
    toast("COULD NOT REMOVE");
  }
}

/* Lazy non-blocking offline cache scan right after startup */
function _lazyOfflineScan(tries) {
  if (!SUBJ.length && tries < 6) { setTimeout(() => _lazyOfflineScan(tries + 1), 1200); return; }
  refreshOfflineStatus();
}
setTimeout(() => _lazyOfflineScan(0), 900);

/* ---------- Full Progress Backup & Restore (v2.3.3) ---------- */

function _safeReadJsonKey(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function buildFullBackupPayload() {
  return {
    app: "gradis",
    schema: 2,
    appVersion: typeof APP_VERSION !== "undefined" ? APP_VERSION : "2.3.3",
    exportedAt: new Date().toISOString(),
    data: {
      results: _safeReadJsonKey("gradis.v1.results", []),
      study: _safeReadJsonKey("gradis.v1.study", []),
      mastery: _safeReadJsonKey("gradis.v1.mastery", {}),
      mistakes: _safeReadJsonKey("gradis.v1.mistakes", []),
      momentum: _safeReadJsonKey("gradis.v1.momentum", null),
      goal: _safeReadJsonKey("gradis.v1.goal", null),
      buddy: _safeReadJsonKey("gradis.v1.buddy", null),
      chdone: _safeReadJsonKey("gradis.v1.chdone", []),
      bookmarks: _safeReadJsonKey("gradis.v1.bookmarks", {}),
      decks: _safeReadJsonKey("gradis.v1.decks", []),
      notes: _safeReadJsonKey("gradis.v1.notes", {}),
      lessons: _safeReadJsonKey(K_LESSONS, {}),
      theme: localStorage.getItem("gradis.v1.theme") || "auto",
      typewriter: localStorage.getItem("gradis.v1.typewriter") || "0"
    }
  };
}

function downloadFullBackup() {
  try {
    const payload = buildFullBackupPayload();
    const json = JSON.stringify(payload, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `gradis-backup-${stamp}.json`;
    const webSave = () => {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast("FULL BACKUP DOWNLOADED ✓");
    };
    const P = window.Capacitor && window.Capacitor.Plugins;
    if (typeof isNative === "function" && isNative() && P && P.Filesystem && P.Share) {
      P.Filesystem.writeFile({ path: filename, data: json, directory: "CACHE", encoding: "utf8" })
        .then(r => P.Share.share({ title: "Gradis backup", files: [r.uri] }))
        .then(() => toast("BACKUP READY TO SHARE ✓"))
        .catch(e => { if (!(e && /cancel/i.test(e.message || ""))) webSave(); });
      return;
    }
    webSave();
  } catch (e) {
    console.error("Backup export failed:", e);
    toast("COULD NOT EXPORT BACKUP");
  }
}

/**
 * Strictly validates a Gradis v2 full backup OR legacy results-only export.
 * Returns { ok, error?, summary?, normalized? }.
 */
function validateBackupPayload(raw) {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "This file is not valid JSON data." };
  }

  let data = null;
  let exportedAt = null;
  let sourceVer = "";

  if (raw.app === "gradis" && raw.data && typeof raw.data === "object") {
    data = raw.data;
    exportedAt = raw.exportedAt || null;
    sourceVer = raw.appVersion || "";
  } else if (Array.isArray(raw)) {
    /* Legacy results-only array export */
    data = { results: raw };
  } else if (Array.isArray(raw.results)) {
    /* Legacy { results: [...] } export (EXPORT RESULTS before v2.3.3) */
    data = { results: raw.results, study: Array.isArray(raw.study) ? raw.study : [] };
    exportedAt = raw.exported || null;
  } else {
    return { ok: false, error: "Unrecognized file format. Choose a Gradis .json backup file." };
  }

  const results = Array.isArray(data.results)
    ? data.results.filter(h => h && typeof h === "object" && typeof h.s === "string" && typeof h.p === "number" && typeof h.ts === "number")
    : [];
  const study = Array.isArray(data.study)
    ? data.study.filter(e => e && typeof e === "object" && typeof e.ts === "number")
    : [];
  const mastery = (data.mastery && typeof data.mastery === "object" && !Array.isArray(data.mastery))
    ? data.mastery
    : {};
  const chdone = Array.isArray(data.chdone)
    ? data.chdone.filter(x => typeof x === "string")
    : [];
  const buddy = (data.buddy && typeof data.buddy === "object" && !Array.isArray(data.buddy))
    ? data.buddy
    : null;
  /* null = an older backup that never had bookmarks/decks (leave this device's data alone, even on Replace) */
  const bookmarks = (data.bookmarks && typeof data.bookmarks === "object" && !Array.isArray(data.bookmarks)) ? data.bookmarks : null;
  const decks = Array.isArray(data.decks) ? data.decks.filter(d => d && typeof d === "object" && typeof d.id === "string" && typeof d.title === "string" && Array.isArray(d.cards) && d.cards.length) : null;
  const notes = (data.notes && typeof data.notes === "object" && !Array.isArray(data.notes)) ? data.notes : null;
  const goal = (data.goal && typeof data.goal === "object" && data.goal.date)
    ? data.goal
    : null;
  const theme = ["auto", "light", "dark"].includes(data.theme) ? data.theme : null;
  const typewriter = (data.typewriter === "1" || data.typewriter === "0") ? data.typewriter : null;

  const masteryCount = Object.keys(mastery).length;
  const bookmarkCount = bookmarks ? Object.keys(bookmarks).length : 0;
  const deckCount = decks ? decks.length : 0;
  const noteCount = notes ? Object.keys(notes).length : 0;
  if (!results.length && !study.length && !masteryCount && !buddy && !goal && !chdone.length && !bookmarkCount && !deckCount && !noteCount) {
    return { ok: false, error: "This backup file appears to be empty." };
  }

  return {
    ok: true,
    summary: {
      exportedAt,
      sourceVer,
      results: results.length,
      study: study.length,
      mastery: masteryCount,
      chapters: chdone.length,
      trophies: buddy ? Math.max(0, Math.min(6, Number(buddy.trophies) || 0)) : 0,
      hasGoal: !!goal
    },
    normalized: { results, study, mastery, chdone, bookmarks, decks, notes, buddy, goal, theme, typewriter }
  };
}

/**
 * Applies a validated backup in "merge" (safe default) or "replace" mode and refreshes all live state.
 */
function applyBackup(normalized, mode) {
  const isReplace = mode === "replace";

  /* 1. Quiz Results (HIST): same shape as loadHist() (id + hydrate), duplicates skipped by id or ts|quiz|score */
  const prep = h => {
    const r = Object.assign({}, h);
    delete r.ago; delete r.d; delete r.sy;
    if (!r.id && typeof legacyId === "function") r.id = legacyId(r);
    return hydrate(r);
  };
  if (isReplace) {
    HIST.length = 0;
    normalized.results.forEach(h => HIST.push(prep(h)));
  } else {
    const seenId = new Set(HIST.map(h => h.id).filter(Boolean));
    const seen = new Set(HIST.map(h => `${h.ts}|${h.q}|${h.p}`));
    normalized.results.forEach(h => {
      const k = `${h.ts}|${h.q}|${h.p}`;
      if (seen.has(k) || (h.id && seenId.has(h.id))) return;
      const r = prep(h);
      seen.add(k);
      if (r.id) seenId.add(r.id);
      HIST.push(r);
    });
  }
  HIST.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
  if (HIST.length > 500) HIST.length = 500;
  saveHist();

  /* 2. Study Activity (STUDY) */
  if (isReplace) {
    STUDY.length = 0;
    normalized.study.forEach(e => STUDY.push(e));
  } else {
    const seenS = new Set(STUDY.map(e => `${e.ts}|${e.q}|${e.done ? 1 : 0}`));
    normalized.study.forEach(e => {
      const k = `${e.ts}|${e.q}|${e.done ? 1 : 0}`;
      if (!seenS.has(k)) { seenS.add(k); STUDY.push(e); }
    });
  }
  STUDY.sort((a, b) => (Number(a.ts) || 0) - (Number(b.ts) || 0));
  if (STUDY.length > 400) STUDY.splice(0, STUDY.length - 400);
  try { localStorage.setItem(K_STUDY, JSON.stringify(STUDY)); } catch (e) { console.error("Could not save study activity:", e); }

  /* 3. Per-Question Mastery (gradis.v1.mastery) */
  const curM = isReplace ? {} : Object.assign({}, loadMastery());
  Object.keys(normalized.mastery).forEach(k => {
    const inc = normalized.mastery[k];
    if (!inc || typeof inc !== "object" || !inc.sub || !inc.qid || !inc.id) return;
    const ex = curM[k];
    if (!ex || isReplace) {
      curM[k] = Object.assign({}, inc);
    } else {
      const incNewer = (Number(inc.t) || 0) >= (Number(ex.t) || 0);
      curM[k] = {
        sub: ex.sub || inc.sub,
        qid: ex.qid || inc.qid,
        f: ex.f || inc.f || "",
        id: ex.id || inc.id,
        a: Math.max(Number(ex.a) || 0, Number(inc.a) || 0),
        p: Math.max(Number(ex.p) || 0, Number(inc.p) || 0),
        m: Math.max(Number(ex.m) || 0, Number(inc.m) || 0),
        ms: incNewer ? (Number(inc.ms) || 0) : (Number(ex.ms) || 0),
        s: incNewer ? (Number(inc.s) || 0) : (Number(ex.s) || 0),
        t: Math.max(Number(ex.t) || 0, Number(inc.t) || 0)
      };
    }
  });
  _MASTERY = curM;
  saveMastery();

  /* 3b. Question Bookmarks (gradis.v1.bookmarks) */
  if (normalized.bookmarks && typeof normalized.bookmarks === "object") {
    const curBk = isReplace ? {} : Object.assign({}, loadBookmarks());
    Object.keys(normalized.bookmarks).forEach(k => {
      const inc = normalized.bookmarks[k];
      if (!inc || typeof inc !== "object" || !inc.sub || !inc.qid || !inc.id) return;
      if (isReplace || !curBk[k]) curBk[k] = Object.assign({}, inc);
    });
    _BOOKMARKS = curBk;
    saveBookmarks();
  }

  /* 3c. Custom Offline Decks (gradis.v1.decks) */
  if (Array.isArray(normalized.decks)) {
    const byId = new Map();
    if (!isReplace) loadDecks().forEach(d => byId.set(d.id, d));
    normalized.decks.forEach(d => {
      const ex = byId.get(d.id);
      if (!ex || isReplace || (Number(d.updated) || 0) > (Number(ex.updated) || 0)) {
        byId.set(d.id, Object.assign({}, d));
      }
    });
    _DECKS = [...byId.values()].sort((a, b) => (Number(b.updated) || 0) - (Number(a.updated) || 0));
    saveDecks();
  }

  /* 3d. Error Logbook & Question Notes (gradis.v1.notes) */
  if (normalized.notes && typeof normalized.notes === "object") {
    const curN = isReplace ? {} : Object.assign({}, loadNotes());
    Object.keys(normalized.notes).forEach(k => {
      const inc = normalized.notes[k];
      if (!inc || typeof inc !== "object" || !inc.sub || !inc.qid || !inc.id) return;
      const ex = curN[k];
      if (!ex || isReplace || (Number(inc.t) || 0) > (Number(ex.t) || 0)) {
        curN[k] = Object.assign({}, inc);
      }
    });
    _NOTES = curN;
    saveNotes();
  }

  /* 4. Completed Chapters (gradis.v1.chdone). Replace with no chapters in the file: let the app re-seed from results. */
  try {
    const curCh = isReplace ? [] : _safeReadJsonKey("gradis.v1.chdone", []);
    const mergedCh = [...new Set((Array.isArray(curCh) ? curCh : []).concat(normalized.chdone))];
    if (isReplace && !mergedCh.length) localStorage.removeItem("gradis.v1.chdone");
    else localStorage.setItem("gradis.v1.chdone", JSON.stringify(mergedCh));
  } catch (e) { console.error("Could not save chapters:", e); }

  /* 5. Buddy State (trophies, focus, room unlocks): only known fields are taken from the file */
  if (normalized.buddy && typeof loadBuddy === "function" && typeof saveBuddy === "function") {
    const incB = normalized.buddy;
    if (isReplace) {
      saveBuddy(Object.assign(loadBuddy(), {
        state: incB.state, lastWake: incB.lastWake, helps: incB.helps, focus: incB.focus,
        trophies: incB.trophies, lamp: incB.lamp, expanded: incB.expanded, rain: !!incB.rain,
        unlocked: Array.isArray(incB.unlocked) ? incB.unlocked : []
      }));
    } else {
      const curB = loadBuddy();
      saveBuddy({
        state: curB.state,
        lastWake: Math.max(Number(curB.lastWake) || 0, Number(incB.lastWake) || 0),
        helps: Math.max(Number(curB.helps) || 0, Number(incB.helps) || 0),
        focus: Math.max(Number(curB.focus) || 0, Number(incB.focus) || 0),
        trophies: Math.max(Number(curB.trophies) || 0, Number(incB.trophies) || 0),
        lamp: curB.lamp !== null ? curB.lamp : (incB.lamp === true || incB.lamp === false ? incB.lamp : null),
        expanded: curB.expanded,
        unlocked: [...new Set((curB.unlocked || []).concat(Array.isArray(incB.unlocked) ? incB.unlocked : []))]
      });
    }
  }

  /* 6. Exam Countdown Goal */
  if (normalized.goal && typeof saveGoal === "function") {
    if (isReplace || (typeof loadGoal === "function" && !loadGoal())) {
      saveGoal(normalized.goal);
    }
  } else if (isReplace && typeof clearGoal === "function") {
    clearGoal();
  }

  /* 7. Preferences (Replace only, so Merge respects current device settings) */
  if (isReplace) {
    if (normalized.theme && typeof setThemePref === "function") setThemePref(normalized.theme);
    if (normalized.typewriter != null) { try { localStorage.setItem("gradis.v1.typewriter", normalized.typewriter); } catch (_) {} }
    if (typeof clearRun === "function") clearRun();
  }

  if (typeof syncBuddyUnlocks === "function") syncBuddyUnlocks();
  if (typeof render === "function") render();
}
/* ==========================================================================
   v2.6.3 - Archived Subjects, Interactive Lesson Tracking & Prerequisites Gate
   ========================================================================== */

let _LESSONS = null;

function isShowArchived() {
  try { return localStorage.getItem(K_SHOW_ARCH) === "1"; } catch (e) { return false; }
}

function setShowArchived(on) {
  try { localStorage.setItem(K_SHOW_ARCH, on ? "1" : "0"); } catch (e) {}
  rebuildActiveSubs();
}

function rebuildActiveSubs() {
  const showArch = isShowArchived();
  SUBS.length = 0;
  ARCHIVED_SUBS.length = 0;
  for (const s of ALL_SUBS) {
    if (s.archived) {
      ARCHIVED_SUBS.push(s);
      if (showArch) SUBS.push(s);
    } else {
      SUBS.push(s);
    }
  }
  return SUBS;
}

function loadLessons() {
  if (_LESSONS !== null) return _LESSONS;
  let map = {};
  try {
    const raw = JSON.parse(localStorage.getItem(K_LESSONS) || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) map = raw;
  } catch (e) {
    map = {};
  }
  _LESSONS = map;
  return _LESSONS;
}

function saveLessons() {
  try { localStorage.setItem(K_LESSONS, JSON.stringify(_LESSONS || {})); } catch (e) {}
}

function isLesson(qz) {
  return !!(qz && qz.kind === "lesson");
}

function isLessonDone(qid) {
  if (!qid) return false;
  const map = loadLessons();
  return !!map[qid];
}

function markLessonDone(subName, qid) {
  if (!qid) return;
  const map = loadLessons();
  map[qid] = { s: subName || "", ts: Date.now() };
  saveLessons();
  if (subName === "Algorithms" && typeof GradisAct1 !== "undefined") {
    GradisAct1.awardForLesson(qid, true);
  }
}

function _normChapNum(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number" && isFinite(v)) return v;
  const m = String(v).match(/(\d+)/);
  return m ? +m[1] : null;
}

function _histMatchesChapter(h, reqSubject, reqChapter) {
  if (reqChapter == null || reqChapter === "") return true;
  const wantNum = _normChapNum(reqChapter);
  const wantStr = String(reqChapter).trim().toLowerCase();

  if (h.ch != null && h.ch !== "") {
    const hNum = _normChapNum(h.ch);
    if (wantNum != null && hNum != null) return hNum === wantNum;
    if (String(h.ch).trim().toLowerCase() === wantStr) return true;
  }

  const loaded = DATA[reqSubject];
  if (Array.isArray(loaded) && loaded.length) {
    const qz = loaded.find(z => z.qid === h.q || z.file === (h.q && h.q.split("/").pop()));
    if (qz) {
      const qNum = _normChapNum(qz.chapter);
      if (wantNum != null && qNum != null) return qNum === wantNum;
      if (qz.chapter != null && String(qz.chapter).trim().toLowerCase() === wantStr) return true;
    }
  }

  const hay = ((h.q || "") + " " + (h.t || "")).toLowerCase();
  if (wantNum != null) {
    const re = new RegExp("(?:chapter\\s*|ch\\s*|c)" + wantNum + "(?:\\b|[_\\-\\.])", "i");
    if (re.test(hay)) return true;
  }
  return false;
}

/**
 * Evaluates an array of prerequisites against real Exam Quiz completions in HIST.
 * Each req: { subject: "HTML & CSS", chapter: 2, minQuizzes: 2, minScore: 50 }
 * - Only graded exam quizzes count (never lessons).
 * - minQuizzes defaults to 1 (typically 1-2 exam quizzes).
 * - minScore defaults to 50 (%).
 */
function evalPrereqs(prereqs) {
  const list = Array.isArray(prereqs) ? prereqs.filter(r => r && r.subject) : [];
  if (!list.length) return { ok: true, items: [] };

  const hist = typeof HIST !== "undefined" && Array.isArray(HIST) ? HIST : [];
  const items = list.map(req => {
    const subject = String(req.subject);
    const minQuizzes = Math.max(1, Number(req.minQuizzes) || 1);
    const minScore = req.minScore != null ? Math.max(0, Number(req.minScore)) : 50;
    const chapNum = _normChapNum(req.chapter);
    const chapKey = chapNum != null ? "Chapter " + chapNum : (req.chapter ? String(req.chapter) : "");
    const targetSub = ALL_SUBS.find(s => s.n.toLowerCase() === subject.toLowerCase()) || null;
    const chapTitle = targetSub && chapKey && targetSub.chn && targetSub.chn[chapKey] ? targetSub.chn[chapKey] : "";
    const chapterLabel = chapKey ? (chapTitle ? chapKey + " · " + chapTitle : chapKey) : "Any chapter";

    const passedIds = new Set();
    for (const h of hist) {
      if (!h || !h.s) continue;
      if (String(h.s).toLowerCase() !== subject.toLowerCase()) continue;
      if (h.m === "study") continue;
      if ((Number(h.p) || 0) < minScore) continue;
      if (!_histMatchesChapter(h, targetSub ? targetSub.n : subject, req.chapter)) continue;
      if (h.q) passedIds.add(h.q);
    }

    const passed = passedIds.size;
    return {
      subject: targetSub ? targetSub.n : subject,
      chapter: req.chapter != null ? req.chapter : null,
      chapterLabel,
      minQuizzes,
      minScore,
      passed,
      ok: passed >= minQuizzes,
      targetSub
    };
  });

  return { ok: items.every(x => x.ok), items };
}

function subjectPrereqStatus(subOrName) {
  const s = getSubject(subOrName);
  if (!s || !Array.isArray(s.prerequisites) || !s.prerequisites.length) return { ok: true, items: [] };
  return evalPrereqs(s.prerequisites);
}

function chapterPrereqStatus(subOrName, chapKey) {
  const s = getSubject(subOrName);
  if (!s || !s.chapterPrereqs) return { ok: true, items: [] };
  const num = _normChapNum(chapKey);
  const direct = s.chapterPrereqs[chapKey]
    || (num != null ? (s.chapterPrereqs[String(num)] || s.chapterPrereqs["Chapter " + num]) : null);
  if (!Array.isArray(direct) || !direct.length) return { ok: true, items: [] };
  return evalPrereqs(direct);
}
