/* v1.87 Probability tree builder lab: free-form tree, exact fractions, sibling checks, events A and B (P(A|B), independence),
   bag generator (with / without replacement) and worked examples. Nothing saved. */
const PB={W:760,H:480,PW:72,MAXL:40,COLS:["Red","Blue","Green","Yellow"],CC:{A:"#4f7cff",B:"#e94f37",AB:"#2fbfa5"}};
let pb=null;
/* ---- exact fractions ---- */
const pbG=(a,b)=>b?pbG(b,a%b):Math.abs(a);
const fr=(n,d=1)=>{if(d<0){n=-n;d=-d}const g=pbG(n,d)||1;return{n:n/g,d:d/g}};
const fadd=(a,b)=>fr(a.n*b.d+b.n*a.d,a.d*b.d),fsub=(a,b)=>fr(a.n*b.d-b.n*a.d,a.d*b.d),fmul=(a,b)=>fr(a.n*b.n,a.d*b.d),fdiv=(a,b)=>fr(a.n*b.d,a.d*b.n);
const feq=(a,b)=>a.n===b.n&&a.d===b.d,fone=f=>f.n===1&&f.d===1,fneg=f=>f.n<0;
function fparse(s){s=String(s).replace(/\s+/g,"");let m,pc=false;if(s.endsWith("%")){pc=true;s=s.slice(0,-1)}let f=null;
 if(m=s.match(/^(\d+)\/(\d+)$/)){if(+m[2]===0)return null;f=fr(+m[1],+m[2])}
 else if(m=s.match(/^(\d*)\.?(\d*)$/)&&s!=="."&&s!==""){const p=s.split("."),dec=p[1]||"";f=fr(parseInt((p[0]||"0")+dec,10),Math.pow(10,dec.length))}
 if(!f)return null;if(pc)f=fdiv(f,fr(100));return f}
