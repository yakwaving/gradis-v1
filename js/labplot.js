/* v1.73 Graph builder lab: type functions of x (with sliders for a, b, c, d, k, m), plot points, trace, find key points, zoom and pan. Nothing saved. */
const GP={W:620,H:420,COL:["#4f7cff","#e94f37","#2fbfa5","#f0a500","#8a5cf6"],FN:["sin","cos","tan","asin","acos","atan","ln","log","sqrt","abs","exp","pi","e","floor","ceil","sinh","cosh","tanh"],PAR:"abcdkm",
 OEX:[["y′ = x − y",1,"x-y",[[0,1]]],["y′ = y",1,"y",[[0,1]]],["y′ = −2y",1,"-2y",[[0,3]]],["y′ = sin(x)",1,"sin(x)",[[0,0]]],["y″ = −y",2,"-y",[[0,1]]],["y″ = −0.3y′ − y",2,"-0.3y'-y",[[0,2]]]],
 EX:[["2x + 1","2x+1"],["x² − 3","x^2-3"],["sin(x)","sin(x)"],["mx + c","mx+c"],["ax² + bx + c","ax^2+bx+c"],["1 / x","1/x"],["eˣ","e^x"],["|x|","abs(x)"]]};
let gp=null;
const gpMk=t=>({s:t||"",d1:false,d2:false,cu:false,ar:false,a:0,b:2});
function gpNew(){return{f:[Object.assign(gpMk("x^2-3"),{d1:true})],fi:0,p:[],pv:{},v:{x0:-8,x1:8,y0:-5.4,y1:5.4},tool:"trace",kp:true,cur:null,msg:"",ode:{on:false,ord:1,s:"x-y",st:[],field:true,dp:false,v0:0}}}
function gpPre(s){s=String(s||"").replace(/^\s*y(″|′|'|'')*\s*=/i,"").replace(/y(′|')/g,"p").replace(/\s+/g,"").replace(/²/g,"^2").replace(/³/g,"^3").replace(/π/g,"pi").replace(/[×·]/g,"*").replace(/−/g,"-");
 s=s.replace(/[A-Za-z]+/g,(w,off,str)=>{const lw=w.toLowerCase();if(GP.FN.includes(lw))return lw;let r=w.split("").join("*");if(str[off+w.length]==="(")r+="*";return r});
 return s.replace(/(\d|\))(?=[A-Za-z(])/g,"$1*")}
function gpPars(s){const m=gpPre(s).match(/[a-z]+/g)||[];return m.filter(w=>w.length===1&&GP.PAR.includes(w))}
function gpAllPars(){const set=new Set();gp.f.forEach(f=>gpPars(f.s).forEach(p=>set.add(p)));if(gp.ode.on)gpPars(gp.ode.s).forEach(p=>set.add(p));return[...set].sort()}
function gpComp(f){const src=gpPre(f.s);if(f._s!==f.s){f._s=f.s;f._f=src?plCompile(src):null}return f._f}
function gpVal(f,x){const c=gpComp(f);if(!c)return NaN;try{const y=c(Object.assign({},gp.pv,{x}));return isFinite(y)?y:NaN}catch(_){return NaN}}
const gpD1=(f,x)=>{const h=1e-5*Math.max(1,Math.abs(x));return(gpVal(f,x+h)-gpVal(f,x-h))/(2*h)};
const gpD2=(f,x)=>{const h=1e-3*Math.max(1,Math.abs(x));return(gpVal(f,x+h)-2*gpVal(f,x)+gpVal(f,x-h))/(h*h)};
function gpSimp(g,a,b,n){n=n||400;if(a===b)return 0;const h=(b-a)/n;let t=0,ok=true;let pv=null;for(let i=0;i<=n;i++){const v=g(a+i*h);if(!isFinite(v)||Math.abs(v)>1e6||(pv!==null&&pv*v<0&&Math.min(Math.abs(pv),Math.abs(v))>3&&Math.abs(v-pv)>20)){ok=false;break}pv=v;t+=v*(i===0||i===n?1:i%2?4:2)}return ok?t*h/3:NaN}
function gpCumFn(f){const{x0,x1}=gp.v,N=640,xs=[],G=[];let acc=0,z=gpSimp(x=>gpVal(f,x),0,x0,200);if(!isFinite(z))z=0;let prev=null;
 for(let k=0;k<=N;k++){const x=x0+(x1-x0)*k/N,y=gpVal(f,x);if(prev!==null&&isFinite(y)&&isFinite(prev.y))acc+=(prev.y+y)/2*(x-prev.x);prev={x,y};xs.push(x);G.push(isFinite(y)?acc+z:NaN)}
 return x=>{const k=Math.round((x-x0)/(x1-x0)*N);return G[Math.max(0,Math.min(N,k))]}}
