/* Gradis plotter: a live graph for any question ("graph" figure), graphs as answer options, and the "plot" question (place points / fit a curve with sliders).
   Expressions use the maths parser of qmath.js (x, parameter ids, pi, e, sin cos tan ln log sqrt abs, ^). */
const PL={reg:{},geo:{},pal:{navy:"#1c2a5e",coral:"#e5533d",teal:"#2bb5a0",blue:"#4f7cff",purple:"#b36ae2",gold:"#e0a100"},cyc:["navy","coral","teal","blue","purple"]};
const plCol=(c,i)=>PL.pal[c]||c||PL.pal[PL.cyc[i%PL.cyc.length]];
function plCompile(src){try{const t=mparse(mstrip(String(src)));return env=>meval(t,env)}catch(_){return null}}
function plPv(g,saved){const pv={};(g.params||[]).forEach(p=>{pv[p.id]=saved&&saved[p.id]!=null?saved[p.id]:(p.value!=null?p.value:p.min)});return pv}
function plNice(span,n){const raw=span/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return(f<1.5?1:f<3.5?2:f<7.5?5:10)*p}
const plFmt=v=>{const s=(Math.round(v*1000)/1000).toString();return s==="-0"?"0":s};
/* path for one curve; breaks at gaps and asymptotes */
function plPath(c,env,geo){const{X,Y,x0,x1,y0,y1}=geo;let d="",pen=false,py=null,n=320;
 const pt=(x,y)=>{if(!isFinite(x)||!isFinite(y)||Math.abs(y)>1e7){pen=false;py=null;return}
  const span=y1-y0;if(py!==null&&Math.abs(y-py)>span*2&&(y-py)*(py)<0){pen=false}
  d+=(pen?"L":"M")+X(x).toFixed(1)+" "+Y(y).toFixed(1);pen=true;py=y};
 if(c.param){const f=plCompile(c.param.x),g=plCompile(c.param.y);if(!f||!g)return"";const[t0,t1]=c.param.t||[0,6.2832];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,e=Object.assign({},env,{t});let a,b;try{a=f(e);b=g(e)}catch(_){a=NaN;b=NaN}pt(a,b)}return d}
 const f=plCompile(c.fn);if(!f)return"";for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;let y;try{y=f(Object.assign({},env,{x}))}catch(_){y=NaN}pt(x,y)}return d}
