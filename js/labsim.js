/* v1.84 Mechanics builder lab (laptops): free-form 2D physics sandbox. Balls, ramps, springs, strings, anchors; gravity, drag, bounce; live graphs. */
const SM={W:620,H:420,K:50,GY:400,COL:["#4f7cff","#e94f37","#2fbfa5","#f0a500","#8a5cf6"],Q:{y:["Height","m"],x:["Distance x","m"],sp:["Speed","m/s"],ke:["Kinetic energy","J"],pe:["Potential energy","J"],e:["Total energy","J"]}};
let sm=null;
function smNew(){return{b:[],s:[],sp:[],st:[],an:[],env:{g:9.8,drag:0,e:.7,mu:.3,walls:true},run:false,t:0,tool:"sel",sel:null,from:null,cur:null,spd:1,show:{v:true,a:false,tr:true},q:"y",hist:{},init:null,msg:"",n:0,drag:null,open:{env:true,sel:true,gr:true,ex:false}}}
const smId=p=>{let i=1;const all=[...sm.b,...sm.s,...sm.sp,...sm.st,...sm.an].map(q=>q.id);while(all.includes(p+i))i++;return p+i};
const smBall=(x,y,vx,vy,m)=>{const b={id:smId("b"),x,y,vx:vx||0,vy:vy||0,m:m||1,r:15,ax:0,ay:0,tr:[]};b.ci=sm.b.length%5;sm.b.push(b);return b};
const smE=e=>e.t==="b"?sm.b.find(q=>q.id===e.id):sm.an.find(q=>q.id===e.id);
const smDist=(e,f)=>{const A=smE(e),B=smE(f);return Math.hypot(A.x-B.x,A.y-B.y)/SM.K};
const smV=(b,sp,ang)=>{b.vx=sp*Math.cos(ang*Math.PI/180)*SM.K;b.vy=-sp*Math.sin(ang*Math.PI/180)*SM.K};
SM.EX=[["Projectile",()=>{const b=smBall(60,380,0,0,1);smV(b,10,50);sm.env.g=9.8;sm.env.e=.6}],
 ["Bouncing ball",()=>{smBall(300,60,0,0,1);sm.env.e=.75}],
 ["Ball on a ramp",()=>{sm.s.push({id:"r1",x1:60,y1:200,x2:420,y2:380,mu:.1});smBall(100,170,0,0,1);sm.env.e=.3}],
 ["Spring and mass",()=>{sm.an.push({id:"a1",x:300,y:40});const b=smBall(300,200,0,0,1);sm.sp.push({id:"sp1",k:15,L0:2,a:{t:"a",id:"a1"},b:{t:"b",id:b.id}});sm.env.drag=.05}],
 ["Pendulum",()=>{sm.an.push({id:"a1",x:300,y:60});const b=smBall(180,200,0,0,1);sm.st.push({id:"st1",L:smDist({t:"a",id:"a1"},{t:"b",id:b.id}),a:{t:"a",id:"a1"},b:{t:"b",id:b.id}})}],
 ["Collision",()=>{const a=smBall(120,385,0,0,2);a.vx=6*SM.K;const b=smBall(400,385,0,0,1);b.vx=0;sm.env.e=1;sm.env.mu=0}]];
