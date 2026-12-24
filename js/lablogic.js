/* v1.87 Logic builder lab: free-form gate circuits. Switches A-D, gates AND OR NOT NAND NOR XOR XNOR, lamps X-Z. Live evaluation, truth table,
   Boolean expressions (as drawn and simplified by Quine-McCluskey), Karnaugh map, timing diagram, and typed expression -> circuit. Nothing saved. */
const LG={W:760,H:460,GT:["AND","OR","NOT","NAND","NOR","XOR","XNOR"],IN:["A","B","C","D"],OUT:["X","Y","Z"],COL:["#4f7cff","#e94f37","#2fbfa5","#8a5cf6","#f6a623","#1b2a5c"],
 EX:[["Half adder","X = A XOR B; Y = A.B"],["Full adder","X = A XOR B XOR C; Y = A.B + C.(A XOR B)"],["XOR from NAND","X = (A NAND (A NAND B)) NAND (B NAND (A NAND B))"],["2:1 multiplexer (C selects)","X = C'.A + C.B"],["Majority vote","X = A.B + B.C + A.C"],["Alarm A·B′+C","X = A.B' + C"],["De Morgan check","X = (A.B)'; Y = A' + B'"]]};
let lg=null;
const lgNew=()=>({p:[],w:[],tool:"sel",from:null,msg:"",xerr:"",drag:null,rb:null,nid:1,expr:LG.EX[0][1],ko:0,showG:false,a:null});
const lgP=id=>lg.p.find(p=>p.id===id);
const lgBub=t=>["NAND","NOR","XNOR","NOT"].includes(t);
const lgNin=p=>p.k==="gate"?(p.t==="NOT"?1:2):p.k==="out"?1:0;
function lgDim(p){if(p.k==="in")return{hw:20,hh:14};if(p.k==="out")return{hw:15,hh:15};return p.t==="NOT"?{hw:18,hh:15}:{hw:25,hh:22}}
function lgOutPin(p){const d=lgDim(p);return{x:p.x+d.hw+(p.k==="gate"&&lgBub(p.t)?9:0)+8,y:p.y}}
function lgInPin(p,i){const d=lgDim(p),n=lgNin(p);return{x:p.x-d.hw-8,y:p.y+(n===1?0:(i?11:-11))}}
function lgGate(t,a){switch(t){case"AND":return a[0]&a[1];case"OR":return a[0]|a[1];case"NOT":return 1-a[0];case"NAND":return 1-(a[0]&a[1]);case"NOR":return 1-(a[0]|a[1]);case"XOR":return a[0]^a[1];case"XNOR":return 1-(a[0]^a[1])}return 0}
const lgSrc=(p,i)=>lg.w.find(w=>w.to===p.id&&w.pin===i);
function lgEval(asg){const val={},busy={};const f=id=>{if(id in val)return val[id];if(busy[id])return 0;busy[id]=1;const p=lgP(id);let r;
  if(p.k==="in")r=asg&&asg[id]!=null?asg[id]:p.v;else{const a=[];for(let i=0;i<lgNin(p);i++){const w=lgSrc(p,i);a.push(w?f(w.from):0)}r=p.k==="out"?a[0]:lgGate(p.t,a)}
  busy[id]=0;return val[id]=r};lg.p.forEach(p=>f(p.id));return val}
/* does part `a` depend (through wires) on part `b`? */
function lgDeps(a,b,seen){seen=seen||{};if(a===b)return true;if(seen[a])return false;seen[a]=1;const p=lgP(a);for(let i=0;i<lgNin(p);i++){const w=lgSrc(p,i);if(w&&lgDeps(w.from,b,seen))return true}return false}
function lgFree(list,k){const used=lg.p.filter(p=>p.k===k).map(p=>p.name);return list.find(n=>!used.includes(n))}
function lgAdd(k,t,x,y){let name="";if(k==="in"){name=lgFree(LG.IN,"in");if(!name){lg.msg="Four switches is the maximum.";return null}}
 else if(k==="out"){name=lgFree(LG.OUT,"out");if(!name){lg.msg="Three lamps is the maximum.";return null}}
 else if(lg.p.filter(p=>p.k==="gate").length>=30){lg.msg="30 gates is the maximum.";return null}
 const o={id:lg.nid++,k,t,x:Math.max(30,Math.min(LG.W-30,x)),y:Math.max(30,Math.min(LG.H-30,y)),name,v:0};lg.p.push(o);return o}
