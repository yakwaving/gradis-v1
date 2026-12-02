/* Gradis "growth" question: a graph of growth curves (algorithm cost against input size n) for Big-O questions.
   { type:"growth", marks, question,
     chart:{ xmax:30, ymax:200, xlabel:"n", ylabel:"steps",
             curves:[{id:"A", f:"n2", k:1, c:0, name:"optional legend text"}, ...] },     y = k * f(n) + c
     f: "1" "log" "sqrt" "n" "nlogn" "n2" "n3" "2n" "fact"
   Three ways to ask (use exactly one):
     slots  name each curve: slots:[{id:"A", options:["O(1)","O(n)",...], answer:"O(n)"}, ...]   (id = curve id)
     find   tap the right curves (in the graph or the legend): find:["B","C"]
     point  tap the graph at the n where something happens: point:{answer:50, tol:4, say:"..."}; ‹ › buttons nudge by 1
   Curves are drawn on a 100-wide SVG; a curve that leaves the top of the graph is cut off there. A curve name (legend text) is shown only when you give one. */

const GR_F={"1":()=>1,"log":n=>Math.log2(Math.max(n,1)),"sqrt":n=>Math.sqrt(n),"n":n=>n,"nlogn":n=>n*Math.log2(Math.max(n,1)),"n2":n=>n*n,"n3":n=>n*n*n,"2n":n=>Math.pow(2,n),"fact":n=>n<1?1:Math.sqrt(2*Math.PI*n)*Math.pow(n/Math.E,n)};
const GR_COL=["#ff7a59","#2fb5a3","#7a4bd6","#e0a800","#2e61d6","#d6452a"];
const GR={L:13,R:97,T:5,B:52,H:62};
const grY=(c,x)=>(c.k==null?1:c.k)*GR_F[c.f](x)+(c.c||0);
const grMode=q=>q.slots?"slots":q.find?"find":"point";
const grCurve=(q,id)=>q.chart.curves.find(c=>c.id===id);
function grNice(r,n){const raw=r/n,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p;return(m<1.5?1:m<3?2:m<7?5:10)*p}

/* ---------- marking ---------- */
function growScore(q,a){
 const m=grMode(q);
 if(m==="slots"){let ok=0;q.slots.forEach(s=>{if((a||{})[s.id]===s.answer)ok++});return ok/q.slots.length}
 if(m==="find"){const pk=a||[],rt=pk.filter(i=>q.find.includes(i)).length,wr=pk.length-rt;return Math.max(0,rt-wr)/q.find.length}
 return a!=null&&Math.abs(a-q.point.answer)<=q.point.tol?1:0}
function growAnswered(q,a){const m=grMode(q);return m==="slots"?!!a&&Object.values(a).some(Boolean):m==="find"?!!a&&a.length>0:a!=null}
function growShowA(q,a){const m=grMode(q);
 if(m==="slots")return q.slots.map(s=>s.id+" = "+((a||{})[s.id]||"—")).join(",   ");
 if(m==="find")return a&&a.length?a.join(", "):"—";
 return a==null?"—":"n = "+a}
function growShowC(q){const m=grMode(q);
 if(m==="slots")return q.slots.map(s=>s.id+" = "+s.answer).join(",   ");
 if(m==="find")return q.find.join(", ");
 return"n = "+q.point.answer}

/* ---------- authoring check ---------- */
function growCheck(q){
 const C=q.chart;
 if(!C||typeof C.xmax!=="number"||C.xmax<=0||typeof C.ymax!=="number"||C.ymax<=0)return"chart needs xmax and ymax (positive numbers)";
 if(!Array.isArray(C.curves)||!C.curves.length)return"chart.curves is needed";
 const ids=new Set();
 for(const c of C.curves){if(!/^\w{1,3}$/.test(c.id||"")||ids.has(c.id))return"every curve needs its own short id (A, B, ...)";ids.add(c.id);
  if(!GR_F[c.f])return"curve "+c.id+": f must be one of "+Object.keys(GR_F).join(", ");
  if(c.k!=null&&typeof c.k!=="number")return"curve "+c.id+": k must be a number";if(c.c!=null&&typeof c.c!=="number")return"curve "+c.id+": c must be a number"}
 const n=(q.slots?1:0)+(q.find?1:0)+(q.point?1:0);
 if(n!==1)return"use exactly one of slots, find or point";
 if(q.slots){if(!Array.isArray(q.slots)||!q.slots.length)return"slots needs at least one curve";const used=new Set();
  for(const s of q.slots){if(!ids.has(s.id)||used.has(s.id))return"slot "+s.id+" must name a curve, once";used.add(s.id);
   if(!Array.isArray(s.options)||s.options.length<2||!s.options.includes(s.answer))return"slot "+s.id+": options (2 or more) must include the answer"}}
 if(q.find){if(!Array.isArray(q.find)||!q.find.length||q.find.some(i=>!ids.has(i)))return"find must list curve ids that exist"}
 if(q.point){const p=q.point;if(typeof p.answer!=="number"||p.answer<0||p.answer>C.xmax)return"point.answer must be a number between 0 and xmax";if(typeof p.tol!=="number"||p.tol<=0)return"point.tol must be a positive number"}
 return null}