/* physics */
function smStep(dt){const K=SM.K,E=sm.env,n=Math.max(1,Math.ceil(dt/.002)),h=dt/n;
 for(let k=0;k<n;k++){const ax={},ay={};sm.b.forEach(b=>{ax[b.id]=-E.drag*b.vx;ay[b.id]=E.g*K-E.drag*b.vy});
  sm.sp.forEach(q=>{const A=smE(q.a),B=smE(q.b);if(!A||!B)return;const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1e-6,nx=dx/L,ny=dy/L,F=q.k*(L/K-q.L0)*K;if(A.m){ax[A.id]+=nx*F/A.m;ay[A.id]+=ny*F/A.m}if(B.m){ax[B.id]-=nx*F/B.m;ay[B.id]-=ny*F/B.m}});
  sm.b.forEach(b=>{b.ax=ax[b.id];b.ay=ay[b.id];b.vx+=b.ax*h;b.vy+=b.ay*h;b.x+=b.vx*h;b.y+=b.vy*h});
  sm.st.forEach(q=>{const A=smE(q.a),B=smE(q.b);if(!A||!B)return;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1e-6,Lp=q.L*K;if(d<=Lp)return;const nx=dx/d,ny=dy/d,ex=d-Lp,wa=A.m?1/A.m:0,wb=B.m?1/B.m:0,ws=wa+wb;if(!ws)return;
   if(A.m){A.x+=nx*ex*wa/ws;A.y+=ny*ex*wa/ws}if(B.m){B.x-=nx*ex*wb/ws;B.y-=ny*ex*wb/ws}const rv=((B.vx||0)-(A.vx||0))*nx+((B.vy||0)-(A.vy||0))*ny;if(rv>0){const j=rv/ws;if(A.m){A.vx+=nx*j*wa;A.vy+=ny*j*wa}if(B.m){B.vx-=nx*j*wb;B.vy-=ny*j*wb}}});
  sm.b.forEach(b=>{const r=b.r,e=(vn)=>Math.abs(vn)>40?E.e:0,fr=(m,vt,sup)=>{const d=m*sup;return Math.abs(vt)<=d?0:vt-Math.sign(vt)*d};
   if(b.y+r>SM.GY){b.y=SM.GY-r;if(b.vy>0){const ee=e(b.vy),vn=b.vy;b.vy=-vn*ee;b.vx=fr(1,b.vx,E.mu*(1+ee)*vn)}b.vx=fr(1,b.vx,E.mu*E.g*K*h)}
   if(E.walls){if(b.x<r){b.x=r;if(b.vx<0)b.vx=-b.vx*e(b.vx)}if(b.x>SM.W-r){b.x=SM.W-r;if(b.vx>0)b.vx=-b.vx*e(b.vx)}}
   sm.s.forEach(g=>{const dx=g.x2-g.x1,dy=g.y2-g.y1,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((b.x-g.x1)*dx+(b.y-g.y1)*dy)/l2)),cx=g.x1+t*dx,cy=g.y1+t*dy;let ox=b.x-cx,oy=b.y-cy,d=Math.hypot(ox,oy);if(d>=r)return;if(d<1e-6){ox=0;oy=-1;d=1}const nx=ox/d,ny=oy/d;b.x=cx+nx*r;b.y=cy+ny*r;const vn=b.vx*nx+b.vy*ny;if(vn<0){const ee=e(vn);b.vx-=(1+ee)*vn*nx;b.vy-=(1+ee)*vn*ny;const tx=-ny,ty=nx;let vt=b.vx*tx+b.vy*ty;const nv=fr(1,vt,g.mu*(1+ee)*-vn);b.vx+=(nv-vt)*tx;b.vy+=(nv-vt)*ty}
    const tx=-ny,ty=nx;const vt=b.vx*tx+b.vy*ty,nv=fr(1,vt,g.mu*E.g*K*Math.max(0,-ny)*h);b.vx+=(nv-vt)*tx;b.vy+=(nv-vt)*ty})});
  for(let i=0;i<sm.b.length;i++)for(let j=i+1;j<sm.b.length;j++){const A=sm.b[i],B=sm.b[j],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy),rr=A.r+B.r;if(d>=rr||d<1e-6)continue;const nx=dx/d,ny=dy/d,ov=rr-d,wa=1/A.m,wb=1/B.m;A.x-=nx*ov*wa/(wa+wb);A.y-=ny*ov*wa/(wa+wb);B.x+=nx*ov*wb/(wa+wb);B.y+=ny*ov*wb/(wa+wb);const rv=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny;if(rv<0){const ee=Math.abs(rv)>40?E.e:0,j2=-(1+ee)*rv/(wa+wb);A.vx-=j2*nx*wa;A.vy-=j2*ny*wa;B.vx+=j2*nx*wb;B.vy+=j2*ny*wb}}}
 sm.t+=dt;sm.b.forEach(b=>{b.tr.push([b.x,b.y]);if(b.tr.length>240)b.tr.shift();const o=smEn(b),H=sm.hist[b.id]||(sm.hist[b.id]=[]);H.push({t:sm.t,x:b.x/K,y:(SM.GY-b.r-b.y)/K,sp:Math.hypot(b.vx,b.vy)/K,ke:o.ke,pe:o.pe,e:o.e});if(H.length>900)H.shift()})}