function lgConnect(a,b){const o=a.kind==="o"?a:b,i=a.kind==="o"?b:a;if(o.kind!=="o"||i.kind!=="i"){lg.msg="Join an output pin (right side of a part) to an input pin (left side).";return false}
 if(o.part===i.part){lg.msg="A part cannot feed itself.";return false}
 if(lgDeps(o.part,i.part)){lg.msg="That would loop the circuit back on itself. Feedback loops are not supported.";return false}
 lg.w=lg.w.filter(w=>!(w.to===i.part&&w.pin===i.i));lg.w.push({from:o.part,to:i.part,pin:i.i});return true}
function lgPins(p){const r=[];if(p.k!=="out")r.push({part:p.id,kind:"o",...lgOutPin(p)});for(let i=0;i<lgNin(p);i++)r.push({part:p.id,kind:"i",i,...lgInPin(p,i)});return r}
function lgPinAt(q,rad,opp){let b=null,bd=rad||11;lg.p.forEach(p=>lgPins(p).forEach(n=>{if(opp&&n.kind===opp.kind)return;const d=Math.hypot(n.x-q.x,n.y-q.y);if(d<bd){bd=d;b=n}}));return b}
function lgHit(q){for(let k=lg.p.length-1;k>=0;k--){const p=lg.p[k],d=lgDim(p);if(Math.abs(q.x-p.x)<=d.hw+(lgBub(p.t||"")?9:0)&&Math.abs(q.y-p.y)<=d.hh)return p}return null}
function lgRoute(w){const s=lgOutPin(lgP(w.from)),t=lgInPin(lgP(w.to),w.pin),xm=Math.max(s.x+10,t.x-12);return[[s.x,s.y],[xm,s.y],[xm,t.y],[t.x,t.y]]}
function lgSegD(q,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((q.x-a[0])*dx+(q.y-a[1])*dy)/l));return Math.hypot(q.x-a[0]-t*dx,q.y-a[1]-t*dy)}
function lgWireAt(q){return lg.w.find(w=>{const r=lgRoute(w);for(let i=0;i<3;i++)if(lgSegD(q,r[i],r[i+1])<6)return true;return false})}
/* ---------- analysis ---------- */
function lgAnalyse(){const by=k=>lg.p.filter(p=>p.k===k).sort((a,b)=>a.name<b.name?-1:1),ins=by("in"),outs=by("out"),gates=lg.p.filter(p=>p.k==="gate"),n=ins.length;let open=0;
 lg.p.forEach(p=>{for(let i=0;i<lgNin(p);i++)if(!lgSrc(p,i))open++});const rows=[];
 for(let r=0;r<(1<<n);r++){const asg={};ins.forEach((p,i)=>asg[p.id]=(r>>(n-1-i))&1);rows.push({r,val:lgEval(asg)})}
 let cr=0;ins.forEach((p,i)=>{cr|=(p.v?1:0)<<(n-1-i)});return{ins,outs,gates,n,open,rows,cur:lgEval(),curRow:cr,tt:outs.map(o=>rows.map(x=>x.val[o.id]))}}
/* expression as drawn */
function lgRaw(id,d){d=d||0;const p=lgP(id);if(d>40)return{s:"…",pr:9};if(p.k==="in")return{s:p.name,pr:9};
 const arg=i=>{const w=lgSrc(p,i);return w?lgRaw(w.from,d+1):{s:"?",pr:9}};if(p.k==="out")return arg(0);
 const a=arg(0),b=p.t==="NOT"?null:arg(1),wr=(x,own,xor)=>(x.pr<own||(x.t==="xor"&&!xor)?"("+x.s+")":x.s);
 switch(p.t){case"NOT":return{s:(a.pr<9?"("+a.s+")":a.s)+"′",pr:9};case"AND":return{s:wr(a,2)+"·"+wr(b,2),pr:2,t:"and"};case"OR":return{s:wr(a,1)+"+"+wr(b,1),pr:1,t:"or"};
  case"XOR":return{s:wr(a,2,1)+"⊕"+wr(b,2,1),pr:1.5,t:"xor"};case"NAND":return{s:"("+wr(a,2)+"·"+wr(b,2)+")′",pr:9};case"NOR":return{s:"("+wr(a,1)+"+"+wr(b,1)+")′",pr:9};
  case"XNOR":return{s:"("+wr(a,2,1)+"⊕"+wr(b,2,1)+")′",pr:9}}return{s:"?",pr:9}}
