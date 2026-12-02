/* Gradis analog circuits engine (DC): series/parallel circuits with meters, bulbs, switches, capacitors, inductors, diodes, LEDs;
   question modes measure, place, fault, effect, curve (RC/RL); lesson beats. Spec: {"src":{"v":12},"net":[leaf, ["parallel", leaf, [leaf, leaf]], ...]} */
const EC_OPEN=1e12,EC_SHORT=1e-6;
const EC_T=["resistor","bulb","switch","ammeter","voltmeter","capacitor","inductor","diode","led","varres","gap","slot"];
const EC_PF={p:1e-12,n:1e-9,"µ":1e-6,u:1e-6,m:1e-3,"":1,k:1e3,M:1e6,G:1e9};
/* ---------- tree ---------- */
function ecNode(x){if(Array.isArray(x)){if(x[0]==="parallel")return{k:"p",ch:x.slice(1).map(ecNode)};return{k:"s",ch:x.map(ecNode)}}return Object.assign({k:"l"},x)}
function ecBuild(sp,ov){ov=ov||{};const root={k:"s",ch:(sp.net||[]).map(ecNode)},ids={};
 (function walk(n){if(n.k==="l"){if(n.id)ids[n.id]=n;if(ov.sw&&n.t==="switch"&&ov.sw[n.id]!==undefined)n.closed=ov.sw[n.id];if(ov.set&&ov.set[n.id])Object.assign(n,ov.set[n.id])}else n.ch.forEach(walk)})(root);return{root,ids}}
function ecLeafRD(n,on){switch(n.t){
 case"resistor":case"bulb":case"varres":{const r=n.fault==="open"?EC_OPEN:n.fault==="short"?EC_SHORT:n.r;return{R:Math.max(r,EC_SHORT),d:0}}
 case"switch":return{R:n.closed?EC_SHORT:EC_OPEN,d:0};case"ammeter":case"gap":case"slot":return{R:EC_SHORT,d:0};case"voltmeter":case"capacitor":return{R:EC_OPEN,d:0};
 case"inductor":return{R:(n.r||0)+EC_SHORT,d:0};
 case"diode":case"led":{const vf=n.vf!=null?n.vf:n.t==="led"?2:.7;return on?{R:EC_SHORT,d:vf}:{R:EC_OPEN,d:0}}}return{R:EC_SHORT,d:0}}
function ecRD(n,st){if(n.k==="l"){const r=ecLeafRD(n,st[n.id]);n.R=r.R;n.d=r.d;return}n.ch.forEach(c=>ecRD(c,st));
 if(n.k==="s"){n.R=n.ch.reduce((s,c)=>s+c.R,0);n.d=n.ch.reduce((s,c)=>s+c.d,0)}
 else{const G=n.ch.reduce((s,c)=>s+1/c.R,0);n.R=1/G;n.d=n.ch.reduce((s,c)=>s+c.d/c.R,0)/G}}
function ecAssign(n,I){n.I=I;n.V=I*n.R+n.d;if(n.k==="l"){n.P=Math.abs(n.I*n.V);return}
 if(n.k==="s")n.ch.forEach(c=>ecAssign(c,I));else n.ch.forEach(c=>ecAssign(c,(n.V-c.d)/c.R))}
function ecSolve(sp,ov){const T=ecBuild(sp,ov),E=ov&&ov.v!=null?ov.v:sp.src.v,ri=sp.src.r||0,st={};
 const ds=Object.values(T.ids).filter(n=>n.t==="diode"||n.t==="led");ds.forEach(n=>st[n.id]=n.dir!=="rev");
 for(let it=0;it<12;it++){ecRD(T.root,st);const I=(E-T.root.d)/(T.root.R+ri);ecAssign(T.root,I);let ch=false;
  ds.forEach(n=>{if(n.dir==="rev")return;if(st[n.id]&&n.I<-1e-12){st[n.id]=false;ch=true}else if(!st[n.id]&&n.V>(n.vf!=null?n.vf:n.t==="led"?2:.7)+1e-9){st[n.id]=true;ch=true}});if(!ch)break}
 const eps=1e-6*Math.max(1,Math.abs(E));(function z(n){if(Math.abs(n.I)<1e-9)n.I=0;if(Math.abs(n.V)<eps)n.V=0;n.P=Math.abs(n.I*n.V);if(n.ch)n.ch.forEach(z)})(T.root);
 const I=T.root.I;return{T,I,E,Rt:T.root.R+ri,short:I>1e4||T.root.R+ri<1e-3,st,get(id){const n=T.ids[id];return n?{I:n.I,V:n.V,P:n.P}:null}}}
/* ---------- units ---------- */
function ecUnit(u){u=String(u||"");const b=u.match(/(Ω|ohm|A|V|W|F|H|s|C|J)$/);if(!b)return{p:1,b:u};const pre=u.slice(0,u.length-b[1].length);return{p:EC_PF[pre]!=null?EC_PF[pre]:1,b:b[1]}}
function ecParse(s,def){const m=String(s==null?"":s).trim().replace(/\s+/g," ").match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*(.*)$/i);if(!m)return NaN;const num=parseFloat(m[1]);let t=m[2].replace(/ohms?|Ω|R$/i,"Ω");const d=ecUnit(def);
 if(t==="")return num*d.p;const b=t.match(/(Ω|A|V|W|F|H|s|C|J)$/);let pre=b?t.slice(0,t.length-b[1].length):t;if(b&&d.b&&b[1]!==d.b)return NaN;if(!b&&t.length>1)return NaN;if(!b&&EC_PF[pre]==null)return NaN;if(b&&pre===""&&t.length===1)return num;return EC_PF[pre]!=null?num*EC_PF[pre]:NaN}
