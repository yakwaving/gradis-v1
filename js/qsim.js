/* Gradis physics simulations (type sim): projectile, motion graphs, forces on a slope, pendulum, spring, waves, reflection, refraction, thin lenses.
   Quantities are computed from formulas (g = 9.8 unless params.g is set; no air resistance). Modes: read, fit, predict. */
const PS_G=9.8;
const PS_D={
 projectile:{v:[5,50,1,"Speed","m/s"],angle:[0,90,1,"Angle","°"],g:[1,20,.1,"g","m/s²"],h:[0,50,1,"Launch height","m"]},
 motion:{u:[-10,30,1,"Start speed","m/s"],a:[-5,10,.5,"Acceleration","m/s²"],t:[1,20,.5,"Time","s"]},
 slope:{m:[1,20,1,"Mass","kg"],angle:[0,60,1,"Angle","°"],mu:[0,1,.05,"Friction coefficient",""],F:[0,200,1,"Applied force","N"],g:[1,20,.1,"g","m/s²"]},
 pendulum:{L:[.2,3,.05,"Length","m"],g:[1,20,.1,"g","m/s²"],amp:[1,15,1,"Amplitude","°"]},
 spring:{k:[5,200,1,"Spring constant","N/m"],m:[.1,5,.1,"Mass","kg"],amp:[.02,.3,.01,"Amplitude","m"]},
 wave:{f:[.5,10,.5,"Frequency","Hz"],lambda:[.5,5,.1,"Wavelength","m"],A:[.1,1,.05,"Amplitude","m"]},
 refract:{n1:[1,2.5,.05,"n₁",""],n2:[1,2.5,.05,"n₂",""],angle:[0,89,1,"Angle of incidence","°"]},
 reflect:{angle:[0,89,1,"Angle of incidence","°"]},
 lens:{f:[-30,30,1,"Focal length","cm"],d:[5,60,1,"Object distance","cm"],h:[1,10,1,"Object height","cm"]}};
const PS_PF={p:1e-12,n:1e-9,"µ":1e-6,u:1e-6,m:1e-3,c:1e-2,"":1,k:1e3,M:1e6,G:1e9};
const PS_B=["m/s²","m/s^2","m/s","N/m","Hz","kg","dioptres","deg","N","°","D","J","W","s","m"];
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
/* ---------- physics ---------- */
function psMotion(sp,P){const segs=[];let t0=0,v=P.u!=null?P.u:0,s=0;(sp.segments||[{t:P.t,a:P.a}]).forEach(g=>{const a=g.a!=null?g.a:0;segs.push({t0,t1:t0+g.t,a,v0:v,s0:s});s+=v*g.t+.5*a*g.t*g.t;v+=a*g.t;t0+=g.t});return{segs,T:t0,vend:v,s}}
function psMV(M,t){const g=M.segs.find(x=>t<=x.t1+1e-12)||M.segs[M.segs.length-1],d=Math.min(t,g.t1)-g.t0;return{v:g.v0+g.a*d,s:g.s0+g.v0*d+.5*g.a*d*d,a:g.a}}
function psSlope(P){const g=P.g||PS_G,th=rad(P.angle||0),W=P.m*g,N=W*Math.cos(th),par=W*Math.sin(th),F=P.F||0,mu=P.mu||0,drive=par-F,fmax=mu*N;let a,fr;
 if(Math.abs(drive)<=fmax+1e-12){a=0;fr=Math.abs(drive)}else{fr=fmax;a=(drive-Math.sign(drive)*fmax)/P.m}
 return{weight:W,normal:N,parallel:par,friction:fr,accel:Math.abs(a),dir:a===0?0:Math.sign(a),resultant:Math.abs(P.m*a),static:a===0,drive}}
function psLens(P){const f=P.f!==undefined?P.f:1/(1/P.d+1/P.di),d=P.d,inv=1/f-1/d,di=Math.abs(inv)<1e-9?Infinity:1/inv,m=isFinite(di)?-di/d:Infinity;return{f,d,di,m,hi:isFinite(m)?m*(P.h||1):Infinity,real:di>0&&isFinite(di)}}
function psCalc(kind,P){const g=P.g||PS_G;switch(kind){
 case"projectile":{const vx=P.v*Math.cos(rad(P.angle)),vy=P.v*Math.sin(rad(P.angle)),h=P.h||0,T=(vy+Math.sqrt(vy*vy+2*g*h))/g;return{range:vx*T,time:T,maxheight:h+Math.max(vy,0)**2/(2*g),impact:Math.hypot(vx,vy-g*T),vx,vy,apextime:Math.max(vy,0)/g}}
 case"motion":{return null}
 case"slope":{const S=psSlope(P);return{weight:S.weight,normal:S.normal,parallel:S.parallel,friction:S.friction,accel:S.accel,resultant:S.resultant}}
 case"pendulum":{const T=2*Math.PI*Math.sqrt(P.L/g);return{period:T,freq:1/T,maxspeed:Math.sqrt(2*g*P.L*(1-Math.cos(rad(P.amp||5))))}}
 case"spring":{const T=2*Math.PI*Math.sqrt(P.m/P.k);return{period:T,freq:1/T,maxspeed:(P.amp||.1)*Math.sqrt(P.k/P.m),maxforce:P.k*(P.amp||.1)}}
 case"wave":return{speed:P.f*P.lambda,period:1/P.f,wavelength:P.lambda,freq:P.f,amplitude:P.A};
 case"refract":{const s2=P.n1*Math.sin(rad(P.angle))/P.n2;return{refraction:s2<=1?deg(Math.asin(s2)):NaN,critical:P.n1>P.n2?deg(Math.asin(P.n2/P.n1)):NaN,reflection:P.angle,speedratio:P.n1/P.n2}}
 case"reflect":return{reflection:P.angle,between:2*P.angle,surface:90-P.angle};
 case"lens":{const L=psLens(P);return{image:L.di/100,mag:L.m,himage:L.hi/100,power:100/L.f,focal:L.f/100,object:P.d/100}}}return{}}
function psQ(sp,P,ask){if(sp.kind==="motion"){const M=psMotion(sp,P),w=ask.what;if(w==="disp")return M.s;if(w==="vfinal")return M.vend;if(w==="avg")return M.s/M.T;if(w==="time")return M.T;
  if(w==="acc")return M.segs[(ask.seg||1)-1].a;if(w==="vat")return psMV(M,ask.t).v;if(w==="sat")return psMV(M,ask.t).s;if(w==="vmax")return Math.max(...M.segs.map(x=>Math.max(x.v0,x.v0+x.a*(x.t1-x.t0))));return NaN}
 const c=psCalc(sp.kind,P);return c&&c[ask.what]!==undefined?c[ask.what]:NaN}