const fstr=f=>f.d===1?""+f.n:f.n+"/"+f.d;
function fdec(f){const v=f.n/f.d;let s=v.toFixed(5).replace(/0+$/,"").replace(/\.$/,"");if(s==="")s="0";return{s,ex:Math.abs(parseFloat(s)-v)<1e-12}}
function fpct(f){const v=f.n/f.d*100;let s=v.toFixed(2).replace(/0+$/,"").replace(/\.$/,"");if(s==="")s="0";return{s:s+"%",ex:Math.abs(parseFloat(s)-v)<1e-9}}
function fshow(f){if(pb.fmt==="dec"){const d=fdec(f);return(d.ex?"":"≈")+d.s}if(pb.fmt==="pct"){const d=fpct(f);return(d.ex?"":"≈")+d.s}return fstr(f)}
function fboth(f){const d=fdec(f),p=fpct(f);return f.d===1?fstr(f):`${fstr(f)} ${d.ex?"=":"≈"} ${d.s} ${p.ex?"=":"≈"} ${p.s}`}
/* ---- tree ---- */
function pbT(a){return{id:pb.nid++,name:a[0],p:a[1]?fparse(a[1]):null,ch:(a[2]||[]).map(pbT)}}
function pbNew(){pb={nid:1,root:null,sel:null,tool:"sel",A:[],B:[],fmt:"frac",msg:"",bag:{c:[3,2,0,0],draws:2,repl:false}};pbExample(3);return pb}
const pbLeaves=(n,o=[])=>{if(!n.ch.length)o.push(n);else n.ch.forEach(c=>pbLeaves(c,o));return o};
const pbDepth=n=>n.ch.length?1+Math.max(...n.ch.map(pbDepth)):0;
function pbMap(n=pb.root,par=null,m={}){m[n.id]={n,par};n.ch.forEach(c=>pbMap(c,n,m));return m}
function pbPaths(){const out=[];(function w(n,names,ps){if(!n.ch.length){out.push({leaf:n,names,ps,p:ps.reduce((a,b)=>fmul(a,b),fr(1))});return}n.ch.forEach(c=>w(c,names.concat(c.name),ps.concat(c.p||fr(0))))})(pb.root,[],[]);return out}
function pbErrors(){const e=[];(function w(n){if(n.ch.length){const s=n.ch.reduce((a,c)=>fadd(a,c.p||fr(0)),fr(0));if(!fone(s))e.push({n,s})}n.ch.forEach(w)})(pb.root);return e}
function pbClean(){const ls=new Set(pbLeaves(pb.root).map(l=>l.id));pb.A=pb.A.filter(i=>ls.has(i));pb.B=pb.B.filter(i=>ls.has(i));if(pb.sel&&!pbMap()[pb.sel])pb.sel=null}
function pbEvWhere(fn){const P=pbPaths();pb.A=[];pb.B=[];return P.filter(p=>fn(p.names))}
/* ---- examples and bag ---- */
function pbBag(){const b=pb.bag,cols=b.c.map((c,i)=>({n:PB.COLS[i],c})).filter(o=>o.c>0),tot=cols.reduce((a,o)=>a+o.c,0);
 if(tot<1){pb.msg="Put at least one counter in the bag.";return false}
 const dr=Math.min(b.draws,b.repl?4:tot);let cnt=0;
 const cn=(counts,d)=>{if(!d)return 1;const t=counts.reduce((a,x)=>a+x,0);let s=0;counts.forEach((x,i)=>{if(x>0){const c2=counts.slice();if(!b.repl)c2[i]--;s+=cn(c2,d-1)}});return t?s:1};
 cnt=cn(cols.map(o=>o.c),dr);if(cnt>PB.MAXL){pb.msg="That tree would have "+cnt+" ends. The limit is "+PB.MAXL+": use fewer colours or draws.";return false}
 const build=(counts,d)=>{if(!d)return[];const t=counts.reduce((a,x)=>a+x,0);const r=[];counts.forEach((x,i)=>{if(x>0){const c2=counts.slice();if(!b.repl)c2[i]--;const f=fr(x,t);r.push([cols[i].n,fstr(f),build(c2,d-1)])}});return r};
 pb.root=pbT(["Start",null,build(cols.map(o=>o.c),dr)]);pb.A=[];pb.B=[];pb.sel=null;pb.msg="";return true}
function pbExample(i){pb.msg="";pb.sel=null;pb.A=[];pb.B=[];
 const hit=(a,b)=>{pbClean();const P=pbPaths();P.forEach(p=>{if(a(p.names))pb.A.push(p.leaf.id);if(b(p.names))pb.B.push(p.leaf.id)})};
 if(i===0){pb.root=pbT(["Start",null,[["Heads","1/2",[["Heads","1/2"],["Tails","1/2"]]],["Tails","1/2",[["Heads","1/2"],["Tails","1/2"]]]]]);hit(n=>n[0]==="Heads",n=>n[1]==="Heads")}
 else if(i===1){pb.bag={c:[3,2,0,0],draws:2,repl:false};pbBag();hit(n=>n[0]==="Red",n=>n[1]==="Red")}
 else if(i===2){pb.bag={c:[3,2,0,0],draws:2,repl:true};pbBag();hit(n=>n[0]==="Red",n=>n[1]==="Red")}
 else if(i===3){pb.root=pbT(["Start",null,[["Rain","3/10",[["Umbrella","9/10"],["No umbrella","1/10"]]],["Dry","7/10",[["Umbrella","1/5"],["No umbrella","4/5"]]]]]);hit(n=>n[0]==="Rain",n=>n[1]==="Umbrella")}
 else{pb.root=pbT(["Start",null,[["Disease","1%",[["Positive","95%"],["Negative","5%"]]],["Healthy","99%",[["Positive","5%"],["Negative","95%"]]]]]);hit(n=>n[0]==="Disease",n=>n[1]==="Positive")}
 pb.ex=i}