function ecFmt(v,u){if(!isFinite(v))return"?";const a=Math.abs(v);if(a<1e-12)return"0 "+u;const P=[[1e9,"G"],[1e6,"M"],[1e3,"k"],[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"],[1e-12,"p"]];for(const[f,s]of P)if(a>=f*0.9995){return(+(v/f).toPrecision(3))+" "+s+u}return(+v.toPrecision(3))+" "+u}
const ecUN={I:"A",V:"V",P:"W",R:"Ω",Q:"C",U:"J"};
function ecAskVal(S,a){const n=S.T.ids[a.of||a.across];switch(a.what){
 case"I":return n.I;case"V":return n.V;case"P":return n.P;case"R":return S.Rt;
 case"Q":return n.c*n.V;case"U":return n.t==="capacitor"?.5*n.c*n.V*n.V:.5*n.l*n.I*n.I}return NaN}
/* ---------- drawing ---------- */
function ecSize(n){if(n.k==="l"){n.w=72;n.h=62;n.cy=28;return}n.ch.forEach(ecSize);
 if(n.k==="s"){n.w=n.ch.reduce((s,c)=>s+c.w,0);n.cy=Math.max(...n.ch.map(c=>c.cy));n.h=n.cy+Math.max(...n.ch.map(c=>c.h-c.cy))}
 else{let y=0;n.ch.forEach(c=>{c.oy=y;y+=c.h});n.w=Math.max(...n.ch.map(c=>c.w))+28;n.h=y;const f=n.ch[0],l=n.ch[n.ch.length-1];n.cy=(f.oy+f.cy+l.oy+l.cy)/2}}
function ecSym(n,o){const t=n.t,cl=(o.hl&&o.hl.includes(n.id)?" hl":"")+(o.st&&o.st[n.id]?" "+o.st[n.id]:"");
 let g="";const bright=o.S&&t==="bulb"&&n.P!=null?Math.min(1,n.P/(n.rate?n.rate[1]:(o.S.E*o.S.E)/n.r)):0;
 switch(t){
 case"resistor":g='<rect x="-18" y="-7" width="36" height="14" class="ecs"/>';break;
 case"varres":g='<rect x="-18" y="-7" width="36" height="14" class="ecs"/><path d="M-14 12 L14 -12" class="ecs"/><path d="M14 -12 l-6 1 M14 -12 l-1 6" class="ecs"/>';break;
 case"bulb":g=`<circle r="${16+bright*4}" class="ecglow" style="opacity:${(bright*.95).toFixed(2)}"/><circle r="13" class="ecs"/><path d="M-9 -9 L9 9 M9 -9 L-9 9" class="ecs"/>`;break;
 case"switch":g=`<circle cx="-18" cy="0" r="2.5" class="ecd"/><circle cx="18" cy="0" r="2.5" class="ecd"/><path d="${n.closed?"M-18 0 L18 0":"M-18 0 L14 -15"}" class="ecs"/>`;break;
 case"ammeter":case"voltmeter":g=`<circle r="14" class="ecs"/><text class="ecm" y="5" text-anchor="middle">${t==="ammeter"?"A":"V"}</text>`;break;
 case"capacitor":g='<path d="M-4 -12 V12 M4 -12 V12" class="ecs ecp"/>';break;
 case"inductor":g='<path d="M-20 0 a5 5 0 0 1 10 0 a5 5 0 0 1 10 0 a5 5 0 0 1 10 0 a5 5 0 0 1 10 0" class="ecs"/>';break;
 case"diode":case"led":g=`<g transform="scale(${n.dir==="rev"?-1:1} 1)"><path d="M-8 -9 V9 L8 0 Z" class="ecs"/><path d="M8 -9 V9" class="ecs ecp"/>${t==="led"?'<path d="M-2 -13 l7 -7 m-4 0 h4 v4 M4 -9 l7 -7 m-4 0 h4 v4" class="ecs ecarr"/>':""}</g>`;break;
 case"gap":g='<circle cx="-14" r="3" class="ecd"/><circle cx="14" r="3" class="ecd"/><path d="M-11 0 H11" class="ecs ecdash"/>';break;
 case"slot":{const p=o.placed&&o.placed[n.id];g=p?ecSym(Object.assign({},n,{t:p==="wire"?"gap":p,id:n.id,closed:p==="switch"?true:n.closed,r:100}),Object.assign({},o,{hl:[],st:null}))+"":`<rect x="-18" y="-12" width="36" height="24" rx="5" class="ecs ecdash${o.sel===n.id?" ecsel":""}"/><text class="ecm" y="5" text-anchor="middle">?</text>`;break}}
 return `<g class="ecsym${cl}">${g}</g>`}
function ecVal(n,o){switch(n.t){case"resistor":case"bulb":case"varres":return n.fault==="open"?"":ecFmt(n.r,"Ω");case"capacitor":return ecFmt(n.c,"F");case"inductor":return ecFmt(n.l,"H");case"led":return n.color||"LED";
 case"ammeter":return o.live&&n.I!=null?ecFmt(n.I,"A"):"";case"voltmeter":return o.live&&n.V!=null?ecFmt(n.V,"V"):"";case"switch":return n.closed?"closed":"open"}return""}
function ecDraw(n,x,y,o){const cy=y+n.cy,on=n.I!=null&&Math.abs(n.I)>1e-9,wc="ecw"+(on&&o.flow!==false?" on":"");let s="";
 if(n.k==="l"){const cx=x+36;s+=`<path d="M${x} ${cy} H${cx-20} M${cx+20} ${cy} H${x+72}" class="${wc}"/>`;
  s+=`<g transform="translate(${cx} ${cy})"${o.tap&&n.t!=="gap"&&n.id?` data-ep="${esc(n.id)}"`:""}${n.t==="slot"?` data-es="${esc(n.id)}"`:""}${o.tapSw&&n.t==="switch"?` data-ew="${esc(n.id)}"`:""}${o.adj&&ecAdjOK(n,o.adj)?` data-ea="${esc(n.id)}"`:""}${o.pick&&n.id?` data-eb="${esc(n.id)}"`:""} class="ecl">`+`<rect x="-34" y="-26" width="68" height="54" fill="transparent"/>`+ecSym(n,o)+`</g>`;
  s+=`<text x="${cx}" y="${y+10}" class="ecid" text-anchor="middle">${esc(n.id||"")}</text><text x="${cx}" y="${cy+30}" class="ecv" text-anchor="middle">${esc(ecVal(n,o))}</text>`;return s}
 if(n.k==="s"){let xx=x;n.ch.forEach(c=>{s+=ecDraw(c,xx,y+(n.cy-c.cy),o);xx+=c.w});return s}
 const lx=x+14,rx=x+n.w-14,f=n.ch[0],l=n.ch[n.ch.length-1],top=y+f.oy+f.cy,bot=y+l.oy+l.cy;
 s+=`<path d="M${x} ${cy} H${lx} M${rx} ${cy} H${x+n.w}" class="${wc}"/><path d="M${lx} ${top} V${bot} M${rx} ${top} V${bot}" class="${wc}"/>`;
 n.ch.forEach(c=>{const bx=lx+((rx-lx)-c.w)/2,by=y+c.oy,bc=by+c.cy,bo=c.I!=null&&Math.abs(c.I)>1e-9,w2="ecw"+(bo&&o.flow!==false?" on":"");s+=`<path d="M${lx} ${bc} H${bx} M${bx+c.w} ${bc} H${rx}" class="${w2}"/>`+ecDraw(c,bx,by,o)});return s}
function ecSvg(sp,o){o=o||{};const hasSlot=JSON.stringify(sp.net).includes('"slot"');const S=hasSlot?null:ecSolve(sp,o.ov),T=S?S.T:ecBuild(sp,o.ov);if(!S)ecRD(T.root,{});ecSize(T.root);
 o=Object.assign({},o,{S});const R=T.root,X0=78,Y0=26,W=X0+R.w+52,top=Y0+R.cy,bot=Y0+R.h+26,H=bot+22,lx=40,rx=X0+R.w+24,my=(top+bot)/2,on=S&&S.I>1e-9&&o.flow!==false?" on":"";
 let s=`<svg class="ecsvg" viewBox="0 0 ${W} ${H}" data-ecsvg>`;
 s+=`<path d="M${lx} ${top} H${X0} M${X0+R.w} ${top} H${rx} V${bot} H${lx} V${my+9} M${lx} ${top} V${my-9}" class="ecw${on}"/>`;
 s+=ecDraw(R,X0,Y0,o);
 s+=`<g transform="translate(${lx} ${my})"${o.adj?' data-ea="@src" class="ecl"':""}><rect x="-26" y="-24" width="78" height="48" fill="transparent"/><g class="ecsym${o.hl&&o.hl.includes("@src")?" hl":""}"><path d="M-14 -9 H14" class="ecs ecp"/><path d="M-8 9 H8" class="ecs ecp ecneg"/><text x="-18" y="-12" class="ecpl" text-anchor="end">+</text><text x="-18" y="18" class="ecpl" text-anchor="end">−</text></g><text x="20" y="4" class="ecv">${ecFmt(o.ov&&o.ov.v!=null?o.ov.v:sp.src.v,"V")}</text></g>`;
 if(S&&S.short)s+=`<text x="${W/2}" y="14" class="ecshort" text-anchor="middle">SHORT CIRCUIT</text>`;
 return s+"</svg>"}
function ecCard(sp,o,id){return `<div class="card eccard" data-ecf="${id||"q"}">${ecSvg(sp,o)}</div>`}
/* ---------- curves ---------- */
function ecCurve(c,p){p=p||{};const R=p.r!=null?p.r:c.r,C=p.c!=null?p.c:c.c,L=p.l!=null?p.l:c.l,k=c.kind,tau=k[0]==="r"&&k[1]==="c"?R*C:L/R,V=c.v,Y=k.startsWith("rc")?V:V/R;
 const f=t=>k==="rc-charge"?Y*(1-Math.exp(-t/tau)):k==="rc-discharge"?Y*Math.exp(-t/tau):k==="rl-rise"?Y*(1-Math.exp(-t/tau)):Y*Math.exp(-t/tau);return{tau,f,Y}}
function ecCurveSvg(c,p,o){o=o||{};const cv=ecCurve(c,p),tm=c.tmax||cv.tau*5,W=300,H=170,x0=44,y0=140,xw=240,yh=110,u=c.kind.startsWith("rc")?"V":"A";let pts="";for(let i=0;i<=80;i++){const t=tm*i/80;pts+=(i?"L":"M")+(x0+xw*i/80).toFixed(1)+" "+(y0-yh*cv.f(t)/cv.Y).toFixed(1)}
 const tx=x0+xw*Math.min(1,cv.tau/tm);let s=`<svg class="ecsvg eccv" viewBox="0 0 ${W} ${H}"><path d="M${x0} ${y0} H${x0+xw} M${x0} ${y0} V${y0-yh-8}" class="ecax"/><path d="${pts}" class="eccurve"/>`;
 if(o.tau!==false){s+=`<path d="M${tx} ${y0} V${y0-yh*(c.kind.endsWith("charge")||c.kind==="rl-rise"?.632:.368)}" class="ecax ecdash"/><text x="${tx}" y="${y0+14}" class="ecv" text-anchor="middle">τ</text>`}
 if(o.t!=null){const tt=Math.min(tm,o.t),px=x0+xw*tt/tm,py=y0-yh*cv.f(tt)/cv.Y;s+=`<circle cx="${px}" cy="${py}" r="5" class="ecdot"/><text x="${px}" y="${py-9}" class="ecv" text-anchor="middle">${ecFmt(cv.f(tt),u)}</text>`}
 s+=`<text x="${x0-6}" y="${y0-yh+4}" class="ecv" text-anchor="end">${ecFmt(cv.Y,u)}</text><text x="${x0+xw}" y="${y0+14}" class="ecv" text-anchor="end">${ecFmt(tm,"s")}</text><text x="${x0}" y="${y0+14}" class="ecv" text-anchor="middle">0</text></svg>`;return s}
/* ---------- question logic ---------- */
function ecInit(q){switch(q.mode){case"measure":return{};case"place":return{};case"build":return{net:JSON.parse(JSON.stringify(q.ec.net||[]))};case"fault":case"effect":return null;case"curve":return q.ask==="fit"?{x:q.init!=null?q.init:q.range[0]}:{v:""}}return null}
function ecEffOpts(q){const S=ecSolve(q.ec),n=S.T.ids[q.watch];return n.t==="bulb"?["Brighter","Dimmer","No change","Goes out"]:["Increases","Decreases","No change","Reads zero"]}
function ecWatchKey(q,S){const t=S.T.ids[q.watch].t;return t==="bulb"?"P":t==="voltmeter"?"V":"I"}
function ecEff(q){const A=ecSolve(q.ec),B=ecSolve(q.ec,{set:q.change}),k=ecWatchKey(q,A),x=A.get(q.watch)[k],y=B.get(q.watch)[k];const sc=Math.max(Math.abs(x),Math.abs(y),1e-12);if(Math.abs(y)<1e-9)return 3;if(Math.abs(x-y)<1e-6*sc)return 2;return y>x?0:1}
function ecTauExp(q){return ecCurve(q.curve).tau}
function ecCurveExp(q){const c=ecCurve(q.curve);return q.ask==="tau"?c.tau:q.ask==="value"?c.f(q.t):null}
function ecScore(q,a){if(a==null)return 0;switch(q.mode){
 case"build":{const g=ecGoals(q,a.net);return g.filter(x=>x.ok).length/g.length}
 case"measure":{const S=ecSolve(q.ec);let sc=0;q.ask.forEach((k,i)=>{const e=ecAskVal(S,k),v=ecParse(a[i],k.unit||ecUN[k.what]);if(isFinite(v)&&Math.abs(v-e)<=Math.max(Math.abs(e)*(q.tol||.01),1e-9))sc++});return sc/q.ask.length}
 case"place":{const ks=Object.keys(q.expect);return ks.filter(k=>a[k]===q.expect[k]).length/ks.length}
 case"fault":return a===q.answer?1:0;case"effect":return a===ecEff(q)?1:0;
 case"curve":{if(q.ask==="fit"){const cv=ecCurve(q.curve,{[q.param]:a.x*q.scale});return Math.abs(cv.tau-q.target)<=q.target*(q.tol||.05)?1:0}const e=ecCurveExp(q),v=ecParse(a.v,q.unit);return isFinite(v)&&Math.abs(v-e)<=Math.abs(e)*(q.tol||.02)?1:0}}return 0}
function ecAnswered(q,a){if(a==null)return false;switch(q.mode){case"build":return a.net.length>0;case"measure":return Object.values(a).some(v=>String(v).trim()!=="");case"place":return Object.keys(a).length>0;case"fault":case"effect":return true;case"curve":return q.ask==="fit"?true:String(a.v).trim()!==""}return false}
function ecShowC(q){switch(q.mode){case"build":return q.ec.src.v+" V supply. "+q.goals.map(ecGoalTxt).join("; ");case"measure":{const S=ecSolve(q.ec);return q.ask.map(k=>ecFmt(ecAskVal(S,k),ecUN[k.what])+" ("+(k.label||k.what+" "+(k.of||k.across||"total"))+")").join("; ")}
 case"place":return Object.entries(q.expect).map(([k,v])=>k+": "+v).join("; ");case"fault":return q.answer;case"effect":return ecEffOpts(q)[ecEff(q)];
 case"curve":{if(q.ask==="fit")return"C or L giving τ = "+ecFmt(q.target,"s");const e=ecCurveExp(q);return ecFmt(e,q.ask==="tau"?"s":q.curve.kind.startsWith("rc")?"V":"A")}}return""}
function ecShowA(q,a){if(a==null)return"No answer";switch(q.mode){case"build":return a.net.length?ecNetTxt(a.net):"Empty circuit";case"measure":return Object.values(a).map(v=>v||"?").join("; ");case"place":return Object.entries(a).map(([k,v])=>k+": "+v).join("; ");case"fault":return a;case"effect":return ecEffOpts(q)[a];case"curve":return q.ask==="fit"?String(a.x):a.v||"?"}return""}
/* ---------- UI ---------- */
const ecWrap=h=>`<div data-ecw>${h}</div>`;
function ecUI(q,a,ch,R){let h="";const ui=R&&R.ui||{};
 if(q.mode==="curve"){const p={};if(q.ask==="fit")p[q.param]=a.x*q.scale;const sc=ch?ecScore(q,a):null;h+=`<div class="card eccard" data-ecc>${ecCurveSvg(q.curve,p,{tau:q.showTau!==false})}</div>`;
  if(q.ask==="fit")h+=`<div class="card ecsl"><label class="nwlab">${esc(q.label||q.param.toUpperCase())}: <b data-ecsv>${a.x} ${esc(q.unit||"")}</b></label><input type="range" class="ecrange" data-ecs min="${q.range[0]}" max="${q.range[1]}" step="${q.step||1}" value="${a.x}"${ch?" disabled":""}><div class="ecnote" data-ect>τ = ${ecFmt(ecCurve(q.curve,p).tau,"s")}</div></div>`;
  else h+=`<div class="card nwin-c"><label class="nwlab">${q.ask==="tau"?"Time constant":"Value at t = "+ecFmt(q.t,"s")}</label><input class="nwin${ch?sc?" ok":" bad":""}" data-eci="v" value="${esc(a.v)}" autocomplete="off" spellcheck="false" placeholder="e.g. 5 ${esc(q.unit||"")}"${ch?" disabled":""}></div>`;
  if(ch&&!sc)h+=`<div class="gro">Answer: ${esc(ecShowC(q))}</div>`;return ecWrap(h)}
 const st={};let o={ov:{},tapSw:q.ec.interactive===true,live:q.live===true&&ecLiveOK(R)};
 if(q.mode==="measure"){h+=ecCard(q.ec,o);const S=ecSolve(q.ec);h+=`<div class="card nwfs">${q.ask.map((k,i)=>{const e=ecAskVal(S,k),v=ecParse(a[i],k.unit||ecUN[k.what]),ok=ch&&isFinite(v)&&Math.abs(v-e)<=Math.max(Math.abs(e)*(q.tol||.01),Math.abs(e)<1e-9?1e-9:0);
   return `<div class="nwf"><label class="nwlab">${esc(k.label||k.what+" "+(k.of||k.across||""))}</label><div class="ecrow"><input class="nwin${ch?ok?" ok":" bad":""}" data-eci="${i}" value="${esc(a[i]||"")}" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0"${ch?" disabled":""}><span class="ecu">${esc(k.unit||ecUN[k.what])}</span></div></div>`}).join("")}</div>`;
  if(ch&&ecScore(q,a)<1)h+=`<div class="gro">${esc(ecShowC(q))}</div>`}
 else if(q.mode==="build")return ecBuildUI(q,a,ch,R);
 else if(q.mode==="place"){o.placed=a;o.sel=ui.es;if(ch)Object.keys(q.expect).forEach(k=>st[k]=a[k]===q.expect[k]?"ok":"bad");o.st=st;h+=ecCard(q.ec,o);
  if(!ch)h+=`<div class="note">Tap a dashed box, then tap the part that belongs there</div>`;
  h+=`<div class="tray ecbank">${q.bank.map(b=>`<button type="button" class="lab" data-ebk="${esc(b)}"${ch?" disabled":""}>${esc(b)}</button>`).join("")}</div>`;if(ch&&ecScore(q,a)<1)h+=`<div class="gro">${esc(ecShowC(q))}</div>`}
 else if(q.mode==="fault"){o.tap=!ch;o.live=q.live!==false;o.hl=a?[a]:[];if(ch){st[a]=a===q.answer?"ok":"bad";st[q.answer]="ok"}o.st=st;h+=ecCard(q.ec,o);if(!ch)h+=`<div class="note">Tap the faulty part</div>`;if(ch&&a!==q.answer)h+=`<div class="gro">Faulty part: ${esc(q.answer)}</div>`}
 else if(q.mode==="effect"){h+=ecCard(q.ec,o);const op=ecEffOpts(q),ex=ecEff(q);h+=`<div class="ecch">${op.map((t,i)=>`<button type="button" class="lab${a===i?" sel":""}${ch?(i===ex?" ok":a===i?" bad":""):""}" data-eef="${i}"${ch?" disabled":""}>${esc(t)}</button>`).join("")}</div>`;if(ch&&a!==ex)h+=`<div class="gro">Answer: ${esc(op[ex])}</div>`}
 return ecWrap(h)}
function ecRedraw(){const R=S.run,q=curQ(),w=document.querySelector("[data-ecw]");if(!R||!q||!w)return;w.outerHTML=ecUI(q,R.ans[R.i],R.checked,R);refreshBtn()}
function ecFigInner(q,R){const sp=q.ec,ui=R&&R.ui||{},ov=ui.ecov,adj=sp.adjust?sp.adjust:false,sel=ui.ecsel;return ecCard(sp,{tapSw:sp.interactive===true,live:sp.live===true&&ecLiveOK(R),ov,adj,hl:sel?[sel]:[]})+(adj?ecPanel(q,R):"")}
function ecFigure(q,R){if(q.type==="acirc"||!q.ec)return"";return `<div data-ecfg>${ecFigInner(q,R)}</div>`}
function ecFigRe(q,R){const w=document.querySelector("[data-ecfg]");if(w)w.innerHTML=ecFigInner(q,R)}
/* ---------- authoring checks ---------- */
function ecSpecCheck(sp,tag,empty){if(!sp||typeof sp!=="object")return tag+" must be an object";if(!sp.src||typeof sp.src.v!=="number")return tag+".src needs a voltage v";if(!Array.isArray(sp.net)||(!sp.net.length&&!empty))return tag+".net must be a list of parts";const ids=new Set();let err=null;
 const walk=(x,inPar,top)=>{if(err)return;if(Array.isArray(x)){if(x[0]==="parallel"){if(x.length<3){err=tag+": a parallel group needs two or more branches";return}x.slice(1).forEach(c=>walk(c,true,false))}else x.forEach(c=>walk(c,inPar&&x.length===1,false));return}
  if(!x||!EC_T.includes(x.t)){err=tag+": unknown part type "+(x&&x.t);return}if(!x.id||ids.has(x.id)){err=tag+": every part needs a unique id ("+(x.id||"missing")+")";return}ids.add(x.id);
  if(["resistor","bulb","varres"].includes(x.t)&&!(x.r>0)){err=tag+": "+x.id+" needs r above 0";return}if(x.t==="capacitor"&&!(x.c>0)){err=tag+": "+x.id+" needs c";return}if(x.t==="inductor"&&!(x.l>0)){err=tag+": "+x.id+" needs l";return}
  if(x.t==="voltmeter"&&!inPar){err=tag+": voltmeter "+x.id+" must be a parallel branch";return}};
 sp.net.forEach(c=>walk(c,false,true));if(err)return err;if(sp.net.length&&!JSON.stringify(sp.net).includes('"slot"')){const S=ecSolve(sp);if(S.short&&!sp.allowShort)return tag+" is a short circuit (add allowShort to keep it)";if(!isFinite(S.I))return tag+" has no solution"}return null}
function ecCheck(q){let e=null;if(q.ec){e=ecSpecCheck(q.ec,"ec",q.mode==="build");if(e)return e}
 if(q.type!=="acirc")return null;const m=q.mode;if(!["measure","place","fault","effect","curve","build"].includes(m))return"acirc mode must be measure, place, fault, effect, curve or build";
 if(m==="curve"){const c=q.curve;if(!c||!["rc-charge","rc-discharge","rl-rise","rl-decay"].includes(c.kind)||typeof c.v!=="number"||!(c.r>0))return"curve needs kind, v and r (and c or l)";if(!(c.kind.startsWith("rc")?c.c>0:c.l>0))return"curve needs "+(c.kind.startsWith("rc")?"c":"l");
  if(!["tau","value","fit"].includes(q.ask))return"curve ask must be tau, value or fit";if(q.ask==="value"&&typeof q.t!=="number")return"curve value needs t";if(q.ask==="fit"&&(!q.param||!Array.isArray(q.range)||!q.scale||!(q.target>0)))return"curve fit needs param (c, l or r), range, scale and target";return null}
 if(!q.ec)return"acirc needs ec";
 if(m==="build"){if(!Array.isArray(q.bank)||!q.bank.length||q.bank.some(b=>!b||!EC_T.includes(b.t)||b.t==="slot"||b.t==="gap"))return"build needs bank: a list of {t, r|c|l, label?} parts";if(!Array.isArray(q.goals)||!q.goals.length)return"build needs goals";
  for(const g of q.goals){if(!["count","topology","current","I","R","meter"].includes(g.k))return"build goal kind must be count, topology, current, I, R or meter";if(g.k==="current"&&!Array.isArray(g.vals))return"current goal needs vals"}
  if(!Array.isArray(q.solution))return"build needs solution (a net that meets every goal)";const e2=ecSpecCheck({src:q.ec.src,net:q.solution},"solution");if(e2)return e2;const bad=ecGoals(q,q.solution).find(x=>!x.ok);if(bad)return"the solution fails its own goal: "+bad.txt;return null}
 if(m==="measure"){if(!Array.isArray(q.ask)||!q.ask.length)return"measure needs ask";const S=ecSolve(q.ec);for(const k of q.ask){if(!ecUN[k.what])return"ask.what must be I, V, P, R, Q or U";if(k.what!=="R"&&!S.T.ids[k.of||k.across])return"ask refers to an unknown part "+(k.of||k.across);if(!isFinite(ecAskVal(S,k)))return"ask "+k.what+" has no value (check the part type)"}}
 if(m==="place"){if(!q.expect||!Array.isArray(q.bank))return"place needs expect and bank";const sl=JSON.stringify(q.ec.net).match(/"id":"[^"]+","t":"slot"|"t":"slot","id":"[^"]+"/g)||[];for(const k of Object.keys(q.expect))if(!JSON.stringify(q.ec.net).includes('"id":"'+k+'"'))return"expect names an unknown slot "+k;for(const v of Object.values(q.expect))if(!q.bank.includes(v))return"expect value "+v+" is not in bank"}
 if(m==="fault"){const S=ecSolve(q.ec);if(!S.T.ids[q.answer])return"fault answer must be a part id"}
 if(m==="effect"){const S=ecSolve(q.ec);if(!S.T.ids[q.watch]||!q.change)return"effect needs watch (part id) and change ({id:{...}})";for(const id of Object.keys(q.change))if(!S.T.ids[id])return"change names an unknown part "+id}
 return null}
/* ---------- events ---------- */
document.addEventListener("input",e=>{const el=e.target;if(!el.dataset)return;const R=S.run;if(!R||R.checked)return;const q=curQ();if(!q||q.type!=="acirc")return;
 if(el.dataset.eci!==undefined){const a=R.ans[R.i];if(q.mode==="curve")a.v=el.value;else a[el.dataset.eci]=el.value;refreshBtn()}
 else if(el.dataset.ecs!==undefined){const a=R.ans[R.i];a.x=+el.value;const p={[q.param]:a.x*q.scale},w=document.querySelector("[data-ecc]");if(w)w.innerHTML=ecCurveSvg(q.curve,p,{tau:q.showTau!==false});const sv=document.querySelector("[data-ecsv]");if(sv)sv.textContent=a.x+" "+(q.unit||"");const t=document.querySelector("[data-ect]");if(t)t.textContent="τ = "+ecFmt(ecCurve(q.curve,p).tau,"s");refreshBtn()}});
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-ep],[data-es],[data-ew],[data-ebk],[data-eef]");if(!t)return;const R=S.run;if(!R)return;const q=curQ();if(!q)return;
 if(t.dataset.ew!==undefined&&q.ec){R.ui.ecov=R.ui.ecov||{sw:{}};const sw=R.ui.ecov.sw,T=ecBuild(q.ec),n=T.ids[t.dataset.ew];sw[n.id]=sw[n.id]===undefined?!n.closed:!sw[n.id];
  if(q.type==="acirc"&&R.checked)return;const w=document.querySelector("[data-ecf]");if(w){const sp=q.ec;w.innerHTML=ecSvg(sp,{tapSw:true,live:sp.live===true||q.live===true,ov:R.ui.ecov,tap:q.mode==="fault"&&!R.checked})}return}
 if(R.checked||q.type!=="acirc")return;let a=R.ans[R.i];
 if(t.dataset.ep!==undefined)R.ans[R.i]=t.dataset.ep;else if(t.dataset.es!==undefined)R.ui.es=t.dataset.es;
 else if(t.dataset.ebk!==undefined){const s=R.ui.es;if(!s)return;a[s]=t.dataset.ebk}else if(t.dataset.eef!==undefined)R.ans[R.i]=+t.dataset.eef;else return;ecRedraw()});