function gpOdeF(x,y,p){const c=gpComp(gp.ode);if(!c)return NaN;try{const v=c(Object.assign({},gp.pv,{x,y,p}));return isFinite(v)?v:NaN}catch(_){return NaN}}
function gpOde(st){const O=gp.ode,{x0,x1}=gp.v,h=(x1-x0)/800;
 const run=dir=>{let x=st.x0,y=st.y0,p=O.ord===2?(st.v0||0):0;const out=[],step=h*dir,n=Math.ceil(Math.abs((dir>0?x1:x0)-st.x0)/h)+1;
  for(let i=0;i<n;i++){out.push([x,y,p]);
   if(O.ord===1){const f=(X,Y)=>gpOdeF(X,Y,0),k1=f(x,y),k2=f(x+step/2,y+step/2*k1),k3=f(x+step/2,y+step/2*k2),k4=f(x+step,y+step*k3);y+=step*(k1+2*k2+2*k3+k4)/6}
   else{const f=(X,Y,P)=>[P,gpOdeF(X,Y,P)],a=f(x,y,p),b=f(x+step/2,y+step/2*a[0],p+step/2*a[1]),c=f(x+step/2,y+step/2*b[0],p+step/2*b[1]),d=f(x+step,y+step*c[0],p+step*c[1]);y+=step*(a[0]+2*b[0]+2*c[0]+d[0])/6;p+=step*(a[1]+2*b[1]+2*c[1]+d[1])/6}
   x+=step;if(!isFinite(y)||!isFinite(p)||Math.abs(y)>1e5)break}
  return out};
 return run(-1).reverse().concat(run(1).slice(1))}
function gpSolAt(pts,x){if(!pts||!pts.length||x<pts[0][0]||x>pts[pts.length-1][0])return NaN;let b=0,bd=1e9;for(let i=0;i<pts.length;i++){const d=Math.abs(pts[i][0]-x);if(d<bd){bd=d;b=i}}return pts[b][1]}
const gpX=x=>(x-gp.v.x0)/(gp.v.x1-gp.v.x0)*GP.W,gpY=y=>GP.H-(y-gp.v.y0)/(gp.v.y1-gp.v.y0)*GP.H;
const gpFmt=v=>{const r=Math.round(v*1000)/1000;return String(Object.is(r,-0)?0:r)};
function gpRoots(g,x0,x1){const out=[],n=900;let px=x0,pv=g(x0);for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,v=g(x);if(isFinite(pv)&&isFinite(v)&&pv*v<0&&Math.abs(pv-v)<(gp.v.y1-gp.v.y0)*3){let a=px,b=x;for(let k=0;k<40;k++){const m=(a+b)/2,vm=g(m);if(g(a)*vm<=0)b=m;else a=m}out.push((a+b)/2)}else if(isFinite(v)&&v===0)out.push(x);px=x;pv=v}return out}
function gpKeyPts(){const pts=[],F=gp.f.filter(f=>gpComp(f)),{x0,x1}=gp.v;
 F.forEach((f,i)=>{gpRoots(x=>gpVal(f,x),x0,x1).forEach(x=>pts.push({x,y:0,t:"f"+(gp.f.indexOf(f)+1)+" meets the x-axis",c:i}));const y=gpVal(f,0);if(isFinite(y)&&0>=x0&&0<=x1)pts.push({x:0,y,t:"f"+(gp.f.indexOf(f)+1)+" meets the y-axis",c:i})});
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)gpRoots(x=>gpVal(F[i],x)-gpVal(F[j],x),x0,x1).forEach(x=>pts.push({x,y:gpVal(F[i],x),t:"f"+(gp.f.indexOf(F[i])+1)+" meets f"+(gp.f.indexOf(F[j])+1),c:i}));
 const seen={};return pts.filter(p=>{const k=gpFmt(p.x)+"|"+gpFmt(p.y);if(seen[k])return false;seen[k]=1;return true}).slice(0,14)}