const PS_UN={range:"m",time:"s",maxheight:"m",impact:"m/s",vx:"m/s",vy:"m/s",apextime:"s",disp:"m",vfinal:"m/s",avg:"m/s",acc:"m/s²",vat:"m/s",sat:"m",vmax:"m/s",weight:"N",normal:"N",parallel:"N",friction:"N",accel:"m/s²",resultant:"N",period:"s",freq:"Hz",maxspeed:"m/s",maxforce:"N",speed:"m/s",wavelength:"m",amplitude:"m",refraction:"°",critical:"°",reflection:"°",between:"°",surface:"°",image:"m",himage:"m",mag:"",power:"D",focal:"m",object:"m"};
/* ---------- units ---------- */
function psUnit(u){u=String(u||"").trim();if(u===""||u==="×"||u==="x")return{p:1,b:""};for(const b of PS_B){if(u.endsWith(b)){const pre=u.slice(0,u.length-b.length);if(PS_PF[pre]!=null)return{p:PS_PF[pre],b:b==="deg"||b==="°"?"°":b==="m/s^2"?"m/s²":b==="dioptres"?"D":b}}}return{p:1,b:u}}
function psParse(s,def){const m=String(s==null?"":s).trim().replace(/\s+/g,"").match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(.*)$/i);if(!m)return NaN;const n=parseFloat(m[1]),d=psUnit(def);if(m[2]==="")return n*d.p;const u=psUnit(m[2]);if(u.b!==d.b)return NaN;return n*u.p}
function psFmt(v,u){if(!isFinite(v))return"?";const d=psUnit(u);const x=v/d.p;return(+x.toPrecision(3))+(d.b?" "+(u):"")}
/* ---------- svg helpers ---------- */
const PSX=(n)=>Number(n.toFixed(1));
function psArrow(x1,y1,x2,y2,cl,lab){const a=Math.atan2(y2-y1,x2-x1),h=6;return `<g class="psar ${cl||""}"><path d="M${PSX(x1)} ${PSX(y1)} L${PSX(x2)} ${PSX(y2)} M${PSX(x2)} ${PSX(y2)} l${PSX(-h*Math.cos(a-.5))} ${PSX(-h*Math.sin(a-.5))} M${PSX(x2)} ${PSX(y2)} l${PSX(-h*Math.cos(a+.5))} ${PSX(-h*Math.sin(a+.5))}"/>${lab?`<text x="${PSX(x2+Math.cos(a)*8)}" y="${PSX(y2+Math.sin(a)*8+3)}" text-anchor="middle">${esc(lab)}</text>`:""}</g>`}
const psT=(x,y,t,cl,an)=>`<text x="${PSX(x)}" y="${PSX(y)}" class="pst ${cl||""}" text-anchor="${an||"middle"}">${t}</text>`;
const psNum=(v,u)=>(+v.toPrecision(3))+(u?" "+u:"");
/* ---------- scenes ---------- */
function psDur(sp,P){switch(sp.kind){case"projectile":return psCalc("projectile",P).time;case"motion":return psMotion(sp,P).T;
 case"slope":{const S=psSlope(P);return S.accel>.01?Math.min(6,Math.sqrt(2*(sp.dist||5)/S.accel)):3}
 case"pendulum":return 2*psCalc("pendulum",P).period;case"spring":return 2*psCalc("spring",P).period;case"wave":return 3}return 0}
