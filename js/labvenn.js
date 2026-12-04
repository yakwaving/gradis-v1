/* v1.73 Venn builder lab: free-form. Add circles, drag them, link them (linked = overlapping, one group), shade regions to get the set
   expression, or type an expression and the diagram is built and shaded. Max 3 circles. Nothing saved. */
const VB={W:620,H:420,R:85,COL:{A:"#4f7cff",B:"#e94f37",C:"#2fbfa5"},LET:["A","B","C"]};
let vb=null;
function vbNew(){return{c:[],l:[],s:[],sh:[],tool:"move",from:null,msg:"",expr:"",drag:null}}
function vbCirc(id){return vb.c.find(o=>o.id===id)}
function vbSort(){vb.c.sort((a,b)=>a.id<b.id?-1:1)}
const vbPair=(a,b)=>a<b?a+b:b+a;
function vbLinked(a,b){return vb.l.includes(vbPair(a,b))}
function vbIn(o,x,y){return(x-o.x)**2+(y-o.y)**2<=o.r*o.r}
function vbKey(x,y){return vb.c.filter(o=>vbIn(o,x,y)).map(o=>o.id).join("")}
function vbClampB(o){o.x=Math.max(o.r+4,Math.min(VB.W-o.r-4,o.x));o.y=Math.max(o.r+4,Math.min(VB.H-o.r-4,o.y))}
/* every pair obeys its own rule: linked = overlapping (distance between .35R and 1.75R), not linked = apart */
function vbSub(a,b){if(vb.s.includes(a+">"+b))return 1;if(vb.s.includes(b+">"+a))return -1;return 0}
function vbRule(a,b){const ra=a.r,rb=b.r,k=vbSub(a.id,b.id);if(k===1)return[0,rb-ra-4];if(k===-1)return[0,ra-rb-4];
 if(vbLinked(a.id,b.id))return[Math.max(.35*Math.max(ra,rb),Math.abs(ra-rb)+8),.875*(ra+rb)];return[ra+rb+6,1e9]}
function vbResolve(fixed){for(let it=0;it<120;it++){let moved=false;
 for(let i=0;i<vb.c.length;i++)for(let j=i+1;j<vb.c.length;j++){const a=vb.c[i],b=vb.c[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.01){dx=1;dy=0;d=1}
  const[lo,hi]=vbRule(a,b),t=Math.max(lo,Math.min(hi,d));if(Math.abs(t-d)<.5)continue;const k=(t-d)/d/2;
  const fa=fixed&&fixed===a.id,fb=fixed&&fixed===b.id;if(fa){b.x+=dx*k*2;b.y+=dy*k*2}else if(fb){a.x-=dx*k*2;a.y-=dy*k*2}else{a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}moved=true}
 vb.c.forEach(vbClampB);if(!moved)break}}
function vbLayoutAll(){const n=vb.c.length,R=VB.R;if(n<2)return;const cx=VB.W/2,cy=VB.H/2;
 if(n===2){vb.c[0].x=cx-.55*R;vb.c[1].x=cx+.55*R;vb.c[0].y=vb.c[1].y=cy}else{[210,330,90].forEach((deg,i)=>{const t=deg*Math.PI/180;vb.c[i].x=cx+.62*R*Math.cos(t);vb.c[i].y=cy+.62*R*Math.sin(t)})}vbResolve()}
function vbAdd(id){id=id||VB.LET.find(l=>!vbCirc(l));if(!id){vb.msg="Three circles is the maximum.";return null}
 const R=VB.R;let pos=null;for(let y=95;y<=325&&!pos;y+=40)for(let x=95;x<=525&&!pos;x+=40)if(vb.c.every(o=>Math.hypot(o.x-x,o.y-y)>=o.r+R+6))pos={x,y};
 const o={id,x:pos?pos.x:310,y:pos?pos.y:210,r:R};vb.c.push(o);vbSort();if(!pos)vbResolve();return o}