PB.EX=["Coin, two flips","Bag, no replacement","Bag, with replacement","Weather and umbrella","Medical test"];
/* ---- drawing ---- */
function pbLayout(){const L=pbLeaves(pb.root),D=pbDepth(pb.root),top=30,bot=PB.H-14,rh=(bot-top)/Math.max(L.length,1),fs=Math.max(8,Math.min(14,rh*.62)),ph=Math.max(10,Math.min(28,rh*.8)),lw=D?112:0,pw=PB.PW,cw=D?(PB.W-24-pw-lw-8)/D:0,pos={};let k=0;
 (function w(n,d){let y;if(!n.ch.length){y=top+(k++ +.5)*rh}else{n.ch.forEach(c=>w(c,d+1));y=(pos[n.ch[0].id].y+pos[n.ch[n.ch.length-1].id].y)/2}pos[n.id]={x:12+d*cw,y}})(pb.root,0);
 if(!D)pos[pb.root.id]={x:PB.W/2-pw/2-lw/2,y:PB.H/2};return{pos,fs,ph,pw,rh}}
function pbTrim(s,fs,w){const m=Math.max(3,Math.floor((w-8)/(fs*.58)));return s.length>m?s.slice(0,m-1)+"…":s}
function pbDraw(){const sv=$("pbs");if(!sv)return;pbClean();const{pos,fs,ph,pw}=pbLayout(),err=pbErrors(),bad=new Set();err.forEach(e=>e.n.ch.forEach(c=>bad.add(c.id)));const errN=new Set(err.map(e=>e.n.id));
 const FF=`font-family="DM Sans,sans-serif"`;let s="",lab="",pill="";
 const walk=(n,par)=>{const q=pos[n.id];
  if(par){const p=pos[par.id],x1=p.x+pw,y1=p.y,x2=q.x,y2=q.y,sel=pb.sel===n.id,b=bad.has(n.id);
   s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${b?"#e94f37":sel?"#f6c445":"#8a99c9"}" stroke-width="${sel?4:2.2}" stroke-linecap="round"/>`;
   const t=fshow(n.p||fr(0)),w=t.length*fs*.6+8,mx=(x1+x2)/2,my=(y1+y2)/2;
   lab+=`<g data-nid="${n.id}" style="cursor:pointer"><rect x="${mx-w/2}" y="${my-fs*.8}" width="${w}" height="${fs*1.5}" rx="${fs*.5}" fill="${b?"#ffe1dc":"#fff"}" stroke="${b?"#e94f37":"#d3ddf8"}" stroke-width="1.5"/><text x="${mx}" y="${my+fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${b?"#c0341f":"#1b2a5c"}" ${FF}>${esc(t)}</text></g>`}
  const leaf=!n.ch.length,inA=pb.A.includes(n.id),inB=pb.B.includes(n.id),sel=pb.sel===n.id,root=!par;
  let fill=root?"#1b2a5c":"#fff",stroke=root?"#1b2a5c":"#9fb2e6",tc=root?"#fff":"#1b2a5c";
  if(leaf&&!root&&(inA||inB)){const k=inA&&inB?"AB":inA?"A":"B";stroke=PB.CC[k];fill=({A:"#dfe8ff",B:"#ffe1dc",AB:"#d3f3ea"})[k]}
  if(errN.has(n.id)){stroke="#e94f37"}
  if(sel)stroke="#f6c445";
  pill+=`<g data-nid="${n.id}" style="cursor:pointer"><rect x="${q.x}" y="${q.y-ph/2}" width="${pw}" height="${ph}" rx="${ph/2}" fill="${fill}" stroke="${stroke}" stroke-width="${sel?4:errN.has(n.id)?3:2.5}"${errN.has(n.id)&&!sel?' stroke-dasharray="5 3"':""}/><text x="${q.x+pw/2}" y="${q.y+fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${tc}" ${FF}>${esc(pbTrim(n.name,fs,pw))}</text>`;
  if(leaf&&!root){const P=pb.root,pr=pbPaths().find(x=>x.leaf===n);pill+=`<text x="${q.x+pw+7}" y="${q.y+fs*.36}" font-size="${fs}" font-weight="700" fill="#1b2a5c" ${FF}>${esc(fshow(pr?pr.p:fr(0)))}</text>`;
   let tx=q.x+pw-2;[["A",inA],["B",inB]].forEach(([k,on])=>{if(on){pill+=`<circle cx="${tx}" cy="${q.y-ph/2}" r="${Math.max(5,fs*.55)}" fill="${PB.CC[k]}"/><text x="${tx}" y="${q.y-ph/2+fs*.2}" text-anchor="middle" font-size="${Math.max(7,fs*.65)}" font-weight="800" fill="#fff" ${FF}>${k}</text>`;tx-=fs*1.1}})}
  pill+=`</g>`;n.ch.forEach(c=>walk(c,n))};
 walk(pb.root,null);
 const L=pbLeaves(pb.root);if(pb.root.ch.length)s+=`<text x="${PB.W-10}" y="16" text-anchor="end" font-size="11" font-weight="700" fill="#6b7aa8" ${FF}>${L.length} outcome${L.length===1?"":"s"}</text>`;
 sv.innerHTML=s+lab+pill}