function psPeriodic(k){return k==="pendulum"||k==="spring"||k==="wave"}
function psScene(sp,P,t,o){o=o||{};const k=sp.kind;let s=`<svg class="pssvg" viewBox="0 0 300 190">`;
 if(k==="projectile"){const c=psCalc(k,P),T=c.time,h=P.h||0,g=P.g||PS_G,xm=Math.max(c.range,1)*1.1,ym=Math.max(c.maxheight,h,1)*1.2,sc=Math.min(250/xm,125/ym),ox=24,gy=165,pos=tt=>[ox+c.vx*tt*sc,gy-(h+c.vy*tt-.5*g*tt*tt)*sc];
  s+=`<path d="M10 ${gy} H292" class="psg"/>`;let d="";for(let i=0;i<=60;i++){const p=pos(T*i/60);d+=(i?"L":"M")+PSX(p[0])+" "+PSX(p[1])}s+=`<path d="${d}" class="psdash"/>`;
  const tt=Math.min(Math.max(t,0),T);let tr="";const n=Math.max(2,Math.ceil(60*tt/T));for(let i=0;i<=n;i++){const p=pos(tt*i/n);tr+=(i?"L":"M")+PSX(p[0])+" "+PSX(p[1])}s+=`<path d="${tr}" class="pstrail"/>`;
  const b=pos(tt),a0=pos(0);if(!o.V&&!o.F)s+=psArrow(a0[0],a0[1],a0[0]+Math.cos(rad(P.angle))*34,a0[1]-Math.sin(rad(P.angle))*34,"v","v");s+=`<circle cx="${PSX(b[0])}" cy="${PSX(b[1])}" r="6" class="psball"/>`;
  if(o.V){const vyy=c.vy-g*tt,kk=40/Math.max(P.v,1);s+=psArrow(b[0],b[1],b[0]+c.vx*kk,b[1],"vx","vₓ")+psArrow(b[0],b[1],b[0],b[1]-vyy*kk,"vy","v_y")}
  if(o.F)s+=psArrow(b[0],b[1],b[0],b[1]+38,"fr","W = mg");
  if(o.marks){const ap=pos(c.apextime);s+=`<path d="M${PSX(ap[0])} ${PSX(ap[1])} V${gy}" class="psdash2"/>`+psT(ap[0],ap[1]-8,"apex","psm");const e=pos(T);s+=psT(e[0],gy+14,"range","psm")}
  if(o.live)s+=psT(150,16,"t = "+psNum(tt,"s")+"   x = "+psNum(c.vx*tt,"m")+"   y = "+psNum(Math.max(0,h+c.vy*tt-.5*g*tt*tt),"m"),"psl")}
 else if(k==="motion"){const M=psMotion(sp,P),gr=sp.graphs||["vt"],n=gr.length,ph=Math.floor(170/n),tm=M.T,tt=Math.min(t,tm);
  gr.forEach((g,gi)=>{const y0=10+gi*ph,H=ph-26,f=u=>g==="vt"?psMV(M,u).v:g==="st"?psMV(M,u).s:psMV(M,u).a;let mn=0,mx=0;const N=80;for(let i=0;i<=N;i++){const v=f(tm*i/N);mn=Math.min(mn,v);mx=Math.max(mx,v)}if(mx-mn<1e-9){mx=mn+1}const pad=(mx-mn)*.08;mn-=pad;mx+=pad;
   const X=u=>44+236*u/tm,Y=v=>y0+H*(1-(v-mn)/(mx-mn));let d="";for(let i=0;i<=N;i++){const u=tm*i/N;d+=(i?"L":"M")+PSX(X(u))+" "+PSX(Y(f(u)))}
   s+=`<path d="M44 ${PSX(Y(0))} H282 M44 ${y0} V${y0+H}" class="psax"/><path d="${d}" class="pscurve"/>`+psT(50,y0+4,{vt:"v / m/s",st:"s / m",at:"a / m/s²"}[g],"psm","start")+psT(282,PSX(Y(0))+24,"t / s","psm","end");
   if(o.ticks!==false){s+=psT(40,Y(mx-pad)+4,psNum(mx-pad),"psm","end")+(mn+pad<-1e-9?psT(40,Y(mn+pad)+4,psNum(mn+pad),"psm","end"):"")+psT(X(tm),Y(0)+12,psNum(tm),"psm")}
   if(o.marker!==false)s+=`<circle cx="${PSX(X(tt))}" cy="${PSX(Y(f(tt)))}" r="4.5" class="psdot"/>`});
  if(o.live){const q=psMV(M,tt);s+=psT(150,186,"t = "+psNum(tt,"s")+"  v = "+psNum(q.v,"m/s")+"  s = "+psNum(q.s,"m"),"psl")}}
 else if(k==="slope"){const th=rad(P.angle||0),S=psSlope(P);let Lh=200,Ht=Lh*Math.tan(th);if(Ht>105){Ht=105;Lh=th>0?Ht/Math.tan(th):200}const A=[50,165],B=[50+Lh,165],C=[50+Lh,165-Ht],Ls=Math.hypot(Lh,Ht),u=[Math.cos(th),-Math.sin(th)],nn=[-Math.sin(th),-Math.cos(th)];
  const Pt=Ls*0.85;const D=sp.dist||5,pxm=.6*Ls/D;let sb=S.dir>0?Pt-Math.min(.5*S.accel*Math.min(t,psDur(sp,P))**2*pxm,.7*Ls):S.dir<0?Ls*.15+Math.min(.5*S.accel*Math.min(t,psDur(sp,P))**2*pxm,.7*Ls):(th>0?Ls*.6:Ls*.5);
  if(th===0)sb=S.dir===0?Ls*.5:Ls*.15+Math.min(.5*S.accel*Math.min(t,psDur(sp,P))**2*pxm,.7*Ls);
  s+=`<path d="M${A[0]} ${A[1]} L${B[0]} ${B[1]} L${C[0]} ${C[1]} Z" class="pswedge"/><path d="M20 165 H${A[0]}M${B[0]} 165 H292" class="psg"/>`;
  const cx=A[0]+u[0]*sb+nn[0]*-0,cy=A[1]+u[1]*sb;const bx=cx+nn[0]*16,by=cy+nn[1]*16;
  s+=`<g transform="translate(${PSX(bx)} ${PSX(by)}) rotate(${-(P.angle||0)})"><rect x="-16" y="-16" width="32" height="32" rx="3" class="psblock"/>${o.arrows?"":psT(0,5,P.m+" kg","psm")}</g>`;
  if(o.arrows){const mxF=Math.max(S.weight,S.normal,P.F||0,S.friction,S.resultant,1),fs=52/mxF;const arr=(dx,dy,cl,lab)=>psArrow(bx,by,bx+dx*fs,by+dy*fs,cl,lab);
   s+=arr(0,S.weight,"w","W");s+=arr(nn[0]*S.normal,nn[1]*S.normal,"n","N");if(P.F)s+=arr(u[0]*P.F,u[1]*P.F,"f","F");
   if(S.friction>1e-9){const fd=S.static?(S.drive>0?-1:1):(S.dir>0?-1:1);s+=arr(u[0]*S.friction*fd,u[1]*S.friction*fd,"fr","f")}if(S.resultant>1e-9)s+=arr(u[0]*S.resultant*-S.dir,u[1]*S.resultant*-S.dir,"r","R")}
  if(P.angle)s+=psT(B[0]-30,164-4,PSX(P.angle)+"°","psm");if(o.live)s+=psT(150,16,S.static?"not moving":"a = "+psNum(S.accel,"m/s²"),"psl")}
 else if(k==="pendulum"){const c=psCalc(k,P),Lp=30+P.L*45,piv=[150,18],th=rad(P.amp||5)*Math.cos(2*Math.PI*t/c.period),bx=piv[0]+Lp*Math.sin(th),by=piv[1]+Lp*Math.cos(th);
  s+=`<path d="M110 18 H190" class="psg"/><path d="M${PSX(piv[0])} ${PSX(piv[1])} L${PSX(bx)} ${PSX(by)}" class="psrod"/><circle cx="${PSX(bx)}" cy="${PSX(by)}" r="10" class="psball"/>`;
  const a=rad(P.amp||5);let d="";for(let i=-12;i<=12;i++){const x=piv[0]+Lp*Math.sin(a*i/12),y=piv[1]+Lp*Math.cos(a*i/12);d+=(i>-12?"L":"M")+PSX(x)+" "+PSX(y)}s+=`<path d="${d}" class="psdash"/>`+psT(piv[0]+Lp*.5*Math.sin(.05)+12,piv[1]+Lp/2,"L = "+psNum(P.L,"m"),"psm","start");
  if(o.F){const th0=rad(P.amp||5),Tt=Math.max(0,3*Math.cos(th)-2*Math.cos(th0)),ux=(piv[0]-bx)/Lp,uy=(piv[1]-by)/Lp;s+=psArrow(bx,by,bx,by+36,"fr","W")+psArrow(bx,by,bx+ux*36*Tt,by+uy*36*Tt,"w","T")}
  if(o.V){const w=2*Math.PI/c.period,th0=rad(P.amp||5),sg=-Math.sign(Math.sin(w*t))||0,sp2=Math.abs(Math.sin(w*t))*40,tx=Math.cos(th),ty=-Math.sin(th);s+=psArrow(bx,by,bx+sg*tx*sp2,by+sg*ty*sp2,"vx","v")}
  if(o.live)s+=psT(150,184,"T = "+psNum(c.period,"s"),"psl")}
 else if(k==="spring"){const c=psCalc(k,P),w=2*Math.PI/c.period,xe=190,ap=(P.amp||.1)/.3*50,x=xe+ap*Math.cos(w*t),left=36;
  s+=`<path d="M${left} 70 V130 M${left} 100 H${left}" class="psg"/><path d="M10 150 H292" class="psg"/>`;const n=10,x0=left,x1=x-20;let d=`M${x0} 100 h8`;const seg=(x1-x0-16)/n;for(let i=0;i<n;i++)d+=` l${PSX(seg/2)} ${i%2?10:-10} l${PSX(seg/2)} ${i%2?-10:10}`;d+=` H${PSX(x1)}`;
  s+=`<path d="${d}" class="psspring"/><rect x="${PSX(x-20)}" y="80" width="40" height="40" rx="4" class="psblock"/>${o.F?"":psT(x,104,P.m+" kg","psm")}<path d="M${xe} 125 V145" class="psdash2"/>`+psT(xe,160,"rest","psm");
  if(o.F){const fx=-(x-xe);s+=psArrow(x,100,x+fx*.9,100,"fr","F")+psArrow(x,100,x,126,"w","W")+psArrow(x,100,x,74,"w","N")}
  if(o.V){const A=P.amp||.1,vv=-A*w*Math.sin(w*t);s+=psArrow(x,62,x+vv/(A*w)*40,62,"vx","v")}
  if(o.live)s+=psT(150,184,"T = "+psNum(c.period,"s")+"   x = "+psNum((P.amp||.1)*Math.cos(w*t),"m"),"psl")}
 else if(k==="wave"){const lam=P.lambda,xm=2.5*lam,sx=250/xm,sy=Math.min(55,60*P.A),y0=95,ph=2*Math.PI*(t/3);let d="";for(let i=0;i<=120;i++){const x=xm*i/120;d+=(i?"L":"M")+PSX(20+x*sx)+" "+PSX(y0-sy*(P.A>0?1:0)*Math.sin(2*Math.PI*x/lam-ph))}
  s+=`<path d="M20 ${y0} H274 M20 ${y0-65} V${y0+65}" class="psax"/>`;const step=lam>=2?1:lam>=1?.5:.25;for(let x=0;x<=xm+1e-9;x+=step)s+=`<path d="M${PSX(20+x*sx)} ${y0-3} V${y0+3}" class="psax"/>`+psT(20+x*sx,y0+16,psNum(x),"psm");
  s+=psT(280,y0+16,"x/m","psm","end")+`<path d="${d}" class="pscurve"/>`;
  const my=PSX(P.A),ay=y0-sy;s+=`<path d="M12 ${y0-sy} H22 M12 ${y0+sy} H22" class="psax"/>`+psT(10,y0-sy+4,psNum(P.A),"psm","end")+psT(10,y0+sy+4,"−"+psNum(P.A),"psm","end");
  if(o.live)s+=psT(150,16,"v = "+psNum(P.f*lam,"m/s")+"   T = "+psNum(1/P.f,"s"),"psl");s+=psT(150,184,"slowed down","psm")}
 else if(k==="refract"||k==="reflect"){const cx=150,by=k==="refract"?95:110,a=rad(P.angle),R=85;let ref="";
  if(k==="refract"){const s2=P.n1*Math.sin(a)/P.n2;s+=`<rect x="0" y="0" width="300" height="${by}" class="psm1"/><rect x="0" y="${by}" width="300" height="${190-by}" class="psm2"/>`+psT(14,16,"n₁ = "+P.n1,"psl","start")+psT(14,184,"n₂ = "+P.n2,"psl","start");
   s+=`<path d="M${cx} 10 V180" class="psdash2"/><path d="M0 ${by} H300" class="psg"/>`;const ix=cx-R*Math.sin(a),iy=by-R*Math.cos(a);s+=psArrow(ix,iy,cx-Math.sin(a)*6,by-Math.cos(a)*6,"ray");s+=`<path d="M${PSX(ix)} ${PSX(iy)} L${cx} ${by}" class="psray"/>`;
   if(s2<=1){const b2=Math.asin(s2);s+=`<path d="M${cx} ${by} L${PSX(cx+R*Math.sin(b2))} ${PSX(by+R*Math.cos(b2))}" class="psray"/>`;if(o.live)s+=psT(cx+30,by+38,"θ₂ = "+psNum(deg(b2),"°"),"psl")}
   else{s+=`<path d="M${cx} ${by} L${PSX(cx+R*Math.sin(a))} ${PSX(by-R*Math.cos(a))}" class="psray"/>`+psT(cx+40,by+30,"total internal reflection","psl")}
   if(o.live)s+=psT(cx-44,by-52,"θ₁ = "+psNum(P.angle,"°"),"psl")}
  else{s+=`<path d="M40 ${by} H260" class="psmirror"/><path d="M${cx} 20 V${by}" class="psdash2"/>`;const ix=cx-R*Math.sin(a),iy=by-R*Math.cos(a),rx=cx+R*Math.sin(a);
   s+=`<path d="M${PSX(ix)} ${PSX(iy)} L${cx} ${by} L${PSX(rx)} ${PSX(iy)}" class="psray"/>`+psArrow(ix,iy,cx-Math.sin(a)*6,by-Math.cos(a)*6,"ray")+psArrow(cx,by,cx+Math.sin(a)*(R*.45),by-Math.cos(a)*(R*.45),"ray");
   if(o.live)s+=psT(cx-40,by-58,"i = "+psNum(P.angle,"°"),"psl")+psT(cx+40,by-58,"r = "+psNum(P.angle,"°"),"psl")}}
 else if(k==="lens"){const L=psLens(P),f=L.f,d=P.d,h=P.h||2,ax=95,cx=150,dm=Math.max(d,isFinite(L.di)?Math.abs(L.di):0,Math.abs(f)),sc=Math.min(130/dm,70/Math.max(h,Math.abs(isFinite(L.hi)?L.hi:0),1)),xo=cx-d*sc,yo=ax-h*sc,xF=cx-f*sc,xF2=cx+f*sc;
  s+=`<path d="M8 ${ax} H292" class="psax"/><path d="M${cx} 20 V170" class="pslens"/>`+(f>0?`<path d="M${cx-7} 30 L${cx} 20 L${cx+7} 30 M${cx-7} 160 L${cx} 170 L${cx+7} 160" class="pslens"/>`:`<path d="M${cx-7} 20 L${cx} 30 L${cx+7} 20 M${cx-7} 170 L${cx} 160 L${cx+7} 170" class="pslens"/>`);
  s+=`<circle cx="${PSX(xF)}" cy="${ax}" r="2.5" class="psdot"/><circle cx="${PSX(xF2)}" cy="${ax}" r="2.5" class="psdot"/>`+psT(xF,ax+13,"F","psm")+psT(xF2,ax+13,"F","psm");
  s+=psArrow(xo,ax,xo,yo,"obj","");
  const y3=yo+(ax-yo)*(cx-xo)/(xF-xo),far=292;const ext=(x1,y1,x2,y2,xe)=>{const m=(y2-y1)/(x2-x1);return[xe,y2+m*(xe-x2)]};
  const r1b=ext(cx,yo,xF2,ax,far),r2b=ext(xo,yo,cx,ax,far);
  s+=`<path d="M${PSX(xo)} ${PSX(yo)} H${cx} L${PSX(r1b[0])} ${PSX(r1b[1])}" class="psray"/><path d="M${PSX(xo)} ${PSX(yo)} L${cx} ${ax} L${PSX(r2b[0])} ${PSX(r2b[1])}" class="psray"/><path d="M${PSX(xo)} ${PSX(yo)} L${cx} ${PSX(y3)} H${far}" class="psray"/>`;
  if(isFinite(L.di)){const xi=cx+L.di*sc,yi=ax-L.hi*sc;if(!L.real||f<0){s+=`<path d="M${cx} ${yo} L${PSX(xi)} ${PSX(yi)} M${cx} ${ax} L${PSX(xi)} ${PSX(yi)} M${cx} ${PSX(y3)} L${PSX(xi)} ${PSX(yi)}" class="psray psvirt"/>`}
   s+=psArrow(xi,ax,xi,yi,"img"+(L.real?"":" virt"),"")+psT(xi,ax+(yi<ax?13:-6),"image","psm")}else s+=psT(150,184,"image at infinity","psm");
  s+=psT(xo,ax+13,"object","psm");if(o.live&&isFinite(L.di))s+=psT(150,12,"v = "+psNum(L.di,"cm")+"   m = "+psNum(L.m,"")+"   "+(L.real?"real":"virtual")+", "+(L.m<0?"inverted":"upright")+", "+(Math.abs(L.m)>1?"magnified":"diminished"),"psl")}
 return s+"</svg>"}