function smEn(b){const K=SM.K,ke=.5*b.m*((b.vx/K)**2+(b.vy/K)**2),pe=b.m*sm.env.g*(SM.GY-b.r-b.y)/K;let sp=0;sm.sp.forEach(q=>{const A=smE(q.a),B=smE(q.b);if(A&&B){const x=Math.hypot(A.x-B.x,A.y-B.y)/K-q.L0;sp+=.5*q.k*x*x}});let tot=0;sm.b.forEach(c=>{tot+=.5*c.m*((c.vx/K)**2+(c.vy/K)**2)+c.m*sm.env.g*(SM.GY-c.r-c.y)/K});return{ke,pe,e:tot+sp}}
/* drawing */
const smArrow=(x,y,dx,dy,c,w)=>{const l=Math.hypot(dx,dy);if(l<4)return"";const a=Math.atan2(dy,dx),hx=x+dx,hy=y+dy;return`<path d="M${x} ${y}L${hx} ${hy}" stroke="${c}" stroke-width="${w||3}" stroke-linecap="round"/><path d="M${hx} ${hy}l${-9*Math.cos(a-.45)} ${-9*Math.sin(a-.45)}M${hx} ${hy}l${-9*Math.cos(a+.45)} ${-9*Math.sin(a+.45)}" stroke="${c}" stroke-width="${w||3}" stroke-linecap="round"/>`};
function smDraw(){const sv=$("sms");if(!sv)return;let h=`<rect x="0" y="${SM.GY}" width="${SM.W}" height="${SM.H-SM.GY}" fill="#d9e3fb"/><path d="M0 ${SM.GY}H${SM.W}" stroke="#1b2a5c" stroke-width="3"/>`;
 if(sm.env.walls)h+=`<path d="M1.5 0V${SM.GY}M${SM.W-1.5} 0V${SM.GY}" stroke="#1b2a5c" stroke-width="3"/>`;
 sm.s.forEach(g=>{const on=sm.sel&&sm.sel.id===g.id;h+=`<path d="M${g.x1} ${g.y1}L${g.x2} ${g.y2}" stroke="${on?"#4f7cff":"#1b2a5c"}" stroke-width="${on?7:5}" stroke-linecap="round"/>`});
 sm.st.forEach(q=>{const A=smE(q.a),B=smE(q.b);if(A&&B)h+=`<path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${sm.sel&&sm.sel.id===q.id?"#4f7cff":"#8a5cf6"}" stroke-width="3" stroke-dasharray="${Math.hypot(A.x-B.x,A.y-B.y)>q.L*SM.K-1?"0":"6 4"}"/>`});
 sm.sp.forEach(q=>{const A=smE(q.a),B=smE(q.b);if(!A||!B)return;const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,nx=dx/L,ny=dy/L,N=12,pad=Math.min(14,L/4);let d=`M${A.x} ${A.y}L${A.x+nx*pad} ${A.y+ny*pad}`;for(let i=0;i<N;i++){const t=pad+(L-2*pad)*(i+.5)/N,s=i%2?-9:9;d+=`L${A.x+nx*t-ny*s} ${A.y+ny*t+nx*s}`}d+=`L${B.x-nx*pad} ${B.y-ny*pad}L${B.x} ${B.y}`;h+=`<path d="${d}" stroke="${sm.sel&&sm.sel.id===q.id?"#4f7cff":"#e94f37"}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`});
 sm.an.forEach(a=>{h+=`<path d="M${a.x-9} ${a.y-9}L${a.x+9} ${a.y-9}L${a.x} ${a.y+4}Z" fill="#1b2a5c"/><circle cx="${a.x}" cy="${a.y}" r="4" fill="#fff" stroke="#1b2a5c" stroke-width="2"/>`+(sm.sel&&sm.sel.id===a.id?`<circle cx="${a.x}" cy="${a.y}" r="14" fill="none" stroke="#4f7cff" stroke-width="2" stroke-dasharray="4 3"/>`:"")});
 sm.b.forEach(b=>{if(sm.show.tr&&b.tr.length>1)h+=`<path d="M${b.tr.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}" stroke="${SM.COL[b.ci]}" stroke-width="2" fill="none" stroke-dasharray="2 5" opacity=".7"/>`;
  const on=sm.sel&&sm.sel.id===b.id;h+=`<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${SM.COL[b.ci]}" stroke="#1b2a5c" stroke-width="3"/>`+(on?`<circle cx="${b.x}" cy="${b.y}" r="${b.r+6}" fill="none" stroke="#4f7cff" stroke-width="2" stroke-dasharray="4 3"/>`:"")+`<text x="${b.x}" y="${b.y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${b.m}kg</text>`;
  if(sm.show.v)h+=smArrow(b.x,b.y,b.vx*.2,b.vy*.2,"#1f9d86",3.5);if(sm.show.a)h+=smArrow(b.x,b.y,b.ax*.05,b.ay*.05,"#f0a500",3.5)});
 if(sm.from){const A=sm.from.t?smE(sm.from):sm.from,c=sm.cur||A;h+=`<path d="M${A.x} ${A.y}L${c[0]!=null?c[0]:c.x} ${c[1]!=null?c[1]:c.y}" stroke="#4f7cff" stroke-width="3" stroke-dasharray="6 5"/>`}
 if(sm.drag&&sm.drag.k==="launch"){const b=sm.drag.b;h+=smArrow(b.x,b.y,sm.drag.dx,sm.drag.dy,"#1f9d86",3.5)}
 if(sm.drag&&sm.drag.k==="ramp"){const d=sm.drag;h+=`<path d="M${d.x} ${d.y}L${d.cx} ${d.cy}" stroke="#4f7cff" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 5"/>`}
 sv.innerHTML=h;smRead();smGraph()}