/* ---------- v1.70 interactive parts + build mode ---------- */
const EC_ADJ={resistor:["r","Ω","resistance"],bulb:["r","Ω","resistance"],varres:["r","Ω","resistance"],capacitor:["c","F","capacitance"],inductor:["l","H","inductance"]};
const EC_LAD=[1,1.5,2,2.2,3,3.3,4,4.7,5,6,6.8,8,10],EC_PFX={resistor:"R",bulb:"B",switch:"S",ammeter:"A",voltmeter:"V",capacitor:"C",inductor:"L",led:"D",diode:"D",varres:"R"};
const ecLiveOK=R=>!R||R.mode==="study"||!!R.checked;
const ecAdjOK=(n,adj)=>!!EC_ADJ[n.t]&&n.fault==null&&(adj===true||(Array.isArray(adj)&&adj.includes(n.id)));
function ecStep(v,d){const e=Math.pow(10,Math.floor(Math.log10(v)+1e-9)),L=[];for(let k=-1;k<=1;k++)EC_LAD.slice(0,-1).forEach(x=>L.push(x*e*Math.pow(10,k)));L.sort((a,b)=>a-b);
 const r=d>0?L.find(x=>x>v*1.0001):[...L].reverse().find(x=>x<v*.9999);return +(r||v).toPrecision(3)}
