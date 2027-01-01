/* ---------- theme (v2.0.4: Auto / Light / Dark) ---------- */
const K_THEME="gradis.v1.theme";
const THEME_MODES=["auto","light","dark"];
function getThemePref(){try{const v=localStorage.getItem(K_THEME);return THEME_MODES.includes(v)?v:"auto"}catch(_){return"auto"}}
function applyTheme(pref){
 const mode=THEME_MODES.includes(pref)?pref:getThemePref();
 const dark=mode==="dark"||(mode==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);
 document.documentElement.dataset.theme=dark?"dark":"light";
 document.documentElement.dataset.themePref=mode;
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute("content",dark?"#11172a":"#eef3ff");
}
function setThemePref(mode){
 if(!THEME_MODES.includes(mode))return;
 try{localStorage.setItem(K_THEME,mode)}catch(_){}
 applyTheme(mode);
}
applyTheme();
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(getThemePref()==="auto")applyTheme("auto")})}catch(_){}
/* ---------- summary animation preference (v2.0.5: instant by default) ---------- */
const K_TW="gradis.v1.typewriter";
const isTypewriterOn=()=>{try{return localStorage.getItem(K_TW)==="1"}catch(_){return false}};
function toggleTypewriter(){try{localStorage.setItem(K_TW,isTypewriterOn()?"0":"1")}catch(_){}}
/* ---------- events ---------- */
document.addEventListener("scroll",e=>{const t=e.target;if(t.id==="slr"){const first=t.firstElementChild,gap=parseFloat(getComputedStyle(t).columnGap)||0,i=first?Math.round(t.scrollLeft/(first.offsetWidth+gap)):0;document.querySelectorAll("#dts i").forEach((d,k)=>d.classList.toggle("on",k===i))}},true);
document.addEventListener("scroll",e=>{const t=e.target;if(t.classList&&t.classList.contains("tk")){const i=Math.round(t.scrollLeft/t.clientWidth);t.parentNode.querySelectorAll(".tkd i").forEach((d,k)=>d.classList.toggle("on",k===i))}},true);
function ddShut(d){d.classList.remove("open");const b=d.querySelector(".ddb");if(b)b.setAttribute("aria-expanded","false")}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&typeof SCRATCH!=="undefined"&&SCRATCH.open){e.preventDefault();scratchClose();return}if(e.key==="Escape"&&document.querySelector(".modal")){e.preventDefault();closeModal();return}
 const padOpen=typeof SCRATCH!=="undefined"&&SCRATCH.open;
 if(S.scr==="flash"&&!padOpen&&!document.querySelector(".modal")&&S.run&&S.run.flipped){
  if(e.key==="1"||e.key==="ArrowLeft"){e.preventDefault();if(typeof flashRate==="function")flashRate(false);return}
  if(e.key==="2"||e.key==="ArrowRight"){e.preventDefault();if(typeof flashRate==="function")flashRate(true);return}
 }
 /* div role="button" with data-a (e.g. the Trophy Shelf box): Enter or Space taps it */
 if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.getAttribute&&e.target.getAttribute("role")==="button"&&e.target.dataset&&e.target.dataset.a&&e.target.tagName!=="BUTTON"){e.preventDefault();e.target.click();return}
 if(S.scr==="flash"&&!padOpen&&(e.key===" "||e.key==="Enter")&&!document.querySelector(".modal")&&!e.target.closest("button")){e.preventDefault();if(typeof flashFlip==="function")flashFlip();return}if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("gap")){e.preventDefault();const g=[...document.querySelectorAll(".gap")],i=g.indexOf(e.target);if(g[i+1])g[i+1].focus();else e.target.blur()}if(e.key==="Escape")document.querySelectorAll(".dd.open").forEach(ddShut)});
function syncRail(){document.querySelectorAll(".cpl").forEach(p=>p.classList.toggle("on",!!document.querySelector('.qg[data-gi="'+p.dataset.gi+'"].open')))}
function bind(){const g=$("gi");if(g)requestAnimationFrame(()=>{const R=S.run,m=R.qz.questions.length*2;g.style.left=Math.max(0,Math.min(100,(R.cal+m)/(2*m)*100))+"%"});
 document.querySelectorAll("[data-cu]").forEach(el=>{const to=+el.dataset.cu,d=+el.dataset.d||0;if(calm()||!isFinite(to))return;const t0=performance.now()+300,D=900;el.textContent=(0).toFixed(d);const f=now=>{const k=Math.max(0,Math.min(1,(now-t0)/D)),v=1-Math.pow(1-k,3);el.textContent=(to*v).toFixed(d);if(k<1&&document.contains(el))requestAnimationFrame(f)};requestAnimationFrame(f)})}
function save(){const b=document.querySelector(".body");if(b)S.run.keepScroll=b.scrollTop}
document.addEventListener("input",e=>{if(e.target.id==="sq"){S.q=e.target.value;$("sl").innerHTML=subRows();return}if(e.target.id==="sh-q"){S.shQ=e.target.value;const sb=$("sh-body");if(sb&&typeof sheetBodyHtml==="function")sb.innerHTML=sheetBodyHtml(S.subj);return}if(typeof deckOnInput==="function"&&deckOnInput(e.target))return;const R=S.run;if(!R||S.scr!=="q")return;const q=curQ(),t=e.target;
 if(t.dataset.gap!=null){R.ans[R.i][+t.dataset.gap]=t.value;t.classList.toggle("has",!!t.value);t.style.width=gapW(t.value)+"px"}else if(t.id==="sh"||t.id==="sqe"||t.id==="exe"||t.id==="pse")R.ans[R.i]=t.value;else if(t.id==="nv")R.ans[R.i].v=t.value;else if(t.id==="nu")R.ans[R.i].u=t.value;else if(t.dataset.g!=null)R.ans[R.i][t.dataset.g]=t.value;else if(t.dataset.st!=null)R.ans[R.i].x[+t.dataset.st]=t.value;else if(t.dataset.fc!=null)R.ans[R.i].text[t.dataset.fc]=t.value;else if(t.dataset.bf!=null)R.ans[R.i].f=t.value;else if(t.dataset.mt!=null){mathInput(t,R.ans[R.i]);return}
 refreshBtn()});
