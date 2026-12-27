/* v1.71 laptop layout: sidebar, two-pane quiz, preview + full view for big work areas. Phones never use any of this (window.WIDE is false there). */
window.WIDE=false;
const LABICO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>`;
const WK_BIG=["draw","plot","timing","kmap","chartfill"];
function wkWrap(q,R,h){if(!window.WIDE||!WK_BIG.includes(q.type))return h;const fv=!!R.ui.fv;
 return `<div class="wk${fv?" fv":""}"><div class="wkh"><button class="iconb" data-a="fvx" aria-label="Close full view">${icoX}</button><b>${esc(TYPES[q.type]||"")}</b><button class="btn wkd" data-a="fvx">DONE ✓</button></div>
<div class="sec wkl">YOUR ANSWER</div><div class="wkp"><button class="btn wko" data-a="fvo">⤢ OPEN FULL VIEW</button><div class="wkb"><div class="wki">${h}</div></div></div>
<div class="fq"><button class="btn fqb" data-a="fvq">? QUESTION</button>${R.ui.fvq?`<div class="fqc card">${md(q.question)}</div>`:""}</div></div>`}
function wkFit(){document.querySelectorAll("#app > :not(.out) .wk:not(.fv) .wkb").forEach(b=>{const i=b.firstElementChild;i.style.setProperty("--s",1);i.style.marginLeft="0";const w=i.scrollWidth,h=i.scrollHeight,bw=b.clientWidth,bh=b.clientHeight;const s=Math.min(1,bw/Math.max(w,1),bh/Math.max(h,1));i.style.setProperty("--s",s);i.style.marginLeft=Math.max(0,(bw-w*s)/2)+"px"})}

function sbarProfileHtml(){
 const ses=typeof AC!=="undefined"&&AC.ses;
 let name="Sign in",sub="Tap to sync progress",isAdm=false,av="?";
 if(ses&&ses.token){
  name=ses.displayName||ses.username||(ses.google?String(ses.google).split("@")[0]:"Account");
  isAdm=!!(ses.isAdmin||ses.role==="admin");
  sub=ses.username?"@"+ses.username:(ses.google?"Google linked":"Account & sync");
  av=(name||"?")[0].toUpperCase();
 }else{
  try{
   const g=JSON.parse(localStorage.getItem("gradis.v1.guest")||"null");
   if(g&&g.name){name=g.name;sub="Guest · Sign in to sync";av=name[0].toUpperCase()}
  }catch(_){}
 }
 let sk={cur:0,best:0,state:"none"},cb={cur:0,best:0,state:"none"};
 try{sk=streakInfo()}catch(_){}
 try{cb=comboInfo()}catch(_){}
 const skIc=sk.state==="lit"?FX.flame("#ff7a59","#ffcb3d","fl"):sk.state==="ice"?FX.ice:FX.snuff;
 const skRec=sk.cur===sk.best&&sk.cur>0;
 const skCap=sk.state==="lit"?(skRec?"REC":"ON"):sk.state==="ice"?"TODAY":"STREAK";
 const cbIc=cb.state==="live"||cb.state==="fading"?FX.bolt("#ffcb3d",cb.state==="fading"?"wn":"bz"):FX.bolt("#c3cde8");
 const cbCap=cb.cur===cb.best&&cb.cur>0?"REC":"COMBO";
 const avHtml=ses&&ses.token?esc(av):gicon("person");
 return `<div class="sb-prof" id="sbar-prof">`
  +`<button type="button" class="sb-ptop" data-a="account" aria-label="Open account profile">`
   +`<span class="sb-pav${isAdm?" adm":ses?" on":""}">${avHtml}</span>`
   +`<span class="sb-pinfo"><b>${esc(name)}${isAdm?'<em class="sb-padm">ADMIN</em>':""}</b><small>${esc(sub)}</small></span>`
   +`<span class="sb-parr" aria-hidden="true">›</span>`
  +`</button>`
  +`<button type="button" class="sb-pstats" data-a="tab:results" aria-label="Day streak ${sk.cur}, combo ${cb.cur}">`
   +`<span class="sb-pst${sk.state==="lit"?" lit":sk.state==="ice"?" ice":""}">${skIc}<b>${sk.cur}</b><small>${skCap}</small></span>`
   +`<i class="sb-psep" aria-hidden="true"></i>`
   +`<span class="sb-pst${cb.state==="live"?" lit":cb.state==="fading"?" warn":""}">${cbIc}<b>${cb.cur}</b><small>${cbCap}</small></span>`
  +`</button>`
 +`</div>`;
}

function sbarSync(){const st=$("st");let el=$("sbar");if(!window.WIDE){if(el)el.remove();st.classList.remove("hasbar");return}
 const hide=["q","splash","boot","error"].includes(S.scr)||!S.scr;st.classList.toggle("hasbar",!hide);if(hide){if(el)el.remove();return}
 if(!el){el=document.createElement("div");el.id="sbar";st.insertBefore(el,st.firstChild)}
 const T=[["home","HOME",icoHome],["subjects","SUBJECTS",icoBook],["results","RESULTS",icoChart],["labs","LABS",LABICO]];let tl="";try{tl=sbarProfileHtml()}catch(e){}
 el.innerHTML=`<div class="sblogo">${LOGO.badge(44)}<div class="lw">gradis</div></div>${T.map(([k,t,i])=>`<button class="sbn${S.tab===k?" on":""}" data-a="tab:${k}">${i}${t}</button>`).join("")}<div class="sbt">${tl}</div>`}
addEventListener("keydown",e=>{if(!window.WIDE||e.defaultPrevented)return;const k={ArrowDown:[0,90],ArrowUp:[0,-90],ArrowRight:[90,0],ArrowLeft:[-90,0]}[e.key];if(!k)return;const t=document.activeElement&&document.activeElement.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(t)||(document.activeElement&&document.activeElement.isContentEditable))return;
 const el=document.querySelector("#app > :not(.out) .wk.fv .wkb")||document.querySelector("#app > :not(.out) .body");if(!el)return;e.preventDefault();el.scrollBy({left:k[0],top:k[1],behavior:"smooth"})});
addEventListener("resize",()=>{if(typeof wkFit==="function")wkFit()});