function psOpt(sp){const P=Object.assign({},sp.params);return `<div class="lco pso">${psScene(sp,P,psDur(sp,P),{marker:false,ticks:sp.ticks})}</div>`}
/* ---------- V panel: how the quantities vary (v1.69) ---------- */
const PS_FK={projectile:1,slope:1,pendulum:1,spring:1};
function psQty(sp,P){const k=sp.kind;
 if(k==="projectile"){const c=psCalc(k,P),g=P.g||PS_G;return{T:c.time,L:[{n:"vₓ",u:"m/s",f:()=>c.vx},{n:"v_y",u:"m/s",f:t=>c.vy-g*t},{n:"a",u:"m/s²",f:()=>-g}],note:"Only gravity acts: aₓ = 0 and a_y = −g, so vₓ stays constant while v_y changes by g every second."}}
 if(k==="slope"){const S=psSlope(P);return S.accel>1e-9?{T:psDur(sp,P),L:[{n:"a",u:"m/s²",f:()=>S.accel},{n:"v",u:"m/s",f:t=>S.accel*t},{n:"s",u:"m",f:t=>.5*S.accel*t*t}],note:"The resultant force is constant, so the acceleration is constant."}:{T:0,L:[],note:"The block does not move: friction balances the pull down the slope, so a = 0."}}
 if(k==="pendulum"){const c=psCalc(k,P),w=2*Math.PI/c.period,t0=rad(P.amp||5),g=P.g||PS_G,L=P.L;return{T:2*c.period,L:[{n:"θ",u:"°",f:t=>deg(t0*Math.cos(w*t))},{n:"v",u:"m/s",f:t=>L*t0*w*Math.abs(Math.sin(w*t))},{n:"a_t",u:"m/s²",f:t=>-g*Math.sin(t0*Math.cos(w*t))}],note:"Fastest at the bottom (θ = 0), momentarily at rest at the ends, where the restoring pull is largest."}}
 if(k==="spring"){const c=psCalc(k,P),w=2*Math.PI/c.period,A=P.amp||.1;return{T:2*c.period,L:[{n:"x",u:"m",f:t=>A*Math.cos(w*t)},{n:"v",u:"m/s",f:t=>-A*w*Math.sin(w*t)},{n:"a",u:"m/s²",f:t=>-A*w*w*Math.cos(w*t)}],note:"a = −ω²x: the acceleration always points to the rest position and is largest at the ends."}}
 return null}