/* tapping the text box of a node that also asks for its shape selects that node's slot, so the next shape tapped lands there */
document.addEventListener("focusin",e=>{const t=e.target,R=S.run;if(!R||S.scr!=="q"||R.checked||t.dataset.fc==null)return;const q=curQ(),n=q.nodes.find(x=>x.id===t.dataset.fc);if(!n||!fcAsk(n).includes("shape"))return;R.ui.n=n.id;document.querySelectorAll(".fn.sel").forEach(x=>x.classList.remove("sel"));t.closest(".fn").classList.add("sel")});
document.addEventListener("change",e=>{const R=S.run;if(R&&S.scr==="q"&&e.target.dataset.g!=null){R.ans[R.i][e.target.dataset.g]=e.target.value;refreshBtn()}});
function refreshBtn(){const R=S.run,q=curQ(),b=$("main");if(!b)return;const conf=R.qz.confidence&&R.mode!=="study";b.classList.toggle("off",!(answered(q,R.ans[R.i])&&(!conf||R.conf[R.i]!=null)))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const [k,...r]=b.dataset.a.split(":"),v=r.join(":"),R=S.run;
 if(typeof acAction==="function"&&acAction(k,v,b))return;
 if(typeof bookAction==="function"&&bookAction(k,v,b))return;
 if(typeof commAction==="function"&&commAction(k,v,b))return;
 switch(k){
 case"toast":return toast(v);
 case"tkflip":{const t=b.querySelector(".tk"),n=t.children.length,i=Math.round(t.scrollLeft/t.clientWidth);t.scrollTo({left:((i+1)%n)*t.clientWidth,behavior:calm()?"auto":"smooth"});return}
 case"dot":{const[id,s,i]=v.split(":"),c=CH[id];if(!c)return;const p=(s==="c"?c.cur:c.prev)[+i],el=$("cd-"+id);if(!p||!el)return;el.textContent=(s==="p"?(c.pl||"Before")+" · ":"")+p.t;const svg=b.closest("svg");if(svg)svg.querySelectorAll(".dtp.sel").forEach(x=>x.classList.remove("sel"));const d=$("dt-"+id+"-"+s+"-"+i);if(d)d.classList.add("sel");return}
 case"home":S.tab="home";return scr("home");
 case"buddy":if(typeof buddyAction==="function")buddyAction(v);return;
 case"act1":if(typeof GradisAct1!=="undefined")GradisAct1.handleAction(v);return;
 case"sprint":if(typeof startSprint==="function")startSprint();return;
 case"mistakes":if(typeof startMistakeDrill==="function")startMistakeDrill(v||null);return;
 case"mixed":if(typeof startMixedDrill==="function")startMixedDrill(v||S.subj);return;
 case"mock":if(typeof mockAction==="function")mockAction(v);return;
 case"hm":{
  if(v.startsWith("tog:")){
   const sName=decodeURIComponent(v.slice(4));
   S.hmOpen=S.hmOpen||{};
   S.hmOpen[sName]=!S.hmOpen[sName];
   if(S.scr==="list")scr("list");
   return;
  }
  if(v.startsWith("jump:")){
   const gi=Number(v.slice(5));
   S.open=S.open||{};
   if(window.WIDE){
    Object.keys(S.open).forEach(ok=>{if(ok.startsWith(S.subj+"|"))S.open[ok]=false});
   }
   S.open[S.subj+"|"+gi]=true;
   scr("list");
   setTimeout(()=>{
    const el=document.querySelector(`.qg[data-gi="${gi}"]`);
    if(el)el.scrollIntoView({behavior:calm()?"auto":"smooth",block:"start"});
   },40);
   return;
  }
  if(v.startsWith("load:")){
   const sName=decodeURIComponent(v.slice(5));
   const sObj=typeof getSubject==="function"?getSubject(sName):null;
   if(sObj&&!sObj.loaded){
    toast("LOADING HEATMAP…");
    loadSubject(sObj).then(()=>{if(S.scr==="subres"&&S.rsub===sName)scr("subres")}).catch(()=>toast("COULD NOT LOAD SUBJECT"));
   }
   return;
  }
  if(v.startsWith("fix:")){
   const rest=v.slice(4),sep=rest.indexOf(":");
   if(sep>0&&typeof startChapterFix==="function"){
    startChapterFix(decodeURIComponent(rest.slice(0,sep)),decodeURIComponent(rest.slice(sep+1)));
   }
   return;
  }
  return;
 }
 case"cram":if(typeof startCramMode==="function")startCramMode(v||S.subj);return;
 case"decks":if(typeof deckAction==="function")deckAction(v);return;
 case"note":if(typeof noteAction==="function")noteAction(v);return;
 case"sheet":if(typeof sheetAction==="function")sheetAction(v);return;
 case"qjump":if(typeof jumpToQuestion==="function")jumpToQuestion(v);return;
 case"flag":{
  if(v==="tog"&&typeof toggleFlag==="function")return toggleFlag();
  if(v==="nav"&&typeof openFlagNav==="function")return openFlagNav();
  if(v==="finish"&&S.run){S.run.flagWarned=true;closeModal();return finish()}
  return;
 }
 case"bmk":{
  const bmkDone=on=>{b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",on?"Remove bookmark":"Bookmark");b.innerHTML=icoStar(on);if(typeof buzz==="function")buzz(6);toast(on?"SAVED TO BOOKMARKS":"REMOVED FROM BOOKMARKS")};
  if(v==="q"&&S.run&&S.scr==="q"){
   const q=curQ(),qz=S.run.qz,qid=q&&((q._mQid)||(qz&&qz.qid)),subN=(q&&q._mSub)||S.subj,fileN=(q&&q._mFile)||(qz&&qz.file)||"";
   if(!q||!qid||!q.id)return;
   bmkDone(toggleBookmark(subN,qid,fileN,q.id));
   return;
  }
  if(v==="fc"&&S.run&&S.run.flash){
   const c=S.run.cards[S.run.i];
   if(!c||!c.qid||!c.id)return;
   bmkDone(toggleBookmark(c.sub,c.qid,c.file,c.id));
   return;
  }
  if(v.startsWith("rv:")){
   const parts=v.slice(3).split(":").map(decodeURIComponent);
   if(parts.length>=4)bmkDone(toggleBookmark(parts[0],parts[1],parts[2],parts[3]));
   return;
  }
  return;
 }
 case"flash":if(typeof startFlashcards==="function")startFlashcards(v||S.subj);return;
 case"fc":{
  if(v==="flip"&&typeof flashFlip==="function")return flashFlip();
  if(v==="rate:1"&&typeof flashRate==="function")return flashRate(true);
  if(v==="rate:0"&&typeof flashRate==="function")return flashRate(false);
  if(v==="quit"){const wasCustom=!!(S.run&&S.run.customDeck);S.run=null;return scr(wasCustom?"decks":"list")}
  return;
 }
 case"goal":if(typeof buddyOpenGoal==="function")buddyOpenGoal();return;
 case"pad":if(typeof scratchAction==="function")scratchAction(v);return;
 case"calco":return calcOpen();
 case"calcx":return calcClose();
 case"calc":return calcKey(v);
 case"finback":{const i=DATA[S.subj]?DATA[S.subj].indexOf(S.quiz):-1;scr("list");const el=i>=0&&document.querySelector('[data-a="quiz:'+i+'"]');if(el){const g=el.closest(".qg");if(g&&!g.classList.contains("open")){const h=g.querySelector("[data-a^=grp]");if(h)h.click()}const bd=document.querySelector(".body");el.scrollIntoView({block:"center"})}return}
 case"tab":if(v==="labs"&&typeof SCR.labs!=="function")return;S.tab=v;return scr(v==="results"?"hist":v);
 case"subjgo":{const j=v.lastIndexOf(":"),n=v.slice(0,j),f=v.slice(j+1);S.from=f;return openSubject(n)}
 case"quizgo":{const j=v.lastIndexOf(":"),n=v.slice(0,j),i=v.slice(j+1);S.from="home";return openQuizLazy(n,+i,(sub,quiz)=>{S.subj=sub.name||sub.n;S.quiz=quiz;if(typeof isLesson==="function"&&isLesson(quiz)){S.mode="study";return startRun()}S.mode="exam";scr("landing")})}
 case"continue":{const nu=nextUpLazy();if(nu)return openQuizLazy(nu.sub,nu.quiz?nu.quiz.file:null,(sub,quiz)=>{S.subj=sub.name||sub.n;S.quiz=quiz;if(typeof isLesson==="function"&&isLesson(quiz)){S.mode="study";return startRun()}S.mode="exam";scr("landing")});return scr("subjects")}
 case"weak":{const j=v.lastIndexOf(":"),n=decodeURIComponent(v.slice(0,j)),file=decodeURIComponent(v.slice(j+1));return openQuizLazy(n,file,(sub,quiz)=>{S.subj=sub.name||sub.n;S.quiz=quiz;if(typeof isLesson==="function"&&isLesson(quiz)){S.mode="study";return startRun()}S.mode="exam";scr("landing")})}
 case"backlist":S.tab=S.from;return scr(S.from==="subjects"?"subjects":"home");
 case"dtab":S.dash=v;$("dash").innerHTML=dashHtml();return;
 case"cmap":{
  const d=window._CMAP&&window._CMAP[+v];
  const det=$("cmap-det");
  if(!d||!det)return;
  document.querySelectorAll(".cm-cell.sel").forEach(x=>x.classList.remove("sel"));
  b.classList.add("sel");
  const parts=[];
  if(d.exams)parts.push(d.exams+" quiz"+(d.exams>1?"zes":""));
  if(d.study)parts.push(d.study+" study session"+(d.study>1?"s":""));
  det.textContent=(d.isToday?"Today · ":"")+d.label+" · "+(parts.length?parts.join(" · "):"Rest day");
  return;
 }
 case"rsub":S.rsub=v;return scr("subres");
 case"backres":S.tab="results";return scr("hist");
 case"flt":S.flt=v;return scr("subjects");
 case"grp":{if(window.WIDE&&document.querySelector(".mdl")){S.open=S.open||{};const hs=[...document.querySelectorAll(".mdl-l .qg")],ps=[...document.querySelectorAll(".mdl-p")],cur=hs.find(x=>x.classList.contains("open")),tg=hs.find(x=>x.dataset.gi===v);
   if(!tg||cur===tg)return;
   hs.forEach(x=>{const on=x===tg;x.classList.toggle("open",on);const h=x.querySelector(".qg-h");if(h)h.setAttribute("aria-expanded",on);S.open[S.subj+"|"+x.dataset.gi]=on});
   ps.forEach(p=>p.classList.toggle("open",p.dataset.gi===v));
   const mr=$("mdl-r");if(mr)mr.scrollTop=0;
   return}
  const key=S.subj+"|"+v,el=b.closest(".qg"),o=!el.classList.contains("open");S.open=S.open||{};S.open[key]=o;el.classList.toggle("open",o);b.setAttribute("aria-expanded",o);syncRail();return}
 case"chj":{const key=S.subj+"|";S.open=S.open||{};document.querySelectorAll(".qg").forEach(el=>{const on=el.dataset.gi===v;el.classList.toggle("open",on);S.open[key+el.dataset.gi]=on;const h=el.querySelector(".qg-h");if(h)h.setAttribute("aria-expanded",on)});syncRail();const tg=document.querySelector('.qg[data-gi="'+v+'"]');setTimeout(()=>{if(tg)tg.scrollIntoView({block:"start",behavior:calm()?"auto":"smooth"})},calm()?0:340);return}
 case"back-list":return scr("list");
 case"chtab":{
  const [giStr,tk]=v.split(":"),gi=+giStr;
  S.chTab=S.chTab||{};S.chTab[S.subj+"|"+gi]=tk;
  const qs=DATA[S.subj]||[],gs=quizGroups(qs),g=gs[gi]||{k:"Chapter 1",items:qs.map((qz,i)=>({qz,i}))},s=sub(S.subj);
  const any=qs.some(z=>bestOf(z)!=null||(typeof isLesson==="function"&&isLesson(z)&&isLessonDone(z.qid)));
  const nu=nextUp(),ci=nu&&nu.s===S.subj?nu.i:qs.findIndex(z=>(typeof isLesson==="function"&&isLesson(z))?!isLessonDone(z.qid):bestOf(z)==null);
  const tagFor=i=>i===ci?(any?"NEXT UP":"START HERE"):"";
  const pre=typeof chapterPrereqStatus==="function"?chapterPrereqStatus(S.subj,g.k):{ok:true,items:[]};
  const wrap=document.querySelector('[data-chwrap="'+gi+'"]');
  if(wrap){wrap.innerHTML=chTrackContentHtml(g,gi,s,tagFor,pre);return}
  return scr("list");
 }
 case"lesson":{
  const qz=(DATA[S.subj]||[])[+v];if(!qz)return;
  S.quiz=qz;S.mode="study";return startRun();
 }
 case"prereq":{
  const parts=v.split(":"),kind=parts[0],arg=parts.slice(1).join(":");
  if(kind==="sub"){const pre=typeof subjectPrereqStatus==="function"?subjectPrereqStatus(arg):{ok:true,items:[]};openPrereqModal(arg,pre);return}
  if(kind==="ch"){const gs=quizGroups(DATA[S.subj]||[]),g=gs[+arg];if(g){const pre=typeof chapterPrereqStatus==="function"?chapterPrereqStatus(S.subj,g.k):{ok:true,items:[]};openPrereqModal(chName(S.subj,g.k)||g.k,pre)}return}
  return;
 }
 case"prereqgo":{
  closeModal();
  const target=getSubject(v);
  if(!target){toast("COURSE NOT AVAILABLE YET");return}
  if(target.archived&&typeof setShowArchived==="function"&&!isShowArchived()){setShowArchived(true)}
  S.from="subjects";return openSubject(target.n||target.name);
 }
 case"arch":{
  if(typeof setShowArchived==="function"){setShowArchived(!isShowArchived());toast(isShowArchived()?"SHOWING ARCHIVED SUBJECTS":"ARCHIVED SUBJECTS HIDDEN")}
  closeModal();
  if(S.scr==="subjects"||S.scr==="home")scr(S.scr);
  else settingsModal();
  return;
 }
 case"quiz":S.quiz=DATA[S.subj][+v];S.mode="exam";return scr("landing");
 case"landing":return scr("landing");
 case"resume":{const run=savedRun();if(run)return openQuizLazy(run.sub,run.file,()=>resumeRun());return resumeRun()}
 case"notes":return notesModal();
 case"mode":S.mode="exam";return scr("landing");
 case"mark":S.mark=v==="instant"?"instant":"overall";return scr("landing");
 case"start":return startRun();
 case"quit":return quitModal();
 case"keep":closeModal();return;
 case"settings":return settingsModal();
 case"sfx":Sfx.set(!Sfx.isOn());closeModal();return settingsModal();
 case"theme":setThemePref(v);closeModal();return settingsModal();
 case"tw":toggleTypewriter();closeModal();return settingsModal();
 case"offline":offlineAction(v);return;
 case"backup":backupAction(v);return;
 case"sharecard":if(typeof exportProgressCard==="function")exportProgressCard();return;
 case"export":backupAction("open");return;
 case"clear":return modal(`<h3>Delete all results?</h3><p>This removes your scores and history from this device. It can't be undone.</p><button class="btn" data-a="clear2" style="background:var(--cor);box-shadow:1px 1px 0 var(--cord),2px 2px 0 var(--cord),3px 3px 0 var(--cord),4px 4px 0 var(--cord)">DELETE</button><button class="btn w" data-a="keep" style="margin-bottom:0">CANCEL</button>`);
 case"clear2":HIST=[];saveHist();clearRun();closeModal();S.tab="home";return scr("home");
 case"install":if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null}closeModal();return;
 case"reload":return applyUpdate();
 case"retry":return boot();
 case"leave":{const wasSprint=!!(S.run&&S.run.sprint),wasMistakes=!!(S.run&&S.run.mistakes),wasMixed=!!(S.run&&S.run.mixed),wasMock=!!(S.run&&S.run.mock),mSub=S.run&&S.run.mSub;clearInterval(S.tm);if(!wasSprint&&!wasMistakes&&!wasMixed&&!wasMock)clearRun();S.run=null;if(wasSprint){S.tab="home";return scr("home")}if(wasMistakes||wasMixed){if(mSub)return scr("list");S.tab="home";return scr("home")}if(wasMock)return scr("list");return scr("landing")}
 case"result":return scr("result");
 case"redo":return redoMissed();
 case"review":return scr("review");
 case"rev":scr("review");const el=$("rv"+v);if(el)el.scrollIntoView();return;
 }
 if(!R||S.scr!=="q")return;if(R.checked||isPage(curQ())){if(k==="main"){return mainAct()}if(k!=="hint"&&!["flr","flp","fln","fls","fla","st","cm","br","trw","fvo","fvx","fvq"].includes(k))return}
 const q=curQ(),a=R.ans[R.i];save();
 switch(k){
 case"fvo":R.ui.fv=true;R.ui.fvq=false;return renderQ();
 case"fvx":R.ui.fv=false;R.ui.fvq=false;return renderQ();
 case"fvq":R.ui.fvq=!R.ui.fvq;return renderQ();
 case"main":return mainAct();
 case"ddt":{const dd=b.closest(".dd");document.querySelectorAll(".dd.open").forEach(x=>{if(x!==dd)ddShut(x)});const o=!dd.classList.contains("open");dd.classList.toggle("open",o);b.setAttribute("aria-expanded",o);if(o)setTimeout(()=>dd.scrollIntoView({block:"nearest",behavior:calm()?"auto":"smooth"}),calm()?0:260);return}
 case"ddp":{const j=v.indexOf(":"),key=v.slice(0,j),val=v.slice(j+1),dd=b.closest(".dd");a[key]=val;dd.querySelector(".ddv").textContent=val||"–";dd.querySelectorAll(".ddo").forEach(x=>x.classList.toggle("on",x===b&&!!val));ddShut(dd);dd.classList.add("ddpick");setTimeout(()=>dd.classList.remove("ddpick"),400);refreshBtn();return}
 case"hint":R.sx=null;R.hint=true;return renderQ();
 case"show":return studyShow();
 case"conf":R.sx=null;R.conf[R.i]=+v;return renderQ();
 case"pick":R.ans[R.i]=+v;R.sx={i:R.i,v:+v};break;
 case"tog":{const i=+v,s=a.indexOf(i);s>=0?a.splice(s,1):a.push(i);R.sx={i:R.i,v:i};break}
 case"tf":R.ans[R.i]=v==="true";R.sx={i:R.i,v:v==="true"};break;
 case"as":R.ans[R.i]=v;R.sx={i:R.i,v};break;
 case"ml":{const i=+v;if(a[i]!=null){delete a[i];R.ui.l=null}else R.ui.l=i;break}
 case"mr":{const ri=+v,ex=Object.keys(a).find(l=>a[l]===ri);if(ex!=null){delete a[ex];break}if(R.ui.l==null){toast("TAP A TERM FIRST");return}R.mx={l:R.ui.l,s:0};R.sx={i:R.i,v:R.ui.l};a[R.ui.l]=ri;R.ui.l=null;break}
 case"up":case"dn":{const p=+v,t=k==="up"?p-1:p+1;if(t<0||t>=a.length)return;ORDP=ordRects();[a[p],a[t]]=[a[t],a[p]];buzz(6);break}
 case"lab":R.ui.l=R.ui.l===v?null:v;if(R.ui.l&&R.ui.t!=null){a[R.ui.t]=v;R.sx={i:R.i,v:R.ui.t};R.ui.l=null;R.ui.t=null}break;
 case"dot":{const i=+v;if(a[i]){delete a[i];break}if(R.ui.l){Object.keys(a).forEach(x=>{if(a[x]===R.ui.l)delete a[x]});a[i]=R.ui.l;R.sx={i:R.i,v:i};R.ui.l=null}else{R.ui.t=R.ui.t===i?null:i;toast("NOW PICK A LABEL")}break}
 case"cb":{const i=+v;R.sx={i:R.i,v:R.ui.g!=null?"g"+R.ui.g:"b"+i};if(R.ui.g!=null){Object.keys(a).forEach(x=>{if(a[x]===i)delete a[x]});a[R.ui.g]=i;R.ui.g=null;R.ui.b=null}else R.ui.b=R.ui.b===i?null:i;break}
 case"cg":{const i=+v;if(a[i]!=null){delete a[i];break}if(R.ui.b!=null){a[i]=R.ui.b;R.sx={i:R.i,v:"g"+i};R.ui.b=null}else{R.ui.g=R.ui.g===i?null:i;toast("NOW PICK A BLOCK")}break}
 case"fcn":{if(a.shapes[v]){delete a.shapes[v];break}R.ui.n=R.ui.n===v?null:v;break}
 case"fcs":{let id=R.ui.n;if(!id){const f=q.nodes.filter(n=>fcAsk(n).includes("shape")&&!a.shapes[n.id]);if(f.length===1)id=f[0].id}if(!id){toast("TAP A DASHED SLOT FIRST");return}a.shapes[id]=v;R.sx={i:R.i,v:"n"+id};R.ui.n=null;break}
 case"dsl":case"dsc":case"dfx":case"dor":if(diaTap(k,v,q,a,R))break;return;
 case"sqr":R.ui.ran=a||"";R.keepScroll=(document.querySelector(".body")||{}).scrollTop;break;
 case"sqk":sqlKey(v);return;
 case"exk":exKey2(v);return;
 case"flr":case"flp":case"fln":case"fls":case"fla":flowAct(k,v);return;
 case"trw":trWatch();return;
 case"exr":if(q.type==="exec"&&!R.ui.busy)exRunNow(q,R);return;
 case"ps":if(typeof pseudoAction==="function")pseudoAction(v);return;
 case"st":if(typeof stepperAct==="function")stepperAct(v);return;
 case"prf":if(typeof proofAction==="function")proofAction(v);return;
 case"cm":if(typeof cmemAction==="function")cmemAction(v);return;
 case"br":if(typeof brilliantAction==="function")brilliantAction(v);return;
 case"grc":case"gpt":case"grn":if(growTap(k,v,q,a,R,e))break;return;
 case"tbx":if(tableTap(v,q,a,R))break;return;
 case"dbp":case"dbt":case"dbc":case"dbn":case"dbe":case"dbl":case"dbf":case"dbr":if(drawTap(k,v,q,a,R))break;return;
 case"mk":mathKey(v,a);return;
 case"prev":return prev();
 case"bl":{const n=+v;R.sx={i:R.i,v:"l"+n};if(q.type==="bugfix"||q.type==="stepfix")a.l=a.l===n?null:n;else{const s=a.indexOf(n);if(s>=0)a.splice(s,1);else{if(q.bugs.length===1)a.length=0;a.push(n)}}break}
 case"bf":a.f=+v;R.sx={i:R.i,v:"f"+v};break;
 case"scheme":a.show=true;break;
 case"tick":{const[i,kk]=v.split(":").map(Number);a.t[i][kk]=!a.t[i][kk];break}
 default:return}
 renderQ()});