function smBsel(){return sm.sel&&sm.sel.t==="b"?sm.b.find(b=>b.id===sm.sel.id):sm.b[0]}
function smRead(){const r=$("smr");if(!r)return;const ch=(c,t)=>`<span class="lb-chip" style="--c:${c}"><i></i>${t}</span>`,b=smBsel();let t=`<span class="lb-chip x">t = ${sm.t.toFixed(2)} s</span>`;
 if(sm.msg)t=`<span class="lb-err">${esc(sm.msg)}</span>`;else if(b){const o=smEn(b),K=SM.K;t+=ch("#4f7cff","height <b>"+((SM.GY-b.r-b.y)/K).toFixed(2)+" m</b>")+ch("#2fbfa5","speed <b>"+(Math.hypot(b.vx,b.vy)/K).toFixed(2)+" m/s</b>")+ch("#e94f37","KE <b>"+o.ke.toFixed(2)+" J</b>")+ch("#f0a500","PE <b>"+o.pe.toFixed(2)+" J</b>")}
 else t+=`<span class="lb-hint">${{sel:"Add a ball with the Ball tool, then press play.",ball:"Tap to place a ball.",launch:"Drag from a ball to set its velocity.",ramp:"Drag to draw a ramp.",spring:"Tap two points or balls to join them with a spring.",string:"Tap two points or balls to join them with a string.",anchor:"Tap to place a fixed pin.",del:"Tap something to remove it."}[sm.tool]}</span>`;r.innerHTML=t}
function smGraph(){const o=$("smg");if(!o||!$("smg")||!sm.open.gr)return;const b=smBsel();if(!b){o.innerHTML=`<div class="lb-hint">Add a ball to see its graph.</div>`;return}
 const H=sm.hist[b.id]||[],Q=SM.Q[sm.q],W=300,Hh=150;let line="",lab="";if(H.length>1){const t0=H[0].t,t1=Math.max(H[H.length-1].t,t0+1),v=H.map(p=>p[sm.q]),lo=Math.min(0,...v),hi=Math.max(...v,lo+1e-6),sx=t=>(t-t0)/(t1-t0)*W,sy=y=>Hh-8-(y-lo)/(hi-lo)*(Hh-20);line=`<path d="M${H.map(p=>sx(p.t).toFixed(1)+" "+sy(p[sm.q]).toFixed(1)).join("L")}" fill="none" stroke="${SM.COL[b.ci]}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 ${sy(0)}H${W}" stroke="#d3ddf8" stroke-width="2"/>`;lab=`<span class="lb-chip">max <b>${hi.toFixed(2)} ${Q[1]}</b></span><span class="lb-chip">last <b>${v[v.length-1].toFixed(2)} ${Q[1]}</b></span><span class="lb-chip">${t0.toFixed(1)} to ${t1.toFixed(1)} s</span>`}
 o.innerHTML=`<div class="lb-seg" style="margin:0 0 8px">${Object.keys(SM.Q).map(k=>`<button class="lb-sg${sm.q===k?" on":""}" data-sm="q" data-k="${k}">${SM.Q[k][0]}</button>`).join("")}</div><svg viewBox="0 0 ${W} ${Hh}" width="100%" style="background:#fff;border:2px solid #d3ddf8;border-radius:12px">${line}</svg><div class="lb-seg" style="margin-top:8px">${lab||'<span class="lb-hint">Press play to record.</span>'}</div>`}