/* ---- readout ---- */
function pbEv(){const P=pbPaths(),inA=p=>pb.A.includes(p.leaf.id),inB=p=>pb.B.includes(p.leaf.id),sum=a=>a.reduce((x,p)=>fadd(x,p.p),fr(0));
 const A=P.filter(inA),B=P.filter(inB),AB=P.filter(p=>inA(p)&&inB(p)),U=P.filter(p=>inA(p)||inB(p));
 const PA=sum(A),PB_=sum(B),PAB=sum(AB),PU=sum(U);return{A,B,AB,U,PA,PB:PB_,PAB,PU,PAc:fsub(fr(1),PA),cond1:PB_.n?fdiv(PAB,PB_):null,cond2:PA.n?fdiv(PAB,PA):null,ind:feq(PAB,fmul(PA,PB_)),mx:!AB.length||!PAB.n}}
function pbRead(){const r=$("pbr");if(!r)return;if(pb.msg){r.innerHTML=`<span class="lb-err">${esc(pb.msg)}</span>`;return}
 const err=pbErrors(),h=[];
 if(!pb.root.ch.length)h.push(`<span class="lb-hint">Tap the Start circle, then press + Branch or + Yes/No.</span>`);
 else if(err.length){const e=err[0];h.push(`<span class="lb-err">Branches after “${esc(e.n.name)}” add to ${fstr(e.s)}, not 1${err.length>1?" (and "+(err.length-1)+" more)":""}.</span>`)}
 else h.push(`<span class="lb-chip" style="--c:#2fbfa5"><i></i>Every set of branches adds to 1</span>`);
 if(pb.A.length)h.push(`<span class="lb-chip" style="--c:#4f7cff"><i></i>P(A) <b>${fshow(pbEv().PA)}</b></span>`);
 if(pb.B.length)h.push(`<span class="lb-chip" style="--c:#e94f37"><i></i>P(B) <b>${fshow(pbEv().PB)}</b></span>`);
 if(pb.A.length&&pb.B.length){const e=pbEv();h.push(`<span class="lb-chip x">P(A∩B) ${fshow(e.PAB)}</span>`)}
 r.innerHTML=h.join("")}