/* link only the two circles you chose: the second one moves up to the first */
function vbLink(a,b){if(vbLinked(a,b))return;vb.l.push(vbPair(a,b));const A=vbCirc(a),B=vbCirc(b);let dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;const t=.55*(A.r+B.r);B.x=A.x+dx/d*t;B.y=A.y+dy/d*t;vbClampB(B);vbResolve(a)}
function vbSubset(inner,outer){const I=vbCirc(inner),O=vbCirc(outer);if(vb.s.some(k=>k.endsWith(">"+inner))||vb.s.some(k=>k.startsWith(outer+">")&&false)){}
 if(vb.s.some(k=>k.startsWith(inner+">"))){vb.msg=inner+" already holds another circle.";return false}if(vb.s.some(k=>k.endsWith(">"+outer))){vb.msg=outer+" is itself inside another circle.";return false}
 vb.s=vb.s.filter(k=>!k.startsWith(inner+">"));vb.l=vb.l.filter(k=>k!==vbPair(inner,outer));vb.s.push(inner+">"+outer);I.r=Math.round(O.r*.42);I.x=O.x;I.y=O.y;vbResolve(outer);return true}
function vbUnlink(a,b){const si=vbSub(a,b);if(si){const inner=si===1?a:b;vb.s=vb.s.filter(k=>k!==a+">"+b&&k!==b+">"+a);vbCirc(inner).r=VB.R;vbResolve(si===1?b:a);return true}const i=vb.l.indexOf(vbPair(a,b));if(i<0)return false;vb.l.splice(i,1);vbResolve(a);return true}
function vbDragTo(o,x,y){o.x=x;o.y=y;for(let it=0;it<10;it++){vb.c.forEach(p=>{if(p===o)return;let dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||.01;const[lo,hi]=vbRule(o,p),t=Math.max(lo,Math.min(hi,d));if(t!==d){o.x=p.x+dx/d*t;o.y=p.y+dy/d*t}});vbClampB(o)}}
/* region geometry */
function vbScan(){const n=vb.c.length,cnt=new Array(1<<n).fill(0),W=VB.W,H=VB.H;for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){let m=0;for(let i=0;i<n;i++)if(vbIn(vb.c[i],x,y))m|=1<<i;cnt[m]++}return cnt}
function vbMask(key){let m=0;vb.c.forEach((o,i)=>{if(key.includes(o.id))m|=1<<i});return m}
function vbExist(){const n=vb.c.length,cnt=vbScan(),ex=[];for(let m=0;m<(1<<n);m++)ex[m]=m===0||cnt[m]>12;return ex}
/* expression search: all truth tables over n letters, shortest string for each */
function vbTables(n){const N=1<<n,full=(1<<N)-1,best={};best[0]={s:"∅",p:3};best[full]={s:"U",p:3};
 for(let i=0;i<n;i++){let t=0;for(let a=0;a<N;a++)if(a>>i&1)t|=1<<a;best[t]={s:VB.LET[i],p:3}}
 const w=(e,lim)=>e.p<lim?"("+e.s+")":e.s;let ch=true,guard=0;while(ch&&guard++<12){ch=false;const ks=Object.keys(best).map(Number);
  const put=(t,s,p)=>{const b=best[t];if(!b||s.length<b.s.length){best[t]={s,p};ch=true}};
  ks.forEach(a=>{const e=best[a];put(full^a,(e.p===3&&e.s.length===1?e.s:"("+e.s+")")+"′",3);ks.forEach(b=>{const f=best[b];put(a&b,w(e,2)+"∩"+w(f,2),2);put(a|b,e.s+"∪"+f.s,1)})})}
 return best}
function vbExpr(){const n=vb.c.length;if(!n)return"";const N=1<<n,ex=vbExist(),best=vbTables(n);let target=0,care=0;
 for(let m=0;m<N;m++)if(ex[m])care|=1<<m;vb.sh.forEach(k=>{const m=vbMask(k);if(ex[m])target|=1<<m});
 if(!target)return"∅ (nothing shaded)";let pick=null;Object.keys(best).map(Number).forEach(t=>{if(((t^target)&care)===0&&(!pick||best[t].s.length<best[pick].s.length||(best[t].s.length===best[pick].s.length&&0)))pick=t});
 return pick==null?"":best[pick].s}