function ecInfo(q,R,id){const ui=R.ui||{};
 if(id==="@src"){const v=ui.ecov&&ui.ecov.v!=null?ui.ecov.v:q.ec.src.v;return{id,key:"v",unit:"V",name:"Voltage",val:v}}
 const net=q.mode==="build"?R.ans[R.i].net:null,n=net?ecFindLeaf(net,id):ecBuild(q.ec,ui.ecov).ids[id];if(!n)return null;
 if(n.t==="switch")return{id,t:"switch",name:"Switch",closed:n.closed};const a=EC_ADJ[n.t];if(!a)return null;return{id,key:a[0],unit:a[1],name:a[2][0].toUpperCase()+a[2].slice(1),val:n[a[0]],t:n.t}}
function ecPanel(q,R){const ui=R.ui||{},id=ui.ecsel,ch=R.checked,bld=q.mode==="build";let h="";const inf=id?ecInfo(q,R,id):null;
 if(!inf)return `<div class="note ecpn0">${bld?"Tap a part in the circuit to select it":"Tap a part to change its value"}</div>`;
 if(inf.t==="switch")return `<div class="card ecpn"><div class="ecpt"><b>${esc(id)}</b> switch</div><button type="button" class="btn w ecswb" data-ecsw="${esc(id)}"${ch?" disabled":""}>${inf.closed?"CLOSED — TAP TO OPEN":"OPEN — TAP TO CLOSE"}</button></div>`;
 return `<div class="card ecpn"><div class="ecpt"><b>${id==="@src"?"Cell":esc(id)}</b> ${esc(inf.name.toLowerCase())}</div><div class="ecpr"><button type="button" class="btn ecstb" data-ecst="-1" aria-label="Decrease"${ch?" disabled":""}>−</button><input class="nwin ecvi" data-ecvi="${esc(id)}" value="${esc(ecFmt(inf.val,inf.unit))}" inputmode="decimal" autocomplete="off" spellcheck="false"${ch?" disabled":""}><button type="button" class="btn ecstb" data-ecst="1" aria-label="Increase"${ch?" disabled":""}>+</button></div></div>`}
