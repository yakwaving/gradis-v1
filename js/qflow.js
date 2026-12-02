/* Gradis flow demo: a fluid, step-by-step animated example shown above a question (q.flow). Not marked; shown in Study and Practice, not in exams.
   What it shows
     code     a bar slides from line to line; each line shows what it just did as a small tag ("i = 2", "s = 1 + 2 = 3")
     table    cells fill one value at a time, as the line that produces them runs, with no pause between rows
     diagram  teal liquid flows along a line in the direction of its arrow; a shape fills teal from top to bottom when it is done;
              the shape we are at is yellow; the next one turns yellow as the liquid arrives
   q.flow = { title, language, code, table:{cols, rows}, diagram, diagramType, beats:[...] | walk:[...], predict, end, askText }
   A beat is one step of the story:
     line    code line to move the bar to (1-based)           tag    text shown at the end of that line
     cells   [[row, col], ...] table cells to fill now (their values come from table.rows)
     cur     the yellow shape (node id) or null              done   shapes already finished (teal)
     flow    {from, to}: liquid runs along that line         edges  lines already finished, as ["A>B", ...]
     say     the caption                                      ask    {q, options:[...], answer:index}: the player stops and asks before this beat
   Shortcut for graphs and flowcharts:  walk:["A","B",{n:"D",from:"B",say:"Take D"}]  builds the beats; predict:true asks "what comes next?" from the third step on.
   Controls: restart, step back, play/pause, step forward, speed. It plays by itself once; with "reduce motion" it never moves by itself, it just changes colour. */

const FL_SP=[.5,1,2],FL_NS="http://www.w3.org/2000/svg";
const FLS={tok:0,playing:false,asking:false};
const flEase=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

const flBadC=bc=>{const b=flBox();if(!b)return;b.querySelectorAll("td.fwbad").forEach(t=>t.classList.remove("fwbad"));(bc||[]).forEach(k=>{const[r,c]=k.split(",");const t=b.querySelector(`td[data-r="${r}"][data-c="${c}"]`);if(t)t.classList.add("fwbad")})};
function flBeats(f){
 if(f._b)return f._b;let B;
 if(f.beats)B=f.beats;
 else if(f.walk&&f.diagram){B=[];const nodes=f.diagram.nodes,txt=id=>(nodes.find(n=>n.id===id)||{}).text||id,vis=[],eds=[];
  f.walk.forEach((w,i)=>{w=typeof w==="string"?{n:w}:w;
   const b={cur:w.n,done:vis.slice(),edges:eds.slice(),say:w.say||("Now at "+txt(w.n)+".")};
   if(i){const from=w.from!==undefined?w.from:vis[vis.length-1];if(from){b.flow={from,to:w.n};eds.push(from+">"+w.n);b.edges=eds.slice()}}
   if(w.ask)b.ask=w.ask;
   else if(f.predict&&i>=2){const rest=nodes.map(n=>n.id).filter(x=>x!==w.n&&!vis.includes(x)&&x!==vis[vis.length-1]).slice(0,3),ids=[w.n,...rest].sort((a,b)=>txt(a)<txt(b)?-1:1);
    b.ask={q:f.askText||"What comes next?",options:ids.map(txt),answer:ids.indexOf(w.n)}}
   B.push(b);vis.push(w.n)});
  B.push({cur:null,done:vis.slice(),edges:eds.slice(),say:f.end||"Done."})}
 else B=[{say:f.say||""}];
 /* cumulative snapshots */
 let line=0,tags={},cells=[],cur=null,done=[],edges=[],bad=[],ov={},badc=[],arrs={},fg=null,lgs=null;f._s=B.map(b=>{fg=typeof stFlowSnap==="function"?stFlowSnap(fg,b,f):null;lgs=typeof lgFlowSnap==="function"?lgFlowSnap(lgs,b,f):null;
  if(b.line!=null)line=b.line;if(b.tag!=null&&b.line!=null)tags=Object.assign({},tags,{[b.line]:b.tag});
  if(b.cells)cells=cells.concat(b.cells.filter(c=>!cells.some(x=>x[0]===c[0]&&x[1]===c[1])));
  if(b.cur!==undefined)cur=b.cur;if(b.done)done=b.done;if(b.edges)edges=b.edges;if(b.bad)bad=b.bad;if(b.ov)ov=Object.assign({},ov,b.ov);if(b.badc)badc=b.badc;
  const nA=b.arr?[].concat(b.arr):[];if(nA.length){arrs=Object.assign({},arrs);nA.forEach(a=>{arrs[a.r+","+a.c]=a})}
  return{line,tags,cells,cur,done,edges,bad,ov,badc,arrs,fig:fg,lfig:lgs,newArrs:nA,say:b.say||"",flow:b.flow||null,ask:b.ask||null,newCells:b.cells||[]}});
 f._b=B;return B}
