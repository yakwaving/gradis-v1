/* Summary pages: Study mode only. A summary is a page that prepares the questions that follow:
   formulas to remember, things not to forget, hints, the format an answer must take.
   In subjects-manifest.json a summary file sits in the quiz list, just before the first quiz it prepares.
   One summary covers a whole group of quizzes (all the trig formulae once), and is never repeated. */
const SBK={remember:"REMEMBER",formula:"FORMULA",dont:"DON'T FORGET",hint:"HINT",format:"THE FORMAT OF",example:"EXAMPLE",text:""};
function normSummary(raw,name,file){
 const blocks=Array.isArray(raw.blocks)?raw.blocks:[];
 const ok=b=>b&&b.kind!=="text"&&SBK[b.kind]&&(typeof b.body==="string"||(Array.isArray(b.items)&&b.items.length));
 if(!raw.title||!blocks.length||!blocks.every(ok)){console.warn(name+"/"+file,"summary needs a title and blocks (kind + body or items); kinds:",Object.keys(SBK).join(", "));return null}
 return{summary:true,id:name+"/"+file,title:String(raw.title),intro:raw.intro||"",builds:raw.builds||"",chapter:raw.chapter||"",at:Math.max(1,parseInt(raw.at)||1),blocks}}
/* Lesson pages ("teach") sit inside a quiz's question list, between the questions they prepare. They are taken out of the list when the quiz is loaded
   (see normQuiz) and put back by runQuiz in Study mode only. Parts, in order: a block (remember, formula, dont, hint, format, example, text),
   { kind:"steps", items:[{say}] } revealed one step at a time, { kind:"flow", flow:{...} } an animated example (same format as q.flow). */
function normTeach(raw,qid,n,fallbackTitle){
 const parts=Array.isArray(raw.parts)?raw.parts:Array.isArray(raw.blocks)?raw.blocks:[],bad=[];let flows=0;
 const ttl=raw.title||fallbackTitle||(parts[0]&&parts[0].title)||"Interactive Lesson";
 if(!parts.length)bad.push("needs parts");
 parts.forEach((p,i)=>{if(!p||typeof p!=="object"){bad.push("part "+(i+1)+" is empty");return}
  if(p.kind==="steps"){if(!Array.isArray(p.items)||!p.items.length||p.items.some(x=>!x||typeof x.say!=="string"))bad.push("steps needs items, each with say")}
  else if(p.kind==="flow"){flows++;const m=p.flow?(typeof flowCheck==="function"?flowCheck(p.flow):null):"flow part needs a flow";if(m)bad.push("flow: "+m)}
  else if(p.kind==="stepper"){const m=p.stepper?(typeof stepperCheck==="function"?stepperCheck(p.stepper):null):"stepper part needs a stepper";if(m)bad.push("stepper: "+m)}
  else if(typeof Brilliant!=="undefined"&&Brilliant.KINDS.has(p.kind)){const m=Brilliant.check(p);if(m)bad.push(p.kind+": "+m)}
  else if(!(SBK[p.kind]!==undefined&&(typeof p.body==="string"||(Array.isArray(p.items)&&p.items.length))))bad.push("part "+(i+1)+" needs a kind ("+Object.keys(SBK).concat(["steps","flow"]).join(", ")+") and a body")});
 if(flows>1)bad.push("only one flow per page");
 if(bad.length){console.warn(qid,"lesson page",n+1,bad.join("; "));return null}
 const fp=parts.find(p=>p.kind==="flow");
 return{kind:"teach",id:qid+"/t"+n,title:String(ttl),intro:raw.intro||"",interactive:!!raw.interactive,parts,flow:fp?fp.flow:null,at:1}}
/* steps now play by themselves, one after another (tpAnimate); a tap on the screen skips the one that is typing */
const teachMore=(q,R)=>typeof Brilliant!=="undefined"&&Brilliant.isBrilliantPage(q)?Brilliant.more(q,R):false;
function teachBody(q,R){if(typeof Brilliant!=="undefined"&&Brilliant.isBrilliantPage(q))return Brilliant.body(q,R);let h=`<div class="card sumh"><h2>${md(q.title)}</h2>${q.intro?`<p>${md(q.intro)}</p>`:""}</div>`;
 q.parts.forEach(p=>{
  if(p.kind==="steps")h+=`<div class="tsteps">${p.items.map((x,i)=>`<div class="tst"><span class="tn">${i+1}</span><div>${md(x.say)}</div></div>`).join("")}</div>`;
  else if(p.kind==="flow")h+=flowCard(q,R);
  else if(p.kind==="stepper"&&typeof stepperCard==="function")h+=stepperCard(q,R);
  else h+=sumBlock(p)});
 return h}