/* screen */
function smSelHtml(){const s=sm.sel;if(!s)return`<div class="lb-hint">Tap an object to edit it.</div>`;const num=(f,v,u)=>`<div class="lb-fr" style="margin-top:8px"><span style="font-weight:700;font-size:12px;color:#5a6a9a;min-width:74px">${u}</span><input class="lb-in" data-sf="${f}" value="${+(+v).toFixed(3)}" autocomplete="off" spellcheck="false"></div>`;let h="";
 if(s.t==="b"){const b=sm.b.find(q=>q.id===s.id);if(!b)return"";const sp=Math.hypot(b.vx,b.vy)/SM.K,an=Math.atan2(-b.vy,b.vx)*180/Math.PI;h=`<div class="lb-fr" style="--c:${SM.COL[b.ci]}"><b>${b.id}</b><span style="font-weight:800;color:#1b2a5c">Ball</span></div>`+num("m",b.m,"Mass (kg)")+num("sp",sp,"Speed (m/s)")+num("an",an,"Angle (°)")+`<div class="lb-hint" style="margin-top:6px">Angle is measured up from the right. Or use the Launch tool and drag.</div>`}
 else if(s.t==="s"){const g=sm.s.find(q=>q.id===s.id);if(!g)return"";h=`<div class="lb-fr"><b style="background:#1b2a5c">${g.id}</b><span style="font-weight:800;color:#1b2a5c">Ramp</span></div>`+num("mu",g.mu,"Friction μ")+`<div class="lb-hint" style="margin-top:6px">Slope ${Math.round(Math.abs(Math.atan2(g.y2-g.y1,g.x2-g.x1))*180/Math.PI*10)/10}° to the horizontal.</div>`}
 else if(s.t==="sp"){const q=sm.sp.find(z=>z.id===s.id);if(!q)return"";h=`<div class="lb-fr" style="--c:#e94f37"><b>${q.id}</b><span style="font-weight:800;color:#1b2a5c">Spring</span></div>`+num("k",q.k,"k (N/m)")+num("L0",q.L0,"Natural (m)")+`<div class="lb-hint" style="margin-top:6px">Now ${smDist(q.a,q.b).toFixed(2)} m long.</div>`}
 else if(s.t==="st"){const q=sm.st.find(z=>z.id===s.id);if(!q)return"";h=`<div class="lb-fr" style="--c:#8a5cf6"><b>${q.id}</b><span style="font-weight:800;color:#1b2a5c">String</span></div>`+num("L",q.L,"Length (m)")}
 else h=`<div class="lb-fr"><b style="background:#1b2a5c">${s.id}</b><span style="font-weight:800;color:#1b2a5c">Pin</span></div>`;
 return h+`<div class="lb-seg"><button class="lb-sg" data-sm="rm" style="color:#e94f37;border-color:#e94f37">✕ Delete</button></div>`}