function plYAt(c,env,x){const f=plCompile(c.fn);if(!f)return NaN;try{return f(Object.assign({},env,{x}))}catch(_){return NaN}}
/* the svg. o: small, id, extra [{x,y,label,cls}], curves (extra curves, drawn on top), noAxesLabels */
function plSvg(g,pv,o){o=o||{};const[x0,x1]=g.x||[-5,5],[y0,y1]=g.y||[-5,5],W=300,H=o.small?150:230,ml=o.small?8:30,mr=8,mt=8,mb=o.small?8:22,pw=W-ml-mr,ph=H-mt-mb;
 const X=x=>ml+(x-x0)/(x1-x0)*pw,Y=y=>mt+(y1-y)/(y1-y0)*ph,geo={X,Y,x0,x1,y0,y1,W,H,ml,mt,pw,ph};if(o.id)PL.geo[o.id]=geo;
 const sx=plNice(x1-x0,o.small?4:8),sy=plNice(y1-y0,o.small?4:6);let s=`<svg class="gsvg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img"><defs><clipPath id="gcp${o.id||""}"><rect x="${ml}" y="${mt}" width="${pw}" height="${ph}"/></clipPath></defs><rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" class="gbg"/>`;
 if(g.grid!==false){for(let x=Math.ceil(x0/sx)*sx;x<=x1+1e-9;x+=sx)s+=`<line x1="${X(x)}" y1="${mt}" x2="${X(x)}" y2="${mt+ph}" class="gg"/>`;for(let y=Math.ceil(y0/sy)*sy;y<=y1+1e-9;y+=sy)s+=`<line x1="${ml}" y1="${Y(y)}" x2="${ml+pw}" y2="${Y(y)}" class="gg"/>`}
 const ax=x0<=0&&x1>=0?X(0):ml,ay=y0<=0&&y1>=0?Y(0):mt+ph;s+=`<line x1="${ml}" y1="${ay}" x2="${ml+pw}" y2="${ay}" class="gax"/><line x1="${ax}" y1="${mt}" x2="${ax}" y2="${mt+ph}" class="gax"/>`;
 if(!o.small){for(let x=Math.ceil(x0/sx)*sx;x<=x1+1e-9;x+=sx)if(Math.abs(x)>1e-9)s+=`<text x="${X(x)}" y="${Math.min(mt+ph+12,ay+12)}" class="gtx" text-anchor="middle">${plFmt(x)}</text>`;
  for(let y=Math.ceil(y0/sy)*sy;y<=y1+1e-9;y+=sy)if(Math.abs(y)>1e-9)s+=`<text x="${Math.max(ml-4,ax-4)}" y="${Y(y)+3}" class="gtx" text-anchor="end">${plFmt(y)}</text>`}
 s+=`<g clip-path="url(#gcp${o.id||""})">`;
 (g.areas||[]).forEach(a=>{const f=plCompile(a.fn),f2=a.fn2?plCompile(a.fn2):null;if(!f)return;const A=Math.max(a.from!=null?a.from:x0,x0),B=Math.min(a.to!=null?a.to:x1,x1);let top="",bot="";const n=80;for(let i=0;i<=n;i++){const x=A+(B-A)*i/n,e=Object.assign({},pv,{x});let y1v=0,y2v=0;try{y1v=f(e);y2v=f2?f2(e):0}catch(_){}top+=(i?"L":"M")+X(x)+" "+Y(y1v);bot=" L"+X(x)+" "+Y(y2v)+bot}s+=`<path d="${top}${bot}Z" class="garea"/>`});
 (g.curves||[]).concat(o.curves||[]).forEach((c,i)=>{const d=plPath(c,c.params?Object.assign({},pv,c.params):pv,geo);if(d)s+=`<path d="${d}" class="gcv${c.style==="dash"?" dsh":""}${c.cls?" "+c.cls:""}" ${c.cls&&/draw/.test(c.cls)?'pathLength="1"':""} stroke="${plCol(c.color,c.cls?0:i)}"/>`});
 s+=`</g>`;
 (g.points||[]).concat(o.extra||[]).forEach(p=>{if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)return;const cx=X(p.x),cy=Y(p.y);s+=`<g class="gpt${p.cls?" "+p.cls:""}"><circle cx="${cx}" cy="${cy}" r="${p.cls&&/tgt/.test(p.cls)?9:5}" ${p.color?`fill="${plCol(p.color,0)}"`:""}/>${p.label?`<text x="${cx+7}" y="${cy-7}" class="gpl">${esc(p.label)}</text>`:""}</g>`});
 return s+`<g id="gtr${o.id||""}" class="gtr" style="display:none"><circle r="5"/></g></svg>`}
const plLegend=g=>(g.curves||[]).filter(c=>c.label).map((c,i)=>`<span class="gleg"><i style="background:${plCol(c.color,i)}"></i>${md(c.label)}</span>`).join("");
function plSliders(g,id,pv){return(g.params||[]).map(p=>`<label class="gpr"><span>${esc(p.id)} = <b data-gv="${id}|${p.id}">${plFmt(pv[p.id])}</b></span><input type="range" min="${p.min}" max="${p.max}" step="${p.step||0.1}" value="${pv[p.id]}" data-gp="${id}|${p.id}"></label>`).join("")}
/* a graph card; mode: "trace" (read values), "place", "fit" */
function plCard(g,id,o){o=o||{};const R=S.run,saved=R&&R.ui.gp&&R.ui.gp[id],pv=o.pv||plPv(g,saved);PL.reg[id]={g,pv,mode:o.mode||"trace",extra:o.extra,curves:o.curves,q:o.q,lock:!!o.lock,a:o.a};
 return `<div class="card gcard ${o.mode||"trace"}" data-gid="${id}"><div class="gwrap">${plSvg(g,pv,{id,extra:plEx(o.extra),curves:o.curves})}</div><div class="gro" id="gro${id}">${o.hint||(g.interactive===false?"":"Touch the graph to read values")}</div><div class="glg">${plLegend(g)}</div>${o.sliders===false?"":plSliders(g,id,pv)}</div>`}