function ecSetVal(q,R,id,val){const ui=R.ui;if(!(val>0)||!isFinite(val))return false;
 if(id==="@src"){ui.ecov=ui.ecov||{sw:{},set:{}};ui.ecov.v=val;return true}
 if(q.mode==="build"){const n=ecFindLeaf(R.ans[R.i].net,id),a=n&&EC_ADJ[n.t];if(!a)return false;n[a[0]]=val;return true}
 const n=ecBuild(q.ec).ids[id],a=n&&EC_ADJ[n.t];if(!a)return false;ui.ecov=ui.ecov||{sw:{},set:{}};ui.ecov.set=ui.ecov.set||{};ui.ecov.set[id]=Object.assign({},ui.ecov.set[id],{[a[0]]:val});return true}
function ecFindLeaf(arr,id){for(const x of arr){if(Array.isArray(x)){const r=ecFindLeaf(x,id);if(r)return r}else if(x&&x.id===id)return x}return null}
/* build tree helpers */
const ecIsPar=a=>Array.isArray(a)&&a[0]==="parallel";
function ecLocNode(arr,node,par){for(let i=0;i<arr.length;i++){const x=arr[i];if(x===node)return{arr,i,par};if(Array.isArray(x)){const r=ecLocNode(x,node,arr);if(r)return r}}return null}
function ecGroupOf(net,leaf){const l=ecLocNode(net,leaf,null);if(!l)return null;if(ecIsPar(l.arr))return l.arr;if(l.par&&ecIsPar(l.par))return l.par;return null}
function ecNorm(x){if(!Array.isArray(x))return x;const par=ecIsPar(x);let h=(par?x.slice(1):x.slice()).map(ecNorm).filter(c=>!(Array.isArray(c)&&c.length===0));
 h=h.map(c=>Array.isArray(c)&&!ecIsPar(c)&&c.length===1&&par?c[0]:c);if(par){if(!h.length)return[];if(h.length===1)return h[0];return["parallel",...h]}return h.flatMap(c=>Array.isArray(c)&&!ecIsPar(c)?c:[c])}