function gpPaint(){const sv=$("gps");if(!sv)return;const{x0,x1,y0,y1}=gp.v,W=GP.W,H=GP.H;let s="";
 const sx=plNice(x1-x0,9),sy=plNice(y1-y0,6);
 for(let x=Math.ceil(x0/sx)*sx;x<=x1;x+=sx){const X=gpX(x);s+=`<line x1="${X}" y1="0" x2="${X}" y2="${H}" stroke="#dbe4fb" stroke-width="1"/>`;if(Math.abs(x)>1e-9)s+=`<text x="${X}" y="${Math.min(H-4,Math.max(12,gpY(0)+14))}" text-anchor="middle" font-size="11" fill="#6e7fb0" font-family="DM Sans,sans-serif">${gpFmt(x)}</text>`}
 for(let y=Math.ceil(y0/sy)*sy;y<=y1;y+=sy){const Y=gpY(y);s+=`<line x1="0" y1="${Y}" x2="${W}" y2="${Y}" stroke="#dbe4fb" stroke-width="1"/>`;if(Math.abs(y)>1e-9)s+=`<text x="${Math.min(W-14,Math.max(4,gpX(0)+5))}" y="${Y-3}" font-size="11" fill="#6e7fb0" font-family="DM Sans,sans-serif">${gpFmt(y)}</text>`}
 s+=`<line x1="0" y1="${gpY(0)}" x2="${W}" y2="${gpY(0)}" stroke="#1b2a5c" stroke-width="2"/><line x1="${gpX(0)}" y1="0" x2="${gpX(0)}" y2="${H}" stroke="#1b2a5c" stroke-width="2"/><text x="${W-6}" y="${Math.max(12,Math.min(H-20,gpY(0)-6))}" text-anchor="end" font-size="14" font-weight="800" fill="#1b2a5c">x</text><text x="${gpX(0)+8}" y="14" font-size="14" font-weight="800" fill="#1b2a5c">y</text>`;
 const path=(g,col,w,dash)=>{let d="",pen=false,py=null;for(let k=0;k<=640;k++){const x=x0+(x1-x0)*k/640,y=g(x);if(!isFinite(y)){pen=false;py=null;continue}const Y=gpY(y);if(py!==null&&Math.abs(Y-py)>H*1.5)pen=false;d+=(pen?"L":"M")+gpX(x).toFixed(1)+" "+Math.max(-2000,Math.min(2000,Y)).toFixed(1);pen=true;py=Y}return`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:""}/>`};
 gp.f.forEach((f,i)=>{if(!gpComp(f))return;const col=GP.COL[i%5];
  if(f.ar){const a=Math.min(f.a,f.b),b=Math.max(f.a,f.b);let d=`M${gpX(a)} ${gpY(0)}`;for(let k=0;k<=160;k++){const x=a+(b-a)*k/160,y=gpVal(f,x);if(isFinite(y))d+=`L${gpX(x).toFixed(1)} ${Math.max(-2000,Math.min(2000,gpY(y))).toFixed(1)}`}d+=`L${gpX(b)} ${gpY(0)}Z`;s+=`<path d="${d}" fill="${col}" fill-opacity=".22" stroke="none"/>`}
  s+=path(x=>gpVal(f,x),col,3.5);
  if(f.d1)s+=path(x=>gpD1(f,x),col,2.5,"8 5");if(f.d2)s+=path(x=>gpD2(f,x),col,2.5,"2 5");if(f.cu){const F=gpCumFn(f);s+=path(F,col,2.5,"14 4 2 4")}
  if(f.ar){[f.a,f.b].forEach((v,j)=>{s+=`<path d="M${gpX(v)} ${gpY(0)}l-8 14h16z" fill="${col}" stroke="#fff" stroke-width="1.5"/><text x="${gpX(v)}" y="${gpY(0)+30}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}" font-family="DM Sans,sans-serif">${j?"b":"a"}</text>`})}});
 gp._sol=[];if(gp.ode.on&&gpComp(gp.ode)){const O=gp.ode;
  if(O.ord===1&&O.field){const nx=24,ny=15,k=(H/(y1-y0))/(W/(x1-x0));for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=x0+(i+.5)*(x1-x0)/nx,y=y0+(j+.5)*(y1-y0)/ny,m=gpOdeF(x,y,0);if(!isFinite(m))continue;const n=Math.hypot(1,m*k),ux=1/n*10,uy=-m*k/n*10,cx=gpX(x),cy=gpY(y);s+=`<line x1="${cx-ux}" y1="${cy-uy}" x2="${cx+ux}" y2="${cy+uy}" stroke="#9fb0e0" stroke-width="2" stroke-linecap="round"/>`}}
  O.st.forEach((st,j)=>{const pts=gpOde(st),col=GP.COL[(j+3)%5];gp._sol.push(pts);let d="",pen=false;pts.forEach(q=>{const Y=gpY(q[1]);d+=(pen?"L":"M")+gpX(q[0]).toFixed(1)+" "+Math.max(-2000,Math.min(2000,Y)).toFixed(1);pen=true});s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linejoin="round"/>`;
   if(O.ord===2&&O.dp){let e="";pen=false;pts.forEach(q=>{e+=(pen?"L":"M")+gpX(q[0]).toFixed(1)+" "+Math.max(-2000,Math.min(2000,gpY(q[2]))).toFixed(1);pen=true});s+=`<path d="${e}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="8 5"/>`}
   s+=`<circle cx="${gpX(st.x0)}" cy="${gpY(st.y0)}" r="6.5" fill="${col}" stroke="#fff" stroke-width="2.5"/>`})}
 gp.p.forEach(p=>{s+=`<circle cx="${gpX(p.x)}" cy="${gpY(p.y)}" r="6" fill="#1b2a5c"/><text x="${gpX(p.x)+9}" y="${gpY(p.y)-8}" font-size="13" font-weight="800" fill="#1b2a5c" font-family="DM Sans,sans-serif">(${gpFmt(p.x)}, ${gpFmt(p.y)})</text>`});
 let kp=[];if(gp.kp){kp=gpKeyPts();kp.forEach(p=>{s+=`<circle cx="${gpX(p.x)}" cy="${gpY(p.y)}" r="5.5" fill="#fff" stroke="${GP.COL[p.c%5]}" stroke-width="3"/>`})}
 if(gp.cur!=null&&gp.tool==="trace"){const X=gpX(gp.cur);s+=`<line x1="${X}" y1="0" x2="${X}" y2="${H}" stroke="#1b2a5c" stroke-width="1.5" stroke-dasharray="5 4"/>`;gp.f.forEach((f,i)=>{const y=gpVal(f,gp.cur);if(!isNaN(y)&&f.d1){const m=gpD1(f,gp.cur),dx=(x1-x0)/7;if(isFinite(m))s+=`<line x1="${gpX(gp.cur-dx)}" y1="${gpY(y-m*dx)}" x2="${gpX(gp.cur+dx)}" y2="${gpY(y+m*dx)}" stroke="${GP.COL[i%5]}" stroke-width="2" opacity=".8"/>`}if(!isNaN(y))s+=`<circle cx="${X}" cy="${gpY(y)}" r="6" fill="${GP.COL[i%5]}" stroke="#fff" stroke-width="2"/>`})}
 sv.innerHTML=s;
 const r=$("gpr");if(r){let t="";if(gp.msg)t=`<span class="vbe">${esc(gp.msg)}</span>`;else if(gp.cur!=null&&gp.tool==="trace")t="x = <b>"+gpFmt(gp.cur)+"</b>"+gp.f.map((f,i)=>{const y=gpVal(f,gp.cur);if(isNaN(y))return"";let t=` · <span style="color:${GP.COL[i%5]}">f${i+1}</span> = <b>${gpFmt(y)}</b>`;if(f.d1)t+=` (slope <b>${gpFmt(gpD1(f,gp.cur))}</b>)`;if(f.d2)t+=` (f″ <b>${gpFmt(gpD2(f,gp.cur))}</b>)`;if(f.cu)t+=` (∫₀ˣ <b>${gpFmt(gpCumFn(f)(gp.cur))}</b>)`;return t}).join("")+(gp.ode.on?gp._sol.map((pts,j)=>{const y=gpSolAt(pts,gp.cur);return isNaN(y)?"":` · <span style="color:${GP.COL[(j+3)%5]}">y${j+1}</span> = <b>${gpFmt(y)}</b>`}).join(""):"");else t=({trace:"Touch or drag over the graph to read values.",start:"Tap to set where a solution starts. Tap a start point to remove it.",point:"Tap to place a point. Tap a point to remove it.",pan:"Drag the graph to move it."})[gp.tool];r.innerHTML=t}
 const ar=gp.f.map((f,i)=>{if(!f.ar||!gpComp(f))return"";const a=Math.min(f.a,f.b),b=Math.max(f.a,f.b),v=gpSimp(x=>gpVal(f,x),a,b),u=gpSimp(x=>Math.abs(gpVal(f,x)),a,b);return`<div class="gkp"><i style="background:${GP.COL[i%5]}"></i><span>∫ f${i+1} from ${gpFmt(a)} to ${gpFmt(b)} = <b>${isNaN(v)?"undefined (the curve breaks between a and b)":gpFmt(v)}</b></span><small>${isNaN(u)?"":"area "+gpFmt(u)}</small></div>`}).join("");
 const k=$("gpk");if(k)k.innerHTML=ar+(gp.kp&&kp.length?`<div class="vbh">KEY POINTS</div>${kp.map(p=>`<div class="gkp"><i style="background:${GP.COL[p.c%5]}"></i><span>(${gpFmt(p.x)}, ${gpFmt(p.y)})</span><small>${esc(p.t)}</small></div>`).join("")}`:"")}