/* Quine-McCluskey: minimal sum of products */
function lgSOP(n,mins,names){const full=(1<<n)-1;if(!mins.length)return{terms:[],str:"0"};if(mins.length===(1<<n))return{terms:[{v:0,mask:full,s:"1",cov:mins.slice()}],str:"1"};
 const key=x=>x.v+"/"+x.mask;let cur=mins.map(m=>({v:m,mask:0})),pr={};
 while(cur.length){const nx={},used={};for(let i=0;i<cur.length;i++)for(let j=i+1;j<cur.length;j++){const a=cur[i],b=cur[j];if(a.mask!==b.mask)continue;const d=a.v^b.v;if(d&&!(d&(d-1))){const z={v:a.v&~d,mask:a.mask|d};nx[key(z)]=z;used[key(a)]=1;used[key(b)]=1}}
  cur.forEach(x=>{if(!used[key(x)])pr[key(x)]=x});cur=Object.values(nx)}
 const primes=Object.values(pr);primes.forEach(p=>p.cov=mins.filter(m=>(m&~p.mask)===p.v));const pc=x=>{let c=0;for(let i=0;i<n;i++)if(!(x.mask>>i&1))c++;return c};
 let chosen=[];const left=new Set(mins);mins.forEach(m=>{const c=primes.filter(p=>p.cov.includes(m));if(c.length===1&&!chosen.includes(c[0]))chosen.push(c[0])});chosen.forEach(p=>p.cov.forEach(m=>left.delete(m)));
 if(left.size){const rest=primes.filter(p=>!chosen.includes(p)&&p.cov.some(m=>left.has(m)));let best=null;
  const go=(un,sel)=>{if(best&&sel.length>best.length)return;if(!un.length){const L=sel.reduce((s,p)=>s+pc(p),0);if(!best||sel.length<best.length||(sel.length===best.length&&L<best.L)){best=sel.slice();best.L=L}return}
   const m=un[0];rest.filter(p=>p.cov.includes(m)).forEach(p=>go(un.filter(x=>!p.cov.includes(x)),sel.concat([p])))};go([...left],[]);chosen=chosen.concat(best||[])}
 chosen.sort((a,b)=>a.v-b.v);chosen.forEach(p=>{const l=[];for(let i=0;i<n;i++){const bit=1<<(n-1-i);if(p.mask&bit)continue;l.push(names[i]+(p.v&bit?"":"′"))}p.s=l.join("·")});
 return{terms:chosen,str:chosen.map(p=>p.s).join(" + ")}}