const flS=f=>(flBeats(f),f._s);

/* ---------- skeleton ---------- */
function flEnsure(q,R){if(!R.ui.fl||R.ui.fl.key!==q.question)R.ui.fl={key:q.question,k:0,sp:(R.ui.fl&&R.ui.fl.sp!=null)?R.ui.fl.sp:1,done:{},auto:false}}
/* Replay: after Check in Study, a graph "tap in order" question animates the learner's own taps: right ones teal, the first wrong one red, then the correct path follows. */
const tbReplayable=q=>!!q&&Array.isArray(q.slots)&&q.slots.length>0&&!!q.table&&!q.code;
function replayable(q){return !!q&&(Array.isArray(q.order)&&q.order.length>0&&!!q.diagram||tbReplayable(q))}
function replayTable(q,R,key){const a=R.ans[R.i]||{},T=q.table,B=[],bad=[],ov={},fix=[];
 const given=[],slotAt={};T.rows.forEach((r,i)=>r.forEach((v,j)=>{const m=/^\{(\w+)\}$/.exec(String(v));if(m)slotAt[m[1]]=[i,j];else given.push([i,j])}));
 const rows=T.rows.map(r=>r.map(v=>/^\{(\w+)\}$/.test(String(v))?"":v));
 B.push({cells:given,badc:[],say:"Your answers, replayed."});
 q.slots.forEach(sl=>{const p=slotAt[sl.id];if(!p)return;const mine=a[sl.id],right=tbRight(sl,mine),k=p[0]+","+p[1],shown=mine==null||mine===""?"—":String(mine);rows[p[0]][p[1]]=shown;
  if(!right){bad.push(k);fix.push([p,tbFirst(sl),k])}
  B.push({cells:[p],badc:bad.slice(),say:right?"Right: "+shown+".":"You wrote "+shown+"."})});
 fix.forEach(([p,v,k])=>{bad.splice(bad.indexOf(k),1);ov[k]=v;B.push({cells:[p],ov:Object.assign({},ov),badc:bad.slice(),say:"It should be "+v+"."})});
 B.push({badc:[],say:fix.length?"Now the whole table is correct.":"Perfect. Every cell was right."});
 return{badge:"YOUR ANSWER, REPLAYED",table:{cols:T.cols,rows},beats:B}}
function replayFlow(q,R){if(!replayable(q)||!(R.mode==="study"||R.inst)||!R.checked)return null;
 if(tbReplayable(q)&&!q.order){const key=q.question+"#rp"+(R.stu&&R.stu[R.i]?R.stu[R.i].n:0)+(R.stu&&R.stu[R.i]&&R.stu[R.i].shown?"s":"");if(R.ui.rp&&R.ui.rp.key===key)return R.ui.rp.q;const rq={question:key,flow:replayTable(q,R,key)};R.ui.rp={key,q:rq};return rq}
 const a=(R.ans[R.i]||[]).filter(x=>x!=null),c=q.order,key=q.question+"#rp"+(R.stu&&R.stu[R.i]?R.stu[R.i].n:0)+(R.stu&&R.stu[R.i]&&R.stu[R.i].shown?"s":"");
 if(R.ui.rp&&R.ui.rp.key===key)return R.ui.rp.q;
 const nm=id=>((q.diagram.nodes.find(n=>n.id===id)||{}).text||id),hasE=(u,v)=>(q.diagram.edges||[]).some(e=>(e.from===u&&e.to===v)||(e.from===v&&e.to===u));
 const B=[],good=[],eds=[];let prev=null,bad=[],k=0;
 B.push({cur:null,done:[],edges:[],bad:[],say:a.length?"Your taps, replayed.":"Here is the order."});
 const step=(id,say)=>{const b={cur:id,done:good.slice(),edges:eds.slice(),bad:bad.slice(),say};if(prev&&hasE(prev,id)){b.flow={from:prev,to:id};eds.push(prev+">"+id);b.edges=eds.slice()}B.push(b);good.push(id);prev=id};
 while(k<a.length&&a[k]===c[k]){step(a[k],"Right: "+nm(a[k])+".");k++}
 if(k<a.length){bad=[a[k]];B.push({cur:null,done:good.slice(),edges:eds.slice(),bad:bad.slice(),say:"You tapped "+nm(a[k])+" here, but "+nm(c[k])+" comes next."})}
 else if(a.length&&a.length<c.length)B.push({cur:null,done:good.slice(),edges:eds.slice(),bad:[],say:"You stopped here. The path goes on:"});
 for(;k<c.length;k++){if(!a.length||a.length<=k||a[k]!==c[k])step(c[k],(a.length?"The correct path: ":"Correct: ")+nm(c[k])+".")}
 B.push({cur:null,done:good.slice(),edges:eds.slice(),bad:bad.slice(),say:(!bad.length&&a.length===c.length)?"Perfect. That is the whole order.":"That is the whole order."});
 const f={badge:"YOUR ANSWER, REPLAYED",diagram:q.diagram,diagramType:q.diagramType,beats:B,predict:false},rq={question:key,flow:f};R.ui.rp={key,q:rq};return rq}