function quitModal(){
 if(S.run&&S.run.lab){S.run=null;scr("labs");return}
 modal(`<h3>Leave this quiz?</h3><p>Your progress in this attempt will be lost.</p><button class="btn" data-a="keep">KEEP GOING</button><button class="btn w" data-a="leave" style="margin-bottom:0">LEAVE QUIZ</button>`);
}
/* drag to reorder: rows glide to their new places (FLIP), the lifted row follows the finger and settles with a spring when dropped */
let drag=null,ORDP=null;
const stk=()=>{const s=$("st");return s.getBoundingClientRect().width/s.offsetWidth||1};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function ordRects(){const m={};document.querySelectorAll("#ol .ord").forEach(r=>{m[r.dataset.it]=r.getBoundingClientRect().top});return m}
function ordFlip(){const P=ORDP;ORDP=null;if(!P||calm())return;const k=stk(),rows=[...document.querySelectorAll("#ol .ord")];
 rows.forEach(r=>{if(r.classList.contains("drag"))return;const d=(P[r.dataset.it]-r.getBoundingClientRect().top)/k;if(!d)return;r.style.transition="none";r.style.transform=`translateY(${d}px)`});
 void document.body.offsetHeight;
 rows.forEach(r=>{if(!r.style.transform)return;r.style.transition="transform .32s cubic-bezier(.34,1.4,.64,1)";r.style.transform="";setTimeout(()=>{r.style.transition=""},360)})}
document.addEventListener("pointerdown",e=>{const h=e.target.closest("[data-h]");if(!h||S.scr!=="q")return;drag={pos:+h.dataset.h};e.preventDefault();buzz(8);redrawOrd()});
function redrawOrd(){const R=S.run,q=curQ();ORDP=ordRects();$("ol").innerHTML=ordHtml(q,R.ans[R.i],false,drag?drag.pos:-1);ordFlip()}
document.addEventListener("pointermove",e=>{if(!drag)return;const R=S.run,a=R.ans[R.i],rows=[...document.querySelectorAll("#ol .ord")];const y=e.clientY;let t=drag.pos;/* move one place only when the finger passes the middle of the neighbour: no swapping back and forth */
 const nx=rows[drag.pos+1],pv=rows[drag.pos-1],mid=r=>{const b=r.getBoundingClientRect();return b.top+b.height/2};
 if(nx&&y>mid(nx))t=drag.pos+1;else if(pv&&y<mid(pv))t=drag.pos-1;
 if(t!==drag.pos){const [it]=a.splice(drag.pos,1);a.splice(t,0,it);drag.pos=t;buzz(5);redrawOrd()}});
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>{if(drag){const p=drag.pos;drag=null;redrawOrd();const el=document.querySelector('#ol .ord[data-pos="'+p+'"]');if(el&&!calm())el.classList.add("settle")}}));
/* matching: a coloured line joins each pair (it draws itself when you make the pair); after checking, wrong pairs show the right line dashed in green */
function matchLines(){const mt=document.querySelector(".mt"),R=S.run;if(!mt||!R||S.scr!=="q")return;const q=curQ(),a=R.ans[R.i],svg=mt.querySelector(".mln");if(!svg)return;
 const mr=mt.getBoundingClientRect(),k=stk(),ch=R.checked;let h="";
 const pt=(l,r)=>{const L=mt.querySelector('[data-a="ml:'+l+'"]'),Rr=mt.querySelector('[data-a="mr:'+r+'"]');if(!L||!Rr)return null;const lb=L.getBoundingClientRect(),rb=Rr.getBoundingClientRect();return[(lb.right-mr.left)/k,(lb.top+lb.height/2-mr.top)/k,(rb.left-mr.left)/k,(rb.top+rb.height/2-mr.top)/k]};
 const path=(p,col,cls)=>{const mx=(p[0]+p[2])/2;return `<path class="${cls||""}" pathLength="1" d="M${p[0]},${p[1]} C${mx},${p[1]} ${mx},${p[3]} ${p[2]},${p[3]}" stroke="${col}"/><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${col}"/><circle cx="${p[2]}" cy="${p[3]}" r="5" fill="${col}"/>`};
 if(ch)q.pairs.forEach(([l,r])=>{if(a[l]!==r){const p=pt(l,r);if(p)h+=path(p,"#2fb5a3","fix")}});
 Object.entries(a).forEach(([l,r])=>{const p=pt(l,r);if(!p)return;const fresh=!ch&&R.mx&&R.mx.l==l&&!R.mx.s;const ok=q.pairs.some(([x,y])=>x==l&&y===r);h+=path(p,ch?(ok?"#2fb5a3":"#ff7a59"):MC[l],fresh?"new":"")});
 if(R.mx)R.mx.s=1;svg.innerHTML=h}
function settingsModal(){
 const tp=getThemePref();
 const offSum = typeof offlineSummary === "function" ? offlineSummary() : null;
 const offTxt = offSum && offSum.totalReal ? ` · ${offSum.readyCount}/${offSum.totalReal} offline` : "";
 const thm=`<div class="thm-box"><div class="lbl">THEME</div><div class="thm-seg" role="group" aria-label="Theme">${[["auto","AUTO"],["light","LIGHT"],["dark","DARK"]].map(([m,lb])=>`<button type="button" class="${tp===m?"on":""}" data-a="theme:${m}" aria-pressed="${tp===m}">${lb}</button>`).join("")}</div></div>`;
 modal(
  `<div class="set-mod">` +
    `<div class="set-hd"><div><h3>Settings</h3><p class="set-sub">Gradis ${APP_VERSION} · ${navigator.onLine?"online":"offline"}${HIST.length?" · "+HIST.length+" result"+(HIST.length>1?"s":"")+" saved":""}${offTxt}</p></div><button type="button" class="iconb set-x" data-a="keep" aria-label="Close settings">${icoX}</button></div>` +
    `${thm}` +
    `<div class="set-list">` +
      `${deferredPrompt?'<button type="button" class="btn" data-a="install">INSTALL APP</button>':""}` +
      `${AC.cfg?'<button type="button" class="btn w" data-a="account">ACCOUNT &amp; SYNC</button>':""}` +
      `<button type="button" class="btn w" data-a="offline:open">OFFLINE SUBJECTS (${typeof offlineSummary==="function"?offlineSummary().readyCount+"/"+offlineSummary().totalReal:"MANAGE"})</button>` +
      `<button type="button" class="btn w" data-a="goal">EXAM COUNTDOWN: ${typeof loadGoal==="function"&&loadGoal()?esc(loadGoal().name.toUpperCase()):"OFF"}</button>` +
      `<button type="button" class="btn w" data-a="sfx">SOUND EFFECTS: ${Sfx.isOn()?"ON":"OFF"}</button>` +
      `<button type="button" class="btn w" data-a="tw">SUMMARY TYPEWRITER: ${isTypewriterOn()?"ON":"OFF"}</button>` +
      `${typeof ARCHIVED_SUBS!=="undefined"&&ARCHIVED_SUBS.length?`<button type="button" class="btn w" data-a="arch">ARCHIVED SUBJECTS (${ARCHIVED_SUBS.length}): ${isShowArchived()?"SHOWN":"HIDDEN"}</button>`:""}` +
      `<button type="button" class="btn w" data-a="backup:open">BACKUP &amp; RESTORE (.JSON)</button>` +
      `<button type="button" class="btn w set-danger" data-a="clear">CLEAR RESULTS</button>` +
      `<button type="button" class="btn w" data-a="keep" style="margin-bottom:0">CLOSE</button>` +
    `</div>` +
  `</div>`
 );
}
/* ---------- Offline Subject Manager & Backup / Restore Modals (v2.3.3) ---------- */
let _pendingBackup = null;