function ecLeaves(x,o){o=o||[];if(Array.isArray(x))x.forEach(c=>ecLeaves(c,o));else if(x)o.push(x);return o}
function ecNextId(net,t){const p=EC_PFX[t]||"X",used=new Set(ecLeaves(net).map(n=>n.id));let i=1;while(used.has(p+i))i++;return p+i}
function ecAddPart(q,R,bi){const ui=R.ui,a=R.ans[R.i],b=q.bank[bi];if(!b)return;const par=ui.ebm==="p",sel=ui.ecsel&&ui.ecsel!=="@src"?ecFindLeaf(a.net,ui.ecsel):null;
 if(b.max!=null&&ecLeaves(a.net).filter(n=>n.t===b.t&&n.r===b.r&&n.c===b.c&&n.l===b.l).length>=b.max){toast("NO MORE OF THESE");return}
 if(b.t==="ammeter"&&par){toast("AMMETER GOES IN SERIES");return}
 if(b.t==="voltmeter"&&!par){toast("VOLTMETER GOES IN PARALLEL");return}
 if(par&&!sel){toast(a.net.length?"SELECT A PART TO PUT IT ACROSS":"ADD A PART FIRST");return}
 if(b.t==="voltmeter"&&["ammeter","voltmeter"].includes(sel.t)){toast("MEASURE A COMPONENT, NOT A METER");return}
 const np=Object.assign({},b);delete np.label;delete np.max;np.id=ecNextId(a.net,b.t);if(b.t==="switch")np.closed=!!b.closed;
 if(EC_ADJ[b.t]&&np[EC_ADJ[b.t][0]]==null)np[EC_ADJ[b.t][0]]=b.t==="capacitor"?1e-6:b.t==="inductor"?.1:10;
 if(!sel){a.net.push(np)}else{let target=sel;if(ui.ebup){const g=ecGroupOf(a.net,sel);if(g)target=g}
  const l=ecLocNode(a.net,target,null);if(!l){a.net.push(np)}
  else if(!par){if(ecIsPar(l.arr))l.arr[l.i]=[target,np];else l.arr.splice(l.i+1,0,np)}
  else if(ecIsPar(target))target.push(np);else if(ecIsPar(l.arr))l.arr.push(np);else l.arr[l.i]=["parallel",target,np]}
 a.net=ecNorm(a.net);ui.ecsel=np.id;ui.ebup=false;ecRedraw()}