function flowCard(q,R){
 if(!q.flow){const rq=replayFlow(q,R);if(rq)return flowCard(rq,R);return""}
 if(R.mode==="exam")return"";
 const f=q.flow;flBeats(f);flEnsure(q,R);
 let h=`<div class="card fw" id="fl"><div class="dmh"><b>${esc(f.badge||"WATCH FIRST")}</b>${f.title?`<span>${esc(f.title)}</span>`:""}<i class="dmc" id="flc"></i></div>`;
 if(f.code)h+=codePanel(f.code,{lang:f.language||"Code"});
 if(f.table){const T=f.table;h+=`<div class="gridw tbw fwt"><table class="g tb"><thead><tr>${T.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${T.rows.map((r,i)=>"<tr>"+r.map((v,j)=>`<td class="gv" data-r="${i}" data-c="${j}"></td>`).join("")+"</tr>").join("")}</tbody></table></div>`}
 if(f.diagram)h+=`<div class="fwd">${dmDia(f)}</div>`;
 if(typeof stFlowFig==="function")h+=stFlowFig(f);
 if(typeof lgFlowFig==="function")h+=lgFlowFig(f);
 h+=`<div class="dms fls" id="fls"></div><div class="dmq" id="flask" hidden></div><div class="flpg"><i id="flpg"></i></div>`;
 h+=`<div class="dmb"><button type="button" class="dbtn" data-a="flr" aria-label="Restart">⏮</button><button type="button" class="dbtn" data-a="fln:-1" aria-label="Step back">‹</button><button type="button" class="dbtn big" data-a="flp" id="flpl" aria-label="Play">▶</button><button type="button" class="dbtn" data-a="fln:1" aria-label="Step forward">›</button><button type="button" class="dbtn sp" data-a="fls" id="flsp" aria-label="Speed">1×</button></div></div>`;
 return h}

/* the diagram of a flow, drawn read-only by the diagram engine */
function dmDia(d){const q={type:d.diagramType||"graph",diagram:d.diagram,find:[]};const h=diaUI(q,[],true,{ui:{}}),m=/<svg[\s\S]*?<\/svg>/.exec(h);return m?`<div class="card dgb dmd">${m[0]}</div>`:""}
/* ---------- small helpers ---------- */
const flBox=()=>$("fl");
/* the flow being shown: the question's own q.flow, or the recording of the learner's code (js/qtrace.js) */
function flCur(){const q=typeof curQ==="function"&&S.run?curQ():null;if(!q)return null;if(q.flow)return q;const rp=S.run&&replayFlow(q,S.run);if(rp)return rp;
 const x=S.run.ui.xf;return x&&x.f&&x.key===q.question?{question:q.question+"#w"+x.n,flow:x.f}:null}
const flT=ms=>calm()?0:ms/FL_SP[S.run.ui.fl.sp];
function flTween(ms,fn,tok){return new Promise(res=>{if(!ms){fn(1);res(tok===FLS.tok);return}const t0=performance.now();
 const step=n=>{if(tok!==FLS.tok){res(false);return}const t=Math.min(1,(n-t0)/ms);fn(flEase(t));if(t<1)requestAnimationFrame(step);else res(true)};requestAnimationFrame(step)})}
const flWait=(ms,tok)=>new Promise(res=>setTimeout(()=>res(tok===FLS.tok),ms));
function flNode(id){const b=flBox();return b&&b.querySelector(`[data-n="${CSS.escape(id)}"]`)}
function flEdge(key){const b=flBox();if(!b)return{};let g=b.querySelector(`[data-e="${CSS.escape(key)}"]`),rev=false;
 if(!g){g=b.querySelector(`[data-e="${CSS.escape(key.split(">").reverse().join(">"))}"]`);rev=true}return{g,rev}}