/* ---- screen ---- */
function pbSelHtml(){const m=pbMap(),o=m[pb.sel];if(!o)return`<div class="lb-hint">Tap a circle or a probability on the tree to select it.</div>`;const n=o.n,root=!o.par;
 let h=`<label class="pb-f"><span>Outcome name</span><input class="lb-in" id="pbn" data-pb="name" value="${esc(n.name)}" maxlength="14" autocomplete="off" spellcheck="false"></label>`;
 if(!root){h+=`<label class="pb-f"><span>Probability of this branch</span><input class="lb-in" id="pbp" data-pb="prob" value="${esc(fstr(n.p||fr(0)))}" autocomplete="off" spellcheck="false" placeholder="1/3, 0.25 or 25%"></label><button class="lb-sg" data-pb="comp" style="margin:4px 0 6px">Make the branches here add to 1</button>`;
  const pr=pbPaths();pr.forEach(x=>{});
  const par=pbPaths().filter(x=>{let ok=false;(function w(z){if(z===n)ok=true;z.ch.forEach(w)})(n);return false});
  let pp=fr(1),cur=n;while(m[cur.id].par){pp=fmul(pp,cur.p||fr(0));cur=m[cur.id].par}
  h+=`<div class="lb-ri"><span>Probability of reaching here</span><small>${fboth(pp)}</small></div>`}
 h+=`<div class="lb-seg"><button class="lb-sg" data-pb="act" data-k="add">+ Branch</button><button class="lb-sg" data-pb="act" data-k="pair">+ Yes/No</button><button class="lb-sg" data-pb="act" data-k="rep">Repeat stage</button><button class="lb-sg" data-pb="act" data-k="del" style="--c:#e94f37">${root?"Remove all":"Delete"}</button></div>`;return h}
function pbEvHtml(){const bt=(k,c)=>`<button class="lb-sg${pb.tool==="ev"+k?" on":""}" style="--c:${c}" data-pb="tool" data-k="ev${k}">Event ${k}</button>`;
 let h=`<div class="lb-seg" style="margin-top:0">${bt("A","#4f7cff")}${bt("B","#e94f37")}<button class="lb-sg" data-pb="evclr">Clear events</button></div><div class="lb-hint" style="margin:8px 0">Pick Event A or B, then tap outcomes on the tree. Tap a branch point to take all the outcomes after it.</div>`;
 if(!pb.A.length&&!pb.B.length)return h;const e=pbEv(),row=(l,f)=>f?`<div class="lb-ri"><span>${l}</span><small>${fboth(f)}</small></div>`:`<div class="lb-ri"><span>${l}</span><small>undefined</small></div>`;
 if(pb.A.length)h+=row("P(A)",e.PA);if(pb.B.length)h+=row("P(B)",e.PB);
 if(pb.A.length&&pb.B.length){h+=row("P(A and B)",e.PAB)+row("P(A or B)",e.PU)+row("P(A′)",e.PAc)+row("P(A given B)",e.cond1)+row("P(B given A)",e.cond2)+
  `<div class="lb-ri"><span>A and B independent?</span><small>${e.ind?"Yes: P(A∩B) = P(A)×P(B)":"No: P(A∩B) ≠ P(A)×P(B)"}</small></div><div class="lb-ri"><span>Mutually exclusive?</span><small>${e.mx?"Yes":"No"}</small></div>`}
 const wk=(nm,list,tot)=>list.length?`<div class="pb-wk"><b>${nm}</b>${list.map(p=>`<div>${esc(p.names.join(" → "))}: ${p.ps.map(fstr).join(" × ")}${p.ps.length>1?" = "+fstr(p.p):""}</div>`).join("")}<div class="pb-sum">${list.map(p=>fstr(p.p)).join(" + ")}${list.length>1?" = "+fstr(tot):""}</div></div>`:"";
 return h+`<div class="pb-wkh">Working</div>`+wk("Event A",e.A,e.PA)+wk("Event B",e.B,e.PB)+(pb.A.length&&pb.B.length?wk("A and B together",e.AB,e.PAB)+(e.cond1?`<div class="pb-wk"><b>P(A given B)</b><div>P(A∩B) ÷ P(B) = ${fstr(e.PAB)} ÷ ${fstr(e.PB)} = ${fstr(e.cond1)}</div></div>`:""):"")}