/* ---------- drawing ---------- */
function growSvg(q,a,ch){
 const C=q.chart,m=grMode(q),px=x=>GR.L+x/C.xmax*(GR.R-GR.L),py=y=>GR.B-Math.min(y,C.ymax*1.6)/C.ymax*(GR.B-GR.T);
 let s=`<svg class="grs" viewBox="0 0 100 ${GR.H}" role="img" aria-label="Graph of growth curves"><defs><clipPath id="grclip"><rect x="${GR.L}" y="${GR.T-1}" width="${GR.R-GR.L+1}" height="${GR.B-GR.T+1}"/></clipPath></defs>`;
 const xs=grNice(C.xmax,5),ys=grNice(C.ymax,4);
 for(let v=0;v<=C.ymax+1e-9;v+=ys)s+=`<line class="grg" x1="${GR.L}" x2="${GR.R}" y1="${py(v)}" y2="${py(v)}"/><text class="grt" x="${GR.L-1.5}" y="${py(v)+1.1}" text-anchor="end">${+v.toFixed(6)}</text>`;
 for(let v=0;v<=C.xmax+1e-9;v+=xs)s+=`<line class="grg v" x1="${px(v)}" x2="${px(v)}" y1="${GR.T}" y2="${GR.B}"/><text class="grt" x="${px(v)}" y="${GR.B+4.2}" text-anchor="middle">${+v.toFixed(6)}</text>`;
 s+=`<line class="gra" x1="${GR.L}" x2="${GR.R}" y1="${GR.B}" y2="${GR.B}"/><line class="gra" x1="${GR.L}" x2="${GR.L}" y1="${GR.T}" y2="${GR.B}"/>`;
 s+=`<text class="grt b" x="${(GR.L+GR.R)/2}" y="${GR.H-1}" text-anchor="middle">${esc(C.xlabel||"n (input size)")}</text><text class="grt b" transform="translate(3.2 ${(GR.T+GR.B)/2}) rotate(-90)" text-anchor="middle">${esc(C.ylabel||"steps")}</text>`;
 if(m==="point"){const p=q.point;
  if(ch){s+=`<rect class="grband" x="${px(Math.max(0,p.answer-p.tol))}" y="${GR.T}" width="${px(Math.min(C.xmax,p.answer+p.tol))-px(Math.max(0,p.answer-p.tol))}" height="${GR.B-GR.T}"/><line class="grans" x1="${px(p.answer)}" x2="${px(p.answer)}" y1="${GR.T}" y2="${GR.B}"/>`}}
 const N=90;s+='<g clip-path="url(#grclip)">';
 C.curves.forEach((c,i)=>{let d="";for(let j=0;j<=N;j++){const x=j*C.xmax/N;d+=(j?"L":"M")+px(x).toFixed(2)+" "+py(grY(c,x)).toFixed(2)}
  const on=m==="find"&&(a||[]).includes(c.id),st=m==="find"&&ch?((a||[]).includes(c.id)?(q.find.includes(c.id)?" ok":" bad"):q.find.includes(c.id)?" miss":""):(on?" sel":"");
  s+=`<path class="grc${st}" d="${d}" style="stroke:${GR_COL[i%GR_COL.length]}"/>`;
  if(m==="find"&&!ch)s+=`<path class="grh" d="${d}" data-a="grc:${c.id}"/>`});
 s+="</g>";
 C.curves.forEach((c,i)=>{let xe=C.xmax;for(let j=N;j>=0;j--){const x=j*C.xmax/N;if(grY(c,x)<=C.ymax){xe=x;break}}
  const ye=Math.min(grY(c,xe),C.ymax),bx=Math.min(px(xe),GR.R-1),by=Math.max(py(ye),GR.T+1.5);
  s+=`<g class="grbd"${m==="find"&&!ch?` data-a="grc:${c.id}"`:""}><circle cx="${bx}" cy="${by}" r="2.7" style="fill:${GR_COL[i%GR_COL.length]}"/><text x="${bx}" y="${by+1.1}" text-anchor="middle">${esc(c.id)}</text></g>`});
 if(m==="point"){
  if(a!=null)s+=`<line class="grpk${ch?(growScore(q,a)?" ok":" bad"):""}" x1="${px(a)}" x2="${px(a)}" y1="${GR.T}" y2="${GR.B}"/><text class="grt b" x="${Math.min(Math.max(px(a),GR.L+6),GR.R-6)}" y="${GR.T+3.4}" text-anchor="middle">n = ${a}</text>`;
  if(!ch)s+=`<rect class="grhit" x="${GR.L}" y="${GR.T}" width="${GR.R-GR.L}" height="${GR.B-GR.T}" data-a="gpt:x"/>`}
 return s+"</svg>"}