SCR.labm=()=>{if(!sm)sm=smNew();lkAfter(smMount);const sec=(k,t,ic,col,h)=>`<div class="gsec${sm.open[k]?" open":""}" style="--c:${col}"><button class="gsh" data-sm="sec" data-s="${k}"><span class="lb-ic">${ic}</span><span>${t}</span><i class="gsv"></i></button><div class="gsb"><div class="gsbi"><div class="lb-pad">${h}</div></div></div></div>`,E=sm.env;
 const sl=(f,t,min,max,step,u)=>`<div class="lb-sl"><label><span>${t}</span><output id="smo-${f}">${E[f]}${u}</output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${E[f]}" data-se="${f}" style="--p:${(E[f]-min)/(max-min)*100}%"></div>`;
 const env=`<div class="lb-seg" style="margin:0 0 6px">${[["Moon",1.6],["Earth",9.8],["Jupiter",24.8]].map(([n,g])=>`<button class="lb-sg${E.g===g?" on":""}" data-sm="grav" data-g="${g}">${n}</button>`).join("")}</div>`+sl("g","Gravity",0,25,.1," m/s²")+sl("drag","Air drag",0,1,.01,"")+sl("e","Bounce",0,1,.05,"")+sl("mu","Ground friction",0,1,.05,"")+`<button class="lb-sw${E.walls?" on":""}" style="margin-top:8px" data-sm="walls"><span>Side walls</span><i class="t"></i></button>`
  +`<div class="lb-rh" style="margin:12px 0 6px">SHOW ON THE GRAPH</div>`+[["v","Velocity arrow"],["a","Acceleration arrow"],["tr","Path trail"]].map(([k,t])=>`<button class="lb-sw${sm.show[k]?" on":""}" style="margin-bottom:6px" data-sm="show" data-k="${k}"><span>${t}</span><i class="t"></i></button>`).join("");
 const ex=`<div class="lb-seg" style="margin:0">${SM.EX.map((e,i)=>`<button class="lb-sg" data-sm="ex" data-i="${i}">${e[0]}</button>`).join("")}</div>`;
 const T=[["sel","✥","Select"],["ball","●","Ball"],["launch","➚","Launch"],["ramp","◢","Ramp"],["spring","≋","Spring"],["string","⌇","String"],["anchor","▼","Pin"],["del","✕","Delete"]];
 return `<div class="scr"><div class="ph"><h2>Mechanics builder</h2></div><div class="body lab2b"><div class="lab2"><div class="gpl"><div class="gpfit" id="gpfit"><div class="vbcv smcv"><svg id="sms" viewBox="0 0 ${SM.W} ${SM.H}"></svg></div></div>
 <div class="lb-dock">${T.map(([k,i,t])=>`<button class="lb-dk${sm.tool===k?" on":""}" data-sm="tool" data-k="${k}">${i} ${t}</button>`).join("")}</div>
 <div class="lb-dock" style="margin-top:8px"><button class="lb-dk${sm.run?" on":""}" data-sm="play">${sm.run?"❚❚ Pause":"▶ Play"}</button><button class="lb-dk" data-sm="step">⏭ Step</button><button class="lb-dk" data-sm="reset">⟲ Reset</button>${[1,.5,.2].map(v=>`<button class="lb-dk${sm.spd===v?" on":""}" data-sm="spd" data-v="${v}">${v}×</button>`).join("")}<button class="lb-dk" data-sm="rst">↺ Clear all</button></div><div class="lb-read" id="smr"></div></div>
 <div class="gpp card"><div class="gpt"><button class="lb-back" data-sm="back">‹ ALL LABS</button><span class="lb-pt">Mechanics builder</span></div><div class="gpsc" id="gpsc">${sec("env","WORLD","◍","#4f7cff",env)}${sec("sel","SELECTED","✎","#e94f37",smSelHtml())}${sec("gr","GRAPH","∿","#8a5cf6",'<div id="smg"></div>')}${sec("ex","EXAMPLES","⌂","#2fbfa5",ex)}</div></div></div></div></div>`};
function smRefresh(){lkRefresh("labm")}
function smOpen(){sm=smNew();S.tab="labs";scr("labm")}
function smLoop(ts){if(!sm.run||!$("sms")){sm.run=false;sm.raf=0;return}const dt=Math.min(ts-(sm.last||ts),50)/1000*sm.spd;sm.last=ts;smStep(dt);smDraw();sm.raf=requestAnimationFrame(smLoop)}
function smPlay(on){if(on&&!sm.run){if(!sm.init)sm.init=JSON.stringify(sm.b.map(b=>({id:b.id,x:b.x,y:b.y,vx:b.vx,vy:b.vy})));sm.run=true;sm.last=0;sm.raf=requestAnimationFrame(smLoop)}else sm.run=false}
const smSn=v=>Math.round(v/10)*10;
function smHit(x,y){for(const b of sm.b)if(Math.hypot(x-b.x,y-b.y)<=b.r+4)return{t:"b",id:b.id};for(const a of sm.an)if(Math.hypot(x-a.x,y-a.y)<=14)return{t:"an",id:a.id};
 const ds=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/l));return Math.hypot(x-(x1+t*dx),y-(y1+t*dy))};
 for(const q of sm.sp){const A=smE(q.a),B=smE(q.b);if(A&&B&&ds(A.x,A.y,B.x,B.y)<9)return{t:"sp",id:q.id}}for(const q of sm.st){const A=smE(q.a),B=smE(q.b);if(A&&B&&ds(A.x,A.y,B.x,B.y)<9)return{t:"st",id:q.id}}
 for(const g of sm.s)if(ds(g.x1,g.y1,g.x2,g.y2)<9)return{t:"s",id:g.id};return null}