function _offRowParts(s) {
  const info = offlineSubInfo(s);
  const enc = encodeURIComponent(s.n);
  const subTxt = info.busy
    ? `Downloading… ${info.cached}/${info.total} files (${info.pct}%)`
    : info.ready
      ? `Saved offline · ${info.total} files ready`
      : `${info.total} files · not saved yet`;
  const btn = info.busy
    ? `<button type="button" class="off-btn" disabled>${info.pct}%</button>`
    : info.ready
      ? `<button type="button" class="off-btn rm" data-a="offline:rm:${enc}" aria-label="Remove ${esc(s.n)} offline files">REMOVE</button>`
      : `<button type="button" class="off-btn dl" data-a="offline:dl:${enc}" aria-label="Download ${esc(s.n)} for offline">SAVE ↓</button>`;
  return { info, enc, subTxt, btn };
}

function openOfflineModal() {
  const prevList = document.querySelector(".off-list");
  const keepScroll = prevList ? prevList.scrollTop : 0;
  const subs = (typeof SUBJ !== "undefined" ? SUBJ : [])
    .filter(x => !x.hidden && !x.sample && x.files && x.files.length)
    .sort((a, b) => a.n.localeCompare(b.n));
  const sum = typeof offlineSummary === "function" ? offlineSummary() : { readyCount: 0, totalReal: subs.length };
  const anyBusy = subs.some(s => offlineSubInfo(s).busy);
  const allReady = subs.length > 0 && sum.readyCount === subs.length;

  const rows = subs.map(s => {
    const { info, enc, subTxt, btn } = _offRowParts(s);
    return `<div class="off-row${info.ready ? " ready" : ""}" data-sub="${enc}">` +
      `<div class="off-dot" style="background:${s.c}"></div>` +
      `<div class="off-tx"><b>${esc(s.n)}</b><small>${esc(subTxt)}</small>${info.busy ? `<div class="off-bar"><i style="width:${info.pct}%"></i></div>` : ""}</div>` +
      btn +
    `</div>`;
  }).join("");

  modal(
    `<div class="off-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">OFFLINE MANAGER · ${navigator.onLine ? "ONLINE" : "OFFLINE"}</span>` +
        `<h3>Download Subjects</h3>` +
      `</div>` +
      `<p class="bdr-sub">${sum.readyCount} of ${subs.length} subject${subs.length === 1 ? "" : "s"} saved in persistent offline storage (survives app updates).</p>` +
      `<div class="off-list">${rows || '<div class="empty">No downloadable subjects found.</div>'}</div>` +
      `${!allReady && subs.length ? `<button class="btn" data-a="offline:all"${anyBusy || !navigator.onLine ? " disabled" : ""}>DOWNLOAD ALL SUBJECTS ↓</button>` : ""}` +
      `<button class="btn w" data-a="keep" style="margin-bottom:0">CLOSE</button>` +
    `</div>`
  );
  const shell = document.querySelector(".modal .card");
  if (shell) shell.classList.add("mock-shell");
  const list = document.querySelector(".off-list");
  if (list && keepScroll) list.scrollTop = keepScroll;
}

/* Live progress: update the one row in place (no flicker, no scroll jump); rebuild only when the state changes */
function _offProgress(name) {
  return st => {
    if (!document.querySelector(".off-mod")) return;
    const sub = getSubject(name);
    const row = sub ? document.querySelector(`.off-row[data-sub="${encodeURIComponent(sub.n)}"]`) : null;
    const bar = row ? row.querySelector(".off-bar i") : null;
    if (st.busy && row && bar) {
      const { subTxt } = _offRowParts(sub);
      row.querySelector("small").textContent = subTxt;
      bar.style.width = st.pct + "%";
      const b = row.querySelector(".off-btn");
      if (b) b.textContent = st.pct + "%";
    } else {
      openOfflineModal();
    }
  };
}

async function offlineAction(v) {
  if (v === "open") {
    openOfflineModal();
    if (typeof refreshOfflineStatus === "function") {
      await refreshOfflineStatus();
      if (document.querySelector(".off-mod")) openOfflineModal();
    }
    return;
  }
  if (v.startsWith("dl:")) {
    const name = decodeURIComponent(v.slice(3));
    await downloadSubjectOffline(name, _offProgress(name));
    if (document.querySelector(".off-mod")) openOfflineModal();
    if (S.scr === "subjects") scr("subjects");
    return;
  }
  if (v.startsWith("rm:")) {
    const name = decodeURIComponent(v.slice(3));
    await removeSubjectOffline(name);
    if (document.querySelector(".off-mod")) openOfflineModal();
    if (S.scr === "subjects") scr("subjects");
    return;
  }
  if (v === "all") {
    if (!navigator.onLine) { toast("CONNECT TO INTERNET FIRST"); return; }
    const subs = SUBJ.filter(x => !x.hidden && !x.sample && x.files && x.files.length && !offlineSubInfo(x).ready);
    for (const s of subs) {
      await downloadSubjectOffline(s.n, _offProgress(s.n));
    }
    if (document.querySelector(".off-mod")) openOfflineModal();
    if (S.scr === "subjects") scr("subjects");
    return;
  }
}

function openBackupModal() {
  const mCount = typeof loadMastery === "function" ? Object.keys(loadMastery()).length : 0;
  const b = typeof loadBuddy === "function" ? loadBuddy() : { trophies: 0 };

  if (_pendingBackup && _pendingBackup.ok) {
    const sm = _pendingBackup.summary;
    const when = sm.exportedAt && !isNaN(new Date(sm.exportedAt)) ? new Date(sm.exportedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Unknown date";
    modal(
      `<div class="bk-mod">` +
        `<div class="bdr-head">` +
          `<span class="bd-tag">RESTORE BACKUP · VALIDATED ✓</span>` +
          `<h3>Ready to Restore</h3>` +
        `</div>` +
        `<div class="bk-sum">` +
          `<div><b>${sm.results}</b><span>Quizzes</span></div>` +
          `<div><b>${sm.mastery}</b><span>Mastery Qs</span></div>` +
          `<div><b>${sm.trophies}/6</b><span>Trophies</span></div>` +
        `</div>` +
        `<p class="bdr-sub">Backup date: <b>${esc(when)}</b>${sm.sourceVer ? ` · Gradis ${esc(sm.sourceVer)}` : ""}. Choose how to apply it:</p>` +
        `<button class="btn" data-a="backup:apply:merge">MERGE WITH THIS DEVICE (SAFE)</button>` +
        `<button class="btn w bk-warn" data-a="backup:apply:replace">REPLACE ALL DATA ON THIS DEVICE</button>` +
        `<button class="btn w" data-a="backup:cancel" style="margin-bottom:0">CANCEL</button>` +
      `</div>`
    );
    return;
  }

  modal(
    `<div class="bk-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">ZERO-ACCOUNT PORTABILITY</span>` +
        `<h3>Backup &amp; Restore</h3>` +
      `</div>` +
      `<p class="bdr-sub">Save your entire Gradis progress to one offline <code>.json</code> file—results, mastery, mistake vault, exam countdown, and Buddy's trophies.</p>` +
      `<div class="bk-sum">` +
        `<div><b>${HIST.length}</b><span>Quizzes</span></div>` +
        `<div><b>${mCount}</b><span>Mastery Qs</span></div>` +
        `<div><b>${b.trophies || 0}/6</b><span>Trophies</span></div>` +
      `</div>` +
      `<button class="btn" data-a="backup:export">DOWNLOAD FULL BACKUP (.JSON)</button>` +
      `<button class="btn w" data-a="backup:pick">RESTORE FROM BACKUP FILE…</button>` +
      `<input type="file" id="bk-file-in" accept=".json,application/json" style="display:none">` +
      `<button class="btn w" data-a="keep" style="margin-bottom:0">CLOSE</button>` +
    `</div>`
  );

  const inp = document.getElementById("bk-file-in");
  if (inp) {
    inp.onchange = () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          const res = validateBackupPayload(parsed);
          if (!res.ok) {
            toast(res.error.toUpperCase());
            return;
          }
          _pendingBackup = res;
          openBackupModal();
        } catch (_) {
          toast("INVALID JSON BACKUP FILE");
        }
      };
      reader.onerror = () => toast("COULD NOT READ THE FILE");
      reader.readAsText(file);
    };
  }
}

function backupAction(v) {
  if (v === "open") { _pendingBackup = null; openBackupModal(); return; }
  if (v === "export") { downloadFullBackup(); return; }
  if (v === "pick") {
    const inp = document.getElementById("bk-file-in");
    if (inp) inp.click();
    return;
  }
  if (v === "cancel") { _pendingBackup = null; openBackupModal(); return; }
  if (v === "apply:merge" || v === "apply:replace") {
    if (!_pendingBackup || !_pendingBackup.ok) return;
    const mode = v.endsWith("replace") ? "replace" : "merge";
    try {
      applyBackup(_pendingBackup.normalized, mode);
    } catch (e) {
      console.error("Backup restore failed:", e);
      _pendingBackup = null;
      closeModal();
      toast("RESTORE FAILED");
      return;
    }
    _pendingBackup = null;
    closeModal();
    toast(mode === "replace" ? "BACKUP RESTORED ✓" : "BACKUP MERGED ✓");
    return;
  }
}

/* maths keypad: keep the cursor in the text box while keys are tapped */
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest(".mk"))e.preventDefault()});

/* ---------- Custom Offline Decks Editor & Peer .json Import (v2.4.2) ---------- */
let _deckDraft = null;
let _pendingDeckImport = null;

function deckOnInput(t) {
  if (!_deckDraft || !t) return false;
  if (t.id === "dk-title") { _deckDraft.title = t.value; return true; }
  if (t.id === "dk-sub") { _deckDraft.subject = t.value; return true; }
  if (t.id === "dk-bulk-ta") { _deckDraft.bulkText = t.value; return true; }
  if (t.dataset && t.dataset.dkf != null) {
    const i = +t.dataset.dkf;
    if (_deckDraft.cards[i]) _deckDraft.cards[i].front = t.value;
    return true;
  }
  if (t.dataset && t.dataset.dkb != null) {
    const i = +t.dataset.dkb;
    if (_deckDraft.cards[i]) _deckDraft.cards[i].back = t.value;
    return true;
  }
  if (t.dataset && t.dataset.dkh != null) {
    const i = +t.dataset.dkh;
    if (_deckDraft.cards[i]) _deckDraft.cards[i].hint = t.value;
    return true;
  }
  return false;
}

function openDeckEditor(deckId) {
  const existing = deckId && typeof getDeck === "function" ? getDeck(deckId) : null;
  if (!_deckDraft || (deckId !== undefined && _deckDraft._key !== (deckId || "__new__"))) {
    _deckDraft = existing
      ? {
          _key: existing.id,
          id: existing.id,
          title: existing.title,
          subject: existing.subject || "",
          bulkOpen: false,
          bulkText: "",
          cards: existing.cards.map(c => ({ id: c.id, front: c.front, back: c.back, hint: c.hint || "" }))
        }
      : {
          _key: "__new__",
          id: null,
          title: "",
          subject: "",
          bulkOpen: false,
          bulkText: "",
          cards: [
            { id: "", front: "", back: "", hint: "" },
            { id: "", front: "", back: "", hint: "" }
          ]
        };
  }
  _renderDeckEditorModal();
}