/* ---------- code, table, caption ---------- */
function flLine(l,tok,instant){const b=flBox(),cp=b&&b.querySelector(".cp");if(!cp)return Promise.resolve(true);
 let bar=cp.querySelector(".flbar");if(!bar){bar=document.createElement("div");bar.className="flbar";cp.appendChild(bar)}
 if(!l){bar.style.opacity=0;return Promise.resolve(true)}
 const el=cp.querySelectorAll(".cl")[l-1];if(!el)return Promise.resolve(true);
 const y=el.offsetTop,h=el.offsetHeight,y0=parseFloat(bar.dataset.y);bar.style.height=h+"px";
 if(instant||isNaN(y0)||calm()||bar.style.opacity==="0"){bar.dataset.y=y;bar.style.top=y+"px";bar.style.opacity=1;return Promise.resolve(true)}
 bar.style.opacity=1;return flTween(flT(260),p=>{bar.style.top=(y0+(y-y0)*p)+"px"},tok).then(ok=>{bar.dataset.y=y;return ok})}
function flTag(l,text,instant){const b=flBox(),el=b&&b.querySelectorAll(".cp .cl")[l-1];if(!el)return;
 let tg=el.querySelector(".fltg");if(!tg){tg=document.createElement("em");tg.className="fltg";el.appendChild(tg)}
 tg.textContent=text;if(!instant&&!calm()){tg.classList.remove("fresh");void tg.offsetWidth;tg.classList.add("fresh")}}
/* array cell: the numbers sit in small boxes; the two being compared lift up, and a swap slides them past each other */
const FLW=44;
function flArr(a,animate){const b=flBox(),td=b&&b.querySelector(`td[data-r="${a.r}"][data-c="${a.c}"]`);if(!td)return;const n=a.items.length;let box=td.querySelector(".arr");
 if(!box||box._n!==n){td.textContent="";box=document.createElement("div");box.className="arr";box.style.width=(n*FLW-8)+"px";box._n=n;box._ch=a.items.map((v,i)=>{const d=document.createElement("div");d.className="ch";d.textContent=v;d.style.left=i*FLW+"px";box.appendChild(d);return d});td.appendChild(box)}
 else if(a.swap&&a.hi&&animate&&!calm()){const A=box._ch,i=a.hi[0],j=a.hi[1],t=A[i];A[i]=A[j];A[j]=t;A[i].style.left=i*FLW+"px";A[j].style.left=j*FLW+"px"}
 else box._ch.forEach((d,i)=>{d.textContent=a.items[i];d.style.left=i*FLW+"px"});
 box._ch.forEach((d,i)=>{const h=!!a.hi&&a.hi.includes(i);d.classList.toggle("cmp",h&&!a.swap);d.classList.toggle("swp",h&&!!a.swap);d.classList.toggle("done",!!a.done&&a.done.includes(i))});td.classList.add("on")}
function flCell(f,r,c,instant){const b=flBox(),td=b&&b.querySelector(`td[data-r="${r}"][data-c="${c}"]`);if(!td)return;
 const o=FLS.ov&&FLS.ov[r+","+c];td.textContent=o!=null?o:f.table.rows[r][c];td.classList.add("on");if(!instant&&!calm()){td.classList.remove("fresh");void td.offsetWidth;td.classList.add("fresh")}}
function flSay(text,tok){const e=$("fls");if(!e)return Promise.resolve(true);if(e.textContent===text)return Promise.resolve(true);
 if(calm()){e.textContent=text;return Promise.resolve(true)}
 return flTween(flT(110),p=>{e.style.opacity=1-p},tok).then(()=>{e.textContent=text;return flTween(flT(160),p=>{e.style.opacity=p},tok)})}

