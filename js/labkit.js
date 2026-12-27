/* Shared Brilliant-style inline SVG icons for all labs (v2.6.14) */
const LSVG = {
  play:    `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2L12.8 8l-8.3 4.8V3.2z"/></svg>`,
  pause:   `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.8" y="3" width="3" height="10" rx="1"/><rect x="9.2" y="3" width="3" height="10" rx="1"/></svg>`,
  eye:     `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 8c1.7-3 4-4.5 6.2-4.5S12.5 5 14.2 8c-1.7 3-4 4.5-6.2 4.5S3.5 11 1.8 8z"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/></svg>`,
  edit:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.2 2.6a1.5 1.5 0 0 1 2.2 2.2L5.6 12.6l-3 .8.8-3 7.8-7.8z"/></svg>`,
  check:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>`,
  x:       `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>`,
  prev:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`,
  next:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`,
  reset:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.3-3.2L3 6.5"/><path d="M3 3.2v3.3h3.3"/></svg>`,
  bolt:    `<svg class="lsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.2 1.8L3.6 9h4l-.8 5.2L12.4 7h-4l.8-5.2z"/></svg>`,
  back:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 3.5L6 8l4.5 4.5"/></svg>`,
  swap:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5h10M10.2 3L13 5.5 10.2 8"/><path d="M13 10.5H3M5.8 8L3 10.5 5.8 13"/></svg>`,
  shuffle: `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3h2.5v2.5M2.5 12.5l10.5-9.5M11 13h2.5v-2.5M2.5 3.5l3.5 3.2M9.8 9.8l3.2 3.2"/></svg>`,
  table:   `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.8" width="12" height="10.4" rx="1.8"/><path d="M2 6.3h12M6.2 6.3v6.9"/></svg>`,
  schema:  `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.8" y="2.5" width="4.5" height="4.2" rx="1"/><rect x="9.7" y="9.3" width="4.5" height="4.2" rx="1"/><path d="M6.3 4.6h2.2a1.2 1.2 0 0 1 1.2 1.2v5.6"/></svg>`,
  code:    `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`
};

/* v2.6.2 shared frame & zero-flicker in-place patcher for all 14 builder/physics labs.
   Updates only changed dock/readout/panel/paper nodes without tearing down .scr, .vbcv,
   live <svg>/<canvas> elements, or active pointer captures. */
const LK={open:{},fit:null,patching:false,noFit:false,_after:null};
function lkAfter(fn){
 if(LK.patching){LK._after=fn;return}
 setTimeout(fn,0);
}
function lkFit(W,H,tries){
 if(LK.noFit){const c=document.querySelector("#gpfit .vbcv");if(c&&c.style.width&&c.style.height)return}
 const L=document.getElementById("gpfit"),c=L&&L.querySelector(".vbcv");if(!c)return;
 const P=L.parentElement;let used=8;P.querySelectorAll(":scope>.lb-dock,:scope>.lb-read").forEach(e=>used+=e.offsetHeight+16);
 const aw=P.clientWidth,ah=P.clientHeight-used;
 if((aw<60||ah<60)&&(tries||0)<4){requestAnimationFrame(()=>lkFit(W,H,(tries||0)+1));return}
 const maxW=aw>0?aw:620,maxH=ah>140?ah:Math.round(maxW*H/W),w=Math.max(220,Math.min(maxW,maxH*W/H)),h=w*H/W;
 c.style.width=w+"px";c.style.height=h+"px";L.style.height=h+"px";
}
function lkMount(W,H){
 LK.fit=W?{W,H}:null;
 if(W)lkFit(W,H);
 if(!LK.rz){LK.rz=1;window.addEventListener("resize",()=>{if(LK.fit){const p=LK.noFit;LK.noFit=false;lkFit(LK.fit.W,LK.fit.H);LK.noFit=p}})}
}
/* o:{id,name,W,H,canvas(html inside .vbcv),paper(html, instead of canvas),docks:[html,...],read:id,secs:[[key,title,icon,colour,html],...],open:{key:bool}} */
function lkFrame(o){const op=LK.open[o.id]||(LK.open[o.id]=Object.assign({},o.open||{}));
 const sec=(k,t,ic,col,h)=>`<div class="gsec${op[k]?" open":""}" style="--c:${col}"><button class="gsh" data-lk="sec" data-l="${o.id}" data-s="${k}"><span class="lb-ic">${ic}</span><span>${t}</span><i class="gsv"></i></button><div class="gsb"><div class="gsbi"><div class="lb-pad">${h}</div></div></div></div>`;
 const left=o.paper!=null?`<div class="lk-paper" id="lkpaper">${o.paper}</div>`:`<div class="gpfit" id="gpfit"><div class="vbcv">${o.canvas}</div></div>`;
 return `<div class="scr"><div class="ph"><h2>${o.name}</h2></div><div class="body lab2b"><div class="lab2"><div class="gpl${o.paper!=null?" lk-pl":""}">${left}${(o.docks||[]).map((d,i)=>`<div class="lb-dock"${i?' style="margin-top:8px"':""}>${d}</div>`).join("")}<div class="lb-read" id="${o.read}"></div></div>
 <div class="gpp card"><div class="gpt"><button class="lb-back" data-lk="back">${LSVG.back}<span>All Labs</span></button><span class="lb-pt">${o.name}</span></div><div class="gpsc" id="gpsc">${o.secs.map(s=>sec(...s)).join("")}</div></div></div></div></div>`}
