/* v1.71 laptop layout: sidebar, two-pane quiz, preview + full view for big work areas. Phones never use any of this (window.WIDE is false there). */
window.WIDE=false;
const LABICO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>`;
const WK_BIG=["draw","plot","timing","kmap","chartfill"];
function wkWrap(q,R,h){if(!window.WIDE||!WK_BIG.includes(q.type))return h;const fv=!!R.ui.fv;
 return `<div class="wk${fv?" fv":""}"><div class="wkh"><button class="iconb" data-a="fvx" aria-label="Close full view">${icoX}</button><b>${esc(TYPES[q.type]||"")}</b><button class="btn wkd" data-a="fvx">DONE ✓</button></div>
<div class="sec wkl">YOUR ANSWER</div><div class="wkp"><button class="btn wko" data-a="fvo">⤢ OPEN FULL VIEW</button><div class="wkb"><div class="wki">${h}</div></div></div>
<div class="fq"><button class="btn fqb" data-a="fvq">? QUESTION</button>${R.ui.fvq?`<div class="fqc card">${md(q.question)}</div>`:""}</div></div>`}
function wkFit(){document.querySelectorAll("#app > :not(.out) .wk:not(.fv) .wkb").forEach(b=>{const i=b.firstElementChild;i.style.setProperty("--s",1);i.style.marginLeft="0";const w=i.scrollWidth,h=i.scrollHeight,bw=b.clientWidth,bh=b.clientHeight;const s=Math.min(1,bw/Math.max(w,1),bh/Math.max(h,1));i.style.setProperty("--s",s);i.style.marginLeft=Math.max(0,(bw-w*s)/2)+"px"})}
function sbarSync(){const st=$("st");let el=$("sbar");if(!window.WIDE){if(el)el.remove();st.classList.remove("hasbar");return}
 const hide=["q","splash","boot","error"].includes(S.scr)||!S.scr;st.classList.toggle("hasbar",!hide);if(hide){if(el)el.remove();return}
 if(!el){el=document.createElement("div");el.id="sbar";st.insertBefore(el,st.firstChild)}
 const T=[["home","HOME",icoHome],["subjects","SUBJECTS",icoBook],["results","RESULTS",icoChart],["labs","LABS",LABICO]];let tl="";try{tl=streakTile()+comboTile()}catch(e){}
 el.innerHTML=`<div class="sblogo">${LOGO.badge(44)}<div class="lw">gradis</div></div>${T.map(([k,t,i])=>`<button class="sbn${S.tab===k?" on":""}" data-a="tab:${k}">${i}${t}</button>`).join("")}<div class="sbt">${tl}</div>`}
addEventListener("keydown",e=>{if(!window.WIDE||e.defaultPrevented)return;const k={ArrowDown:[0,90],ArrowUp:[0,-90],ArrowRight:[90,0],ArrowLeft:[-90,0]}[e.key];if(!k)return;const t=document.activeElement&&document.activeElement.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(t)||(document.activeElement&&document.activeElement.isContentEditable))return;
 const el=document.querySelector("#app > :not(.out) .wk.fv .wkb")||document.querySelector("#app > :not(.out) .body");if(!el)return;e.preventDefault();el.scrollBy({left:k[0],top:k[1],behavior:"smooth"})});
addEventListener("resize",()=>{if(typeof wkFit==="function")wkFit()});