function pbBagHtml(){const b=pb.bag,sl=(f,t,min,max,v)=>lkSl("pb",f,t,min,max,1,v,"");
 return PB.COLS.map((c,i)=>sl("bc"+i,c,0,6,b.c[i])).join("")+sl("bd","Draws",1,4,b.draws)+`<div class="lb-seg"><button class="lb-sg${b.repl?" on":""}" data-pb="repl" data-k="1">With replacement</button><button class="lb-sg${b.repl?"":" on"}" data-pb="repl" data-k="0">Without replacement</button></div><div class="lb-hint" style="margin:8px 0">Up to 12 counters. Without replacement, each denominator drops by one.</div><button class="lb-add" data-pb="build">BUILD THE TREE</button>`}
SCR.labpb=()=>{if(!pb)pbNew();lkAfter(pbMount);
 const T=[["sel","✥","Select"],["evA","A","Event A"],["evB","B","Event B"]],ac=[["add","＋","Branch"],["pair","⇆","Yes/No"],["rep","⧉","Repeat stage"],["del","✕","Delete"]];
 const fm=[["frac","Fractions"],["dec","Decimals"],["pct","Percent"]];
 return lkFrame({id:"pb",name:"Probability tree builder",canvas:`<svg id="pbs" viewBox="0 0 ${PB.W} ${PB.H}" style="cursor:default"></svg>`,
  docks:[T.map(([k,i,t])=>`<button class="lb-dk${pb.tool===k?" on":""}" data-pb="tool" data-k="${k}">${i} ${t}</button>`).join(""),ac.map(([k,i,t])=>`<button class="lb-dk" data-pb="act" data-k="${k}">${i} ${t}</button>`).join("")],read:"pbr",open:{sel:1,ev:1},
  secs:[["sel","SELECTED","✎","#e94f37",pbSelHtml()],["ev","EVENTS A AND B","◍","#4f7cff",pbEvHtml()],["bag","BAG OF COUNTERS","◉","#f6c445",pbBagHtml()],
   ["ex","EXAMPLES","⌂","#2fbfa5",`<div class="lb-seg" style="margin:0">${PB.EX.map((e,i)=>`<button class="lb-sg" data-pb="ex" data-i="${i}">${e}</button>`).join("")}</div>`],
   ["fm","NUMBERS","∑","#8a5cf6",`<div class="lb-seg" style="margin:0">${fm.map(([k,t])=>`<button class="lb-sg${pb.fmt===k?" on":""}" data-pb="fmt" data-k="${k}">${t}</button>`).join("")}</div><button class="lb-sg" data-pb="clr" style="margin-top:10px">Clear everything</button>`]]})};
function pbRefresh(){lkRefresh("labpb")}
function pbOpen(){pb=null;pbNew();S.tab="labs";scr("labpb")}
function pbMount(){const sv=$("pbs");if(!sv)return;lkMount(PB.W,PB.H);pbDraw();pbRead();
 if(sv._lkBound)return;sv._lkBound=true;
 sv.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-nid]");pb.msg="";if(!g)return;const id=+g.dataset.nid,o=pbMap()[id];if(!o)return;
  if(pb.tool==="sel"){pb.sel=id;pbRefresh();return}
  const k=pb.tool==="evA"?"A":"B",ls=pbLeaves(o.n).map(l=>l.id),cur=pb[k];
  if(ls.every(i=>cur.includes(i)))pb[k]=cur.filter(i=>!ls.includes(i));else pb[k]=cur.concat(ls.filter(i=>!cur.includes(i)));pbRefresh()})}