function psReadout(sp,P,t){const k=sp.kind,r=[];
 if(k==="motion"){const M=psMotion(sp,P),q=psMV(M,Math.min(t,M.T));r.push(["t",psNum(Math.min(t,M.T),"s")],["v",psNum(q.v,"m/s")],["s",psNum(q.s,"m")],["a",psNum(q.a,"m/s²")])}
 else if(k==="wave"){r.push(["f",psNum(P.f,"Hz")],["λ",psNum(P.lambda,"m")],["T = 1/f",psNum(1/P.f,"s")],["v = fλ",psNum(P.f*P.lambda,"m/s")],["A",psNum(P.A,"m")])}
 else if(k==="refract"){const a=rad(P.angle),s2=P.n1*Math.sin(a)/P.n2;r.push(["n₁",psNum(P.n1)],["n₂",psNum(P.n2)],["θ₁",psNum(P.angle,"°")],["θ₂",s2<=1?psNum(deg(Math.asin(s2)),"°"):"total internal reflection"],["speed in 1",psNum(3/P.n1,"×10⁸ m/s")],["speed in 2",psNum(3/P.n2,"×10⁸ m/s")])}
 else if(k==="reflect"){r.push(["angle i",psNum(P.angle,"°")],["angle r",psNum(P.angle,"°")],["i = r","always"])}
 else if(k==="lens"){const L=psLens(P);r.push(["f",psNum(L.f,"cm")],["u",psNum(P.d,"cm")],["v",isFinite(L.di)?psNum(L.di,"cm"):"∞"],["m",isFinite(L.di)?psNum(L.m,""):"—"],["image",isFinite(L.di)?(L.real?"real":"virtual")+", "+(L.m<0?"inverted":"upright")+", "+(Math.abs(L.m)>1?"magnified":"diminished"):"at infinity"]);
  if(isFinite(L.di))return{chips:r,eq:"1/f = 1/u + 1/v  →  1/"+psNum(L.f)+" = 1/"+psNum(P.d)+" + 1/"+psNum(L.di)}}
 return{chips:r}}
