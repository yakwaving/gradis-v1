const APP_VERSION = "2.6.27c";
/* true inside the Android app (Capacitor); false in a normal browser */
const isNative=()=>{const C=window.Capacitor;return !!(C&&(C.isNativePlatform?C.isNativePlatform():(C.getPlatform&&C.getPlatform()!=="web")))};
const loaderHtml=()=>'<div class="ldr" role="status" aria-label="Loading"><i class="ldp"></i><i class="ldq"></i></div>';
const $=id=>document.getElementById(id);
const TYPES={sim:"SIMULATION",case:"HIGHLIGHT THE CASE",classify:"CLASSIFY",acirc:"CIRCUIT LAB",bits:"BITS AND BYTES",subnet:"ADDRESSING",packet:"PACKET PATH",journal:"JOURNAL ENTRY",taccount:"T-ACCOUNTS",tb:"TRIAL BALANCE",statement:"FINANCIAL STATEMENT",plot:"PLOT",circuit:"LOGIC CIRCUIT",kmap:"KARNAUGH MAP",timing:"TIMING DIAGRAM",chartfill:"BUILD THE CHART",tree:"PROBABILITY TREE",venn:"VENN DIAGRAM",single:"SINGLE CHOICE",multiple:"MULTIPLE CHOICE",truefalse:"TRUE / FALSE",fill:"FILL IN THE GAPS",short:"SHORT ANSWER",numeric:"NUMERIC",matching:"MATCHING",ordering:"ORDERING",labelling:"LABELLING",grid:"TABLE",assertion:"ASSERTION–REASON",structured:"STRUCTURED",code:"CODE BLOCKS",bugline:"FIND THE ERROR",bugfix:"FIX THE CODE",flowchart:"FLOWCHART",er:"ER DIAGRAM",uml:"UML DIAGRAM",net:"NETWORK DIAGRAM",graph:"TREE / GRAPH",draw:"DRAW THE DIAGRAM",table:"TABLE",sql:"WRITE THE QUERY",growth:"GROWTH CURVES",exec:"WRITE THE CODE",pseudo:"WRITE PSEUDOCODE",proof:"VISUAL PROOF",cmem:"C MEMORY & POINTERS",summary:"SUMMARY",math:"MATHS ANSWER",stepline:"FIND THE FAULTY STEP",stepfix:"FIX THE STEP"};
const ASR={A:"Both true, and the reason explains the assertion",B:"Both true, but the reason does not explain it",C:"Assertion true, reason false",D:"Assertion false, reason true",E:"Both false"};
const PC=["#5b8cff","#ff7a59","#2fb5a3","#c58bff","#ffb400"];
const MODES=[["study","STUDY","Learn as you go. Hints and retries, no marks."],["exam","EXAM","Timed test. No hints, marks at the end."]];
/* pages in a Study run: summary pages and lesson (teach) pages are not questions */
const isPage=q=>!!q&&(q.type==="summary"||q.type==="teach");
const GRADES=[[85,"A*","Outstanding work!"],[75,"A","Excellent. You really know this."],[65,"B","Well done. Nearly there."],[50,"C","Good effort. Review the misses."],[35,"D","Keep practising, it is coming together."],[0,"E","Tough one. Review the lesson, then retry."]];
const grade=p=>GRADES.find(g=>p>=g[0]);
const icoX=gicon("close");
const icoB=gicon("arrow_back");
const icoClock=gicon("schedule","width:16px;height:16px");
const icoBook=gicon("menu_book");
const icoHome=gicon("home");
const icoChart=gicon("bar_chart");
const icoComm=`<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const icoStar = filled => `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3.1 1.1-6.4-4.6-4.5 6.4-.9z" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>`;
const icoFlag = filled => `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5v17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 4.5h12.5l-2.6 4.5 2.6 4.5H5z" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>`;
const icoCram = `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2.5L5.5 13h6l-1 8.5 8-10.5h-6z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const icoDeck = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="14" height="13" rx="2.5"/><path d="M7.5 7V5.5A2 2 0 0 1 9.5 3.5h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H17.5"/></svg>`;
const icoPlus = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
const icoShare = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>`;
const icoImport = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 11l4 4 4-4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>`;
const icoEdit = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/></svg>`;
const icoTrash = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M7 7l1 13h8l1-13"/></svg>`;
const icoPen = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const icoEraser = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20H7l-4-4a2 2 0 0 1 0-2.8l9.5-9.5a2 2 0 0 1 2.8 0l5.4 5.4a2 2 0 0 1 0 2.8L12.5 20"/><path d="M7.5 8.5l8 8"/></svg>`;
const icoUndo = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>`;
const icoGrid = `<svg class="gi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="6" r="1.7"/><circle cx="12" cy="6" r="1.7"/><circle cx="18" cy="6" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/><circle cx="6" cy="18" r="1.7"/><circle cx="12" cy="18" r="1.7"/><circle cx="18" cy="18" r="1.7"/></svg>`;
const icoRain = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 14.5h10.8a3.7 3.7 0 0 0 .4-7.4A5.2 5.2 0 0 0 7.5 6.2 4 4 0 0 0 6.5 14.5z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/></svg>`;
const icoNote = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9l4.5 4.5V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V5A1.5 1.5 0 0 1 6 3.5z"/><path d="M14.5 3.5V8.5h5M8 12h8M8 16h5.5"/></svg>`;
const icoTimer = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5l3-3M9.5 3h5M12 3v3"/></svg>`;
const icoSheet = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 8.5h8M8 12.5h8M8 16.5h5"/></svg>`;
const icoCard = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 16.5l4.5-4 3.2 3 2.6-2.4 4.7 3.4"/></svg>`;
const icoCycle = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2.8l3 3-3 3"/><path d="M4 11.5v-1.2A4.5 4.5 0 0 1 8.5 5.8H20"/><path d="M7 21.2l-3-3 3-3"/><path d="M20 12.5v1.2a4.5 4.5 0 0 1-4.5 4.5H4"/></svg>`;
const icoStudy = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7.2" height="7.2" rx="1.8"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="1.8"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1.8"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1.8"/></svg>`;
const icoLab = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3.5h6M10 3.5v6.2L5.3 18a2 2 0 0 0 1.7 3h10a2 2 0 0 0 1.7-3L14 9.7V3.5"/><path d="M7.6 14.5h8.8"/></svg>`;
const icoFlame = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6c.7 3.5 6 6.1 6 11.8a6 6 0 0 1-12 0c0-2.5 1.3-4.1 2.5-5.6.4 1.5 1.1 2.2 2 2.6-.3-3.1.2-6 1.5-8.8z"/></svg>`;
const icoVault = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.4 2.4 4.8-5.1"/></svg>`;
const icoShuffle = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4h4v4M4 19l15.5-15M16 20h4v-4M4 5l5.5 5.5M14.5 14.5L19.5 19.5"/></svg>`;
const icoPlay = `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.2v13.6L19 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const icoLock = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V7.8a4 4 0 0 1 8 0V11"/></svg>`;
const icoMock = `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8.5h7M8.5 12.5h7M8.5 16.5h4.5"/></svg>`;
const icoEye = off => off ? `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2.5 2.5 0 0 0 3.5 3.5"/><path d="M9.9 5.2A10 10 0 0 1 12 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.4-2.4 3.5M6.6 6.7C4.5 8 3.2 10.1 2.5 12c1 2.8 4.5 7 9.5 7 1.5 0 2.9-.4 4.1-1"/></svg>` : `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12C3.5 9.2 7 5 12 5s8.5 4.2 9.5 7c-1 2.8-4.5 7-9.5 7s-8.5-4.2-9.5-7z"/><circle cx="12" cy="12" r="2.6"/></svg>`;
function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;$("st").appendChild(e);setTimeout(()=>e.remove(),1800)}
/* ---------- text helpers ---------- */
function mx(s){return s}
function kx(m,disp){try{if(window.katex)return katex.renderToString(m,{displayMode:disp,throwOnError:false,strict:"ignore",trust:false})}catch(_){}return '<span class="mx">'+esc(m)+'</span>'}
function md(s){const hold=[],keep=h=>"\u0001"+(hold.push(h)-1)+"\u0001";
 s=String(s).replace(/```([A-Za-z]*)\n([\s\S]*?)```/g,(_,l,c)=>keep(codePanel(c.replace(/\n$/,""),{lang:l})))
  .replace(/```([\s\S]*?)```/g,(_,c)=>keep(codePanel(c.replace(/\n$/,""))))
  .replace(/`([^`\n]+)`/g,(_,c)=>keep("<code>"+hl(c)+"</code>"))
  .replace(/\$\$([\s\S]+?)\$\$/g,(_,m)=>keep('<div class="mxd">'+kx(m,true)+'</div>'))
  .replace(/\$([^$\n]+)\$/g,(_,m)=>keep(kx(m,false)));
 s=s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
 return s.replace(/\u0001(\d+)\u0001/g,(_,i)=>hold[+i])}
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const norm=s=>String(s==null?"":s).trim().toLowerCase().replace(/\s+/g," ");
const fmt=n=>String(Math.round(n*10)/10);
const fmtT=s=>Math.floor(s/60)+":"+String(Math.max(0,s%60)).padStart(2,"0");
const fmtSec=s=>{const n=Math.max(0,Math.round(Number(s)||0));return n<60?n+"s":Math.floor(n/60)+"m "+(n%60?String(n%60).padStart(2,"0")+"s":"")};
const stateOf=m=>m.got>=m.max?"ok":m.got>0?"part":"bad";
const ST={ok:["Correct!","✓"],part:["Partly right","≈"],bad:["Not quite","✗"]};


/* Illustration kit: small drawn icons (24x24) in the app's palette. Strokes draw themselves in, fills pop in. kit("check",{size:28,c:"#2fb5a3",still:true}) */
const KIT={
 check:o=>`<path class="dr" pathLength="1" d="M5 12.6l4.6 4.6L19.2 7" fill="none" stroke="${o.c||"#2fb5a3"}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
 cross:o=>`<path class="dr" pathLength="1" d="M6.5 6.5l11 11" fill="none" stroke="${o.c||"#ff7a59"}" stroke-width="3.4" stroke-linecap="round"/><path class="dr d2" pathLength="1" d="M17.5 6.5l-11 11" fill="none" stroke="${o.c||"#ff7a59"}" stroke-width="3.4" stroke-linecap="round"/>`,
 star:o=>`<path class="pp" d="M12 2.8l2.8 5.9 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3.1 1.1-6.4-4.6-4.5 6.4-.9z" fill="${o.c||"#ffcb3d"}" stroke="#1c2a5e" stroke-width="1.6" stroke-linejoin="round"/>`,
 spark:o=>`<path class="pp" d="M12 2l2.1 7.2L21.5 12l-7.4 2.8L12 22l-2.1-7.2L2.5 12l7.4-2.8z" fill="${o.c||"#ffcb3d"}" stroke="#1c2a5e" stroke-width="1.4" stroke-linejoin="round"/>`,
 trophy:o=>`<path class="pp" d="M7 3.5h10v6a5 5 0 0 1-10 0z" fill="${o.c||"#ffcb3d"}" stroke="#1c2a5e" stroke-width="1.6" stroke-linejoin="round"/><path class="dr" pathLength="1" d="M7 5.5H3.8c0 3.4 1.4 5 3.6 5.4M17 5.5h3.2c0 3.4-1.4 5-3.6 5.4M12 14.5v3.3M8 20.5h8M9.2 17.8h5.6" fill="none" stroke="#1c2a5e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
 book:o=>`<path class="pp" d="M3.5 5.5c3-1.2 6-1 8.5 1v13c-2.5-2-5.5-2.2-8.5-1z" fill="${o.c||"#5b8cff"}" stroke="#1c2a5e" stroke-width="1.6" stroke-linejoin="round"/><path class="pp d2" d="M20.5 5.5c-3-1.2-6-1-8.5 1v13c2.5-2 5.5-2.2 8.5-1z" fill="${o.c2||"#8fb0ff"}" stroke="#1c2a5e" stroke-width="1.6" stroke-linejoin="round"/>`
};
const kit=(n,o)=>{o=o||{};const s=o.size||24;return `<svg class="kt kt-${n}${o.still?" still":" go"}${o.cls?" "+o.cls:""}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${KIT[n](o)}</svg>`};
const dayLbl=(a,ts)=>a===0?"Today":a===1?"Yesterday":a<7?a+" days ago":a<14?"Last week":new Date(ts).toLocaleDateString(undefined,{day:"numeric",month:"short"});
const encPath=p=>encodeURI(p);
function optText(o){return typeof o==="string"?o:(o&&o.text)||(o&&o.graph?"(graph)":o&&o.chart?"(chart)":o&&(o.circuit||o.ec)?"(circuit)":o&&o.sim?"(graph)":"(image)")}
function oHtml(o){if(typeof o==="string")return md(o);return (o.sim&&typeof psOpt==="function"?psOpt(o.sim):"")+(o.ec&&typeof ecSvg==="function"?`<div class="lco">${ecSvg(o.ec,{flow:false})}</div>`:"")+(o.circuit&&typeof lcSvg==="function"?`<div class="lco">${lcSvg(o.circuit,{vals:{}})}</div>`:"")+(o.chart&&typeof stOpt==="function"?stOpt(o.chart):"")+(o.graph&&typeof plSvg==="function"?`<div class="ograph">${plSvg(o.graph,plPv(o.graph),{small:true})}</div>`:"")+(o.image?`<img class="oimg" src="${esc(encPath(o.image))}" alt="${esc(o.text||"")}">`:"")+(o.text?md(o.text):"")}
function imgHtml(p){return IMGS[p]?IMGS[p]:`<img src="${esc(encPath(p))}" alt="">`}
function modal(html){closeModal();const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="card" role="dialog" aria-modal="true">${html}</div>`;$("st").appendChild(m)}
function closeModal(){document.querySelectorAll(".modal").forEach(m=>m.remove())}