/* ---------- typed expression -> circuit ---------- */
function lgTok(src){const s=src.toUpperCase().replace(/[·.*&∧]/g,"&").replace(/[|∨]/g,"+").replace(/[~¬]/g,"!").replace(/[′’]/g,"'").replace(/[⊕^]/g,"^"),t=[],re=/\s*(XNOR|NAND|NOR|XOR|AND|OR|NOT)(?![A-Z])|\s*([A-Z01()+&!'^=;,\n])|\s*(\S)/y;let m;re.lastIndex=0;
 while(re.lastIndex<s.length&&(m=re.exec(s))){if(m[3])throw"I could not read “"+m[3]+"”. Use A to D with . + ′ ⊕ and brackets, or the words AND OR NOT XOR NAND NOR XNOR.";const w=m[1]||m[2];t.push({AND:"&",OR:"+",NOT:"!",XOR:"^",NAND:"nand",NOR:"nor",XNOR:"xnor"}[w]||w)}return t}
function lgParse(src){const stm=[];let toks=lgTok(src),cur=[];toks.forEach(t=>{if(t===";"||t==="\n"||t===","){if(cur.length)stm.push(cur);cur=[]}else cur.push(t)});if(cur.length)stm.push(cur);if(!stm.length)throw"Type an expression such as A.B + C′.";
 return stm.map(tk=>{let name=null,i=0;if(/^[XYZ]$/.test(tk[0])&&tk[1]==="="){name=tk[0];i=2}
  const atomStart=t=>t&&(/^[A-D01]$/.test(t)||t==="("||t==="!");
  const orE=()=>{let l=xorE();while(tk[i]==="+"||tk[i]==="nor"){const op=tk[i++]==="+"?"or":"nor";l={t:op,a:l,b:xorE()}}return l},
  xorE=()=>{let l=andE();while(tk[i]==="^"||tk[i]==="xnor"){const op=tk[i++]==="^"?"xor":"xnor";l={t:op,a:l,b:andE()}}return l},
  andE=()=>{let l=un();for(;;){if(tk[i]==="&"||tk[i]==="nand"){const op=tk[i++]==="&"?"and":"nand";l={t:op,a:l,b:un()}}else if(atomStart(tk[i]))l={t:"and",a:l,b:un()};else break}return l},
  un=()=>{if(tk[i]==="!"){i++;return{t:"not",a:un()}}let a=atom();while(tk[i]==="'"){i++;a={t:"not",a}}return a},
  atom=()=>{const t=tk[i++];if(t==="("){const e=orE();if(tk[i++]!==")")throw"A bracket is not closed.";return e}
   if(/^[A-D]$/.test(t))return{t:"v",n:t};if(t==="0"||t==="1")throw"Constants 0 and 1 are not supported. Use switches.";if(t==null)throw"The expression is incomplete.";if(/^[E-Z]$/.test(t))throw"Only the inputs A, B, C and D are available.";throw"I could not read the expression near “"+t+"”."};
  const e=orE();if(i<tk.length)throw"I could not read the end of that expression.";return{name,e}})}
function lgBuild(src){let L;try{L=lgParse(src)}catch(e){return String(e)}
 if(L.length>3)return"Three lamps is the maximum.";const used=[];L.forEach(s=>{if(s.name){if(used.includes(s.name))return;used.push(s.name)}});L.forEach(s=>{if(!s.name)s.name=LG.OUT.find(n=>!used.includes(n)),used.push(s.name)});
 if(new Set(L.map(s=>s.name)).size!==L.length)return"Each lamp name (X, Y, Z) can be used once.";
 const vs=new Set,walk=n=>{if(n.t==="v")vs.add(n.n);else{walk(n.a);if(n.b)walk(n.b)}};L.forEach(s=>walk(s.e));const names=[...vs].sort();
 const old={p:lg.p,w:lg.w,nid:lg.nid};lg.p=[];lg.w=[];lg.nid=1;const layer={},cache={},inId={};
 names.forEach(n=>{const o=lgAdd("in","",0,0);o.name=n;inId[n]=o.id;layer[o.id]=0});
 const TY={and:"AND",or:"OR",xor:"XOR",nand:"NAND",nor:"NOR",xnor:"XNOR",not:"NOT"};let err="";
 const mk=n=>{if(n.t==="v")return inId[n.n];const a=mk(n.a),b=n.b?mk(n.b):null;if(err)return a;const key=n.t==="not"?"not:"+a:n.t+":"+[a,b].sort();if(cache[key])return cache[key];
  const g=lgAdd("gate",TY[n.t],0,0);if(!g){err=lg.msg;return a}cache[key]=g.id;layer[g.id]=1+Math.max(layer[a],b==null?0:layer[b]);lg.w.push({from:a,to:g.id,pin:0});if(b!=null)lg.w.push({from:b,to:g.id,pin:1});return g.id};
 const roots=L.map(s=>mk(s.e));if(err){lg.p=old.p;lg.w=old.w;lg.nid=old.nid;return err}
 const maxL=Math.max(0,...Object.values(layer))+1;L.forEach((s,i)=>{const o=lgAdd("out","",0,0);o.name=s.name;layer[o.id]=maxL;lg.w.push({from:roots[i],to:o.id,pin:0})});
 /* layout: columns by layer, rows by barycentre of sources */
 const step=Math.min(120,(LG.W-130)/maxL),cols=[];lg.p.forEach(p=>{(cols[layer[p.id]]=cols[layer[p.id]]||[]).push(p);p.x=Math.round((55+layer[p.id]*step)/10)*10});
 cols[0].forEach((p,i)=>p.y=(i+1)*LG.H/(cols[0].length+1));
 for(let c=1;c<cols.length;c++){cols[c].forEach(p=>{const s=lg.w.filter(w=>w.to===p.id).map(w=>lgP(w.from).y);p.y=s.reduce((a,b)=>a+b,0)/s.length});cols[c].sort((a,b)=>a.y-b.y);let prev=-1e9;cols[c].forEach(p=>{p.y=Math.max(p.y,prev+58);prev=p.y});
  const over=cols[c][cols[c].length-1].y-(LG.H-45);if(over>0)cols[c].forEach(p=>p.y-=over);let q=-1e9;cols[c].forEach(p=>{p.y=Math.max(p.y,q+58,45);q=p.y})}
 lg.p.forEach(p=>p.y=Math.round(p.y/10)*10);lg.p.forEach(p=>{p.x=Math.max(30,Math.min(LG.W-30,p.x));p.y=Math.max(30,Math.min(LG.H-30,p.y))});return""}
/* ---------- right-panel pieces ---------- */
const lgHint=t=>`<div class="lb-hint">${t}</div>`;
function lgTT(a){if(!a.outs.length)return lgHint("Add a lamp (output) and wire a gate to it.");const sg=a.n?`<button class="lb-sg${lg.showG?" on":""}" data-lg="showg" style="margin-bottom:8px">Gate columns</button>`:"";
 let h=sg+`<div class="lg-tw"><table class="lg-tt"><thead><tr>${a.ins.map(p=>`<th>${p.name}</th>`).join("")}${lg.showG?a.gates.map((g,i)=>`<th class="g">G${i+1}</th>`).join(""):""}${a.outs.map(p=>`<th class="o">${p.name}</th>`).join("")}</tr></thead><tbody>`;
 a.rows.forEach(x=>{h+=`<tr class="${x.r===a.curRow?"on":""}" data-lg="row" data-r="${x.r}">${a.ins.map((p,i)=>`<td>${(x.r>>(a.n-1-i))&1}</td>`).join("")}${lg.showG?a.gates.map(g=>`<td class="g">${x.val[g.id]}</td>`).join(""):""}${a.outs.map(p=>`<td class="o v${x.val[p.id]}">${x.val[p.id]}</td>`).join("")}</tr>`});
 return h+`</tbody></table></div>`+(a.n?lgHint("Tap a row to set the switches."):"")}
function lgMins(a,oi){const m=[];a.tt[oi].forEach((v,i)=>{if(v)m.push(i)});return m}
function lgEx(a){if(!a.outs.length)return lgHint("Add a lamp and wire it up to see its expression.");return a.outs.map((o,oi)=>{const raw=lgRaw(o.id).s,sop=a.n?lgSOP(a.n,lgMins(a,oi),a.ins.map(p=>p.name)).str:(a.tt[oi][0]?"1":"0");
 return`<div class="lg-ex"><b>${o.name}</b> = <span>${esc(sop)}</span><small>Simplified (minimal sum of products)</small><div class="lg-raw">As drawn: ${esc(o.name)} = ${esc(raw)}</div></div>`}).join("")}
function lgKm(a){if(!a.outs.length)return lgHint("Add a lamp to see its Karnaugh map.");if(a.n<2||a.n>4)return lgHint("The Karnaugh map needs 2, 3 or 4 switches.");
 const oi=Math.min(lg.ko,a.outs.length-1),n=a.n,rv=n===4?2:1,cv=n-rv,gray=b=>Array.from({length:1<<b},(_,k)=>k^(k>>1)),R=gray(rv),C=gray(cv),nm=a.ins.map(p=>p.name),sop=lgSOP(n,lgMins(a,oi),nm),bin=(v,b)=>v.toString(2).padStart(b,"0");
 let h=a.outs.length>1?`<div class="lb-seg" style="margin:0 0 8px">${a.outs.map((o,i)=>`<button class="lb-sg${i===oi?" on":""}" data-lg="ko" data-i="${i}">${o.name}</button>`).join("")}</div>`:"";
 h+=`<table class="lg-km"><tr><th class="c">${nm.slice(0,rv).join("")}\\${nm.slice(rv).join("")}</th>${C.map(c=>`<th>${bin(c,cv)}</th>`).join("")}</tr>`;
 R.forEach(r=>{h+=`<tr><th>${bin(r,rv)}</th>${C.map(c=>{const m=(r<<cv)|c,v=a.tt[oi][m],g=v?sop.terms.map((t,i)=>(m&~t.mask)===t.v?i:-1).filter(i=>i>=0):[];
  return`<td class="${v?"one":""}"${g.length?` style="background:${LG.COL[g[0]%6]}22"`:""}><b>${v}</b><span>${g.map(i=>`<i style="background:${LG.COL[i%6]}"></i>`).join("")}</span></td>`}).join("")}</tr>`});
 h+=`</table><div class="lg-gl">${sop.terms.length?sop.terms.map((t,i)=>`<span class="lb-chip" style="--c:${LG.COL[i%6]}"><i></i>${esc(t.s)}</span>`).join(""):""}</div><div class="lg-ex" style="margin-top:6px"><b>${a.outs[oi].name}</b> = <span>${esc(sop.str)}</span></div>`;
 return h+lgHint("Each coloured dot marks a group of 1s. Groups are rectangles of 1, 2, 4 or 8 cells and may wrap round the edges.")}
function lgTm(a){if(!a.outs.length)return lgHint("Add a lamp to see its timing diagram.");const n=a.n,steps=1<<n,L=Math.min(32,Math.floor(380/steps)),x0=36,rh=28,sg=[];
 a.ins.forEach((p,i)=>sg.push({n:p.name,c:"#1b2a5c",v:a.rows.map((x,r)=>(r>>(n-1-i))&1)}));a.outs.forEach((o,i)=>sg.push({n:o.name,c:LG.COL[(i+2)%6],v:a.tt[i]}));
 const W=x0+steps*L+8,H=sg.length*rh+22;let s=`<svg class="lg-tm" viewBox="0 0 ${W} ${H}" width="100%">`;
 for(let k=0;k<=steps;k++)s+=`<line x1="${x0+k*L}" y1="2" x2="${x0+k*L}" y2="${H-18}" stroke="#e3eafb" stroke-width="1"/>`;
 sg.forEach((z,i)=>{const t=6+i*rh,y=v=>t+(v?3:17);let d="M"+x0+" "+y(z.v[0]);z.v.forEach((v,k)=>{if(k&&v!==z.v[k-1])d+="V"+y(v);d+="H"+(x0+(k+1)*L)});s+=`<text x="${x0-8}" y="${t+15}" text-anchor="end" font-size="12" font-weight="800" fill="${z.c}">${z.n}</text><path d="${d}" fill="none" stroke="${z.c}" stroke-width="2.4" stroke-linejoin="round"/>`});
 for(let k=0;k<steps;k++)if(steps<=16)s+=`<text x="${x0+k*L+L/2}" y="${H-5}" text-anchor="middle" font-size="9" fill="#6b7aa8">${k}</text>`;return s+`</svg>`+lgHint("The switches count up through every combination, one step at a time. The lamps follow your circuit.")}
const lgKeys=["A","B","C","D","·","+","′","⊕","(",")","X =",";"];
function lgBd(){return`<input id="lgx" class="lb-in" style="width:100%;box-sizing:border-box" value="${esc(lg.expr)}" placeholder="e.g. A.B + !C   or   A XOR B" autocomplete="off" spellcheck="false"><div class="lb-kp">${lgKeys.map(k=>`<button class="lb-k o" data-lg="ins" data-k="${k}">${k}</button>`).join("")}</div>${lg.xerr?`<div class="lb-err" style="margin-bottom:8px">${esc(lg.xerr)}</div>`:""}<button class="lb-add" data-lg="build">BUILD THE CIRCUIT</button>${lgHint("Use A to D for switches. AND is “.” or a space, OR is “+”, NOT is “!” before or “′” after, XOR is “⊕”. Write X = … ; Y = … for more than one lamp. This replaces the circuit.")}`}
/* ---------- screen ---------- */
SCR.lablg=()=>{if(!lg)lg=lgNew();lg.a=lgAnalyse();const a=lg.a,T=lg.tool;lkAfter(lgMount);
 const t1=[["sel","✥","Select"],["wire","⌇","Wire"],["del","✕","Delete"],["in","▣","+ Switch"],["out","◉","+ Lamp"]],t2=LG.GT.map(g=>["g:"+g,"",g]);
 const btn=([k,i,t])=>`<button class="lb-dk${T===k?" on":""}" data-lg="tool" data-k="${k}">${i?i+" ":""}${t}</button>`;
 const ex=`<div class="lb-seg" style="margin:0">${LG.EX.map((e,i)=>`<button class="lb-sg" data-lg="ex" data-i="${i}">${e[0]}</button>`).join("")}</div><button class="lb-add" data-lg="clr" style="margin-top:10px;background:#fff">CLEAR EVERYTHING</button>`;
 return lkFrame({id:"lg",name:"Logic builder",W:LG.W,H:LG.H,canvas:`<svg id="lgs" viewBox="0 0 ${LG.W} ${LG.H}"></svg>`,docks:[t1.map(btn).join("")+`<button class="lb-dk" data-lg="clr">↺ Clear</button>`,t2.map(btn).join("")],read:"lgr",open:{tt:true,xs:true},
  secs:[["tt","TRUTH TABLE","▦","#4f7cff",lgTT(a)],["ex","EXPRESSION","Σ","#e94f37",lgEx(a)],["km","KARNAUGH MAP","▤","#2fbfa5",lgKm(a)],["tm","TIMING DIAGRAM","∿","#8a5cf6",lgTm(a)],["bd","BUILD FROM EXPRESSION","✎","#f6a623",lgBd()],["xs","EXAMPLES","⌂","#1b2a5c",ex]]})};
function lgRead(){const r=$("lgr");if(!r)return;const a=lg.a;if(lg.msg){r.innerHTML=`<span class="lb-err">${esc(lg.msg)}</span>`;return}
 if(lg.from){r.innerHTML=`<span class="lb-hint">Now tap a ${lg.from.kind==="o"?"input pin on the left of a gate or lamp":"gate output pin"}.</span>`;return}
 if(!lg.p.length){r.innerHTML=`<span class="lb-hint">Pick a part below, tap the canvas to place it, or open EXAMPLES.</span>`;return}
 let h=a.ins.map(p=>`<span class="lb-chip" style="--c:${a.cur[p.id]?"#f6c445":"#aab6d6"}"><i></i>${p.name} <b>${a.cur[p.id]}</b></span>`).join("")+a.outs.map(p=>`<span class="lb-chip${a.cur[p.id]?" x":""}" style="--c:#2fbfa5"><i></i>${p.name} <b>${a.cur[p.id]}</b></span>`).join("")+`<span class="lb-chip" style="--c:#4f7cff"><i></i>${a.gates.length} gate${a.gates.length===1?"":"s"}</span>`;
 if(a.open)h+=`<span class="lb-chip" style="--c:#e94f37"><i></i>${a.open} pin${a.open===1?"":"s"} not connected</span>`;r.innerHTML=h}
function lgPaint(){const sv=$("lgs");if(!sv)return;const a=lg.a,cur=a.cur,G=lg.p.filter(p=>p.k==="gate");let s="";
 lg.w.forEach(w=>{const r=lgRoute(w),on=cur[w.from];s+=`<path d="M${r.map(q=>q.join(" ")).join("L")}" class="lg-w${on?" on":""}"/>`});
 lg.p.forEach(p=>{const d=lgDim(p),v=cur[p.id];let g=`<g transform="translate(${p.x} ${p.y})">`;
  if(p.k==="in"){g+=`<line x1="${d.hw}" y1="0" x2="${d.hw+8}" y2="0" class="lg-l"/><rect x="${-d.hw}" y="${-d.hh}" width="${2*d.hw}" height="${2*d.hh}" rx="8" class="lg-sw${p.v?" on":""}"/><text x="0" y="5" class="lg-t">${p.name} = ${p.v}</text>`}
  else if(p.k==="out"){g+=`<line x1="${-d.hw-8}" y1="0" x2="${-d.hw}" y2="0" class="lg-l"/><circle r="${d.hw}" class="lg-lp${v?" on":""}"/>${v?`<circle r="${d.hw+6}" class="lg-gl"/>`:""}<text x="0" y="5" class="lg-t">${p.name}</text>`}
  else{const bub=lgBub(p.t),w=2*d.hw,h=2*d.hh,ip=lgInPin(p,0),n=lgNin(p);
   for(let i=0;i<n;i++){const q=lgInPin(p,i);g+=`<line x1="${q.x-p.x}" y1="${q.y-p.y}" x2="${-d.hw+8}" y2="${q.y-p.y}" class="lg-l"/>`}
   g+=`<line x1="${d.hw}" y1="0" x2="${d.hw+(bub?9:0)+8}" y2="0" class="lg-l"/><g transform="translate(${-d.hw} 0)"><path d="${lcShapePath(p.t,w,h)}" class="lg-b${v?" on":""}"/>${p.t==="XOR"||p.t==="XNOR"?`<path d="M0 ${-h/2}Q${w*.28} 0 0 ${h/2}" class="lg-x"/>`:""}${bub?`<circle cx="${w+4.5}" cy="0" r="4.5" class="lg-bb"/>`:""}<text x="${w*(p.t==="NOT"?.3:.45)}" y="3" class="lg-gt">${p.t==="NOT"?"1":p.t.replace("N","N").slice(0,4)}</text></g>`;
   if(lg.showG)g+=`<text x="0" y="${d.hh+14}" class="lg-gn">G${G.indexOf(p)+1}</text>`}
  s+=g+"</g>"});
 lg.p.forEach(p=>lgPins(p).forEach(n=>{const wired=n.kind==="o"?lg.w.some(w=>w.from===p.id):!!lgSrc(p,n.i),pend=lg.from&&lg.from.part===n.part&&lg.from.kind===n.kind&&lg.from.i===n.i;
  if(n.kind==="o"&&!wired&&p.k==="in"&&false)return;s+=`<circle cx="${n.x}" cy="${n.y}" r="${pend?7:4.5}" class="lg-pin${n.kind==="i"&&!wired?" open":""}${pend?" pend":""}"/>`}));
 if(lg.drag&&lg.drag.mode==="wire"&&lg.rb){const f=lg.drag.from;s+=`<path d="M${f.x} ${f.y}L${lg.rb.x} ${lg.rb.y}" class="lg-rb"/>`}
 if(!lg.p.length)s+=`<text x="${LG.W/2}" y="${LG.H/2}" text-anchor="middle" class="lg-empty">Pick a part below, then tap here to place it</text>`;
 sv.innerHTML=s}
function lgMount(){const sv=$("lgs");if(!sv)return;lkMount(LG.W,LG.H);lg.a=lg.a||lgAnalyse();lgPaint();lgRead();
 const xi=$("lgx");if(xi&&!xi._lkBound){xi._lkBound=true;xi.addEventListener("input",()=>{lg.expr=xi.value});xi.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();lgDoBuild()}e.stopPropagation()})}
 if(sv._lkBound)return;sv._lkBound=true;
 const pt=e=>{const r=sv.getBoundingClientRect();return{x:(e.clientX-r.left)*LG.W/r.width,y:(e.clientY-r.top)*LG.H/r.height}},sn=v=>Math.round(v/10)*10;
 sv.addEventListener("pointerdown",e=>{const p=pt(e),t=lg.tool;lg.msg="";lg.xerr="";
  if(t==="in"||t==="out"||t.startsWith("g:")){const o=lgAdd(t==="in"?"in":t==="out"?"out":"gate",t.slice(2),sn(p.x),sn(p.y));if(o)lg.tool="sel";lkRefresh("lablg");return}
  if(t==="del"){const h=lgHit(p);if(h){lg.p=lg.p.filter(q=>q!==h);lg.w=lg.w.filter(w=>w.from!==h.id&&w.to!==h.id)}else{const w=lgWireAt(p);if(w)lg.w=lg.w.filter(q=>q!==w)}lg.from=null;lkRefresh("lablg");return}
  const pin=lgPinAt(p);
  if(pin){if(lg.from&&lg.from.kind!==pin.kind){lgConnect(lg.from,pin);lg.from=null;lkRefresh("lablg");return}
   lg.from=null;lg.drag={mode:"wire",from:pin,sx:p.x,sy:p.y,mv:false};lg.rb=p;sv.setPointerCapture(e.pointerId);e.preventDefault();lgPaint();return}
  lg.from=null;const h=lgHit(p);
  if(h){lg.drag={mode:t==="sel"?"move":"tap",o:h,dx:h.x-p.x,dy:h.y-p.y,sx:p.x,sy:p.y,mv:false};sv.setPointerCapture(e.pointerId);e.preventDefault()}else lkRefresh("lablg")});
 sv.addEventListener("pointermove",e=>{const d=lg.drag;if(!d)return;const p=pt(e);if(Math.hypot(p.x-d.sx,p.y-d.sy)>5)d.mv=true;
  if(d.mode==="wire"){lg.rb=p;lgPaint()}else if(d.mode==="move"&&d.mv){d.o.x=Math.max(30,Math.min(LG.W-30,sn(p.x+d.dx)));d.o.y=Math.max(30,Math.min(LG.H-30,sn(p.y+d.dy)));lgPaint()}});
 const up=e=>{const d=lg.drag;if(!d)return;lg.drag=null;lg.rb=null;const p=pt(e);
  if(d.mode==="wire"){if(d.mv){const tg=lgPinAt(p,16,d.from);if(tg)lgConnect(d.from,tg);else lg.msg="Drop the wire on a pin on the other side.";lg.from=null}else lg.from=d.from}
  else if(!d.mv&&d.o.k==="in")d.o.v=1-d.o.v;lkRefresh("lablg")};
 sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up)}