function growUI(q,a,ch,R){
 const C=q.chart,m=grMode(q);let out="",note="";
 const lab=(c,i)=>`<i style="background:${GR_COL[i%GR_COL.length]}"></i><b>${esc(c.id)}</b>${c.name?`<span>${esc(c.name)}</span>`:""}`;
 out+=`<div class="card grw">${growSvg(q,a,ch)}</div>`;
 if(m==="slots"){
  note=ch?"":"Name each curve by its Big-O growth";
  out+='<div class="grrows">'+q.slots.map(s=>{const i=C.curves.findIndex(c=>c.id===s.id),c=C.curves[i],v=(a||{})[s.id]||"",ok=ch&&v===s.answer,cls=ch?(ok?"ok":"bad"):"";
   return `<div class="grr"><span class="grk">${lab(c,i)}</span>${ddHtml(s.id,v,s.options,cls,ch)}${ch&&!ok?`<small class="grfix">${esc(s.answer)}</small>`:""}</div>`}).join("")+"</div>"}
 else if(m==="find"){
  const n=q.find.length;note=ch?"":(q.say||(n>1?`Tap the ${n} curves (on the graph or in the list). A wrong tap costs a point.`:"Tap the curve (on the graph or in the list)."));
  out+='<div class="grrows lg">'+C.curves.map((c,i)=>{const on=(a||[]).includes(c.id),isr=q.find.includes(c.id),st=ch?(on?(isr?" ok":" bad"):isr?" miss":""):(on?" sel":"");
   return `<button type="button" class="grk btn2${st}" ${ch?"disabled":`data-a="grc:${c.id}"`}>${lab(c,i)}</button>`}).join("")+"</div>"}
 else{
  note=ch?"":(q.point.say||"Tap the graph at the right n, then fine-tune with ‹ ›.");
  out+=`<div class="grrows lg">${C.curves.map((c,i)=>`<span class="grk">${lab(c,i)}</span>`).join("")}</div>`;
  if(!ch)out+=`<div class="grnudge"><button type="button" class="btn w" data-a="grn:-1" aria-label="One less">‹</button><b>${a==null?"n = ?":"n = "+a}</b><button type="button" class="btn w" data-a="grn:1" aria-label="One more">›</button></div>`;
  else out+=`<div class="dgx"><div style="display:block">Correct: n = ${q.point.answer} (within ±${q.point.tol})</div></div>`}
 return(note?`<div class="note">${note}</div>`:"")+out+'<div style="height:14px"></div>'}

function growTap(k,v,q,a,R,e){
 const m=grMode(q),C=q.chart;
 if(k==="grc"&&m==="find"){const s=a.indexOf(v);if(s>=0)a.splice(s,1);else{if(q.find.length===1)a.length=0;a.push(v)}return true}
 if(m!=="point")return false;
 if(k==="gpt"){const svg=e.target.closest("svg"),r=svg.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*100;
  R.ans[R.i]=Math.round(Math.min(C.xmax,Math.max(0,(X-GR.L)/(GR.R-GR.L)*C.xmax)));return true}
 if(k==="grn"){const cur=a==null?Math.round(C.xmax/2):a;R.ans[R.i]=Math.min(C.xmax,Math.max(0,cur+(+v)));return true}
 return false}