/* ---------- diagram: liquid ---------- */
function flSweep(id,dir){return flSweepG(flNode(id),id,dir)}
function flSweepG(g,id,dir){ /* returns {set(p)} for the teal fill of node group g: a soft front that travels along dir (the way the arrow pointed when it arrived) */
 if(!g)return null;let o=g._lq;if(o&&o.isConnected)return o;
 const shape=g.querySelector(".shp")||g.querySelector("rect,polygon,ellipse,circle,path");if(!shape)return null;
 const svg=g.ownerSVGElement;let defs=svg.querySelector("defs");if(!defs){defs=document.createElementNS(FL_NS,"defs");svg.insertBefore(defs,svg.firstChild)}
 const d=dir||[0,1],bb=shape.getBBox(),pr=[[bb.x,bb.y],[bb.x+bb.width,bb.y],[bb.x,bb.y+bb.height],[bb.x+bb.width,bb.y+bb.height]].map(c=>c[0]*d[0]+c[1]*d[1]),smin=Math.min(...pr),smax=Math.max(...pr);
 const gid="flg-"+id.replace(/\W/g,"_")+"-"+Math.random().toString(36).slice(2,6),lg=document.createElementNS(FL_NS,"linearGradient");
 lg.setAttribute("id",gid);lg.setAttribute("gradientUnits","userSpaceOnUse");lg.setAttribute("x1",d[0]*smin);lg.setAttribute("y1",d[1]*smin);lg.setAttribute("x2",d[0]*smax);lg.setAttribute("y2",d[1]*smax);
 const st=[0,1,2,3].map(()=>{const t=document.createElementNS(FL_NS,"stop");t.setAttribute("stop-color","#c8f1ea");lg.appendChild(t);return t});defs.appendChild(lg);
 const cl=shape.cloneNode(false);cl.removeAttribute("id");cl.setAttribute("class","flq");shape.parentNode.insertBefore(cl,shape.nextSibling);
 const soft=.35,set=p=>{if(p>=1){cl.style.fill="";cl.style.stroke="";return}
  cl.style.fill="url(#"+gid+")";cl.style.stroke="none";const t=-soft+p*(1+soft),o1=Math.min(1,Math.max(0,t)),o2=Math.min(1,Math.max(0,t+soft));
  [[0,1],[o1,1],[o2,0],[1,0]].forEach((v,i)=>{st[i].setAttribute("offset",v[0]);st[i].setAttribute("stop-opacity",v[1])})};
 set(0);o={cl,cp:lg,set};g._lq=o;return o}
/* the liquid enters a shape where the arrow touches it, splits in two along the outline, fills the inside as it falls, and the two streams meet at the exit point */
function flEdgePts(key){const{g,rev}=flEdge(key);if(!g)return null;const el=g.querySelector("path,line,polyline");if(!el||!el.getTotalLength)return null;
 const len=el.getTotalLength(),N=Math.max(8,Math.min(60,Math.round(len/2))),pts=[];for(let i=0;i<=N;i++){const p=el.getPointAtLength(len*i/N);pts.push([p.x,p.y])}
 if(rev)pts.reverse();return pts}
function flPerim(shape){const L=shape.getTotalLength?shape.getTotalLength():0;if(!L)return null;const n=120,pts=[];for(let i=0;i<n;i++){const p=shape.getPointAtLength(L*i/n);pts.push([p.x,p.y])}return pts}
function flNear(pts,p){let bi=0,bd=1e9;pts.forEach((q,i)=>{const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd){bd=d;bi=i}});return bi}
function flOutline(g,shape,entry,exit){let o=g._lo;if(o&&o.every(e=>e.isConnected))return o;
 const P=flPerim(shape);if(!P)return[];const bb=shape.getBBox(),en=entry||[bb.x+bb.width/2,bb.y],ex=exit||[bb.x+bb.width/2,bb.y+bb.height];
 const ie=flNear(P,en),ix=flNear(P,ex),n=P.length;if(ie===ix)return[];
 const arc=dir=>{const r=[];let i=ie;for(let k=0;k<=n;k++){r.push(P[i]);if(i===ix)break;i=(i+dir+n)%n}return r};
 o=[arc(1),arc(-1)].map(pts=>{const w=document.createElementNS(FL_NS,"polyline");w.setAttribute("points",pts.map(p=>p[0].toFixed(2)+","+p[1].toFixed(2)).join(" "));
  w.setAttribute("class","flo");w.setAttribute("pathLength","1");w.setAttribute("stroke-dasharray","1 1");w.setAttribute("stroke-dashoffset","1");
  shape.parentNode.insertBefore(w,shape.nextSibling);return w});g._lo=o;return o}
function flNodeDone(id,tok,instant,entry,exit,dir){const o=flSweep(id,dir),g=flNode(id);if(!o)return Promise.resolve(true);
 const shape=g.querySelector(".shp")||g.querySelector("rect,polygon,ellipse,circle,path");
 const done=()=>{g&&g.classList.remove("gl");if(g._lo)g._lo.forEach(e=>e.remove());g._lo=null};
 if(instant||calm()){o.set(1);done();return Promise.resolve(true)}
 let ol=[];try{ol=flOutline(g,shape,entry,exit)}catch(e){}
 return flTween(flT(900),p=>{o.set(p);ol.forEach(w=>w.setAttribute("stroke-dashoffset",String(1-p)))},tok).then(ok=>{if(ok)done();return ok})}
