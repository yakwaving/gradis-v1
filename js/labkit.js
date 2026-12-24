/* v1.87 shared frame for the builder labs (Diagrams, Logic, Probability trees, Accounting, Networking).
   A lab supplies: name, id, W/H of its drawing (or paper:true for an HTML pane), dock rows, a readout id and its accordion sections. */
const LK={open:{},fit:null};
function lkFit(W,H,tries){const L=document.getElementById("gpfit"),c=L&&L.querySelector(".vbcv");if(!c)return;const P=L.parentElement;let used=8;P.querySelectorAll(":scope>.lb-dock,:scope>.lb-read").forEach(e=>used+=e.offsetHeight+16);const aw=P.clientWidth,ah=P.clientHeight-used;if((aw<60||ah<60)&&(tries||0)<4){requestAnimationFrame(()=>lkFit(W,H,(tries||0)+1));return}const maxW=aw>0?aw:620,maxH=ah>140?ah:Math.round(maxW*H/W),w=Math.max(220,Math.min(maxW,maxH*W/H)),h=w*H/W;c.style.width=w+"px";c.style.height=h+"px";L.style.height=h+"px"}
function lkMount(W,H){LK.fit=W?{W,H}:null;if(W)lkFit(W,H);if(!LK.rz){LK.rz=1;window.addEventListener("resize",()=>{if(LK.fit)lkFit(LK.fit.W,LK.fit.H)})}}
/* o:{id,name,W,H,canvas(html inside .vbcv),paper(html, instead of canvas),docks:[html,...],read:id,secs:[[key,title,icon,colour,html],...],open:{key:bool}} */
function lkFrame(o){const op=LK.open[o.id]||(LK.open[o.id]=Object.assign({},o.open||{}));
 const sec=(k,t,ic,col,h)=>`<div class="gsec${op[k]?" open":""}" style="--c:${col}"><button class="gsh" data-lk="sec" data-l="${o.id}" data-s="${k}"><span class="lb-ic">${ic}</span><span>${t}</span><i class="gsv"></i></button><div class="gsb"><div class="gsbi"><div class="lb-pad">${h}</div></div></div></div>`;
 const left=o.paper!=null?`<div class="lk-paper" id="lkpaper">${o.paper}</div>`:`<div class="gpfit" id="gpfit"><div class="vbcv">${o.canvas}</div></div>`;
 return `<div class="scr"><div class="ph"><h2>${o.name}</h2></div><div class="body lab2b"><div class="lab2"><div class="gpl${o.paper!=null?" lk-pl":""}">${left}${(o.docks||[]).map((d,i)=>`<div class="lb-dock"${i?' style="margin-top:8px"':""}>${d}</div>`).join("")}<div class="lb-read" id="${o.read}"></div></div>
 <div class="gpp card"><div class="gpt"><button class="lb-back" data-lk="back">‹ ALL LABS</button><span class="lb-pt">${o.name}</span></div><div class="gpsc" id="gpsc">${o.secs.map(s=>sec(...s)).join("")}</div></div></div></div></div>`}
/* re-render the screen keeping the side panel scroll position (and any focused input value by id) */
function lkRefresh(name){const y=$("gpsc"),sc=y?y.scrollTop:0,p=$("lkpaper"),ps=p?p.scrollTop:0,f=document.activeElement,fid=f&&f.id,fv=f&&f.value,fs=f&&f.selectionStart;
 $("app").innerHTML=SCR[name]();bind&&bind();const b=$("gpsc");if(b)b.scrollTop=sc;const q=$("lkpaper");if(q)q.scrollTop=ps;sbarSync&&sbarSync();typeof v26SbarUpgrade==="function"&&v26SbarUpgrade();
 if(fid){const n=$(fid);if(n&&n.tagName==="INPUT"||n&&n.tagName==="TEXTAREA"){n.value=fv;try{n.focus();n.setSelectionRange(fs,fs)}catch(e){}}}}
const lkSl=(att,f,t,min,max,step,val,u)=>`<div class="lb-sl"><label><span>${t}</span><output>${val}${u||""}</output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-${att}="${f}" style="--p:${(val-min)/(max-min)*100}%"></div>`;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lk]");if(!t)return;const a=t.dataset.lk;
 if(a==="back"){scr("labs");return}
 if(a==="sec"){const op=LK.open[t.dataset.l]||(LK.open[t.dataset.l]={});op[t.dataset.s]=!op[t.dataset.s];t.parentElement.classList.toggle("open",op[t.dataset.s])}});