function pbAct(k){const m=pbMap(),o=m[pb.sel];if(!o){pb.msg="Select a circle on the tree first.";return}const n=o.n;
 if(k==="add"||k==="pair"){if(k==="pair"&&n.ch.length){pb.msg="“"+n.name+"” already has branches. Use + Branch.";return}
  const add=k==="pair"?2:1;if(pbLeaves(pb.root).length+add-(n.ch.length?0:1)>PB.MAXL){pb.msg="The tree is full ("+PB.MAXL+" outcomes at most).";return}
  if(k==="pair"){n.ch.push(pbT(["Yes","1/2"]),pbT(["No","1/2"]))}
  else{const s=n.ch.reduce((a,c)=>fadd(a,c.p||fr(0)),fr(0)),rest=s.n<s.d?fsub(fr(1),s):fr(0);n.ch.push(pbT(["Out "+(n.ch.length+1),fstr(rest)]))}}
 else if(k==="rep"){if(!n.ch.length){pb.msg="Select a circle that already has branches to copy.";return}
  const ls=pbLeaves(n),stage=n.ch.map(c=>({name:c.name,p:c.p})),tot=pbLeaves(pb.root).length+ls.length*(stage.length-1);
  if(tot>PB.MAXL){pb.msg="That would make "+tot+" outcomes. The limit is "+PB.MAXL+".";return}
  ls.forEach(l=>{l.ch=stage.map(c=>({id:pb.nid++,name:c.name,p:c.p,ch:[]}))})}
 else if(k==="del"){if(!o.par){pb.root.ch=[];pb.A=[];pb.B=[]}else{o.par.ch=o.par.ch.filter(c=>c!==n);pb.sel=o.par.id}}
 pbClean()}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-pb]");if(!t||!pb)return;const a=t.dataset.pb,k=t.dataset.k;
 if(a==="tool"){pb.tool=k;pb.msg="";pbRefresh()}
 else if(a==="act"){pb.msg="";pbAct(k);pbRefresh()}
 else if(a==="comp"){const o=pbMap()[pb.sel];if(o&&o.par){const rest=o.par.ch.filter(c=>c!==o.n).reduce((x,c)=>fadd(x,c.p||fr(0)),fr(0)),v=fsub(fr(1),rest);if(fneg(v))pb.msg="The other branches already add to more than 1.";else{o.n.p=v;pb.msg=""}}pbRefresh()}
 else if(a==="evclr"){pb.A=[];pb.B=[];pbRefresh()}
 else if(a==="fmt"){pb.fmt=k;pbRefresh()}
 else if(a==="ex"){pb.bag.c=pb.bag.c.slice();pbExample(+t.dataset.i);pbRefresh()}
 else if(a==="repl"){pb.bag.repl=k==="1";pbRefresh()}
 else if(a==="build"){pb.msg="";if(pbBag())pb.tool="sel";pbRefresh()}
 else if(a==="clr"){pb.root=pbT(["Start",null,[]]);pb.A=[];pb.B=[];pb.sel=pb.root.id;pb.msg="";pbRefresh()}});
document.addEventListener("change",e=>{const el=e.target;if(!pb||!el.dataset||!el.dataset.pb)return;const a=el.dataset.pb,o=pbMap()[pb.sel];
 if(a==="name"&&o){o.n.name=el.value.trim()||o.n.name;pb.msg="";pbRefresh()}
 else if(a==="prob"&&o){const f=fparse(el.value);if(!f||f.n<0||f.n>f.d)pb.msg="Type a probability from 0 to 1, like 1/3, 0.25 or 25%.";else{o.n.p=f;pb.msg=""}pbRefresh()}});
document.addEventListener("input",e=>{const el=e.target;if(!pb||!el.dataset||!el.dataset.pb||el.type!=="range")return;const a=el.dataset.pb;let v=+el.value;
 if(/^bc\d$/.test(a)){const i=+a[2],oth=pb.bag.c.reduce((s,x,j)=>j===i?s:s+x,0);if(v+oth>12){v=12-oth;el.value=v}pb.bag.c[i]=v}else if(a==="bd")pb.bag.draws=v;else return;
 el.style.setProperty("--p",(v-el.min)/(el.max-el.min)*100+"%");const o=el.parentElement.querySelector("output");if(o)o.textContent=v});
document.addEventListener("keydown",e=>{const el=e.target;if(el&&el.dataset&&el.dataset.pb&&el.tagName==="INPUT"){e.stopPropagation();if(e.key==="Enter"){e.preventDefault();el.blur()}}},true);