/* In Study mode the summary pages and lesson pages are put into the question list as pages that are never graded. */
/* Exam: questions and options are shuffled (seeded, so a resumed attempt keeps its order). A question with keep:true is never moved and its options are never shuffled.
   studyOnly questions are left out of exams, examOnly questions out of Study. */
function rngSeed(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuf(arr,rnd){for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const REFOPT=/\b(all|none|both|neither)\s+of\s+the\s+(above|these)\b|\bboth\s+[A-D]\s+and\s+[A-D]\b|\b(option|answer|choice)s?\s+\(?[A-D]\b/i;
function shufOpts(q,rnd){if((q.type!=="single"&&q.type!=="multiple")||!Array.isArray(q.options)||q.options.length<2||q.keep)return q;
 if(q.options.some(o=>REFOPT.test(optText(o)))||REFOPT.test(q.explanation||""))return q;
 const p=shuf(q.options.map((_,i)=>i),rnd),c=Object.assign({},q);c.options=p.map(i=>q.options[i]);
 c.correct=Array.isArray(q.correct)?q.correct.map(x=>p.indexOf(x)).sort((a,b)=>a-b):p.indexOf(q.correct);return c}
function examShuffle(qs,seed){const rnd=rngSeed(seed),bl=[];qs.forEach(q=>{const b=bl[bl.length-1];if(q.sid&&b&&b[0].sid===q.sid)b.push(q);else bl.push([q])});/* parts of one structured question stay together, in order */
 const idx=bl.map((b,i)=>i).filter(i=>!bl[i].some(q=>q.keep)),sh=shuf(idx.slice(),rnd),out=bl.slice();idx.forEach((pos,k)=>{out[pos]=bl[sh[k]]});return out.reduce((a,b)=>a.concat(b),[]).map(q=>shufOpts(q,rnd))}
const examOnlyQuiz=qz=>!!qz.examOnly||(qz.questions.length>0&&qz.questions.every(q=>q.examOnly));
function runQuiz(qz,mode,seed){
 if(mode==="exam"){const qs=qz.questions.filter(q=>!q.studyOnly);return Object.assign({},qz,{questions:examShuffle(qs,seed||1)})}
 if(mode==="study"&&qz.questions.some(q=>q.examOnly)){qz=Object.assign({},qz,{questions:qz.questions.filter(q=>!q.examOnly)})}
 if(mode!=="study"||!qz.pre||!qz.pre.length)return qz;
 const out=[],n=qz.questions.length;
 for(let i=0;i<=n;i++){
  qz.pre.forEach(p=>{if(Math.min(p.at,n)-1===i||(i===n&&p.at-1>=n))out.push(p.kind==="teach"?{type:"teach",marks:0,id:"t:"+p.id,question:"t:"+p.id,title:p.title,intro:p.intro,interactive:!!p.interactive,parts:p.parts,flow:p.flow,explanation:""}:{type:"summary",marks:0,id:"s:"+p.id,title:p.title,intro:p.intro,builds:p.builds,blocks:p.blocks,explanation:"",question:""})});
  if(i<n)out.push(qz.questions[i])}
 return Object.assign({},qz,{questions:out})}
/* Practice mode: the notes of the quiz's chapter can be opened from the NOTES button (summaries seen so far in that chapter). */
function notesModal(){const R=S.run,L=R&&R.qz.notes;if(!L||!L.length)return;closeModal();const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="card notesm"><div class="nh"><b>Notes</b><button class="iconb" data-a="keep" aria-label="Close">${icoX}</button></div><div class="nb">${L.map(sumBody).join("")}</div></div>`;$("st").appendChild(m)}
const qpos=R=>{const Q=R.qz.questions;let n=0,i=0;Q.forEach((q,k)=>{if(!isPage(q)){n++;if(k<=R.i)i=n}});return{i,n}};
function sumBlock(b){
 if(b.kind==="text")return `<div class="sb text"><div class="sbb">${Array.isArray(b.items)&&b.items.length?`<ul>${b.items.map(x=>`<li>${md(x)}</li>`).join("")}</ul>`:md(b.body)}</div></div>`;
 const body=Array.isArray(b.items)&&b.items.length?`<ul>${b.items.map(x=>`<li>${md(x)}</li>`).join("")}</ul>`:md(b.body);
 return `<div class="sb ${b.kind}"><div class="sbh"><span>${SBK[b.kind]}</span>${b.title?`<em>${md(b.title)}</em>`:""}</div><div class="sbb">${body}</div></div>`}
function sumBody(q){
 return `<div class="card sumh"><h2>${md(q.title)}</h2>${q.intro?`<p>${md(q.intro)}</p>`:""}${q.builds?`<span class="chip b">BUILDS ON: ${esc(q.builds.toUpperCase())}</span>`:""}</div>${q.blocks.map(sumBlock).join("")}`}

/* ---------- Study pages: sections slide in one after another and their text types in. A tap on the screen finishes the section that is playing. ---------- */
const TP={tok:0,skip:null,lab:null};
/* while a page is typing, the main button reads SKIP and finishes the section; when it is done the button goes back */
function tpBtn(on,label){const b=document.getElementById("main");if(!b)return;if(on){if(TP.lab===null)TP.lab=b.innerHTML;b.textContent=label||"SKIP ›"}else if(TP.lab!==null){b.innerHTML=TP.lab;TP.lab=null}}
function tpUnits(sec){const u=[],w=document.createTreeWalker(sec,NodeFilter.SHOW_ALL,{acceptNode:n=>n.nodeType===3?(n.parentElement&&n.parentElement.closest(".katex,.katex-display,.mx")?NodeFilter.FILTER_REJECT:(n.data.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT)):(n.nodeType===1&&n.matches(".katex-display,.katex,.mx")?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP)});
 let n;while(n=w.nextNode()){if(n.nodeType===3)u.push({t:n,s:n.data});else u.push({e:n});}
 return u}
function tpAnimate(){const R=S.run,q=R&&curQ();TP.tok++;TP.skip=null;TP.all=false;TP.lab=null;if(!q||!isPage(q))return;
 if(typeof Brilliant!=="undefined"&&Brilliant.isBrilliantPage(q))return;
 const useTw=typeof isTypewriterOn==="function"&&isTypewriterOn()&&!calm();
 const body=document.querySelector("#app > :not(.out) .body")||document.querySelector(".body");if(!body)return;
 const secs=[...body.querySelectorAll(".sumh,.sb,.tst,.fw")],seen=Math.min(R.ui.tpDone||0,secs.length),scr=body.closest(".scr");
 const tap=e=>{if(e.target.closest("#main"))return;if(TP.skip)TP.skip()};
 if(scr)scr.addEventListener("pointerdown",tap,{passive:true});
 if(!useTw){
  secs.forEach((sec,i)=>{sec.hidden=i>=seen});
  let next=seen;const tok=TP.tok;
  const reveal=()=>{if(tok!==TP.tok||next>=secs.length){TP.skip=null;tpBtn(false);return}
   secs[next].hidden=false;next++;R.ui.tpDone=next;
   if(next<secs.length){TP.skip=reveal;tpBtn(true,"NEXT BLOCK ›")}else{TP.skip=null;tpBtn(false)}};
  if(next<secs.length)reveal();else{TP.skip=null;tpBtn(false)}
  if(next<secs.length)TP.skip=reveal;
  return}
 const todo=secs.slice(seen);if(!todo.length)return;
 const tok=TP.tok,prep=todo.map(sec=>{const isFlow=sec.classList.contains("fw"),u=isFlow?[]:tpUnits(sec);u.forEach(x=>{if(x.t)x.t.data="";else x.e.style.visibility="hidden"});sec.classList.add("tpre");return{sec,u}});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 (async()=>{for(const p of prep){if(tok!==TP.tok)return;
   p.sec.classList.add("tin");p.sec.scrollIntoView({block:"nearest",behavior:"smooth"});
   const total=p.u.reduce((a,x)=>a+(x.t?x.s.length:6),0);let done=false,fin;const pr=new Promise(r=>fin=r);
   const show=()=>{R.ui.tpDone=Math.max(R.ui.tpDone||0,secs.indexOf(p.sec)+1);p.u.forEach(x=>{if(x.t)x.t.data=x.s;else x.e.style.visibility=""});done=true;fin()};
   TP.skip=show;tpBtn(true);if(TP.all)show();await sleep(TP.all||calm()?0:220);
   if(!done&&tok===TP.tok){const cps=Math.max(55,total/2.2);let k=0,last=performance.now();
    const tick=now=>{if(done||tok!==TP.tok)return;k+=(now-last)/1000*cps;last=now;let left=Math.floor(k);
     for(const x of p.u){if(x.t){const m=Math.min(x.s.length,left);x.t.data=x.s.slice(0,m);left-=m;if(m<x.s.length)break}else{if(left>=6){x.e.style.visibility="";left-=6}else break}}
     if(p.u.every(x=>x.t?x.t.data.length===x.s.length:x.e.style.visibility==="")){show();return}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
   await pr;if(tok!==TP.tok)return;await sleep(TP.all?0:160)}
  TP.skip=null;tpBtn(false)})()}