/* parser for typed expressions */
function vbParse(src){let s=src.replace(/\bnot\b/gi,"!").replace(/\band\b/gi,"∩").replace(/\bor\b/gi,"∪").replace(/\s+/g,"").replace(/[’'ᶜ]/g,"′").replace(/[&^·*]/g,"∩").replace(/[|+]/g,"∪").replace(/[~¬]/g,"!").replace(/[\\−\-]/g,"∖").toUpperCase().replace(/Ø|∅/g,"∅");
 const toks=s.match(/[A-Z∅]|[∩∪′!∖()]/g)||[];if(toks.join("")!==s)throw"I could not read that. Use A, B, C with ∩ ∪ ′ and brackets.";let i=0;
 const letters=[...new Set(toks.filter(t=>/[A-Z]/.test(t)&&t!=="U"))];if(letters.some(l=>!VB.LET.includes(l)))throw"Only the sets A, B and C are available (and U for everything).";
 const expr=()=>{let l=term();while(toks[i]==="∪"){i++;const r=term(),a=l;l=v=>a(v)||r(v)}return l},term=()=>{let l=fac();while(toks[i]==="∩"||toks[i]==="∖"){const op=toks[i++],r=fac(),a=l;l=op==="∩"?v=>a(v)&&r(v):v=>a(v)&&!r(v)}return l},fac=()=>{if(toks[i]==="!"){i++;const f=fac();return v=>!f(v)}let a=atom();while(toks[i]==="′"){i++;const b=a;a=v=>!b(v)}return a},
 atom=()=>{const t=toks[i++];if(t==="(" ){const e=expr();if(toks[i++]!==")")throw"A bracket is not closed.";return e}if(t==="U")return()=>true;if(t==="∅")return()=>false;if(t&&/[A-Z]/.test(t))return v=>!!v[t];throw"The expression is incomplete."};
 const f=expr();if(i<toks.length)throw"I could not read the end of that expression.";return{f,letters}}
function vbFromExpr(src){let P;try{P=vbParse(src)}catch(e){vb.msg=String(e);return false}
 const need=P.letters.filter(l=>l!=="U");if(!need.length&&!/U|∅/i.test(src)){vb.msg="Type an expression such as A∩B′.";return false}
 need.forEach(l=>{if(!vbCirc(l))vbAdd(l)});const ids=vb.c.map(o=>o.id);if(ids.length>1){for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(!vbLinked(ids[i],ids[j]))vb.l.push(vbPair(ids[i],ids[j]));vbLayoutAll()}
 const ex=vbExist(),n=vb.c.length;vb.sh=[];for(let m=0;m<(1<<n);m++){if(!ex[m])continue;const v={};vb.c.forEach((o,i)=>{v[o.id]=!!(m>>i&1)});if(P.f(v))vb.sh.push(vb.c.filter((o,i)=>m>>i&1).map(o=>o.id).join(""))}
 vb.msg="";return true}
/* drawing */
function vbPaint(){const cv=$("vbc"),sv=$("vbs");if(!cv||!sv)return;const n=vb.c.length,W=VB.W,H=VB.H,ctx=cv.getContext("2d"),img=ctx.createImageData(W,H),sh=new Array(1<<n).fill(false);
 vb.sh.forEach(k=>{sh[vbMask(k)]=true});if(n||vb.sh.includes(""))sh[0]=vb.sh.includes("");
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let m=0;for(let i=0;i<n;i++)if(vbIn(vb.c[i],x,y))m|=1<<i;if(sh[m]){const p=(y*W+x)*4;img.data[p]=47;img.data[p+1]=191;img.data[p+2]=165;img.data[p+3]=m?170:110}}
 ctx.putImageData(img,0,0);
 let s="";vb.c.forEach(o=>{const mates=vb.c.filter(p=>p!==o&&vbLinked(o.id,p.id));let ux=-.7,uy=-.7;if(vb.s.some(k=>k.startsWith(o.id+">"))){ux=.7;uy=.7}else if(mates.length){const mx=mates.reduce((a,p)=>a+p.x,0)/mates.length,my=mates.reduce((a,p)=>a+p.y,0)/mates.length,d=Math.hypot(o.x-mx,o.y-my)||1;ux=(o.x-mx)/d;uy=(o.y-my)/d}
 const col=VB.COL[o.id],sel=vb.from===o.id;s+=`<circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="none" stroke="${col}" stroke-width="${sel?7:4}"${sel?' stroke-dasharray="10 6"':""}/><text x="${Math.max(14,Math.min(VB.W-14,o.x+ux*(o.r+16)))}" y="${Math.max(20,Math.min(VB.H-8,o.y+uy*(o.r+16)+7))}" text-anchor="middle" font-size="22" font-weight="800" fill="${col}" font-family="DM Sans,sans-serif">${o.id}</text>`});
 s+=`<text x="${W-12}" y="${H-12}" text-anchor="end" font-size="20" font-weight="800" fill="#1b2a5c" font-family="DM Sans,sans-serif">U</text>`;sv.innerHTML=s;
 const r=$("vbr");if(r){vb.expr=vbExpr();r.innerHTML=vb.msg?`<span class="lb-err">${esc(vb.msg)}</span>`:(n?`<span class="lb-chip" style="--c:#2fbfa5"><i></i>Shaded region</span><span class="lb-big">${esc(vb.expr)}</span>`:`<span class="lb-hint">Add a circle to begin.</span>`)}
 const t=$("vbt");if(t)t.textContent=({move:"Drag a circle to move it.",link:vb.from?"Now tap the circle to link it with.":"Tap a circle, then tap the circle to link it with.",sub:vb.from?"Now tap the circle that holds it.":"Tap the circle that goes inside, then the circle that holds it.",unlink:vb.from?"Now tap the circle to unlink it from.":"Tap a circle, then the circle to unlink it from.",shade:"Tap a region to shade or unshade it.",del:"Tap a circle to delete it."})[vb.tool]}
SCR.labv=()=>{if(!vb)vb=vbNew();if(!vb.open)vb.open={tools:true,expr:true};setTimeout(()=>{vbMount()},0);const T=[["move","✥","Move"],["link","⛓","Link"],["sub","⊂","Subset"],["unlink","✂","Unlink"],["shade","▨","Shade"],["del","✕","Delete"]];
 const sec=(k,t,h)=>{const I={tools:["◎","#4f7cff"],expr:["∪","#e94f37"]}[k];return`<div class="gsec${vb.open[k]?" open":""}" style="--c:${I[1]}"><button class="gsh" data-vb="sec" data-s="${k}"><span class="lb-ic">${I[0]}</span><span>${t}</span><i class="gsv"></i></button><div class="gsb"><div class="gsbi"><div class="lb-pad">${h}</div></div></div></div>`};
 const tools=`<button class="lb-add" data-vb="add" style="margin-bottom:10px">+ ADD A CIRCLE</button><div class="lb-tiles">${T.map(([k,i,t])=>`<button class="lb-tile${vb.tool===k?" on":""}" data-vb="tool" data-k="${k}"><span>${i}</span>${t}</button>`).join("")}</div><div class="vbn" id="vbt" style="margin:10px 0"></div><div class="lb-seg"><button class="lb-sg" data-vb="clr">CLEAR SHADING</button><button class="lb-sg" data-vb="rst">START OVER</button></div>`;
 const ex=`<input id="vbx" class="lb-in" style="width:100%;box-sizing:border-box" placeholder="e.g. (A ∪ B) ∩ C′" autocomplete="off" spellcheck="false"><div class="lb-kp" style="grid-template-columns:repeat(6,1fr)">${["∩","∪","′","(",")","∖"].map(k=>`<button class="lb-k o" data-vb="ins" data-k="${k}">${k}</button>`).join("")}</div><button class="lb-add" data-vb="draw">DRAW IT</button>`;
 return `<div class="scr"><div class="ph"><h2>Venn builder</h2></div><div class="body lab2b"><div class="lab2"><div class="gpl"><div class="gpfit" id="gpfit"><div class="vbcv"><canvas id="vbc" width="${VB.W}" height="${VB.H}"></canvas><svg id="vbs" viewBox="0 0 ${VB.W} ${VB.H}"></svg></div></div><div class="lb-dock">${T.map(([k,i,t])=>`<button class="lb-dk${vb.tool===k?" on":""}" data-vb="tool" data-k="${k}">${i} ${t}</button>`).join("")}</div><div class="lb-read" id="vbr"></div></div>
 <div class="gpp card"><div class="gpt"><button class="lb-back" data-vb="back">‹ ALL LABS</button><span class="lb-pt">Venn builder</span></div><div class="gpsc" id="gpsc">${sec("tools","TOOLS",tools)}${sec("expr","TYPE AN EXPRESSION",ex)}</div></div></div></div></div>`}
function vbMount(){const sv=$("vbs");if(!sv)return;gpFit();if(!vb.rz){vb.rz=1;window.addEventListener("resize",()=>gpFit())}vbPaint();const xi=$("vbx");if(xi)xi.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();vbDraw()}e.stopPropagation()});
 const pt=e=>{const r=sv.getBoundingClientRect();return{x:(e.clientX-r.left)*VB.W/r.width,y:(e.clientY-r.top)*VB.H/r.height}};
 const hit=p=>{let b=null,bd=1e9;vb.c.forEach(o=>{const d=Math.hypot(o.x-p.x,o.y-p.y),sc=o.r*1000+d;if(d<=o.r&&sc<bd){b=o;bd=sc}});return b};
 sv.addEventListener("pointerdown",e=>{const p=pt(e),o=hit(p),t=vb.tool;vb.msg="";
  if(t==="move"&&o){vb.drag={o,dx:o.x-p.x,dy:o.y-p.y};sv.setPointerCapture(e.pointerId);e.preventDefault()}
  else if(t==="shade"){const k=vbKey(p.x,p.y),i=vb.sh.indexOf(k);if(!vb.c.length)return;if(i>=0)vb.sh.splice(i,1);else vb.sh.push(k);vbPaint()}
  else if(t==="link"){if(!o){vb.from=null}else if(!vb.from)vb.from=o.id;else if(vb.from!==o.id){vbLink(vb.from,o.id);vb.from=null}vbPaint()}
  else if(t==="sub"){if(!o)vb.from=null;else if(!vb.from)vb.from=o.id;else if(vb.from!==o.id){vbSubset(vb.from,o.id);vb.from=null}vbPaint()}
  else if(t==="unlink"){if(!o)vb.from=null;else if(!vb.from)vb.from=o.id;else if(vb.from!==o.id){if(!vbUnlink(vb.from,o.id))vb.msg=vb.from+" and "+o.id+" are not linked.";vb.from=null}vbPaint()}
  else if(t==="del"&&o){vb.c=vb.c.filter(q=>q!==o);vb.l=vb.l.filter(k=>!k.includes(o.id));vb.s.forEach(k=>{if(k.endsWith(">"+o.id)){const c=vbCirc(k.split(">")[0]);if(c)c.r=VB.R}});vb.s=vb.s.filter(k=>!k.includes(o.id));vb.sh=vb.sh.filter(k=>!k.includes(o.id));vbPaint()}});
 sv.addEventListener("pointermove",e=>{if(!vb.drag)return;const p=pt(e);vbDragTo(vb.drag.o,p.x+vb.drag.dx,p.y+vb.drag.dy);vbPaint()});
 const up=()=>{vb.drag=null};sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up)}