function psPanel(sp,P,t){const Q=psQty(sp,P);let h=`<div class="psvp">`;
 if(Q&&Q.L.length&&Q.T>0){const n=Q.L.length,H=n*48+4,T=Q.T,tt=psPeriodic(sp.kind)?t%T:Math.min(t,T);let g=`<svg class="psq" viewBox="0 0 300 ${H}">`;
  Q.L.forEach((q,i)=>{const y0=4+i*48,hh=36;let mn=0,mx=0;for(let j=0;j<=60;j++){const v=q.f(T*j/60);mn=Math.min(mn,v);mx=Math.max(mx,v)}if(mx-mn<1e-9){mx+=1;mn-=1}const pd=(mx-mn)*.12;mn-=pd;mx+=pd;
   const X=u=>96+196*u/T,Y=v=>y0+hh*(1-(v-mn)/(mx-mn));let d="";for(let j=0;j<=60;j++){const u=T*j/60;d+=(j?"L":"M")+PSX(X(u))+" "+PSX(Y(q.f(u)))}
   const cur=q.f(tt);g+=`<path d="M96 ${PSX(Y(0))} H292" class="psqz"/><path d="${d}" class="psqc"/><circle cx="${PSX(X(tt))}" cy="${PSX(Y(cur))}" r="5" class="psqd"/>`+psT(2,y0+16,q.n,"psqn","start")+psT(2,y0+32,psNum(cur,q.u),"psqv","start")});
  h+=g+`</svg>`}
 else if(Q&&Q.note)h+=`<div class="psnote">${esc(Q.note)}</div>`;
 if(!Q){const R=psReadout(sp,P,t);if(R.eq)h+=`<div class="pseq">${esc(R.eq)}</div>`;h+=`<div class="psrd">${R.chips.map(c=>`<span><i>${esc(c[0])}</i><b>${esc(c[1])}</b></span>`).join("")}</div>`}
 return h+`</div>`}
/* ---------- runtime ---------- */
const PS={};
function psCtl(sp){const D=PS_D[sp.kind]||{},out=[];(sp.controls||(sp.kind==="lens"?["d","f"]:[])).forEach(c=>{const o=typeof c==="string"?{p:c}:c,d=D[o.p];if(!d)return;out.push({p:o.p,min:o.min!=null?o.min:d[0],max:o.max!=null?o.max:d[1],step:o.step||d[2],label:o.label||d[3],unit:o.unit!=null?o.unit:d[4]})});return out}
function psCard(id,sp,o){o=o||{};const prev=PS[id];if(prev&&prev.raf)cancelAnimationFrame(prev.raf);const dur=psDur(sp,Object.assign({},sp.params));
 const ui=(o.q&&S.run&&S.run.ui&&S.run.ui.ps)||{};const st=PS[id]={sp,P:Object.assign({},sp.params,o.over||{}),t:sp.t!=null?sp.t:(o.t0||0),playing:false,speed:1,raf:0,o,dur,m:ui.m==="F"&&!PS_FK[sp.kind]?null:(ui.m||null)};
 if(o.t0==null&&sp.t==null)st.t=psPeriodic(sp.kind)||sp.kind==="projectile"||sp.kind==="slope"||sp.kind==="motion"?0:0;
 const allow=o.allow!==false,anim=dur>0&&sp.play!==false&&allow;
 const flags=o.q&&allow?`<div class="psfl"><button type="button" class="btn w psfb${st.m==="v"?" on":""}" data-psa="v|${id}" aria-pressed="${st.m==="v"}"><i>v</i>VARIATION</button>${PS_FK[sp.kind]?`<button type="button" class="btn w psfb${st.m==="F"?" on":""}" data-psa="F|${id}" aria-pressed="${st.m==="F"}"><i>F</i>FORCES</button>`:""}</div>`:"";
 return `<div class="card pscard" data-psw="${id}"><div data-psv>${psInner(st)}</div>${flags}${anim?`<div class="psctl"><button type="button" class="psbtn" data-psa="play|${id}" aria-label="Play">▶</button><input type="range" class="psscrub" data-psa="scrub|${id}" min="0" max="1000" value="0"><button type="button" class="psbtn psspd" data-psa="spd|${id}">1×</button></div>`:""}</div>`}
const psOpts=(sp,o,st)=>({live:sp.live===true||o.live,arrows:o.q?(sp.arrows===true&&sp.kind==="slope")||!!(st&&st.m==="F"&&sp.kind==="slope"):sp.arrows!==false&&sp.kind==="slope",marks:sp.marks===true,ticks:sp.ticks,marker:true,V:!!(o.q&&st&&st.m==="v"),F:!!(o.q&&st&&st.m==="F")});
const psInner=st=>psScene(st.sp,st.P,st.t,psOpts(st.sp,st.o,st))+(st.o.q&&st.m==="v"?psPanel(st.sp,st.P,st.t):"");
function psDraw(id){const st=PS[id],w=document.querySelector(`[data-psw="${id}"]`);if(!st||!w)return false;const v=w.querySelector("[data-psv]");if(v)v.innerHTML=psInner(st);const sc=w.querySelector(".psscrub");if(sc&&st.dur>0)sc.value=Math.round(1000*(psPeriodic(st.sp.kind)?(st.t%st.dur)/st.dur:Math.min(1,st.t/st.dur)));return true}
function psPause(id){const st=PS[id];if(!st)return;st.playing=false;if(st.raf)cancelAnimationFrame(st.raf);st.raf=0;const b=document.querySelector(`[data-psw="${id}"] .psbtn`);if(b)b.textContent="▶"}
function psPlay(id){const st=PS[id];if(!st)return;st.dur=psDur(st.sp,st.P);if(!psPeriodic(st.sp.kind)&&st.t>=st.dur-1e-6)st.t=0;st.playing=true;let last=performance.now();const b=document.querySelector(`[data-psw="${id}"] .psbtn`);if(b)b.textContent="❚❚";
 const tick=now=>{if(!st.playing||!document.querySelector(`[data-psw="${id}"]`)){return}const dt=Math.min(.1,(now-last)/1000)*st.speed;last=now;st.t+=dt;if(!psPeriodic(st.sp.kind)&&st.t>=st.dur){st.t=st.dur;psDraw(id);psPause(id);return}psDraw(id);st.raf=requestAnimationFrame(tick)};st.raf=requestAnimationFrame(tick)}