const plId=(q,R,k)=>"g"+(q.id||R.i)+(k||"");
function plRedraw(id){const r=PL.reg[id];if(!r)return;const w=document.querySelector(`.gcard[data-gid="${id}"] .gwrap`);if(w)w.innerHTML=plSvg(r.g,r.pv,{id,extra:plExtra(r),curves:r.curves})}
const plEx=e=>typeof e==="function"?e():(e||[]);
const plExtra=r=>plEx(r.extra);
/* ---- marking ---- */
function plotTol(q){return q.tol!=null?q.tol:0.25}
function plotMatch(q,a){const T=q.targets||[],P=(a||[]).slice(),tol=plotTol(q),used=new Set(),res=T.map(()=>-1);
 T.forEach((t,i)=>{let b=-1,bd=1e9;P.forEach((p,j)=>{if(used.has(j)||(q.ordered&&j!==i))return;const d=Math.hypot(p.x-t.x,p.y-t.y);if(d<=tol&&d<bd){bd=d;b=j}});if(b>=0){used.add(b);res[i]=b}});return{res,used}}
function plotFitOk(q,a){const g=q.graph,pv=plPv(g,a),out=[];
 if(q.answer){Object.keys(q.answer).forEach(k=>out.push(Math.abs((pv[k]!=null?pv[k]:1e9)-q.answer[k])<=(q.tol!=null?q.tol:0.06)))}
 else if(q.through){const c=(g.curves||[])[q.curve||0],tol=q.tol!=null?q.tol:0.3;q.through.forEach(p=>{const y=plYAt(c,pv,p.x);out.push(Math.abs(y-p.y)<=tol)})}return out}
function plotScore(q,a){if(q.mode==="fit"){const o=plotFitOk(q,a||{});return o.length?o.filter(Boolean).length/o.length:0}
 const T=q.targets||[];if(!T.length)return 0;return plotMatch(q,a).res.filter(i=>i>=0).length/T.length}