function ecRemovePart(q,R){const ui=R.ui,a=R.ans[R.i],sel=ui.ecsel&&ui.ecsel!=="@src"?ecFindLeaf(a.net,ui.ecsel):null;if(!sel)return;const l=ecLocNode(a.net,sel,null);if(l)l.arr.splice(l.i,1);a.net=ecNorm(a.net);ui.ecsel=null;ui.ebup=false;ecRedraw()}
function ecNetTxt(x){if(Array.isArray(x)){if(ecIsPar(x))return"("+x.slice(1).map(ecNetTxt).join(" ∥ ")+")";return x.map(ecNetTxt).join(" – ")}const a=EC_ADJ[x.t];return x.id+(a?" "+ecFmt(x[a[0]],a[1]):"")}
/* goals */
function ecGoalTxt(g){const nm=t=>t+"s";switch(g.k){case"count":return g.n+" "+g.t+(g.n===1?"":"s");
 case"topology":return "the "+g.of+"s in "+g.how;case"current":return g.of+" currents "+g.vals.map(v=>ecFmt(v,"A")).join(" and ");
 case"I":return"supply current "+ecFmt(g.v,"A");case"R":return"total resistance "+ecFmt(g.v,"Ω");
 case"none":return"just exploring";case"meter":return g.t==="ammeter"?(g.n||1)+" ammeter in series with a "+g.in:(g.n||1)+" voltmeter across a "+g.across}return""}
function ecGoals(q,net){const sp={src:q.ec.src,net},has=net.length>0,out=[];let S=null;if(has){try{S=ecSolve(sp)}catch(e){S=null}}
 const parts=ecLeaves(net);
 q.goals.forEach(g=>{let ok=false;const txt=ecGoalTxt(g);
  if(g.k==="count")ok=parts.filter(n=>n.t===g.t).length===g.n;
  else if(g.k==="topology"){const tg=parts.filter(n=>n.t===g.of);if(tg.length>=2){let best=0,any=false;(function w(x){if(!Array.isArray(x))return;if(ecIsPar(x)){const bc=x.slice(1).filter(b=>ecLeaves(b).some(n=>n.t===g.of)).length;best=Math.max(best,bc)}x.forEach(w)})(net);
    ok=g.how==="parallel"?best===tg.length:best<=1}}
  else if(g.k==="current"){if(S){const c=parts.filter(n=>n.t===g.of).map(n=>Math.abs(S.T.ids[n.id].I)).sort((a,b)=>b-a),e=g.vals.slice().sort((a,b)=>b-a);ok=c.length===e.length&&c.every((v,i)=>Math.abs(v-e[i])<=Math.max(Math.abs(e[i])*(g.tol||.02),1e-6))}}
  else if(g.k==="none"){ok=true}
  else if(g.k==="I"){ok=!!S&&!S.short&&Math.abs(S.I-g.v)<=Math.abs(g.v)*(g.tol||.02)}
  else if(g.k==="R"){ok=!!S&&!S.short&&Math.abs(S.Rt-g.v)<=Math.abs(g.v)*(g.tol||.02)}
  else if(g.k==="meter"){let n=0;const want=g.n||1,tp=g.in||g.across;(function w(x,par){if(!Array.isArray(x))return;const isP=ecIsPar(x);const kids=isP?x.slice(1):x;
    if(g.t==="ammeter"&&!isP){const hasA=kids.some(c=>!Array.isArray(c)&&c.t==="ammeter"),hasT=kids.some(c=>!Array.isArray(c)&&c.t===tp);if(hasA&&hasT)n+=kids.filter(c=>!Array.isArray(c)&&c.t==="ammeter").length}
    if(g.t==="voltmeter"&&isP){const hasV=kids.filter(c=>!Array.isArray(c)&&c.t==="voltmeter"),hasT=kids.some(c=>!Array.isArray(c)&&c.t===tp);if(hasT)n+=hasV.length}
    kids.forEach(c=>w(c,x))})(net);ok=n>=want}
  out.push({ok,txt})});return out}