function vbDraw(){const xi=$("vbx");if(!xi)return;vb.msg="";if(vbFromExpr(xi.value)){vb.tool="shade"}vbRefresh()}
function vbRefresh(){const x=$("vbx"),v=x?x.value:"",y=$("gpsc"),sc=y?y.scrollTop:0;const A=$("app");A.innerHTML=SCR.labv();bind&&bind();const nx=$("vbx");if(nx)nx.value=v;const b=$("gpsc");if(b)b.scrollTop=sc;sbarSync&&sbarSync()}
function vbOpen(){vb=vbNew();S.tab="labs";scr("labv")}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-vb]");if(!t||!vb)return;const a=t.dataset.vb;
 if(a==="back"){scr("labs");return}
 if(a==="sec"){const k=t.dataset.s;vb.open[k]=!vb.open[k];t.parentElement.classList.toggle("open",vb.open[k]);return}
 if(a==="add"){vb.msg="";const o=vbAdd();if(o&&vb.tool==="shade")vb.tool="move";vbRefresh();return}
 if(a==="tool"){vb.tool=t.dataset.k;vb.from=null;vb.msg="";vbRefresh();return}
 if(a==="clr"){vb.sh=[];vb.msg="";vbRefresh();return}
 if(a==="rst"){vb=vbNew();vbRefresh();return}
 if(a==="draw"){vbDraw();return}
 if(a==="ins"){const x=$("vbx");if(x){x.value+=t.dataset.k;x.focus()}return}});