const plotAnswered=(q,a)=>q.mode==="fit"?true:Array.isArray(a)&&a.length>0;
const plotInit=q=>q.mode==="fit"?plPv(q.graph):[];
const plotShowC=q=>q.mode==="fit"?(q.answer?Object.keys(q.answer).map(k=>k+" = "+plFmt(q.answer[k])).join(", "):"curve through "+q.through.map(p=>"("+plFmt(p.x)+", "+plFmt(p.y)+")").join(", ")):(q.targets||[]).map(t=>(t.label?t.label:"")+"("+plFmt(t.x)+", "+plFmt(t.y)+")").join(", ");
const plotShowA=(q,a)=>q.mode==="fit"?Object.keys(a||{}).map(k=>k+" = "+plFmt(a[k])).join(", "):((a||[]).map(p=>"("+plFmt(p.x)+", "+plFmt(p.y)+")").join(", ")||"No answer");
/* ---- the plot question UI ---- */
function plotUI(q,a,ch,R){const id=plId(q,R),g=q.graph;
 if(q.mode==="fit"){const pv=plPv(g,a),extra=[];let curves=[];
  if(ch){const ok=plotFitOk(q,a).every(Boolean);if(!ok&&q.answer){const pc=Object.assign({},pv,q.answer);curves=[Object.assign({},(g.curves||[])[q.curve||0],{params:pc,style:"dash",color:"teal"})];}
   else if(!ok&&q.through&&(g.params||[]).length===1){const P=g.params[0];for(let v=P.min;v<=P.max+1e-9;v+=0.01){const t=Object.assign({},pv,{[P.id]:Math.round(v*100)/100});if(plotFitOk(q,t).every(Boolean)){curves=[Object.assign({},(g.curves||[])[q.curve||0],{params:t,style:"dash",color:"teal"})];break}}}
   if(q.through)q.through.forEach(p=>extra.push({x:p.x,y:p.y,cls:"tgt"}))}
  else if(q.through)q.through.forEach(p=>extra.push({x:p.x,y:p.y,cls:"tgt"}));
  R.ui.gp=R.ui.gp||{};R.ui.gp[id]=pv;
  /* Exam: no curve while you work, so you must calculate the value yourself. It is drawn from your value when you check. */
  const ex=R.mode!=="study"&&!ch,gg=ex?Object.assign({},g,{curves:[]}):g;
  const yours=Object.keys(pv).map(k=>k+" = "+plFmt(pv[k])).join(", ");
  const hint=ch?(plotFitOk(q,a).every(Boolean)?"Your line ("+yours+") fits":"Your line uses "+yours+(curves.length?". The dashed line is the correct one.":".")):ex?"Work out the value, then set the slider. The line is drawn when you check.":q.through?"The curve must pass through the ringed points":"Set the sliders";
  return `<div class="note fix">${ex?"Calculate the value and set it with the slider.":"Move the sliders until the curve fits."}</div>`+plCard(gg,id,{mode:"fit",pv,extra,curves,q,hint,lock:ch})}
 const T=q.targets||[],P=a||[],mt=ch?plotMatch(q,P):null;
 const extra=()=>{const e=[];const A=PL.reg[id]?PL.reg[id].a:P;
  if(ch){T.forEach(t=>e.push({x:t.x,y:t.y,label:t.label,cls:"tgt ok"}));P.forEach((p,j)=>{const hit=mt.used.has(j);e.push({x:p.x,y:p.y,cls:hit?"okp":"badp"})})}
  else(A||[]).forEach((p,j)=>e.push({x:p.x,y:p.y,label:T[j]&&T[j].label||String(j+1),cls:"stu"}));return e};
 const html=plCard(g,id,{mode:ch?"trace":"place",extra,a:P.slice(),q,hint:ch?"Teal rings are the correct places":"Tap to place a point. Drag to move it. Tap a point to remove it.",sliders:false,lock:ch});
 return `<div class="note fix">Place ${T.length>1?"each point":"the point"} on the graph.</div>`+html}
function plotCheck(q){const g=q.graph;if(!g||typeof g!=="object")return"plot needs a graph";const e=graphCheck(g);if(e)return e;
 if(q.mode==="fit"){if(!q.answer&&!q.through)return"fit needs answer (parameter values) or through (points)";if(!(g.params||[]).length)return"fit needs graph.params";if(q.through&&!(g.curves||[])[q.curve||0])return"through needs a curve"}
 else{if(!Array.isArray(q.targets)||!q.targets.length||q.targets.some(t=>typeof t.x!=="number"||typeof t.y!=="number"))return"place needs targets: [{x,y}]"}return null}
function graphCheck(g){for(const c of g.curves||[]){if(c.param){if(!plCompile(c.param.x)||!plCompile(c.param.y))return"cannot read the parametric curve";continue}if(!c.fn||!plCompile(c.fn))return'cannot read the curve "'+c.fn+'"'}
 for(const a of g.areas||[])if(!plCompile(a.fn))return'cannot read the area "'+a.fn+'"';return null}
/* ---- events: sliders, readout, placing points ---- */
function plPos(e,id){const svg=e.target.closest(".gwrap").querySelector("svg"),r=svg.getBoundingClientRect(),geo=PL.geo[id];if(!geo)return null;const px=(e.clientX-r.left)/r.width*geo.W,py=(e.clientY-r.top)/r.height*geo.H;return{px,py,x:geo.x0+(px-geo.ml)/geo.pw*(geo.x1-geo.x0),y:geo.y1-(py-geo.mt)/geo.ph*(geo.y1-geo.y0)}}
let PLD=null;
document.addEventListener("input",e=>{const t=e.target;if(!t.matches||!t.matches("[data-gp]"))return;const[id,pid]=t.dataset.gp.split("|"),r=PL.reg[id];if(!r)return;if(r.lock){return}
 r.pv[pid]=parseFloat(t.value);const b=document.querySelector(`[data-gv="${id}|${pid}"]`);if(b)b.textContent=plFmt(r.pv[pid]);const R=S.run;if(R){R.ui.gp=R.ui.gp||{};R.ui.gp[id]=Object.assign({},r.pv);if(r.q&&r.q.type==="plot"&&r.q.mode==="fit"){R.ans[R.i]=Object.assign({},r.pv)}}plRedraw(id)});