function psSet(id,over,t){const st=PS[id];if(!st)return;if(over)Object.assign(st.P,over);if(t!=null)st.t=t;st.dur=psDur(st.sp,st.P);psDraw(id)}
/* ---------- question logic ---------- */
function psInit(q){if(q.mode==="read")return{};if(q.mode==="fit")return{p:Object.assign({},q.sim.params)};return null}
function psAsk(q){return q.ask||[]}
function psOptsPredict(){return["Increases","Decreases","No change"]}
function psPredExp(q){const A=psQ(q.sim,q.sim.params,q.ask[0]),B=psQ(q.sim,Object.assign({},q.sim.params,q.change),q.ask[0]),sc=Math.max(Math.abs(A),Math.abs(B),1e-12);return Math.abs(A-B)<1e-6*sc?2:B>A?0:1}
function psOk(v,e,tol){return isFinite(v)&&Math.abs(v-e)<=Math.max(Math.abs(e)*tol,1e-9)}
function psScore(q,a){if(a==null)return 0;const tol=q.tol||.02;switch(q.mode){
 case"read":{const ks=psAsk(q);let sc=0;ks.forEach((k,i)=>{if(psOk(psParse(a[i],k.unit!=null?k.unit:PS_UN[k.what]),psQ(q.sim,q.sim.params,k),tol))sc++});return sc/ks.length}
 case"fit":{const t=q.target;return psOk(psQ(q.sim,a.p,t),t.value*(t.unit?psUnit(t.unit).p:1),q.tol||.03)?1:0}
 case"predict":return a===psPredExp(q)?1:0}return 0}
function psAnswered(q,a){if(a==null)return false;if(q.mode==="read")return Object.values(a).some(v=>String(v).trim()!=="");if(q.mode==="fit")return true;return true}
function psShowC(q){if(q.mode==="read")return psAsk(q).map(k=>psFmt(psQ(q.sim,q.sim.params,k),k.unit!=null?k.unit:PS_UN[k.what])+" ("+(k.label||k.what)+")").join("; ");
 if(q.mode==="fit"){const t=q.target;return t.what+" = "+t.value+(t.unit?" "+t.unit:"")}return psOptsPredict()[psPredExp(q)]}
function psShowA(q,a){if(a==null)return"No answer";if(q.mode==="read")return Object.values(a).map(v=>v||"?").join("; ");if(q.mode==="fit"){return Object.entries(a.p).filter(([k,v])=>(q.sim.controls||[]).some(c=>(c.p||c)===k)).map(([k,v])=>k+" = "+v).join(", ")}return psOptsPredict()[a]}
/* ---------- UI ---------- */
function psUI(q,a,ch,R){const sp=q.sim;let h="";const P=q.mode==="fit"?a.p:sp.params;
 const allow=psAllow(R);h+=psCard("q",sp,{over:q.mode==="fit"?a.p:null,q:true,allow});
 const cs=q.mode==="fit"||allow?psCtl(sp):[];if(cs.length)h+=`<div class="card psc">${cs.map(c=>`<div class="psrow"><label class="nwlab">${esc(c.label)}: <b data-psv2="${c.p}">${psNum(+(q.mode==="fit"?a.p[c.p]:sp.params[c.p]),c.unit)}</b></label><input type="range" class="ecrange" data-psc="${c.p}" min="${c.min}" max="${c.max}" step="${c.step}" value="${q.mode==="fit"?a.p[c.p]:sp.params[c.p]}"${ch?" disabled":""}></div>`).join("")}${q.mode==="fit"?"":`<div class="ecnote">The answer is for the starting values.</div>`}</div>`;
 if(q.mode==="read"){h+=`<div class="card nwfs">${psAsk(q).map((k,i)=>{const e=psQ(sp,sp.params,k),u=k.unit!=null?k.unit:PS_UN[k.what],ok=ch&&psOk(psParse(a[i],u),e,q.tol||.02);return `<div class="nwf"><label class="nwlab">${esc(k.label||k.what)}</label><div class="ecrow"><input class="nwin${ch?ok?" ok":" bad":""}" data-psi="${i}" value="${esc(a[i]||"")}" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0"${ch?" disabled":""}><span class="ecu">${esc(u)}</span></div></div>`}).join("")}</div>`;
  if(ch&&psScore(q,a)<1)h+=`<div class="gro">${esc(psShowC(q))}</div>`}
 else if(q.mode==="fit"){const t=q.target,qv=psQ(sp,a.p,t),ok=ch&&psScore(q,a)>=1;h+=`<div class="card psc"><div class="ecnote">Target: ${esc(t.what)} = ${esc(t.value+(t.unit?" "+t.unit:""))}</div><div class="ecnote${ch?ok?" ok":" bad":""}" data-psq>Now: ${esc(psFmt(qv,t.unit||PS_UN[t.what]))}</div></div>`;if(ch&&!ok)h+=`<div class="gro">Target: ${esc(psShowC(q))}</div>`}
 else{const ex=psPredExp(q);h+=`<div class="ecch">${psOptsPredict().map((t,i)=>`<button type="button" class="lab${a===i?" sel":""}${ch?(i===ex?" ok":a===i?" bad":""):""}" data-psp="${i}"${ch?" disabled":""}>${esc(t)}</button>`).join("")}</div>`;if(ch&&a!==ex)h+=`<div class="gro">Answer: ${esc(psOptsPredict()[ex])}</div>`}
 return `<div data-psq0>${h}</div>`}