function gpSliders(){const ps=gpAllPars();return ps.length?`<div class="vbh">SLIDERS</div>`+ps.map(p=>{if(gp.pv[p]==null)gp.pv[p]=1;return`<label class="gsl"><span>${p} = <b data-gv="${p}">${gpFmt(gp.pv[p])}</b></span><input type="range" min="-5" max="5" step="0.1" value="${gp.pv[p]}" data-gp="${p}"></label>`}).join(""):""}
function gpOdeUI(){const O=gp.ode;let h=`<div class="vbh">DIFFERENTIAL EQUATION</div><button class="btn w vbtl${O.on?" on":""}" data-gx="odeon"><span>y′</span>Equation ${O.on?"ON":"OFF"}</button>`;if(!O.on)return h;
 h+=`<div class="gch" style="margin-left:0"><button class="btn gc${O.ord===1?" on":""}" data-gx="ord" data-o="1">1st order</button><button class="btn gc${O.ord===2?" on":""}" data-gx="ord" data-o="2">2nd order</button>${O.ord===1?`<button class="btn gc${O.field?" on":""}" data-gx="fld">slope field</button>`:`<button class="btn gc${O.dp?" on":""}" data-gx="dp">show y′</button>`}</div>
 <div class="gfr" style="margin-top:8px"><span style="width:auto;white-space:nowrap">y${O.ord===1?"′":"″"} =</span><input class="vbi gfi" data-gf="ode" value="${esc(O.s)}" placeholder="e.g. x − y" autocomplete="off" spellcheck="false"></div>`;
 if(O.ord===2)h+=`<label class="gab" style="margin:6px 0">start slope y′ = <input class="gnum" type="number" step="0.1" data-go="v0" value="${O.v0}"></label>`;
 h+=`<div class="gab" style="margin:6px 0">${O.st.length?O.st.map((q,j)=>`<span class="gst" style="border-color:${GP.COL[(j+3)%5]}">y(${gpFmt(q.x0)}) = ${gpFmt(q.y0)}${O.ord===2?", y′ = "+gpFmt(q.v0||0):""}<button data-gx="rmst" data-i="${j}">✕</button></span>`).join(""):"Use the Start point tool, then tap the graph."}</div><div class="gex">${GP.OEX.map(([t],i)=>`<button class="btn" data-gx="oex" data-i="${i}">${esc(t)}</button>`).join("")}</div>`;return h}