function flNodeCur(id,on){const g=id&&flNode(id);if(g)g.classList.toggle("gl",on)}
function flEdgeDone(key,tok,instant,onProgress){const{g,rev}=flEdge(key);if(!g)return Promise.resolve(true);
 let w=g._lw;if(!w||!w.isConnected){const el=g.querySelector("path,line,polyline");if(!el||!el.getTotalLength){return Promise.resolve(true)}
  const len=el.getTotalLength(),N=Math.max(8,Math.min(60,Math.round(len/2))),pts=[];for(let i=0;i<=N;i++){const p=el.getPointAtLength(len*i/N);pts.push([p.x,p.y])}
  if(rev)pts.reverse();w=document.createElementNS(FL_NS,"polyline");w.setAttribute("points",pts.map(p=>p[0].toFixed(2)+","+p[1].toFixed(2)).join(" "));w.setAttribute("class","flw");
  w.setAttribute("pathLength","1");w.setAttribute("stroke-dasharray","1 1");w.setAttribute("stroke-dashoffset","1");el.parentNode.insertBefore(w,el.nextSibling);g._lw=w}
 const fin=()=>{g.classList.add("fwdone")},tip=()=>g.classList.add("fwtip");
 if(instant||calm()){w.setAttribute("stroke-dashoffset","0");tip();fin();return Promise.resolve(true)}
 const ms=flT(Math.max(420,Math.min(950,w.getAttribute("points").split(" ").length*11)));
 return flTween(ms,p=>{w.setAttribute("stroke-dashoffset",String(1-p));if(p>.93)tip();if(onProgress)onProgress(p)},tok).then(ok=>{if(ok)fin();return ok})}
function flReset(){const b=flBox();if(!b)return;
 b.querySelectorAll(".flq,.flw").forEach(e=>e.remove());b.querySelectorAll("clipPath[id^=flc-],linearGradient[id^=flg-]").forEach(e=>e.remove());
 b.querySelectorAll("[data-n],[data-e]").forEach(g=>{g._lq=null;g._lw=null;if(g._lo){g._lo.forEach(e=>e.remove());g._lo=null}g.classList.remove("gl","fwdone","fwtip","fwbad")});
 b.querySelectorAll(".fltg").forEach(e=>e.remove());b.querySelectorAll("td[data-r]").forEach(td=>{td.textContent="";td.classList.remove("on","fresh","fwbad")});
 const bar=b.querySelector(".flbar");if(bar){bar.style.opacity=0;bar.dataset.y=""}}

/* ---------- snapshots ---------- */
function flInstant(q,R,k){const f=q.flow,s=flS(f)[k];flReset();if(typeof stFlowApply==="function")stFlowApply(s);if(typeof lgFlowApply==="function")lgFlowApply(s,false);
 if(s.line)flLine(s.line,FLS.tok,true);Object.keys(s.tags).forEach(l=>flTag(+l,s.tags[l],true));FLS.ov=s.ov;s.cells.forEach(c=>flCell(f,c[0],c[1],true));flBadC(s.badc);Object.keys(s.arrs||{}).forEach(k=>flArr(s.arrs[k],false));
 s.done.forEach(id=>flNodeDone(id,FLS.tok,true));(s.bad||[]).forEach(id=>{const g=flNode(id);if(g)g.classList.add("fwbad")});s.edges.forEach(e=>flEdgeDone(e,FLS.tok,true));flNodeCur(s.cur,true);
 const sy=$("fls");if(sy){sy.textContent=s.say;sy.style.opacity=1}flHud(q,R)}
function flHud(q,R){const f=q.flow,st=R.ui.fl,n=flS(f).length;const c=$("flc");if(c)c.textContent=(st.k+1)+" / "+n;const p=$("flpg");if(p)p.style.width=(n>1?st.k/(n-1)*100:100)+"%";
 const b=$("flpl");if(b){b.textContent=FLS.playing?"❚❚":st.k>=n-1?"↻":"▶";b.setAttribute("aria-label",FLS.playing?"Pause":"Play")}const sp=$("flsp");if(sp)sp.textContent=["½×","1×","2×"][st.sp]}