function smEnd(x,y){const h=smHit(x,y);if(h&&(h.t==="b"||h.t==="an"))return{t:h.t==="b"?"b":"a",id:h.id};const a={id:smId("a"),x:smSn(x),y:smSn(y)};sm.an.push(a);return{t:"a",id:a.id}}
function smDel(s){if(!s)return;const id=s.id;sm.b=sm.b.filter(q=>q.id!==id);sm.s=sm.s.filter(q=>q.id!==id);sm.an=sm.an.filter(q=>q.id!==id);sm.sp=sm.sp.filter(q=>q.id!==id&&q.a.id!==id&&q.b.id!==id);sm.st=sm.st.filter(q=>q.id!==id&&q.a.id!==id&&q.b.id!==id);if(sm.sel&&sm.sel.id===id)sm.sel=null;delete sm.hist[id]}
function smMount(){const sv=$("sms");if(!sv)return;gpFit();if(!sm.rz){sm.rz=1;window.addEventListener("resize",()=>gpFit())}smDraw();
 const edit=()=>{if(!sm.run&&sm.t===0)sm.init=null};
 document.querySelectorAll("[data-se]").forEach(i=>{if(i._lkBound)return;i._lkBound=true;i.addEventListener("input",()=>{const f=i.dataset.se,v=+i.value;sm.env[f]=v;const o=$("smo-"+f);if(o)o.textContent=v+({g:" m/s²"}[f]||"");i.style.setProperty("--p",(v-i.min)/(i.max-i.min)*100+"%")})});
 document.querySelectorAll("[data-sf]").forEach(i=>{if(i._lkBound)return;i._lkBound=true;const go=()=>{const v=parseFloat(i.value),f=i.dataset.sf,s=sm.sel;if(!(isFinite(v))||!s){return}edit();
  if(s.t==="b"){const b=sm.b.find(z=>z.id===s.id);if(f==="m"&&v>0)b.m=v;else if(f==="sp"||f==="an"){const sp=f==="sp"?v:Math.hypot(b.vx,b.vy)/SM.K,an=f==="an"?v:Math.atan2(-b.vy,b.vx)*180/Math.PI;smV(b,Math.max(0,sp),an)}}
  else if(s.t==="s"&&f==="mu")sm.s.find(z=>z.id===s.id).mu=Math.max(0,v);else if(s.t==="sp"){const q=sm.sp.find(z=>z.id===s.id);if(f==="k"&&v>0)q.k=v;if(f==="L0"&&v>0)q.L0=v}else if(s.t==="st"&&f==="L"&&v>0)sm.st.find(z=>z.id===s.id).L=v;smRefresh()};i.addEventListener("change",go);i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go()}e.stopPropagation()})});
 if(sv._lkBound)return;sv._lkBound=true;
 const pt=e=>{const r=sv.getBoundingClientRect();return{x:(e.clientX-r.left)*SM.W/r.width,y:(e.clientY-r.top)*SM.H/r.height}};
 sv.addEventListener("pointerdown",e=>{const q=pt(e);sm.msg="";const h=smHit(q.x,q.y);
  if(sm.tool==="ball"){edit();const b=smBall(q.x,Math.min(q.y,SM.GY-15));sm.sel={t:"b",id:b.id};smRefresh();return}
  if(sm.tool==="anchor"){edit();const a={id:smId("a"),x:smSn(q.x),y:smSn(q.y)};sm.an.push(a);sm.sel={t:"an",id:a.id};smRefresh();return}
  if(sm.tool==="del"){edit();smDel(h);smRefresh();return}
  if(sm.tool==="ramp"){sm.drag={k:"ramp",x:smSn(q.x),y:smSn(q.y),cx:smSn(q.x),cy:smSn(q.y)};sv.setPointerCapture(e.pointerId);return}
  if(sm.tool==="spring"||sm.tool==="string"){edit();if(!sm.from){sm.from=smEnd(q.x,q.y);sm.cur=[q.x,q.y]}else{const a=sm.from,b=smEnd(q.x,q.y);sm.from=null;if(a.id!==b.id){const d=smDist(a,b);if(sm.tool==="spring"){const o={id:smId("sp"),k:20,L0:+d.toFixed(2),a,b};sm.sp.push(o);sm.sel={t:"sp",id:o.id}}else{const o={id:smId("st"),L:+d.toFixed(2),a,b};sm.st.push(o);sm.sel={t:"st",id:o.id}}}smRefresh();return}smDraw();return}
  if(sm.tool==="launch"){if(h&&h.t==="b"){const b=sm.b.find(z=>z.id===h.id);sm.sel=h;sm.drag={k:"launch",b,dx:b.vx*.2,dy:b.vy*.2};sv.setPointerCapture(e.pointerId);smDraw()}return}
  const was=sm.sel;sm.sel=h;if(h&&h.t==="b"&&!sm.run){const b=sm.b.find(z=>z.id===h.id);sm.drag={k:"move",b,ox:b.x-q.x,oy:b.y-q.y,mv:false};sv.setPointerCapture(e.pointerId);e.preventDefault()}if(!was!==!sm.sel||(was&&sm.sel&&was.id!==sm.sel.id))smRefresh();else smDraw()});
 sv.addEventListener("pointermove",e=>{const q=pt(e),d=sm.drag;if(sm.from){sm.cur=[q.x,q.y];smDraw();return}if(!d)return;if(d.k==="ramp"){d.cx=smSn(q.x);d.cy=smSn(q.y)}else if(d.k==="launch"){d.dx=q.x-d.b.x;d.dy=q.y-d.b.y}else if(d.k==="move"){d.mv=true;edit();d.b.x=Math.max(d.b.r,Math.min(SM.W-d.b.r,q.x+d.ox));d.b.y=Math.min(SM.GY-d.b.r,q.y+d.oy);d.b.tr=[]}smDraw()});
 const up=()=>{const d=sm.drag;sm.drag=null;if(!d)return;if(d.k==="ramp"){if(Math.hypot(d.cx-d.x,d.cy-d.y)>=20){edit();const g={id:smId("r"),x1:d.x,y1:d.y,x2:d.cx,y2:d.cy,mu:sm.env.mu};sm.s.push(g);sm.sel={t:"s",id:g.id}}smRefresh()}else if(d.k==="launch"){edit();d.b.vx=d.dx/.2;d.b.vy=d.dy/.2;smRefresh()}else if(d.k==="move"&&d.mv)smRefresh()};sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",()=>{sm.drag=null});
}
document.addEventListener("keydown",e=>{if(!sm||!$("sms")||/INPUT|TEXTAREA/.test((e.target||{}).tagName))return;if((e.key==="Delete"||e.key==="Backspace")&&sm.sel){smDel(sm.sel);smRefresh();e.preventDefault()}else if(e.key===" "){smPlay(!sm.run);smRefresh();e.preventDefault()}else if(e.key==="Escape"){sm.from=null;sm.tool="sel";smRefresh()}});
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-sm]");if(!t||!sm)return;const a=t.dataset.sm;
 if(a==="back"){sm.run=false;scr("labs");return}
 if(a==="sec"){const k=t.dataset.s;sm.open[k]=!sm.open[k];t.parentElement.classList.toggle("open",sm.open[k]);if(k==="gr")smGraph();return}
 if(a==="tool"){sm.tool=t.dataset.k;sm.from=null;smRefresh();return}
 if(a==="play"){smPlay(!sm.run);smRefresh();return}
 if(a==="step"){smPlay(false);if(!sm.init)sm.init=JSON.stringify(sm.b.map(b=>({id:b.id,x:b.x,y:b.y,vx:b.vx,vy:b.vy})));smStep(1/60*sm.spd);smDraw();return}
 if(a==="reset"){sm.run=false;if(sm.init){JSON.parse(sm.init).forEach(o=>{const b=sm.b.find(z=>z.id===o.id);if(b)Object.assign(b,o,{tr:[]})})}sm.t=0;sm.hist={};smRefresh();return}
 if(a==="spd"){sm.spd=+t.dataset.v;smRefresh();return}
 if(a==="rst"){const o=smNew();o.open=sm.open;o.env=sm.env;sm=o;smRefresh();return}
 if(a==="ex"){sm.run=false;const open=sm.open;const o=smNew();o.open=open;sm=o;SM.EX[+t.dataset.i][1]();sm.init=null;sm.tool="sel";smRefresh();return}
 if(a==="grav"){sm.env.g=+t.dataset.g;smRefresh();return}
 if(a==="walls"){sm.env.walls=!sm.env.walls;smRefresh();return}
 if(a==="show"){sm.show[t.dataset.k]=!sm.show[t.dataset.k];smRefresh();return}
 if(a==="q"){sm.q=t.dataset.k;smGraph();t.parentElement.querySelectorAll(".lb-sg").forEach(x=>x.classList.toggle("on",x===t));return}
 if(a==="rm"){smDel(sm.sel);smRefresh()}});