function _lkCanvasSig(el){
 if(!el)return"";
 if(el.id==="lkpaper")return"paper";
 if(el.id!=="gpfit")return"other";
 const cv=el.querySelector(".vbcv");
 if(!cv)return"gpfit";
 const kids=[...cv.querySelectorAll("canvas,svg")].map(x=>x.tagName+"#"+x.id).join(",");
 return"gpfit|"+cv.className+"|"+kids;
}
function _lkIsEmptySlot(pad){
 if(!pad||pad.children.length!==1)return false;
 const ch=pad.firstElementChild;
 return !!(ch&&ch.id&&!ch.innerHTML.trim());
}
function _lkDockHeight(gpl){
 let h=0;
 gpl.querySelectorAll(":scope>.lb-dock").forEach(d=>h+=d.offsetHeight);
 return h;
}
/* In-place lab refresh: preserves outer screen, canvas/SVG DOM, pointer captures, scroll positions and focus */
function lkRefresh(name){
 const y=$("gpsc"),sc=y?y.scrollTop:0,p=$("lkpaper"),ps=p?p.scrollTop:0;
 const f=document.activeElement,fid=f&&f.id,fv=f&&f.value,fs=f&&f.selectionStart,fe=f&&f.selectionEnd;
 const oldLab=document.querySelector("#app .lab2");
 let html="",after=null;
 LK.patching=true;LK._after=null;
 try{html=SCR[name]();after=LK._after;}finally{LK.patching=false;LK._after=null;}
 const tpl=document.createElement("template");tpl.innerHTML=html;
 const newLab=tpl.content.querySelector(".lab2");
 if(!oldLab||!newLab){
  $("app").innerHTML=html;
  if(typeof after==="function")after();
  bind&&bind();
  const b=$("gpsc");if(b)b.scrollTop=sc;
  const q=$("lkpaper");if(q)q.scrollTop=ps;
  sbarSync&&sbarSync();typeof v26SbarUpgrade==="function"&&v26SbarUpgrade();
 }else{
  oldLab.classList.add("lb-live");
  const oldGpl=oldLab.querySelector(":scope>.gpl"),newGpl=newLab.querySelector(":scope>.gpl");
  let needFit=false;
  if(oldGpl&&newGpl){
   if(oldGpl.className!==newGpl.className)oldGpl.className=newGpl.className;
   const oldH=_lkDockHeight(oldGpl);
   const oldFirst=oldGpl.firstElementChild,newFirst=newGpl.firstElementChild;
   const sOld=_lkCanvasSig(oldFirst),sNew=_lkCanvasSig(newFirst);
   if(sOld!==sNew){
    oldFirst.replaceWith(newFirst);needFit=true;
   }else if(sOld==="paper"){
    if(oldFirst.innerHTML!==newFirst.innerHTML)oldFirst.innerHTML=newFirst.innerHTML;
   }
   const oldDocks=[...oldGpl.querySelectorAll(":scope>.lb-dock")];
   const newDocks=[...newGpl.querySelectorAll(":scope>.lb-dock")];
   const readEl=oldGpl.querySelector(":scope>.lb-read");
   for(let i=0;i<Math.max(oldDocks.length,newDocks.length);i++){
    const od=oldDocks[i],nd=newDocks[i];
    if(od&&nd){
     if(od.style.cssText!==nd.style.cssText)od.style.cssText=nd.style.cssText;
     if(od.innerHTML!==nd.innerHTML)od.innerHTML=nd.innerHTML;
    }else if(nd){
     oldGpl.insertBefore(nd,readEl||null);needFit=true;
    }else if(od){
     od.remove();needFit=true;
    }
   }
   const newRead=newGpl.querySelector(":scope>.lb-read");
   if(readEl&&newRead&&readEl.id!==newRead.id)readEl.id=newRead.id;
   if(_lkDockHeight(oldGpl)!==oldH)needFit=true;
  }
  const oldGpsc=oldLab.querySelector("#gpsc"),newGpsc=newLab.querySelector("#gpsc");
  if(oldGpsc&&newGpsc){
   const oldSecs=[...oldGpsc.querySelectorAll(":scope>.gsec")];
   const newSecs=[...newGpsc.querySelectorAll(":scope>.gsec")];
   const secKey=s=>{const h=s.querySelector(":scope>.gsh");return h?(h.dataset.s||""):"?"};
   const sameSecs=oldSecs.length===newSecs.length&&oldSecs.every((s,i)=>secKey(s)===secKey(newSecs[i]));
   if(sameSecs){
    for(let i=0;i<oldSecs.length;i++){
     const os=oldSecs[i],ns=newSecs[i];
     os.classList.toggle("open",ns.classList.contains("open"));
     const ot=os.querySelector(":scope>.gsh>span:nth-child(2)"),nt=ns.querySelector(":scope>.gsh>span:nth-child(2)");
     if(ot&&nt&&ot.textContent!==nt.textContent)ot.textContent=nt.textContent;
     const op=os.querySelector(".lb-pad"),np=ns.querySelector(".lb-pad");
     if(op&&np){
      if(_lkIsEmptySlot(np)&&op.firstElementChild&&op.firstElementChild.id===np.firstElementChild.id)continue;
      if(op.innerHTML!==np.innerHTML)op.innerHTML=np.innerHTML;
     }
    }
   }else{
    oldGpsc.innerHTML=newGpsc.innerHTML;
   }
  }
  LK.noFit=!needFit;
  try{if(typeof after==="function")after();}finally{LK.noFit=false;}
  const b=$("gpsc");if(b)b.scrollTop=sc;
  const q=$("lkpaper");if(q)q.scrollTop=ps;
 }
 if(fid){const n=$(fid);if(n&&(n.tagName==="INPUT"||n.tagName==="TEXTAREA")){if(n.value!==fv&&document.activeElement!==n)n.value=fv;try{n.focus();if(fs!=null)n.setSelectionRange(fs,fe!=null?fe:fs)}catch(e){}}}
}
const lkSl=(att,f,t,min,max,step,val,u)=>`<div class="lb-sl"><label><span>${t}</span><output>${val}${u||""}</output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-${att}="${f}" style="--p:${(val-min)/(max-min)*100}%"></div>`;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lk]");if(!t)return;const a=t.dataset.lk;
 if(a==="back"){scr("labs");return}
 if(a==="sec"){const op=LK.open[t.dataset.l]||(LK.open[t.dataset.l]={});op[t.dataset.s]=!op[t.dataset.s];t.parentElement.classList.toggle("open",op[t.dataset.s])}});