function _renderDeckEditorModal() {
  const d = _deckDraft;
  if (!d) return;
  const prevList = document.querySelector(".dk-ed-cards");
  const keepScroll = prevList ? prevList.scrollTop : 0;

  const rows = d.cards.map((c, idx) =>
    `<div class="dk-crow">` +
      `<div class="dk-chd"><span>CARD ${idx + 1}</span>` +
        `${d.cards.length > 1 ? `<button type="button" class="dk-rm" data-a="decks:rmcard:${idx}" aria-label="Remove card ${idx + 1}">×</button>` : ""}` +
      `</div>` +
      `<textarea class="dk-ta" data-dkf="${idx}" rows="2" placeholder="Front (question, term, or $formula$)">${esc(c.front)}</textarea>` +
      `<textarea class="dk-ta" data-dkb="${idx}" rows="2" placeholder="Back (answer or definition)">${esc(c.back)}</textarea>` +
      `<input class="dk-in" data-dkh="${idx}" placeholder="Optional hint or note" value="${esc(c.hint)}">` +
    `</div>`
  ).join("");

  const bulkBox = d.bulkOpen
    ? `<div class="dk-bulk">` +
        `<small>Paste one card per line as <code>Question | Answer</code> (optional <code>| Hint</code>).</small>` +
        `<textarea class="dk-ta" id="dk-bulk-ta" rows="4" placeholder="Ohm's Law | V = IR | Voltage = Current x Resistance">${esc(d.bulkText || "")}</textarea>` +
        `<button type="button" class="btn w dk-sm-btn" data-a="decks:bulkgo">APPEND PASTED CARDS</button>` +
      `</div>`
    : "";

  modal(
    `<div class="dk-mod">` +
      `<div class="mock-head">` +
        `<div><span class="lbl">${d.id ? "EDIT CUSTOM DECK" : "NEW CUSTOM DECK"}</span><h3>${d.id ? esc(d.title || "Edit Deck") : "Build Offline Deck"}</h3></div>` +
        `<button class="iconb" data-a="decks:close" aria-label="Close">${icoX}</button>` +
      `</div>` +
      `<label class="fl" for="dk-title">DECK TITLE</label>` +
      `<input class="fld" id="dk-title" maxlength="80" placeholder="e.g. Circuit Analysis Ch 2 Formulas" value="${esc(d.title)}">` +
      `<label class="fl" for="dk-sub">SUBJECT / COURSE TAG (OPTIONAL)</label>` +
      `<input class="fld" id="dk-sub" maxlength="48" placeholder="e.g. Physics, Linear Algebra, Biology" value="${esc(d.subject)}">` +
      `<div class="dk-bar">` +
        `<span class="lbl">CARDS (${d.cards.length})</span>` +
        `<button type="button" class="dk-link" data-a="decks:bulk">${d.bulkOpen ? "HIDE BULK PASTE" : "BULK PASTE (Q | A)"}</button>` +
      `</div>` +
      bulkBox +
      `<div class="dk-ed-cards">${rows}</div>` +
      `<button type="button" class="btn w dk-sm-btn" data-a="decks:addcard">${icoPlus} ADD CARD</button>` +
      `<button type="button" class="btn" data-a="decks:save">SAVE DECK</button>` +
      `${d.id ? `<button type="button" class="btn w bk-warn" data-a="decks:del:${encodeURIComponent(d.id)}">${icoTrash} DELETE DECK</button>` : ""}` +
      `<button type="button" class="btn w" data-a="decks:close" style="margin-bottom:0">CANCEL</button>` +
    `</div>`
  );
  const shell = document.querySelector(".modal .card");
  if (shell) shell.classList.add("mock-shell");
  const list = document.querySelector(".dk-ed-cards");
  if (list && keepScroll) list.scrollTop = keepScroll;
}

function _openDeckImportConfirm() {
  const p = _pendingDeckImport;
  if (!p || !p.ok) return;
  const dk = p.deck;
  modal(
    `<div class="dk-mod">` +
      `<div class="bdr-head">` +
        `<span class="bd-tag">PEER DECK · VALIDATED</span>` +
        `<h3>Import "${esc(dk.title)}"?</h3>` +
      `</div>` +
      `<div class="bk-sum">` +
        `<div><b>${dk.cards.length}</b><span>Cards</span></div>` +
        `<div><b>${esc(dk.subject || "Custom")}</b><span>Subject</span></div>` +
        `<div><b>100%</b><span>Offline</span></div>` +
      `</div>` +
      `<p class="bdr-sub">This adds a copy to your offline decks without overwriting any existing decks or quiz history.</p>` +
      `<button type="button" class="btn" data-a="decks:impgo">IMPORT DECK</button>` +
      `<button type="button" class="btn w" data-a="decks:impcancel" style="margin-bottom:0">CANCEL</button>` +
    `</div>`
  );
}

function deckAction(v) {
  if (v === "open") {
    S.tab = "study";
    return scr("decks");
  }
  if (v === "new") {
    _deckDraft = null;
    openDeckEditor(null);
    return;
  }
  if (v === "close") {
    _deckDraft = null;
    closeModal();
    return;
  }
  if (v.startsWith("edit:")) {
    _deckDraft = null;
    openDeckEditor(decodeURIComponent(v.slice(5)));
    return;
  }
  if (v.startsWith("play:")) {
    if (typeof startCustomDeck === "function") startCustomDeck(decodeURIComponent(v.slice(5)));
    return;
  }
  if (v.startsWith("share:")) {
    if (typeof exportDeckJson === "function") exportDeckJson(decodeURIComponent(v.slice(6)));
    return;
  }
  if (v === "addcard" && _deckDraft) {
    _deckDraft.cards.push({ id: "", front: "", back: "", hint: "" });
    _renderDeckEditorModal();
    const list = document.querySelector(".dk-ed-cards");
    if (list) list.scrollTop = list.scrollHeight;
    return;
  }
  if (v.startsWith("rmcard:") && _deckDraft) {
    const idx = Number(v.slice(7));
    if (_deckDraft.cards.length > 1 && idx >= 0 && idx < _deckDraft.cards.length) {
      _deckDraft.cards.splice(idx, 1);
      _renderDeckEditorModal();
    }
    return;
  }
  if (v === "bulk" && _deckDraft) {
    _deckDraft.bulkOpen = !_deckDraft.bulkOpen;
    _renderDeckEditorModal();
    return;
  }
  if (v === "bulkgo" && _deckDraft) {
    const lines = String(_deckDraft.bulkText || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const parsed = [];
    lines.forEach(line => {
      const parts = line.split("|").map(s => s.trim());
      if (parts.length >= 2 && parts[0] && parts[1]) {
        parsed.push({ id: "", front: parts[0], back: parts[1], hint: parts[2] || "" });
      }
    });
    if (!parsed.length) {
      toast("USE FORMAT: QUESTION | ANSWER");
      return;
    }
    _deckDraft.cards = _deckDraft.cards.filter(c => c.front.trim() || c.back.trim()).concat(parsed);
    _deckDraft.bulkText = "";
    _deckDraft.bulkOpen = false;
    _renderDeckEditorModal();
    toast(`ADDED ${parsed.length} CARD${parsed.length > 1 ? "S" : ""}`);
    return;
  }
  if (v === "save" && _deckDraft) {
    if (!_deckDraft.title.trim()) { toast("ENTER A DECK TITLE"); return; }
    const saved = saveDeck(_deckDraft);
    if (!saved) { toast("ADD AT LEAST ONE COMPLETE CARD"); return; }
    _deckDraft = null;
    closeModal();
    toast("DECK SAVED OFFLINE");
    if (S.scr === "decks") scr("decks");
    return;
  }
  if (v.startsWith("del:")) {
    const id = decodeURIComponent(v.slice(4));
    const dk = getDeck(id);
    if (!dk) return;
    modal(
      `<h3>Delete "${esc(dk.title)}"?</h3>` +
      `<p>This permanently removes this custom deck from this device.</p>` +
      `<button class="btn" data-a="decks:del2:${encodeURIComponent(id)}" style="background:var(--cor);box-shadow:1px 1px 0 var(--cord),2px 2px 0 var(--cord),3px 3px 0 var(--cord),4px 4px 0 var(--cord)">DELETE</button>` +
      `<button class="btn w" data-a="decks:edit:${encodeURIComponent(id)}" style="margin-bottom:0">CANCEL</button>`
    );
    return;
  }
  if (v.startsWith("del2:")) {
    const id = decodeURIComponent(v.slice(5));
    deleteDeck(id);
    _deckDraft = null;
    closeModal();
    toast("DECK DELETED");
    if (S.scr === "decks") scr("decks");
    return;
  }
  if (v === "import") {
    let inp = document.getElementById("dk-file-in");
    if (!inp) {
      inp = document.createElement("input");
      inp.type = "file";
      inp.id = "dk-file-in";
      inp.accept = ".json,application/json";
      inp.style.display = "none";
      document.body.appendChild(inp);
    }
    inp.value = "";
    inp.onchange = () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          const res = validateDeckPayload(parsed);
          if (!res.ok) { toast(res.error.toUpperCase()); return; }
          _pendingDeckImport = res;
          _openDeckImportConfirm();
        } catch (_) {
          toast("INVALID JSON DECK FILE");
        }
      };
      reader.onerror = () => toast("COULD NOT READ FILE");
      reader.readAsText(file);
    };
    inp.click();
    return;
  }
  if (v === "impgo") {
    if (!_pendingDeckImport || !_pendingDeckImport.ok) return;
    const created = importDeckPayload(_pendingDeckImport.deck);
    _pendingDeckImport = null;
    closeModal();
    if (created) {
      toast("DECK IMPORTED");
      scr("decks");
    } else {
      toast("COULD NOT IMPORT DECK");
    }
    return;
  }
  if (v === "impcancel") {
    _pendingDeckImport = null;
    closeModal();
    return;
  }
}

/* ---------- Built-In Rough-Work Scratchpad (v2.4.3) ---------- */
const SCRATCH = { open: false, tool: "pen", color: "ink", size: 0, grid: true, _drawing: false, _cur: null };
const _SC_COLORS = {
  ink: () => (document.documentElement.dataset.theme === "dark" ? "#eef3ff" : "#1c2a5e"),
  blu: () => "#4f7cff",
  cor: () => "#ff7a59"
};

function _scSlot(create) {
  const R = typeof S !== "undefined" ? S.run : null;
  if (!R) return null;
  if (!R._pad) {
    if (!create) return null;
    R._pad = {};
  }
  const k = String(R.i || 0);
  if (!R._pad[k]) {
    if (!create) return null;
    R._pad[k] = { strokes: [], cleared: null };
  }
  return R._pad[k];
}

function scratchHasInk() {
  const slot = _scSlot(false);
  return !!(slot && slot.strokes && slot.strokes.length > 0);
}

function _scSyncBadge() {
  const has = scratchHasInk();
  ["q-pad-btn", "fc-pad-btn"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("has", has);
  });
}