function plNear(a,px,py,geo,rad){let b=-1,bd=rad;(a||[]).forEach((p,i)=>{const d=Math.hypot(geo.X(p.x)-px,geo.Y(p.y)-py);if(d<bd){bd=d;b=i}});return b}
document.addEventListener("pointerdown",e=>{const w=e.target.closest&&e.target.closest(".gwrap");if(!w)return;const card=w.closest(".gcard"),id=card.dataset.gid,r=PL.reg[id];if(!r)return;const pos=plPos(e,id);if(!pos)return;
 if(r.mode==="place"&&!r.lock){const R=S.run,q=r.q,geo=PL.geo[id],snap=q.snap!=null?q.snap:0.5,sn=v=>Math.round(v/snap)*snap;const a=r.a||[],i=plNear(a,pos.px,pos.py,geo,16);
  if(i>=0){PLD={id,i,moved:false,sx:e.clientX,sy:e.clientY};w.setPointerCapture&&0}else{const max=(q.maxPoints||(q.targets||[]).length||1);if(a.length>=max){toast("REMOVE A POINT FIRST");return}a.push({x:sn(Math.min(geo.x1,Math.max(geo.x0,pos.x))),y:sn(Math.min(geo.y1,Math.max(geo.y0,pos.y)))});r.a=a;R.ans[R.i]=a.slice();plRedraw(id);setTimeout(()=>{if(S.run===R)renderQ()},0)}
  e.preventDefault();return}
 plTrace(e,id)});
document.addEventListener("pointermove",e=>{if(PLD){const r=PL.reg[PLD.id],R=S.run;if(!r)return;if(Math.hypot(e.clientX-PLD.sx,e.clientY-PLD.sy)>6)PLD.moved=true;if(PLD.moved){const w=document.querySelector(`.gcard[data-gid="${PLD.id}"] .gwrap`);const fake={target:w,clientX:e.clientX,clientY:e.clientY},pos=plPos(fake,PLD.id),geo=PL.geo[PLD.id],q=r.q,snap=q.snap!=null?q.snap:0.5,sn=v=>Math.round(v/snap)*snap;r.a[PLD.i]={x:sn(Math.min(geo.x1,Math.max(geo.x0,pos.x))),y:sn(Math.min(geo.y1,Math.max(geo.y0,pos.y)))};R.ans[R.i]=r.a.slice();plRedraw(PLD.id)}return}
 const w=e.target.closest&&e.target.closest(".gwrap");if(!w||!(e.buttons||e.pointerType==="mouse"))return;const card=w.closest(".gcard"),id=card.dataset.gid,r=PL.reg[id];if(r&&r.mode!=="place")plTrace(e,id)});
document.addEventListener("pointerup",()=>{if(!PLD)return;const{id,i,moved}=PLD;PLD=null;const r=PL.reg[id],R=S.run;if(!r||!R)return;if(!moved){r.a.splice(i,1);R.ans[R.i]=r.a.slice()}setTimeout(()=>{if(S.run===R)renderQ()},0)});
function plTrace(e,id){const r=PL.reg[id],pos=plPos(e,id),geo=PL.geo[id];if(!r||!pos||!geo)return;const cs=(r.g.curves||[]).filter(c=>c.fn);if(!cs.length||r.g.interactive===false)return;
 let best=null;cs.forEach((c,i)=>{const y=plYAt(c,r.pv,pos.x);if(!isFinite(y))return;const d=Math.abs(geo.Y(y)-pos.py);if(!best||d<best.d)best={d,y,i}});if(!best)return;
 const tr=document.getElementById("gtr"+id),ro=document.getElementById("gro"+id);if(tr){tr.style.display="";tr.firstChild.setAttribute("cx",geo.X(pos.x));tr.firstChild.setAttribute("cy",geo.Y(best.y))}if(ro)ro.textContent="x = "+plFmt(pos.x)+",  y = "+plFmt(best.y)}