async function flBeat(q,R,k,tok){
 const f=q.flow,S_=flS(f),P=S_[k-1],N=S_[k];
 const code=async()=>{if(N.line&&N.line!==P.line)await flLine(N.line,tok);
  for(const l of Object.keys(N.tags))if(N.tags[l]!==P.tags[l])flTag(+l,N.tags[l]);
  FLS.ov=N.ov;for(const c of N.newCells){flCell(f,c[0],c[1]);flBadC(N.badc);await flWait(flT(N.badc&&N.badc.length?420:170),tok)}flBadC(N.badc);for(const a of N.newArrs||[]){flArr(a,true);await flWait(flT(a.swap?650:320),tok)}};
 const dia=async()=>{if(!f.diagram)return;
  const newDone=N.done.filter(x=>!P.done.includes(x)),newEdges=N.edges.filter(e=>!P.edges.includes(e));
  /* one thing at a time, like a liquid: the shape we leave fills completely, then the liquid runs down the arrow, then the next shape turns yellow */
  for(const id of (N.bad||[]).filter(x=>!(P.bad||[]).includes(x))){const g=flNode(id);if(g)g.classList.add("fwbad");await flWait(flT(500),tok)}
 for(const id of newDone){if(tok!==FLS.tok)return;
   const inK=[...N.edges].reverse().find(e=>e.split(">")[1]===id),outK=newEdges.find(e=>e.split(">")[0]===id);
   const ip=inK&&flEdgePts(inK),op=outK&&flEdgePts(outK);
   let dv=null;if(ip&&ip.length>1){const a=ip[ip.length-2],b=ip[ip.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;dv=[(b[0]-a[0])/l,(b[1]-a[1])/l]}
   await flNodeDone(id,tok,false,ip?ip[ip.length-1]:null,op?op[0]:null,dv)}
  for(const e of newEdges){if(tok!==FLS.tok)return;await flEdgeDone(e,tok,false)}
  if(tok===FLS.tok)flNodeCur(N.cur,true);
  if(!newDone.length&&!newEdges.length&&N.cur!==P.cur){flNodeCur(P.cur,false);flNodeCur(N.cur,true)}};
 const fig=async()=>{if(typeof stFlowApply==="function"&&N.fig!==P.fig){stFlowApply(N);await flWait(flT(700),tok)}if(typeof lgFlowApply==="function"&&N.lfig!==P.lfig)await lgFlowApply(N,true,ms=>flWait(flT(ms),tok))};
 flSay(N.say,tok);
 await Promise.all([code(),dia(),fig()]);
 return tok===FLS.tok}

function flAsk(q,R,k,tok){return new Promise(res=>{const a=flS(q.flow)[k].ask,box=$("flask");if(!box){res(false);return}
 FLS.asking=true;box.hidden=false;box.innerHTML=`<b>${esc(a.q)}</b><div class="dmo">${a.options.map((o,i)=>`<button type="button" class="dgc" data-a="fla:${i}">${esc(o)}</button>`).join("")}</div>`;
 FLS.answer=i=>{FLS.asking=false;box.hidden=true;R.ui.fl.done[k]=1;const ok=i===a.answer,sy=$("fls");if(sy)sy.textContent=(ok?"✓ Right. ":"Not quite: it is "+a.options[a.answer]+". ")+flS(q.flow)[k].say;FLS.answer=null;res(tok===FLS.tok)}})}

async function flAdvance(q,R,tok){ /* plays one beat, asking first when the beat has a question */
 const st=R.ui.fl,k=st.k+1,s=flS(q.flow)[k];if(!s)return false;
 if(s.ask&&!st.done[k]){if(!(await flAsk(q,R,k,tok)))return false;await flWait(flT(350),tok)}
 if(tok!==FLS.tok)return false;
 const ok=await flBeat(q,R,k,tok);if(!ok)return false;st.k=k;flHud(q,R);return true}
async function flPlay(q,R){if(FLS.playing)return;const tok=FLS.tok,st=R.ui.fl,n=flS(q.flow).length;
 if(st.k>=n-1){FLS.tok++;st.k=0;st.done={};flInstant(q,R,0);return flPlay(q,R)}
 FLS.playing=true;flHud(q,R);
 while(FLS.playing&&tok===FLS.tok&&st.k<n-1){const ok=await flAdvance(q,R,tok);if(!ok)break;await flWait(flT(160),tok)}
 if(tok===FLS.tok){FLS.playing=false;flHud(q,R)}}
function flStop(){FLS.tok++;FLS.playing=false;FLS.asking=false;const a=$("flask");if(a)a.hidden=true}

function flowMount(q,R){
 FLS.tok++;FLS.playing=false;FLS.asking=false;flEnsure(q,R);const st=R.ui.fl;flInstant(q,R,st.k);
 if(!st.auto&&!calm()){const idx=R.i;setTimeout(()=>{if(!st.auto&&S.run===R&&R.i===idx&&$("fl")&&st.k===0&&!FLS.playing){st.auto=true;flPlay(q,R)}},700)}}
async function flowAct(k,v){const R=S.run,q=flCur();if(!R||!q||!q.flow||!R.ui.fl)return;flEnsure(q,R);const st=R.ui.fl,n=flS(q.flow).length;
 if(k==="fla"){if(FLS.answer)FLS.answer(+v);return}
 if(k==="fls"){st.sp=(st.sp+1)%3;flHud(q,R);return}
 if(k==="flp"){if(FLS.playing){flStop();flInstant(q,R,st.k);flHud(q,R)}else flPlay(q,R);return}
 if(k==="flr"){flStop();st.k=0;st.done={};flInstant(q,R,0);return}
 if(k==="fln"){const d=+v,was=FLS.playing;flStop();
  if(d<0){st.k=Math.max(0,st.k-1);flInstant(q,R,st.k)}
  else{flInstant(q,R,st.k);if(st.k<n-1){FLS.playing=true;flHud(q,R);const tok=FLS.tok;await flAdvance(q,R,tok);if(tok===FLS.tok){FLS.playing=false;flHud(q,R)}}}
  return}}

/* ---------- authoring check ---------- */
function flowCheck(f){
 if(!f||typeof f!=="object")return"flow must be an object";
 if(typeof stFlowCheck==="function"){const e=stFlowCheck(f);if(e)return e}
 if(typeof lgFlowCheck==="function"){const e=lgFlowCheck(f);if(e)return e}
 const nl=f.code?String(f.code).replace(/\n$/,"").split("\n").length:0;
 if(f.table&&(!Array.isArray(f.table.cols)||!Array.isArray(f.table.rows)||f.table.rows.some(r=>!Array.isArray(r)||r.length!==f.table.cols.length)))return"flow.table needs cols and rows of the same width";
 const ids=f.diagram?new Set((f.diagram.nodes||[]).map(n=>n.id)):null;
 if(f.diagram&&(!f.diagram.nodes||!f.diagram.edges))return"flow.diagram needs nodes and edges";
 if(!f.beats&&!(f.walk&&f.diagram))return"flow needs beats, or diagram + walk";
 for(const w of f.walk||[]){const o=typeof w==="string"?{n:w}:w;if(!ids||!ids.has(o.n)||(o.from&&!ids.has(o.from)))return"flow.walk names a shape that is not in the diagram"}
 for(const b of f.beats||[]){
  if(b.line!=null&&!(b.line>=1&&b.line<=nl))return"a beat points to a code line that does not exist";
  for(const c of b.cells||[])if(!f.table||!f.table.rows[c[0]]||f.table.rows[c[0]][c[1]]===undefined)return"a beat fills a table cell that does not exist";
  if(b.ask&&(!Array.isArray(b.ask.options)||!(b.ask.answer>=0&&b.ask.answer<b.ask.options.length)))return"a beat's ask needs options and an answer index";
  if(b.cur&&ids&&!ids.has(b.cur))return"a beat names a shape that is not in the diagram"}
 return null}

/* the quiz is first drawn by render() (renderQ is used for later redraws), so hook both */
(function(){const r0=render;render=function(...a){const r=r0.apply(this,a);
 try{if(S.scr==="q"&&S.run){const q=curQ(),fq=flCur();if(fq&&$("fl"))flowMount(fq,S.run);}}catch(e){}return r}})();

/* ---------- tap questions: a tapped shape fills teal top-down ---------- */
function tapFill(){try{const R=S.run,q=R&&curQ();if(!q||S.scr!=="q"||q.flow&&0)return;
 const gs=[...document.querySelectorAll(".dgs .dfn.sel")].filter(g=>!g.closest(".fw"));if(!gs.length&&!(R.ui.tp&&R.ui.tp.key===q.question))return;
 if(!R.ui.tp||R.ui.tp.key!==q.question)R.ui.tp={key:q.question,seen:{}};const seen=R.ui.tp.seen;
 gs.forEach(g=>{const id=g.getAttribute("data-n");if(!id)return;if(seen[id])return;seen[id]=1;if(calm())return;
  const o=flSweepG(g,id);if(!o)return;o.set(0);const tok=FLS.tok;g.classList.add("tpf");
  flTween(380,o.set,tok).then(()=>{try{o.cl.remove();o.cp.remove();g._lq=null;g.classList.remove("tpf")}catch(e){}})});
 Object.keys(seen).forEach(id=>{if(!gs.some(g=>g.getAttribute("data-n")===id))delete seen[id]})}catch(e){}}
window.addEventListener("load",function(){const r0=renderQ,r1=render;renderQ=function(...a){const r=r0.apply(this,a);tapFill();return r};render=function(...a){const r=r1.apply(this,a);tapFill();return r}});