function gpRows(){const ch=(k,t,f,i)=>`<button class="btn gc${f[k]?" on":""}" data-gx="${k}" data-i="${i}">${t}</button>`;
 return gp.f.map((f,i)=>`<div class="gfw"><div class="gfr"><i style="background:${GP.COL[i%5]}"></i><span>f${i+1}</span><input class="vbi gfi" data-gf="${i}" value="${esc(f.s)}" placeholder="e.g. 2x+1" autocomplete="off" spellcheck="false"><button class="btn gfx" data-gx="rm" data-i="${i}">✕</button></div>
 <div class="gch">${ch("d1","f′",f,i)}${ch("d2","f″",f,i)}${ch("cu","∫f",f,i)}${ch("ar","area",f,i)}${f.ar?`<span class="gab">from <input class="gnum" type="number" step="0.1" data-gb="a|${i}" value="${gpFmt(f.a)}"> to <input class="gnum" type="number" step="0.1" data-gb="b|${i}" value="${gpFmt(f.b)}"></span>`:""}</div></div>`).join("")}
SCR.labp=()=>{if(!gp)gp=gpNew();setTimeout(gpMount,0);const T=[["trace","◎","Trace"],["point","●","Points"],["pan","✥","Pan"],...(gp.ode.on?[["start","⟲","Start point"]]:[])];
 return `<div class="scr"><div class="ph"><h2>Graph builder</h2></div><div class="body"><div class="vbw gpw"><div class="vbm"><div class="gpst"><div class="vbcv gpcv"><svg id="gps" viewBox="0 0 ${GP.W} ${GP.H}"></svg></div><div class="vbr card" id="gpr"></div></div><div class="card gpkc" id="gpk"></div></div>
 <div class="vbb card"><div class="vbh">FUNCTIONS  y =</div><div id="gpf">${gpRows()}</div><div class="gkb">${["x","y","y′","^","√","π","e","sin","cos","tan","ln","abs","(",")","/","+","−","×"].map(k=>`<button class="btn gkk" data-gx="ins" data-t="${k==="√"?"sqrt(":["sin","cos","tan","ln","abs"].includes(k)?k+"(":k==="×"?"*":k==="−"?"-":k}">${k}</button>`).join("")}</div><button class="btn w vbadd" data-gx="add">+ ADD A FUNCTION</button><div id="gpsl">${gpSliders()}</div>${gpOdeUI()}
 <div class="vbh">TOOLS</div>${T.map(([k,i,t])=>`<button class="btn w vbtl${gp.tool===k?" on":""}" data-gx="tool" data-k="${k}"><span>${i}</span>${t}</button>`).join("")}<button class="btn w vbtl${gp.kp?" on":""}" data-gx="kp"><span>✦</span>Key points ${gp.kp?"ON":"OFF"}</button>
 <div class="gzr"><button class="btn" data-gx="zi">＋</button><button class="btn" data-gx="zo">－</button><button class="btn" data-gx="zr">RESET VIEW</button></div>
 <div class="vbh">EXAMPLES</div><div class="gex">${GP.EX.map(([t,s])=>`<button class="btn" data-gx="ex" data-s="${esc(s)}">${esc(t)}</button>`).join("")}</div>
 <button class="btn w" data-gx="clr">CLEAR POINTS</button><button class="btn w" data-gx="back">‹ ALL LABS</button></div></div></div></div>`}
function gpMount(){const sv=$("gps");if(!sv)return;gpPaint();
 const pt=e=>{const r=sv.getBoundingClientRect(),px=(e.clientX-r.left)*GP.W/r.width,py=(e.clientY-r.top)*GP.H/r.height;return{px,py,x:gp.v.x0+px/GP.W*(gp.v.x1-gp.v.x0),y:gp.v.y0+(GP.H-py)/GP.H*(gp.v.y1-gp.v.y0)}};
 let pan=null;
 let hd=null;
 sv.addEventListener("pointerdown",e=>{const p=pt(e);gp.msg="";
  for(let i=0;i<gp.f.length&&!hd;i++){const f=gp.f[i];if(!f.ar)continue;["a","b"].forEach(w=>{if(!hd&&Math.hypot(gpX(f[w])-p.px,gpY(0)+6-p.py)<16)hd={f,w}})}
  if(hd){sv.setPointerCapture(e.pointerId);return}if(gp.tool==="start"&&gp.ode.on){const O=gp.ode,i=O.st.findIndex(q=>Math.hypot(gpX(q.x0)-p.px,gpY(q.y0)-p.py)<14);if(i>=0)O.st.splice(i,1);else if(O.st.length<6){const sx=plNice(gp.v.x1-gp.v.x0,9)/4,sy=plNice(gp.v.y1-gp.v.y0,6)/4;O.st.push({x0:Math.round(p.x/sx)*sx,y0:Math.round(p.y/sy)*sy,v0:O.v0})}else gp.msg="Six start points is the maximum.";gpRefresh();return}
  if(gp.tool==="point"){const sx=plNice(gp.v.x1-gp.v.x0,9)/2,sy=plNice(gp.v.y1-gp.v.y0,6)/2,i=gp.p.findIndex(q=>Math.hypot(gpX(q.x)-p.px,gpY(q.y)-p.py)<14);if(i>=0)gp.p.splice(i,1);else gp.p.push({x:Math.round(p.x/sx)*sx,y:Math.round(p.y/sy)*sy});gpPaint()}
  else if(gp.tool==="pan"){pan={px:p.px,py:p.py,v:Object.assign({},gp.v)};sv.setPointerCapture(e.pointerId)}else{gp.cur=p.x;sv.setPointerCapture(e.pointerId);gpPaint()}});
 sv.addEventListener("pointermove",e=>{const p=pt(e);if(hd){hd.f[hd.w]=Math.round(p.x*20)/20;gpPaint();const n=document.querySelector(`[data-gb="${hd.w}|${gp.f.indexOf(hd.f)}"]`);if(n)n.value=gpFmt(hd.f[hd.w]);return}if(pan){const dx=(p.px-pan.px)/GP.W*(pan.v.x1-pan.v.x0),dy=(p.py-pan.py)/GP.H*(pan.v.y1-pan.v.y0);gp.v={x0:pan.v.x0-dx,x1:pan.v.x1-dx,y0:pan.v.y0+dy,y1:pan.v.y1+dy};gpPaint()}else if(gp.tool==="trace"&&(e.buttons||e.pointerType==="mouse")){gp.cur=p.x;gpPaint()}});
 const up=()=>{pan=null;hd=null};sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up);sv.addEventListener("pointerleave",()=>{if(gp.tool==="trace"){gp.cur=null;gpPaint()}});
 sv.addEventListener("wheel",e=>{e.preventDefault();gpZoom(e.deltaY<0?.8:1.25,pt(e))},{passive:false})}
function gpZoom(k,p){const v=gp.v,cx=p?p.x:(v.x0+v.x1)/2,cy=p?p.y:(v.y0+v.y1)/2;gp.v={x0:cx-(cx-v.x0)*k,x1:cx+(v.x1-cx)*k,y0:cy-(cy-v.y0)*k,y1:cy+(v.y1-cy)*k};gpPaint()}
function gpRefresh(){const A=$("app"),b=document.querySelector(".body"),sc=b?b.scrollTop:0;A.innerHTML=SCR.labp();bind&&bind();const nb=document.querySelector(".body");if(nb)nb.scrollTop=sc;sbarSync&&sbarSync()}
function gpOpen(){gp=gpNew();S.tab="labs";scr("labp")}
document.addEventListener("focusin",e=>{const el=e.target;if(gp&&el.dataset&&el.dataset.gf!=null)gp.fi=el.dataset.gf==="ode"?"ode":+el.dataset.gf});
function gpSet(i,v){if(i==="ode")gp.ode.s=v;else gp.f[i].s=v;gp.msg="";const sl=$("gpsl"),sk=gpAllPars().join();if(sl&&gp.sk!==sk){gp.sk=sk;sl.innerHTML=gpSliders()}gpPaint()}
document.addEventListener("input",e=>{const el=e.target;if(!gp||!el.dataset)return;
 if(el.dataset.gb){const[w,i]=el.dataset.gb.split("|"),v=parseFloat(el.value);if(isFinite(v)){gp.f[+i][w]=v;gpPaint()}return}
 if(el.dataset.gf!=null)gpSet(el.dataset.gf==="ode"?"ode":+el.dataset.gf,el.value);else if(el.dataset.go){const v=parseFloat(el.value);if(isFinite(v)){gp.ode.v0=v;gpPaint()}}
 else if(el.dataset.gp){gp.pv[el.dataset.gp]=+el.value;const b=document.querySelector(`[data-gv="${el.dataset.gp}"]`);if(b)b.textContent=gpFmt(+el.value);gpPaint()}});
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-gx]");if(!t||!gp)return;const a=t.dataset.gx;
 if(a==="back"){scr("labs");return}
 if(["d1","d2","cu","ar"].includes(a)){const f=gp.f[+t.dataset.i];f[a]=!f[a];if(a==="ar"&&f.ar){f.a=Math.max(gp.v.x0,Math.min(f.a,gp.v.x1));f.b=f.b===f.a?f.a+2:f.b}gpRefresh();return}
 if(a==="ins"){const i=gp.fi==="ode"&&gp.ode.on?"ode":Math.min(+gp.fi||0,gp.f.length-1),inp=document.querySelector(`[data-gf="${i}"]`);if(!inp)return;const p=inp.selectionStart==null?inp.value.length:inp.selectionStart,q=inp.selectionEnd==null?p:inp.selectionEnd,v=inp.value.slice(0,p)+t.dataset.t+inp.value.slice(q);inp.value=v;gpSet(i,v);inp.focus();const c=p+t.dataset.t.length;inp.setSelectionRange(c,c);return}
 if(a==="odeon"){gp.ode.on=!gp.ode.on;if(gp.ode.on&&!gp.ode.st.length)gp.ode.st.push({x0:0,y0:1,v0:0});if(!gp.ode.on&&gp.tool==="start")gp.tool="trace";gpRefresh();return}
 if(a==="ord"){gp.ode.ord=+t.dataset.o;gpRefresh();return}
 if(a==="fld"){gp.ode.field=!gp.ode.field;gpRefresh();return}if(a==="dp"){gp.ode.dp=!gp.ode.dp;gpRefresh();return}
 if(a==="rmst"){gp.ode.st.splice(+t.dataset.i,1);gpRefresh();return}
 if(a==="oex"){const e=GP.OEX[+t.dataset.i];gp.ode.ord=e[1];gp.ode.s=e[2];gp.ode.st=e[3].map(q=>({x0:q[0],y0:q[1],v0:0}));gp.ode.on=true;gpRefresh();return}
 if(a==="add"){if(gp.f.length>=5){gp.msg="Five functions is the maximum.";gpPaint();return}gp.f.push(gpMk(""));gpRefresh();const i=document.querySelector(`[data-gf="${gp.f.length-1}"]`);if(i)i.focus();return}
 if(a==="rm"){gp.f.splice(+t.dataset.i,1);gpRefresh();return}
 if(a==="ex"){if(gp.f.length===1&&!gp.f[0].s.trim())gp.f[0].s=t.dataset.s;else if(gp.f.length<5)gp.f.push(gpMk(t.dataset.s));else gp.f[gp.f.length-1].s=t.dataset.s;gpRefresh();return}
 if(a==="tool"){gp.tool=t.dataset.k;gp.cur=null;gp.msg="";gpRefresh();return}
 if(a==="kp"){gp.kp=!gp.kp;gpRefresh();return}
 if(a==="zi"){gpZoom(.8);return}if(a==="zo"){gpZoom(1.25);return}
 if(a==="zr"){gp.v={x0:-8,x1:8,y0:-5.4,y1:5.4};gpPaint();return}
 if(a==="clr"){gp.p=[];gpPaint();return}});