function lgDoBuild(){const x=$("lgx");if(x)lg.expr=x.value;lg.xerr=lgBuild(lg.expr);lg.msg="";lkRefresh("lablg")}
function lgOpen(){lg=lgNew();lgBuild(lg.expr);S.tab="labs";scr("lablg")}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lg]");if(!t||!lg)return;const a=t.dataset.lg;
 if(a==="tool"){lg.tool=t.dataset.k;lg.from=null;lg.msg="";lkRefresh("lablg");return}
 if(a==="clr"){lg.p=[];lg.w=[];lg.nid=1;lg.msg="";lkRefresh("lablg");return}
 if(a==="row"){const r=+t.dataset.r,n=lg.a.n;lg.a.ins.forEach((p,i)=>p.v=(r>>(n-1-i))&1);lkRefresh("lablg");return}
 if(a==="showg"){lg.showG=!lg.showG;lkRefresh("lablg");return}
 if(a==="ko"){lg.ko=+t.dataset.i;lkRefresh("lablg");return}
 if(a==="ins"){const x=$("lgx");if(x){const k=t.dataset.k;x.value+=(k==="X ="?" X = ":k==="+"?" + ":k==="⊕"?" ⊕ ":k===";"?"; ":k);lg.expr=x.value;x.focus()}return}
 if(a==="build"){lgDoBuild();return}
 if(a==="ex"){lg.expr=LG.EX[+t.dataset.i][1];lg.xerr=lgBuild(lg.expr);lg.msg="";lg.tool="sel";lkRefresh("lablg")}});