function ecBuildUI(q,a,ch,R){const ui=R.ui||{},sel=ui.ecsel,bank=q.bank;let hl=[];if(sel&&sel!=="@src"){const lf=ecFindLeaf(a.net,sel);hl=[sel];if(ui.ebup&&lf){const g=ecGroupOf(a.net,lf);if(g)hl=ecLeaves(g).map(n=>n.id)}}else if(sel)hl=["@src"];
 const sp={src:q.ec.src,net:a.net},o={live:q.live!==false&&ecLiveOK(R),pick:!ch,hl};
 let h=a.net.length?ecCard(sp,o):ecCard({src:q.ec.src,net:[{t:"slot",id:""}]},{pick:false})+`<div class="note">The loop is empty. Add a part from the tray below.</div>`;
 const par=ui.ebm==="p",lf=sel&&sel!=="@src"?ecFindLeaf(a.net,sel):null,inGrp=lf&&ecGroupOf(a.net,lf);
 if(!ch){h+=`<div class="ecmode"><button type="button" class="lab${par?"":" sel"}" data-ebm="s">IN SERIES</button><button type="button" class="lab${par?" sel":""}" data-ebm="p">IN PARALLEL</button></div>`;
  h+=`<div class="note">${par?"New part goes across the selected part":"New part goes after the selected part"}</div>`;
  if(inGrp)h+=`<button type="button" class="lab ecup${ui.ebup?" sel":""}" data-ebup="1">${ui.ebup?"TARGET: WHOLE PARALLEL GROUP":"TARGET: SELECTED PART ONLY"}</button>`;
  h+=`<div class="tray ecbank">${bank.map((b,i)=>`<button type="button" class="lab" data-ebadd="${i}">${esc(b.label||ecBankTxt(b))}</button>`).join("")}</div>`;
  if(lf||sel==="@src"||true)h+=ecPanel(q,R);
  if(lf)h+=`<button type="button" class="lab ecrm" data-ebrm="1">REMOVE ${esc(sel)}</button>`}
 else{const g=ecGoals(q,a.net);h+=`<div class="card ecgl">${g.map(x=>`<div class="ecg ${x.ok?"ok":"bad"}"><i>${x.ok?"✓":"✗"}</i>${esc(x.txt)}</div>`).join("")}</div>`;if(ecScore(q,a)<1)h+=`<div class="gro">${esc(ecShowC(q))}</div>`}
 return ecWrap(h)}
function ecBankTxt(b){const a=EC_ADJ[b.t];const nm=b.t==="varres"?"variable resistor":b.t;return (a&&b[a[0]]!=null?ecFmt(b[a[0]],a[1])+" ":"")+nm}
/* events: v1.70 */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-ea],[data-eb],[data-ecst],[data-ecsw],[data-ebm],[data-ebup],[data-ebadd],[data-ebrm]");if(!t)return;const R=S.run,q=curQ();if(!R||!q||!q.ec)return;const d=t.dataset,bld=q.type==="acirc"&&q.mode==="build",re=()=>bld?ecRedraw():ecFigRe(q,R);
 if(d.ea!==undefined){R.ui.ecsel=R.ui.ecsel===d.ea?null:d.ea;re();return}
 if(!bld)return;if(R.checked)return;
 if(d.eb!==undefined){R.ui.ecsel=R.ui.ecsel===d.eb?d.eb:d.eb;R.ui.ebup=false;ecRedraw();return}
 if(d.ebm!==undefined){R.ui.ebm=d.ebm;ecRedraw();return}
 if(d.ebup!==undefined){R.ui.ebup=!R.ui.ebup;ecRedraw();return}
 if(d.ebadd!==undefined){ecAddPart(q,R,+d.ebadd);return}
 if(d.ebrm!==undefined){ecRemovePart(q,R);return}
 if(d.ecsw!==undefined){const n=ecFindLeaf(R.ans[R.i].net,d.ecsw);if(n){n.closed=!n.closed;ecRedraw()}return}
 if(d.ecst!==undefined){const id=R.ui.ecsel,inf=id&&ecInfo(q,R,id);if(inf&&ecSetVal(q,R,id,ecStep(inf.val,+d.ecst)))ecRedraw();return}});
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-ecst],[data-ecsw]");if(!t)return;const R=S.run,q=curQ();if(!R||!q||!q.ec||q.mode==="build"&&q.type==="acirc"||R.checked&&q.type==="acirc")return;const id=R.ui.ecsel;if(!id)return;
 if(t.dataset.ecst!==undefined){const inf=ecInfo(q,R,id);if(inf&&ecSetVal(q,R,id,ecStep(inf.val,+t.dataset.ecst)))ecFigRe(q,R)}});
document.addEventListener("change",e=>{const el=e.target;if(!el.dataset||el.dataset.ecvi===undefined)return;const R=S.run,q=curQ();if(!R||!q||!q.ec||R.checked&&q.type==="acirc")return;const id=el.dataset.ecvi,inf=ecInfo(q,R,id);if(!inf)return;
 const v=ecParse(el.value,inf.unit);if(isFinite(v)&&ecSetVal(q,R,id,v)){if(q.type==="acirc"&&q.mode==="build")ecRedraw();else ecFigRe(q,R)}else{el.value=ecFmt(inf.val,inf.unit)}});
/* ---------- lessons ---------- */
const _ecFig=lgFlowFig,_ecSnap=lgFlowSnap,_ecApply=lgFlowApply,_ecFCheck=lgFlowCheck;
lgFlowFig=function(f){let h=_ecFig(f);if(f.ec)h+=ecCard(f.ec,{live:f.ec.live!==false},"fl");if(f.ecc)h+=`<div class="card eccard" data-ecf="flc">${ecCurveSvg(f.ecc,{},{t:0})}</div>`;return h};
lgFlowSnap=function(prev,b,f){const o=_ecSnap(prev,b,f),p=prev&&prev.ec?prev.ec:{sw:{},hl:[],t:0,set:{}};o.ec={sw:Object.assign({},p.sw,b.esw||{}),hl:b.ehl!==undefined?b.ehl:p.hl,t:b.ect!==undefined?b.ect:p.t,set:Object.assign({},p.set,b.eset||{})};return o};
lgFlowApply=async function(s,animate,wait){await _ecApply(s,animate,wait);const e=s.lfig&&s.lfig.ec;if(!e)return;const w=document.querySelector('[data-ecf="fl"]'),c=document.querySelector('[data-ecf="flc"]');
 const f=window.__ecFlow;if(w&&w.dataset.spec){const sp=JSON.parse(w.dataset.spec);w.innerHTML=ecSvg(sp,{live:sp.live!==false,hl:e.hl,ov:{sw:e.sw,set:e.set}})}
 if(c&&c.dataset.spec){c.innerHTML=ecCurveSvg(JSON.parse(c.dataset.spec),{},{t:e.t})}};
lgFlowFig=(function(prev){return function(f){let h=prev(f);if(f.ec)h=h.replace('data-ecf="fl"','data-ecf="fl" data-spec="'+esc(JSON.stringify(f.ec))+'"');if(f.ecc)h=h.replace('data-ecf="flc"','data-ecf="flc" data-spec="'+esc(JSON.stringify(f.ecc))+'"');return h}})(lgFlowFig);
lgFlowCheck=function(f){const e=_ecFCheck(f);if(e)return e;if(f.ec){const x=ecSpecCheck(f.ec,"flow.ec");if(x)return x}if(f.ecc&&!(f.ecc.kind&&f.ecc.v&&f.ecc.r))return"flow.ecc needs kind, v, r and c or l";return null};