function psRedraw(){const R=S.run,q=curQ(),w=document.querySelector("[data-psq0]");if(!R||!q||!w)return;w.outerHTML=psUI(q,R.ans[R.i],R.checked,R);refreshBtn()}
const psAllow=R=>!!R&&(R.mode==="study"||!!R.checked);
function psFigure(q,R){if(q.type==="sim"||!q.sim)return"";return psCard("qf",q.sim,{q:true,allow:psAllow(R)})}
/* ---------- authoring checks ---------- */
function psSpecCheck(sp,tag){if(!sp||!PS_D[sp.kind])return tag+".kind must be one of "+Object.keys(PS_D).join(", ");if(!sp.params||typeof sp.params!=="object")return tag+" needs params (use {} for motion with segments)";
 const P=sp.params||{};for(const[k,v]of Object.entries(P))if(typeof v!=="number"||!isFinite(v))return tag+".params."+k+" must be a number";
 const need={projectile:["v","angle"],slope:["m"],pendulum:["L"],spring:["k","m"],wave:["f","lambda","A"],refract:["n1","n2","angle"],reflect:["angle"],lens:["d"],motion:[]}[sp.kind];for(const n of need)if(P[n]==null)return tag+".params needs "+n;
 if(sp.kind==="lens"&&P.f==null&&P.di==null)return tag+" lens needs f (or di)";if(sp.kind==="lens"&&P.f===0)return tag+" lens f cannot be 0";
 if(sp.kind==="motion"){if(sp.segments){for(const g of sp.segments)if(!(g.t>0))return tag+" each segment needs t above 0"}else if(!(P.t>0))return tag+" motion needs params.t or segments"}
 if((sp.kind==="refract"||sp.kind==="reflect")&&P.angle>=90)return tag+" angle must be below 90";
 if(sp.controls){const D=PS_D[sp.kind];for(const c of sp.controls)if(!D[typeof c==="string"?c:c.p])return tag+" unknown control "+(c.p||c)}return null}
function psCheck(q){let e=null;if(q.sim){e=psSpecCheck(q.sim,"sim");if(e)return e}if(q.type!=="sim")return null;if(!q.sim)return"sim question needs sim";if(!["read","fit","predict"].includes(q.mode))return"sim mode must be read, fit or predict";
 const okAsk=(k)=>{if(!k||!k.what)return"ask needs what";const v=psQ(q.sim,q.sim.params,k);return isFinite(v)?null:"ask "+k.what+" has no value for this scene (check the name, or total internal reflection)"};
 if(q.mode==="read"){if(!Array.isArray(q.ask)||!q.ask.length)return"read needs ask";for(const k of q.ask){e=okAsk(k);if(e)return e}}
 if(q.mode==="fit"){if(!q.target||typeof q.target.value!=="number")return"fit needs target {what,value,unit}";e=okAsk(q.target);if(e)return e;if(!(q.sim.controls||[]).length)return"fit needs controls"}
 if(q.mode==="predict"){if(!Array.isArray(q.ask)||q.ask.length!==1)return"predict needs one ask";e=okAsk(q.ask[0]);if(e)return e;if(!q.change)return"predict needs change";for(const k of Object.keys(q.change))if(typeof q.change[k]!=="number")return"change values must be numbers";const B=psQ(q.sim,Object.assign({},q.sim.params,q.change),q.ask[0]);if(!isFinite(B))return"the changed values give no result"}
 return null}
/* ---------- events ---------- */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-psa],[data-psp]");if(!b)return;if(b.dataset.psa){const[k,id]=b.dataset.psa.split("|"),st=PS[id];if(!st)return;if(k==="v"||k==="F"){st.m=st.m===k?null:k;const R0=S.run;if(R0){R0.ui.ps=R0.ui.ps||{};R0.ui.ps.m=st.m}document.querySelectorAll(`[data-psw="${id}"] .psfb`).forEach(x=>{const on=x.dataset.psa.split("|")[0]===st.m;x.classList.toggle("on",on);x.setAttribute("aria-pressed",String(on))});psDraw(id)}else if(k==="play"){st.playing?psPause(id):psPlay(id)}else if(k==="spd"){st.speed=st.speed===1?2:st.speed===2?.5:1;b.textContent=(st.speed===.5?"½":st.speed)+"×"}return}
 const R=S.run,q=curQ();if(!R||R.checked||!q||q.type!=="sim")return;R.ans[R.i]=+b.dataset.psp;psRedraw()});
document.addEventListener("input",e=>{const el=e.target;if(!el.dataset)return;
 if(el.dataset.psa&&el.dataset.psa.startsWith("scrub|")){const id=el.dataset.psa.split("|")[1],st=PS[id];if(!st)return;psPause(id);st.dur=psDur(st.sp,st.P);st.t=st.dur*el.value/1000;const v=document.querySelector(`[data-psw="${id}"] [data-psv]`);if(v)v.innerHTML=psInner(st);return}
 const R=S.run,q=curQ();if(!R||!q||q.type!=="sim")return;
 if(el.dataset.psi!==undefined){if(R.checked)return;R.ans[R.i][el.dataset.psi]=el.value;refreshBtn();return}
 if(el.dataset.psc!==undefined){if(R.checked)return;const p=el.dataset.psc,v=+el.value,st=PS.q;if(q.mode==="fit")R.ans[R.i].p[p]=v;if(st){st.P[p]=v;st.dur=psDur(st.sp,st.P);psDraw("q")}const lab=document.querySelector(`[data-psv2="${p}"]`);const c=psCtl(q.sim).find(x=>x.p===p);if(lab)lab.textContent=psNum(v,c&&c.unit);
  if(q.mode==="fit"){const t=q.target,x=document.querySelector("[data-psq]");if(x)x.textContent="Now: "+psFmt(psQ(q.sim,R.ans[R.i].p,t),t.unit||PS_UN[t.what])}refreshBtn()}});
/* ---------- lessons ---------- */
const _psFig=lgFlowFig,_psSnap=lgFlowSnap,_psApply=lgFlowApply,_psFCheck=lgFlowCheck;
lgFlowFig=function(f){let h=_psFig(f);if(f.sim)h+=psCard("fl",Object.assign({},f.sim,{play:false}),{live:f.sim.live!==false});return h};
lgFlowSnap=function(prev,b,f){const o=_psSnap(prev,b,f),p=prev&&prev.ps?prev.ps:{set:{},t:0};o.ps={set:Object.assign({},p.set,b.sset||{}),t:b.st!==undefined?b.st:p.t,play:!!b.splay};return o};
lgFlowApply=async function(s,animate,wait){await _psApply(s,animate,wait);const e=s.lfig&&s.lfig.ps;if(!e||!PS.fl)return;const st=PS.fl;if(!document.querySelector('[data-psw="fl"]'))return;psSet("fl",e.set,null);const dur=st.dur||psDur(st.sp,st.P);
 if(e.play&&animate&&dur>0){st.t=0;psDraw("fl");const sp=Math.min(dur,6),n=Math.max(8,Math.round(sp*30));for(let i=1;i<=n;i++){const ok=await wait(1000*sp/n);if(ok===false)return;st.t=dur*i/n;psDraw("fl")}}
 else psSet("fl",null,e.play?dur:(e.t>1?e.t:dur*e.t))};
lgFlowCheck=function(f){const e=_psFCheck(f);if(e)return e;if(f.sim){const x=psSpecCheck(f.sim,"flow.sim");if(x)return x}return null};