function _scPeekText() {
  const R = typeof S !== "undefined" ? S.run : null;
  if (!R) return "";
  let raw = "";
  if (R.flash && R.cards && R.cards[R.i]) {
    raw = R.cards[R.i].front || "";
  } else if (typeof curQ === "function" && curQ()) {
    const q = curQ();
    raw = q.type === "assertion" ? (q.assertion || "") : (q.question || "");
  }
  const plain = String(raw).replace(/\$\$?|\*\*|`/g, "").replace(/\s+/g, " ").trim();
  return plain.length > 96 ? plain.slice(0, 95) + "…" : plain;
}

function _scPaintStroke(ctx, st, w, h) {
  if (!st || !st.pts || !st.pts.length) return;
  const isErase = st.tool === "eraser";
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalCompositeOperation = isErase ? "destination-out" : "source-over";
  ctx.strokeStyle = isErase ? "#000" : ((_SC_COLORS[st.color] || _SC_COLORS.ink)());
  ctx.lineWidth = isErase ? (st.size ? 22 : 14) : (st.size ? 5.2 : 2.6);

  const pts = st.pts;
  ctx.beginPath();
  if (pts.length === 1) {
    const x = pts[0][0] * w, y = pts[0][1] * h;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
  } else {
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    for (let i = 1; i < pts.length - 1; i++) {
      const x1 = pts[i][0] * w, y1 = pts[i][1] * h;
      const x2 = pts[i + 1][0] * w, y2 = pts[i + 1][1] * h;
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0] * w, last[1] * h);
  }
  ctx.stroke();
  ctx.restore();
}

function _scRedraw() {
  const cv = document.getElementById("sc-cv");
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(rect.width * dpr);
  const bh = Math.round(rect.height * dpr);
  if (cv.width !== bw || cv.height !== bh) {
    cv.width = bw;
    cv.height = bh;
  }
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  const slot = _scSlot(false);
  if (slot && slot.strokes) {
    for (let i = 0; i < slot.strokes.length; i++) {
      _scPaintStroke(ctx, slot.strokes[i], rect.width, rect.height);
    }
  }
  const undoBtn = document.getElementById("sc-undo");
  if (undoBtn) undoBtn.disabled = !(slot && (slot.strokes.length || (slot.cleared && slot.cleared.length)));
  const clrBtn = document.getElementById("sc-clr");
  if (clrBtn) clrBtn.disabled = !(slot && slot.strokes.length);
}

function _scBindCanvas() {
  const cv = document.getElementById("sc-cv");
  if (!cv) return;

  const ptOf = e => {
    const r = cv.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))),
      Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)))
    ];
  };

  cv.onpointerdown = e => {
    if (e.button && e.button !== 0) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    const slot = _scSlot(true);
    if (!slot) return;
    slot.cleared = null;
    const st = {
      tool: SCRATCH.tool,
      color: SCRATCH.color,
      size: SCRATCH.size,
      pts: [ptOf(e)]
    };
    slot.strokes.push(st);
    if (slot.strokes.length > 60) slot.strokes.shift();
    SCRATCH._drawing = true;
    SCRATCH._cur = st;
    _scRedraw();
    _scSyncBadge();
  };

  cv.onpointermove = e => {
    if (!SCRATCH._drawing || !SCRATCH._cur) return;
    e.preventDefault();
    const p = ptOf(e);
    const pts = SCRATCH._cur.pts;
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.0025) {
      pts.push(p);
      _scRedraw();
    }
  };

  const finishStroke = e => {
    if (!SCRATCH._drawing) return;
    SCRATCH._drawing = false;
    SCRATCH._cur = null;
    try { cv.releasePointerCapture(e.pointerId); } catch (_) {}
    _scSyncBadge();
  };
  cv.onpointerup = finishStroke;
  cv.onpointercancel = finishStroke;
}

function _scRenderSheet(animate) {
  let host = document.getElementById("scratch");
  if (!SCRATCH.open) {
    if (host) host.remove();
    _scSyncBadge();
    return;
  }
  if (!host) {
    host = document.createElement("div");
    host.id = "scratch";
    ($("st") || document.body).appendChild(host);
  }
  host.className = animate ? "new" : "";
  const peek = _scPeekText();
  const isPen = SCRATCH.tool === "pen";

  host.innerHTML =
    `<div class="sc-back" data-a="pad:close"></div>` +
    `<div class="sc-sheet" role="dialog" aria-label="Rough-work scratchpad">` +
      `<div class="sc-hd">` +
        `<div class="sc-title">${icoPen}<span>ROUGH WORK</span></div>` +
        `<div class="sc-hacts">` +
          `<button type="button" class="sc-tbtn${SCRATCH.grid ? " on" : ""}" data-a="pad:grid" aria-pressed="${SCRATCH.grid}" aria-label="Toggle dot grid" title="Toggle grid">${icoGrid}</button>` +
          `<button type="button" class="sc-tbtn" id="sc-undo" data-a="pad:undo" aria-label="Undo last stroke" title="Undo">${icoUndo}</button>` +
          `<button type="button" class="sc-tbtn" id="sc-clr" data-a="pad:clear" aria-label="Clear scratchpad" title="Clear">${icoTrash}</button>` +
          `<button type="button" class="iconb sc-x" data-a="pad:close" aria-label="Close scratchpad">${icoX}</button>` +
        `</div>` +
      `</div>` +
      `${peek ? `<div class="sc-peek">${esc(peek)}</div>` : ""}` +
      `<div class="sc-cv-wrap${SCRATCH.grid ? " grid" : ""}">` +
        `<canvas id="sc-cv" class="sc-cv"></canvas>` +
      `</div>` +
      `<div class="sc-bar">` +
        `<div class="sc-grp" role="group" aria-label="Tool">` +
          `<button type="button" class="sc-pill${isPen ? " on" : ""}" data-a="pad:tool:pen" aria-pressed="${isPen}">${icoPen}<span>PEN</span></button>` +
          `<button type="button" class="sc-pill${!isPen ? " on" : ""}" data-a="pad:tool:eraser" aria-pressed="${!isPen}">${icoEraser}<span>ERASE</span></button>` +
        `</div>` +
        `<div class="sc-grp" role="group" aria-label="Ink color">` +
          `<button type="button" class="sc-dot c-ink${isPen && SCRATCH.color === "ink" ? " on" : ""}" data-a="pad:col:ink" aria-label="Ink color"></button>` +
          `<button type="button" class="sc-dot c-blu${isPen && SCRATCH.color === "blu" ? " on" : ""}" data-a="pad:col:blu" aria-label="Blue ink"></button>` +
          `<button type="button" class="sc-dot c-cor${isPen && SCRATCH.color === "cor" ? " on" : ""}" data-a="pad:col:cor" aria-label="Coral ink"></button>` +
        `</div>` +
        `<button type="button" class="sc-pill sc-sz" data-a="pad:size" aria-label="Toggle pen thickness">${SCRATCH.size ? "BOLD" : "FINE"}</button>` +
      `</div>` +
    `</div>`;

  _scBindCanvas();
  requestAnimationFrame(_scRedraw);
}

function scratchOpen() {
  if (!S.run || (S.scr !== "q" && S.scr !== "flash")) return;
  if (typeof CALC !== "undefined" && CALC.open) { CALC.open = false; if (typeof calcRender === "function") calcRender(); }
  SCRATCH.open = true;
  if (typeof buzz === "function") buzz(6);
  _scRenderSheet(true);
}

function scratchClose(silent) {
  if (!SCRATCH.open) return;
  SCRATCH.open = false;
  SCRATCH._drawing = false;
  SCRATCH._cur = null;
  _scRenderSheet(false);
  if (!silent && typeof buzz === "function") buzz(4);
}

function scratchAction(v) {
  if (v === "open") return scratchOpen();
  if (v === "close") return scratchClose();
  if (v === "grid") {
    SCRATCH.grid = !SCRATCH.grid;
    const wrap = document.querySelector(".sc-cv-wrap");
    if (wrap) wrap.classList.toggle("grid", SCRATCH.grid);
    const btn = document.querySelector('[data-a="pad:grid"]');
    if (btn) { btn.classList.toggle("on", SCRATCH.grid); btn.setAttribute("aria-pressed", String(SCRATCH.grid)); }
    return;
  }
  if (v === "size") {
    SCRATCH.size = SCRATCH.size ? 0 : 1;
    const btn = document.querySelector('[data-a="pad:size"]');
    if (btn) btn.textContent = SCRATCH.size ? "BOLD" : "FINE";
    return;
  }
  if (v.startsWith("tool:")) {
    SCRATCH.tool = v.slice(5) === "eraser" ? "eraser" : "pen";
    _scRenderSheet(false);
    return;
  }
  if (v.startsWith("col:")) {
    const c = v.slice(4);
    if (c === "ink" || c === "blu" || c === "cor") {
      SCRATCH.color = c;
      SCRATCH.tool = "pen";
      _scRenderSheet(false);
    }
    return;
  }
  if (v === "undo") {
    const slot = _scSlot(false);
    if (!slot) return;
    if (slot.strokes.length) {
      slot.strokes.pop();
    } else if (slot.cleared && slot.cleared.length) {
      slot.strokes = slot.cleared;
      slot.cleared = null;
    }
    _scRedraw();
    _scSyncBadge();
    return;
  }
  if (v === "clear") {
    const slot = _scSlot(false);
    if (!slot || !slot.strokes.length) return;
    slot.cleared = slot.strokes.slice();
    slot.strokes = [];
    _scRedraw();
    _scSyncBadge();
    toast("SCRATCHPAD CLEARED");
    return;
  }
}

window.addEventListener("resize", () => { if (SCRATCH.open) requestAnimationFrame(_scRedraw); });

/* ---------- Personal Error Logbook & Question Notes Controller (v2.5.1) ---------- */
let _noteCtx = null;

function _openNoteModal(ctx) {
  _noteCtx = ctx;
  const ex = typeof getNote === "function" ? getNote(ctx.qid, ctx.id) : null;
  const curTag = ctx.tag != null ? ctx.tag : ((ex && ex.tag) || "");
  const curText = ctx.text != null ? ctx.text : ((ex && ex.text) || "");
  _noteCtx.tag = curTag;

  const tagsHtml = (typeof NOTE_TAGS !== "undefined" ? NOTE_TAGS : []).map(([k, lbl]) =>
    `<button type="button" class="nt-pick t-${k}${curTag === k ? " on" : ""}" data-a="note:tag:${k}" aria-pressed="${curTag === k}">${lbl}</button>`
  ).join("");

  modal(
    `<div class="nt-mod">` +
      `<div class="mock-head">` +
        `<div><span class="lbl">ERROR LOGBOOK · ${esc((ctx.sub || "").toUpperCase())}</span><h3>${ex ? "Edit Question Note" : "Why Did I Miss This?"}</h3></div>` +
        `<button class="iconb" data-a="keep" aria-label="Close">${icoX}</button>` +
      `</div>` +
      `${ctx.qs ? `<div class="nt-snip">${esc(ctx.qs)}</div>` : ""}` +
      `<div class="fl">MISTAKE CAUSE (OPTIONAL)</div>` +
      `<div class="nt-tags" id="nt-tags" role="group" aria-label="Mistake cause">${tagsHtml}</div>` +
      `<label class="fl" for="nt-ta">YOUR TAKEAWAY OR MEMORY TRICK</label>` +
      `<textarea class="dk-ta nt-ta" id="nt-ta" rows="4" maxlength="800" placeholder="e.g. Forgot the minus sign in $V = -IR$, or misread 'NOT' in the stem...">${esc(curText)}</textarea>` +
      `<button type="button" class="btn" data-a="note:save">SAVE TO LOGBOOK</button>` +
      `${ex ? `<button type="button" class="btn w bk-warn" data-a="note:del">${icoTrash} REMOVE NOTE</button>` : ""}` +
      `<button type="button" class="btn w" data-a="keep" style="margin-bottom:0">CANCEL</button>` +
    `</div>`
  );
  const shell = document.querySelector(".modal .card");
  if (shell) shell.classList.add("mock-shell");
}

function _qSnippetOf(q) {
  if (!q) return "";
  const raw = q.type === "assertion" ? (q.assertion || "") : (q.question || "");
  return String(raw).replace(/\s+/g, " ").trim().slice(0, 140);
}

function _refreshAfterNote() {
  if (S.scr === "q" && typeof renderQ === "function") renderQ();
  else if (S.scr === "review" || S.scr === "logbook") scr(S.scr);
}

function noteAction(v) {
  if (v === "logbook") {
    S.tab = "study";
    S.logFlt = "all";
    return scr("logbook");
  }
  if (v.startsWith("flt:")) {
    S.logFlt = v.slice(4) || "all";
    return scr("logbook");
  }
  if (v === "q" && S.run && S.scr === "q") {
    const q = typeof curQ === "function" ? curQ() : null;
    const qz = S.run.qz;
    const qid = q && (q._mQid || (qz && qz.qid));
    if (!q || !qid || !q.id) return;
    _openNoteModal({
      sub: q._mSub || S.subj,
      qid,
      file: q._mFile || (qz && qz.file) || "",
      id: q.id,
      qs: _qSnippetOf(q)
    });
    return;
  }
  if (v.startsWith("rv:") && S.run && S.run.qz) {
    const idx = Number(v.slice(3));
    const q = S.run.qz.questions[idx];
    if (!q || !q.id) return;
    const qid = q._mQid || S.run.qz.qid;
    _openNoteModal({
      sub: q._mSub || S.subj,
      qid,
      file: q._mFile || S.run.qz.file || "",
      id: q.id,
      qs: _qSnippetOf(q)
    });
    return;
  }
  if (v.startsWith("edit:")) {
    const key = decodeURIComponent(v.slice(5));
    const ex = typeof loadNotes === "function" ? loadNotes()[key] : null;
    if (!ex) return;
    _openNoteModal({
      sub: ex.sub,
      qid: ex.qid,
      file: ex.f || "",
      id: ex.id,
      qs: ex.qs || ""
    });
    return;
  }
  if (v.startsWith("tag:") && _noteCtx) {
    const chosen = v.slice(4);
    _noteCtx.tag = _noteCtx.tag === chosen ? "" : chosen;
    document.querySelectorAll("#nt-tags .nt-pick").forEach(btn => {
      const on = btn.dataset.a === "note:tag:" + _noteCtx.tag;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    return;
  }
  if (v === "save" && _noteCtx) {
    const ta = document.getElementById("nt-ta");
    const txt = ta ? ta.value : "";
    if (!txt.trim() && !_noteCtx.tag) {
      toast("PICK A CAUSE OR WRITE A NOTE");
      return;
    }
    setNote(_noteCtx.sub, _noteCtx.qid, _noteCtx.file, _noteCtx.id, txt, _noteCtx.tag, _noteCtx.qs);
    _noteCtx = null;
    closeModal();
    toast("SAVED TO ERROR LOGBOOK");
    _refreshAfterNote();
    return;
  }
  if (v === "del" && _noteCtx) {
    deleteNoteByKey(masteryKey(_noteCtx.qid, _noteCtx.id));
    _noteCtx = null;
    closeModal();
    toast("NOTE REMOVED");
    _refreshAfterNote();
    return;
  }
  if (v.startsWith("delkey:")) {
    const key = decodeURIComponent(v.slice(7));
    deleteNoteByKey(key);
    toast("NOTE REMOVED");
    if (S.scr === "logbook") scr("logbook");
    return;
  }
}

/* ---------- Formula & Key-Facts Cheat Sheet Controller (v2.5.3) ---------- */
function sheetAction(v) {
  if (v.startsWith("open:")) {
    const name = v.slice(5) || S.subj;
    S.subj = name;
    S.shQ = "";
    S.shFlt = "all";
    S.shBlur = false;
    S.shRev = {};
    return scr("sheet");
  }
  if (v.startsWith("flt:")) {
    S.shFlt = v.slice(4) || "all";
    const sb = $("sh-body");
    if (sb && typeof sheetBodyHtml === "function") {
      sb.innerHTML = sheetBodyHtml(S.subj);
      document.querySelectorAll(".lb-flts .lb-flt").forEach(btn => {
        btn.classList.toggle("on", btn.dataset.a === "sheet:flt:" + S.shFlt);
      });
    } else {
      scr("sheet");
    }
    return;
  }
  if (v === "blur") {
    S.shBlur = !S.shBlur;
    S.shRev = {};
    if (typeof buzz === "function") buzz(6);
    if (S.shBlur) toast("SELF-TEST ON · TAP CARDS TO REVEAL");
    return scr("sheet");
  }
  if (v.startsWith("rev:") && S.shBlur) {
    const id = v.slice(4);
    S.shRev = S.shRev || {};
    const on = !S.shRev[id];
    S.shRev[id] = on;
    const card = document.getElementById("cs-" + id);
    if (card) {
      card.classList.toggle("rev", on);
      const cue = card.querySelector(".cs-cue");
      if (cue) cue.textContent = on ? "TAP TO HIDE" : "TAP TO REVEAL";
    }
    if (typeof buzz === "function") buzz(4);
    return;
  }
}

/* ---------- Shareable Offline Progress Card PNG (v2.5.4) ---------- */
function _pcRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function exportProgressCard() {
  try {
    const W = 900, H = 1120;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");

    /* Background */
    ctx.fillStyle = "#1c2a5e";
    ctx.fillRect(0, 0, W, H);

    /* Subtle top accent bar */
    ctx.fillStyle = "#ffcb3d";
    ctx.fillRect(0, 0, W, 14);

    /* Header */
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 44px 'DM Sans', system-ui, sans-serif";
    ctx.fillText("gradis", 60, 92);

    const dateStr = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    ctx.fillStyle = "#b9c8f4";
    ctx.font = "700 22px 'DM Sans', system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("STUDY PROGRESS · " + dateStr.toUpperCase(), W - 60, 88);
    ctx.textAlign = "left";

    /* Stats */
    const sk = typeof streakInfo === "function" ? streakInfo() : { cur: 0, best: 0 };
    const totalQ = Array.isArray(HIST) ? HIST.length : 0;
    const overallAvg = totalQ ? Math.round(HIST.reduce((a, h) => a + h.p, 0) / totalQ) : 0;
    const cm = typeof consistencyMapData === "function" ? consistencyMapData() : { days: [], activeDays: 0, totalSessions: 0 };

    const tiles = [
      { lbl: "DAY STREAK", val: String(sk.cur), sub: "Best: " + sk.best, col: "#ffcb3d" },
      { lbl: "QUIZZES", val: String(totalQ), sub: overallAvg ? "Avg " + overallAvg + "%" : "Getting started", col: "#5b8cff" },
      { lbl: "28-DAY ACTIVE", val: cm.activeDays + "/28", sub: cm.totalSessions + " sessions", col: "#2fb5a3" }
    ];

    const tw = 246, gap = 21;
    tiles.forEach((t, idx) => {
      const tx = 60 + idx * (tw + gap), ty = 136;
      _pcRoundRect(ctx, tx, ty, tw, 170, 22);
      ctx.fillStyle = "#263775";
      ctx.fill();
      ctx.fillStyle = t.col;
      _pcRoundRect(ctx, tx, ty, tw, 10, 5);
      ctx.fill();

      ctx.fillStyle = "#b9c8f4";
      ctx.font = "800 18px 'DM Sans', system-ui, sans-serif";
      ctx.fillText(t.lbl, tx + 22, ty + 46);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 54px 'DM Sans', system-ui, sans-serif";
      ctx.fillText(t.val, tx + 22, ty + 114);

      ctx.fillStyle = "#d5e0ff";
      ctx.font = "700 20px 'DM Sans', system-ui, sans-serif";
      ctx.fillText(t.sub, tx + 22, ty + 148);
    });

    /* 28-Day Consistency Mini-Grid Card */
    _pcRoundRect(ctx, 60, 336, W - 120, 300, 24);
    ctx.fillStyle = "#263775";
    ctx.fill();

    ctx.fillStyle = "#b9c8f4";
    ctx.font = "800 19px 'DM Sans', system-ui, sans-serif";
    ctx.fillText("28-DAY CONSISTENCY MAP", 90, 382);

    const wds = ["M", "T", "W", "T", "F", "S", "S"];
    const cellW = 86, cellH = 42, cGap = 16, gx0 = 90, gy0 = 424;
    ctx.font = "800 16px 'DM Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    wds.forEach((w, i) => {
      ctx.fillStyle = "#95a8df";
      ctx.fillText(w, gx0 + i * (cellW + cGap) + cellW / 2, gy0 - 12);
    });
    ctx.textAlign = "left";

    const lvlCols = { "-1": "rgba(255,255,255,0.06)", 0: "#1a2757", 1: "#1f6f68", 2: "#2fb5a3", 3: "#5eead4" };
    (cm.days || []).forEach((d, idx) => {
      const col = idx % 7, row = Math.floor(idx / 7);
      const cx = gx0 + col * (cellW + cGap), cy = gy0 + row * (cellH + 10);
      _pcRoundRect(ctx, cx, cy, cellW, cellH, 10);
      ctx.fillStyle = lvlCols[d.lvl] || "#1a2757";
      ctx.fill();
      if (d.isToday) {
        ctx.strokeStyle = "#ffcb3d";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    });

    /* Top Subjects Card */
    _pcRoundRect(ctx, 60, 666, W - 120, 340, 24);
    ctx.fillStyle = "#263775";
    ctx.fill();

    ctx.fillStyle = "#b9c8f4";
    ctx.font = "800 19px 'DM Sans', system-ui, sans-serif";
    ctx.fillText("TOP SUBJECTS", 90, 714);

    const bySub = {};
    (Array.isArray(HIST) ? HIST : []).forEach(h => {
      if (!h || !h.s) return;
      (bySub[h.s] = bySub[h.s] || []).push(h.p);
    });
    const topSubs = Object.entries(bySub)
      .map(([name, arr]) => ({ name, avg: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length), n: arr.length }))
      .sort((a, b) => b.avg - a.avg || b.n - a.n)
      .slice(0, 3);

    if (topSubs.length) {
      topSubs.forEach((s, idx) => {
        const sy = 746 + idx * 82;
        const sObj = typeof sub === "function" ? sub(s.name) : { c: "#5b8cff" };
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 26px 'DM Sans', system-ui, sans-serif";
        const nm = s.name.length > 26 ? s.name.slice(0, 25) + "…" : s.name;
        ctx.fillText(nm, 90, sy + 24);

        const gr = typeof grade === "function" ? grade(s.avg)[1] : "";
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffcb3d";
        ctx.fillText(`${gr} · ${s.avg}%`, W - 90, sy + 24);
        ctx.textAlign = "left";

        _pcRoundRect(ctx, 90, sy + 38, W - 180, 18, 9);
        ctx.fillStyle = "#182452";
        ctx.fill();

        const bw = Math.max(18, Math.round(((W - 180) * s.avg) / 100));
        _pcRoundRect(ctx, 90, sy + 38, bw, 18, 9);
        ctx.fillStyle = sObj.c || "#5b8cff";
        ctx.fill();
      });
    } else {
      ctx.fillStyle = "#b9c8f4";
      ctx.font = "700 24px 'DM Sans', system-ui, sans-serif";
      ctx.fillText("Complete your first quiz to display subject grades here.", 90, 810);
    }

    /* Footer */
    ctx.fillStyle = "#8fa4df";
    ctx.font = "700 20px 'DM Sans', system-ui, sans-serif";
    ctx.fillText("Offline Exam Prep · Gradis " + (typeof APP_VERSION !== "undefined" ? APP_VERSION : "2.5.4"), 60, H - 46);

    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `gradis-progress-${stamp}.png`;
    const dataUrl = cv.toDataURL("image/png");

    const webSave = () => {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("PROGRESS CARD SAVED (.PNG)");
    };

    const P = window.Capacitor && window.Capacitor.Plugins;
    if (typeof isNative === "function" && isNative() && P && P.Filesystem && P.Share) {
      const base64 = dataUrl.split(",")[1];
      P.Filesystem.writeFile({ path: filename, data: base64, directory: "CACHE" })
        .then(r => P.Share.share({ title: "My Gradis Progress", files: [r.uri] }))
        .then(() => toast("PROGRESS CARD READY TO SHARE"))
        .catch(e => { if (!(e && /cancel/i.test(e.message || ""))) webSave(); });
      return;
    }
    webSave();
  } catch (e) {
    console.error("Progress card export failed:", e);
    toast("COULD NOT CREATE CARD");
  }
}

/* ---------- PC Sidebar (#sbar) 5-Destination Upgrade & Lab Sync (v2.6.1) ---------- */
let _v26SbBusy = false;

function _v26BtnKey(btn) {
  if (!btn) return "";
  const a = (btn.dataset && btn.dataset.a) || "";
  if (a === "tab:home" || a === "home") return "home";
  if (a === "tab:subjects" || a === "subjects") return "subjects";
  if (a === "tab:study" || a === "study") return "study";
  if (a === "tab:results" || a === "results" || a === "hist") return "results";
  if (a === "tab:labs" || a === "labs") return "labs";
  if (a === "tab:community" || a === "community") return "community";
  const txt = (btn.textContent || "").replace(/\d+/g, "").trim().toUpperCase();
  if (txt === "HOME" || txt === "TODAY") return "home";
  if (txt === "SUBJECTS") return "subjects";
  if (txt === "STUDY") return "study";
  if (txt === "RESULTS" || txt === "STATS") return "results";
  if (txt === "LABS") return "labs";
  if (txt === "COMMUNITY" || txt === "CHAT") return "community";
  return "";
}

function v26SbarUpgrade() {
  if (_v26SbBusy) return;
  const sb = document.getElementById("sbar");
  if (!sb) return;
  _v26SbBusy = true;
  try {
    const dueN = typeof dueMistakes === "function" ? dueMistakes().length : 0;
    const hasLabs = typeof SCR !== "undefined" && typeof SCR.labs === "function";

    /* Map current screen to one of the 5 desktop destinations */
    const sc = (typeof S !== "undefined" && S.scr) || "home";
    const activeTab =
      sc === "home" ? "home" :
      (sc === "subjects" || sc === "list" || sc === "sheet" || sc === "landing") ? "subjects" :
      (sc === "study" || sc === "decks" || sc === "logbook" || sc === "focus") ? "study" :
      (sc === "labs" || /^lab[a-z]+$/.test(sc)) ? "labs" :
      (sc === "hist" || sc === "subres") ? "results" :
      (sc === "community") ? "community" :
      (typeof S !== "undefined" && S.tab) || "home";

    const byKey = {};
    sb.querySelectorAll(".sbn").forEach(btn => {
      const k = _v26BtnKey(btn);
      if (k && !byKey[k]) byKey[k] = btn;
    });

    /* Rename HOME -> TODAY and RESULTS -> STATS without breaking existing attributes/handlers */
    if (byKey.home) {
      const lbl = `${typeof icoHome !== "undefined" ? icoHome : ""}<span>TODAY</span>`;
      if (byKey.home.innerHTML !== lbl) byKey.home.innerHTML = lbl;
    }
    if (byKey.results) {
      const lbl = `${typeof icoChart !== "undefined" ? icoChart : ""}<span>STATS</span>`;
      if (byKey.results.innerHTML !== lbl) byKey.results.innerHTML = lbl;
    }

    /* Insert STUDY button right after SUBJECTS (or HOME) */
    let studyBtn = byKey.study;
    const anchor = byKey.subjects || byKey.home;
    if (!studyBtn && anchor) {
      studyBtn = document.createElement("button");
      studyBtn.type = "button";
      studyBtn.className = "sbn";
      studyBtn.dataset.a = "tab:study";
      anchor.insertAdjacentElement("afterend", studyBtn);
      byKey.study = studyBtn;
    }
    if (studyBtn) {
      if (!studyBtn.dataset.a) studyBtn.dataset.a = "tab:study";
      const stHtml = `${typeof icoStudy !== "undefined" ? icoStudy : ""}<span>STUDY</span>${dueN > 0 ? `<em class="sbn-b">${dueN}</em>` : ""}`;
      if (studyBtn.innerHTML !== stHtml) studyBtn.innerHTML = stHtml;
    }

    /* Ensure LABS button sits right after STUDY (and before STATS) */
    let labsBtn = byKey.labs;
    if (hasLabs && !labsBtn && studyBtn) {
      labsBtn = document.createElement("button");
      labsBtn.type = "button";
      labsBtn.className = "sbn";
      labsBtn.dataset.a = "tab:labs";
      labsBtn.innerHTML = `${typeof icoLab !== "undefined" ? icoLab : ""}<span>LABS</span>`;
      studyBtn.insertAdjacentElement("afterend", labsBtn);
      byKey.labs = labsBtn;
    } else if (labsBtn && studyBtn && byKey.results && labsBtn.compareDocumentPosition(byKey.results) & Node.DOCUMENT_POSITION_PRECEDING) {
      /* Move LABS before STATS so order is TODAY -> SUBJECTS -> STUDY -> LABS -> STATS */
      studyBtn.insertAdjacentElement("afterend", labsBtn);
    }

    /* Insert COMMUNITY as the last desktop sidebar tab (after STATS) */
    let commBtn = byKey.community;
    const commAnchor = byKey.results || byKey.labs || byKey.study || byKey.subjects || byKey.home;
    if (!commBtn && commAnchor) {
      commBtn = document.createElement("button");
      commBtn.type = "button";
      commBtn.className = "sbn";
      commBtn.dataset.a = "tab:community";
      commAnchor.insertAdjacentElement("afterend", commBtn);
      byKey.community = commBtn;
    }
    if (commBtn) {
      if (!commBtn.dataset.a) commBtn.dataset.a = "tab:community";
      const cmHtml = `${typeof icoComm !== "undefined" ? icoComm : ""}<span>COMMUNITY</span>`;
      if (commBtn.innerHTML !== cmHtml) commBtn.innerHTML = cmHtml;
    }

    /* Sync active .on highlight cleanly across all 6 desktop tabs */
    ["home", "subjects", "study", "labs", "results", "community"].forEach(k => {
      const btn = byKey[k];
      if (!btn) return;
      const isOn = k === activeTab;
      btn.classList.toggle("on", isOn);
      btn.setAttribute("aria-current", isOn ? "page" : "false");
    });
  } finally {
    _v26SbBusy = false;
  }
}

(function _initV26Sbar() {
  const hook = () => {
    if (typeof window.sbarSync === "function" && !window.sbarSync._v26) {
      const orig = window.sbarSync;
      const wrapped = function () {
        const res = orig.apply(this, arguments);
        v26SbarUpgrade();
        return res;
      };
      wrapped._v26 = true;
      window.sbarSync = wrapped;
    }
    v26SbarUpgrade();
  };

  /* Observe #st / #sbar so even lazily-built or rebuilt sidebars get upgraded immediately */
  const watch = () => {
    const st = document.getElementById("st") || document.body;
    if (!st || st._v26Obs || typeof MutationObserver === "undefined") return;
    st._v26Obs = true;
    const obs = new MutationObserver(() => {
      const sb = document.getElementById("sbar");
      if (sb && (!sb.querySelector('[data-a="tab:study"]') || sb.querySelector(".sbn.on") == null)) {
        v26SbarUpgrade();
      }
    });
    obs.observe(st, { childList: true, subtree: true });
  };

  hook();
  watch();
  document.addEventListener("DOMContentLoaded", () => { hook(); watch(); });
  window.addEventListener("load", () => { hook(); watch(); });
  setTimeout(() => { hook(); watch(); }, 350);
  setTimeout(() => { hook(); watch(); }, 1200);
})();

/* ---------- Prerequisite Gate Modal (v2.6.3) ---------- */
function openPrereqModal(title, pre) {
  if (!pre || pre.ok) return;
  const rows = pre.items.map(it =>
    `<div class="pre-row${it.ok ? " ok" : ""}">` +
      `<span class="pre-ck" aria-hidden="true">${it.ok ? "✓" : "!"}</span>` +
      `<div class="pre-tx">` +
        `<b>${esc(it.subject)} · ${esc(it.chapterLabel)}</b>` +
        `<small>${it.passed}/${it.minQuizzes} exam quiz${it.minQuizzes > 1 ? "zes" : ""} passed${it.minScore ? " (" + it.minScore + "%+ required)" : ""}</small>` +
      `</div>` +
      (!it.ok
        ? `<button type="button" class="chip y" data-a="prereqgo:${esc(it.subject)}">GO ›</button>`
        : `<span class="chip t">DONE</span>`) +
    `</div>`
  ).join("");
  modal(
    `<div class="pre-mod">` +
      `<div class="pre-hd"><span class="pre-ic">${icoLock}</span><div><span class="lbl">PREREQUISITE GATE</span><h3>${esc(title)}</h3></div></div>` +
      `<p>Pass the required exam quiz${pre.items.some(x => x.minQuizzes > 1) ? "zes" : ""} below to unlock this course.</p>` +
      `<div class="pre-list">${rows}</div>` +
      `<button type="button" class="btn w" data-a="keep" style="margin:14px 0 0">CLOSE</button>` +
    `</div>`
  );
}


/* ---------- v2.6.27 Smart 48/52 Split (Flowchart, Pseudo, Exec) + Free-Space Left-Pane Results ---------- */
(function _initV2627Layout() {
  function applySmartSplit() {
    const st = document.getElementById("st");
    if (!st || !st.classList.contains("wide")) return;
    if (typeof S === "undefined" || S.scr !== "q" || !S.run) return;
    const q = typeof curQ === "function" ? curQ() : null;
    if (!q || (typeof isPage === "function" && isPage(q))) return;

    const qpg = document.querySelector("#app > :not(.out) .qpg");
    if (!qpg) return;
    const qpl = qpg.querySelector(":scope > .qpl");
    const qpr = qpg.querySelector(":scope > .qpr");
    if (!qpl || !qpr) return;

    const isFlow = q.type === "flowchart";
    const isCodeEd = q.type === "pseudo" || q.type === "exec";

    if (isFlow || isCodeEd || qpg.classList.contains("qpg-split")) {
      qpg.classList.add("qpg-4852");
    }

    /* 1. Flowchart: components + instructions on the left (48%), interactive diagram on the right (52%) */
    if (isFlow) {
      qpg.classList.add("qpg-flow");
      const lbl = qpr.querySelector(":scope > .qpr-lbl");
      if (lbl) lbl.textContent = "FLOWCHART DIAGRAM";
      qpr.querySelectorAll('[data-fc-left="1"]').forEach(el => qpl.appendChild(el));
    }

    /* 2. Pseudo & Exec: examples, test results, trace on the left (48%), Brilliant coding panel on the right (52%) */
    if (isCodeEd) {
      qpg.classList.add("qpg-code");
      const lbl = qpr.querySelector(":scope > .qpr-lbl");
      if (lbl) lbl.textContent = q.type === "pseudo" ? "PSEUDOCODE EDITOR" : "CODE EDITOR";
      qpr.querySelectorAll('[data-move-left="1"]').forEach(el => qpl.appendChild(el));
    }

    /* 3. Smart free-space detector: move feedback (.fb) & note widget to left pane whenever left pane has room */
    const fbNodes = [...qpr.querySelectorAll(":scope > .fb, :scope > .qn-note, :scope > .qn-nadd")];
    if (fbNodes.length && qpg.classList.contains("qpg-split")) {
      if (isCodeEd || isFlow) {
        fbNodes.forEach(el => qpl.appendChild(el));
      } else {
        const fbH = fbNodes.reduce((sum, el) => sum + el.offsetHeight + 10, 0);
        const qplH = qpl.scrollHeight;
        const qplAvail = qpl.clientHeight || 0;
        const qprRestH = Math.max(0, qpr.scrollHeight - fbH);
        const leftHasFreeSpace = (qplAvail > 0 && qplH + fbH <= qplAvail + 18) || (qplH + 40 < qprRestH);
        if (leftHasFreeSpace) {
          fbNodes.forEach(el => qpl.appendChild(el));
        }
      }
    }
  }

  function install() {
    if (typeof window.qLayoutMode === "function" && !window.qLayoutMode._v2627) {
      const origLayout = window.qLayoutMode;
      const wrappedLayout = function (q, R) {
        if (q && (q.type === "flowchart" || q.type === "pseudo" || q.type === "exec")) {
          return (R && R.lab) ? "lab" : "split";
        }
        return origLayout.apply(this, arguments);
      };
      wrappedLayout._v2627 = true;
      window.qLayoutMode = wrappedLayout;
    }

    if (typeof window.renderQ === "function" && !window.renderQ._v2627) {
      const origRenderQ = window.renderQ;
      const wrappedRenderQ = function () {
        const res = origRenderQ.apply(this, arguments);
        applySmartSplit();
        return res;
      };
      wrappedRenderQ._v2627 = true;
      window.renderQ = wrappedRenderQ;
    }

    if (typeof window.render === "function" && !window.render._v2627) {
      const origRender = window.render;
      const wrappedRender = function () {
        const res = origRender.apply(this, arguments);
        applySmartSplit();
        return res;
      };
      wrappedRender._v2627 = true;
      window.render = wrappedRender;
    }
  }

  install();
  document.addEventListener("DOMContentLoaded", install);
  window.addEventListener("load", install);
  window.addEventListener("resize", () => requestAnimationFrame(applySmartSplit));
  window._v2627ApplySmartSplit = applySmartSplit;
})();
