/* v1.85 Optics builder lab (laptops): free-form ray optics. Rays, beams, point sources, an object arrow; lenses, mirrors, glass blocks, prisms, screens. 10 px = 1 cm. */
const OB={W:620,H:420,U:10,AX:210,KIND:{ray:"Ray",beam:"Beam",point:"Point source",obj:"Object",lens:"Lens",mirror:"Plane mirror",cmirror:"Curved mirror",block:"Glass block",prism:"Prism",screen:"Screen"},DISP:[-.03,0,.06],WC:["#ff4d4d","#2fbf6a","#4f7cff"]};
let ob=null;
function obNew(){return{e:[],tool:"sel",sel:null,axis:true,rz:0,msg:"",drag:null,res:null,open:{sel:true,img:true,wd:false,ex:false}}}
const obId=k=>{let i=1;while(ob.e.some(q=>q.id===k+i))i++;return k+i};
OB.TM={lensc:["lens",{f:10}],lensd:["lens",{f:-10}],mirrorv:["cmirror",{f:10}],mirrorx:["cmirror",{f:-10}]};
OB.nm=e=>e.k==="lens"?(e.f<0?"Concave (diverging) lens":"Convex (converging) lens"):e.k==="cmirror"?(e.f<0?"Convex mirror":"Concave mirror"):e.k==="mirror"?"Plane mirror":OB.KIND[e.k];
const obDef={ray:{a:0,w:false},beam:{a:0,wd:6,n:7,w:false},point:{a:0,sp:50,n:9,w:false},obj:{h:3},lens:{a:0,L:14,f:10},mirror:{a:0,L:14},cmirror:{a:0,L:14,f:10},block:{a:0,W:12,H:8,n:1.5},prism:{a:0,S:10,n:1.5},screen:{a:0,L:14}};
function obAdd(k,x,y,o){const e=Object.assign({k,id:obId(k[0]),x,y},JSON.parse(JSON.stringify(obDef[k])),o||{});ob.e.push(e);return e}
const obAx=e=>{const a=(e.a||0)*Math.PI/180;return[Math.cos(a),-Math.sin(a)]},obTg=e=>{const A=obAx(e);return[-A[1],A[0]]};
function obPoly(e){const A=obAx(e),T=obTg(e),U=OB.U,P=e.k==="block"?[[-e.W/2,-e.H/2],[e.W/2,-e.H/2],[e.W/2,e.H/2],[-e.W/2,e.H/2]]:[[0,-e.S*.577],[e.S/2,e.S*.289],[-e.S/2,e.S*.289]];return P.map(q=>[e.x+(q[0]*A[0]+q[1]*T[0])*U,e.y+(q[0]*A[1]+q[1]*T[1])*U])}
const obSeg=e=>{const T=obTg(e),h=e.L*OB.U/2;return[[e.x-T[0]*h,e.y-T[1]*h],[e.x+T[0]*h,e.y+T[1]*h]]};
function obHit(p,d,a,b){const ex=b[0]-a[0],ey=b[1]-a[1],den=d[0]*ey-d[1]*ex;if(Math.abs(den)<1e-9)return null;const t=((a[0]-p[0])*ey-(a[1]-p[1])*ex)/den,s=((a[0]-p[0])*d[1]-(a[1]-p[1])*d[0])/den;return(t>1e-4&&s>=0&&s<=1)?{t,s}:null}
function obTrace(){const rays=[],U=OB.U,srcs=ob.e.filter(e=>["ray","beam","point","obj"].includes(e.k)),els=ob.e.filter(e=>!["ray","beam","point","obj"].includes(e.k));
 srcs.forEach(s=>{const A=obAx(s),T=obTg(s),list=[];
  if(s.k==="ray")list.push([[s.x,s.y],A]);
  else if(s.k==="beam")for(let i=0;i<s.n;i++){const o=s.n>1?(i/(s.n-1)-.5)*s.wd*U:0;list.push([[s.x+T[0]*o,s.y+T[1]*o],A])}
  else if(s.k==="point")for(let i=0;i<s.n;i++){const an=((s.a||0)+(s.n>1?(i/(s.n-1)-.5)*s.sp:0))*Math.PI/180;list.push([[s.x,s.y],[Math.cos(an),-Math.sin(an)]])}
  else{const tip=[s.x,s.y-s.h*U];for(let i=0;i<7;i++){const an=(i/6-.5)*50*Math.PI/180;list.push([tip,[Math.cos(an),-Math.sin(an)]])}}
  const cols=s.w?[0,1,2]:[-1];list.forEach(([o,d0],ri)=>cols.forEach(c=>{let p=o.slice(),d=d0.slice(),pts=[p.slice()],hits=0,first=null,dead=false;
   for(let it=0;it<40;it++){let best=null;
    els.forEach(e=>{if(e.k==="block"||e.k==="prism"){const P=obPoly(e);P.forEach((v,i)=>{const w=P[(i+1)%P.length],h=obHit(p,d,v,w);if(h&&(!best||h.t<best.t))best={t:h.t,e,edge:[v,w]}})}else{const sg=obSeg(e),h=obHit(p,d,sg[0],sg[1]);if(h&&(!best||h.t<best.t))best={t:h.t,e,s:h.s}}});
    if(!best){const tx=d[0]>0?(OB.W-p[0])/d[0]:d[0]<0?-p[0]/d[0]:1e9,ty=d[1]>0?(OB.H-p[1])/d[1]:d[1]<0?-p[1]/d[1]:1e9,t=Math.min(tx,ty);pts.push([p[0]+d[0]*t,p[1]+d[1]*t]);break}
    const q=[p[0]+d[0]*best.t,p[1]+d[1]*best.t],e=best.e;pts.push(q);hits++;if(!first)first=e;p=q;
    if(e.k==="screen"){dead=true;break}
    if(e.k==="lens"||e.k==="mirror"||e.k==="cmirror"){const A=obAx(e),T=obTg(e),u=d[0]*A[0]+d[1]*A[1],w=d[0]*T[0]+d[1]*T[1],hh=((q[0]-e.x)*T[0]+(q[1]-e.y)*T[1])/U;let nd;
     if(e.k==="mirror")nd=[-u*A[0]+w*T[0],-u*A[1]+w*T[1]];
     else{const f=e.f||1e9,s2=e.k==="lens"?Math.sign(u)||1:-(Math.sign(u)||1),mu=w/Math.max(Math.abs(u),1e-6),m2=mu-hh/f;nd=[s2*A[0]+m2*T[0],s2*A[1]+m2*T[1]]}
     const l=Math.hypot(nd[0],nd[1]);d=[nd[0]/l,nd[1]/l];p=[q[0]+d[0]*.01,q[1]+d[1]*.01];continue}
    const [v,wv]=best.edge;let N=[wv[1]-v[1],-(wv[0]-v[0])];const nl=Math.hypot(N[0],N[1]);N=[N[0]/nl,N[1]/nl];const cen=[e.x,e.y];if((v[0]-cen[0])*N[0]+(v[1]-cen[1])*N[1]<0)N=[-N[0],-N[1]];
    const dn=d[0]*N[0]+d[1]*N[1],nn=e.n+(e.n-1)*(c>=0?OB.DISP[c]:0),ent=dn<0,n1=ent?1:nn,n2=ent?nn:1,Nn=ent?N:[-N[0],-N[1]],ci=-(d[0]*Nn[0]+d[1]*Nn[1]),r=n1/n2,s2=r*r*(1-ci*ci);
    if(s2>1){d=[d[0]-2*dn*N[0],d[1]-2*dn*N[1]]}else{const k=r*ci-Math.sqrt(1-s2);d=[r*d[0]+k*Nn[0],r*d[1]+k*Nn[1]]}
    p=[q[0]+d[0]*.01,q[1]+d[1]*.01]}
   rays.push({pts,col:c<0?"#e94f37":OB.WC[c],src:s.id,hits,first,dead,fin:{q:pts[pts.length-2],e:[pts[pts.length-1][0]-pts[pts.length-2][0],pts[pts.length-1][1]-pts[pts.length-2][1]]},ri})}))});
 return rays}
function obImage(rays){const o=ob.e.find(e=>e.k==="obj");if(!o)return null;const R=rays.filter(r=>r.src===o.id&&r.hits>0&&!r.dead&&(r.col==="#e94f37"));if(R.length<2)return{msg:"The object's rays have not met any optics yet."};
 const xs=[],ys=[],ss=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i].fin,b=R[j].fin,den=a.e[0]*b.e[1]-a.e[1]*b.e[0];if(Math.abs(den)<1e-6*Math.hypot(...a.e)*Math.hypot(...b.e))continue;const s=((b.q[0]-a.q[0])*b.e[1]-(b.q[1]-a.q[1])*b.e[0])/den,la=Math.hypot(...a.e);xs.push(a.q[0]+a.e[0]*s);ys.push(a.q[1]+a.e[1]*s);ss.push(s)}
 if(xs.length<2)return{msg:"The rays leave parallel: the image is at infinity."};const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)]},I=[med(xs),med(ys)],real=med(ss)>0,U=OB.U,tip=[o.x,o.y-o.h*U],m=(OB.AX-I[1])/(OB.AX-tip[1]);
 const cnt={};R.forEach(r=>{if(r.first)cnt[r.first.id]=(cnt[r.first.id]||0)+1});const fid=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],fe=ob.e.find(e=>e.id===fid),u=fe?Math.abs(fe.x-o.x)/U:null,v=fe?Math.abs(I[0]-fe.x)/U:null;
 if(Math.abs(I[0])>5000||Math.abs(I[1])>5000)return{msg:"The rays are almost parallel: the image is very far away."};return{I,real,m,u,v,f:fe&&fe.f,el:fe}}
/* draw */
function obDraw(){const sv=$("obs");if(!sv)return;const rays=obTrace(),im=obImage(rays);ob.res=im;let h="";const U=OB.U;
 if(ob.axis)h+=`<path d="M0 ${OB.AX}H${OB.W}" stroke="#9fb0e0" stroke-width="2" stroke-dasharray="8 6"/>`;
 ob.e.forEach(e=>{const on=ob.sel===e.id,st=on?"#4f7cff":"#1b2a5c",tr=`translate(${e.x} ${e.y}) rotate(${-(e.a||0)})`;
  if(e.k==="block"||e.k==="prism")h+=`<path d="M${obPoly(e).map(p=>p.join(" ")).join("L")}Z" fill="#8fb5ff" fill-opacity=".28" stroke="${st}" stroke-width="3" stroke-linejoin="round"/>`;
  else if(e.k==="lens"){const L=e.L*U/2,c=e.f>=0?1:-1;h+=`<g transform="${tr}"><path d="M0 ${-L}V${L}" stroke="${st}" stroke-width="3"/><path d="M${-8*c} ${-L+c*10}L0 ${-L}L${8*c} ${-L+c*10}M${-8*c} ${L-c*10}L0 ${L}L${8*c} ${L-c*10}" stroke="${st}" stroke-width="3" fill="none" stroke-linecap="round"/>${[-1,1].map(s=>`<circle cx="${s*Math.abs(e.f)*U}" cy="0" r="3.5" fill="#fff" stroke="#e94f37" stroke-width="2"/>`).join("")}</g>`}
  else if(e.k==="mirror"||e.k==="cmirror"){const L=e.L*U/2,b=e.k==="cmirror"?(e.f>=0?-1:1)*Math.min(10,L*.25):0;h+=`<g transform="${tr}"><path d="M${b} ${-L}Q${-b} 0 ${b} ${L}" stroke="${st}" stroke-width="4" fill="none" stroke-linecap="round"/>${Array.from({length:8},(_,i)=>{const y=-L+(i+.5)*2*L/8;return`<path d="M${b*(1-(y/L)**2)*.0+0} ${y}l7 6" stroke="#9fb0e0" stroke-width="2"/>`}).join("")}${e.k==="cmirror"?[1,-1].map(s=>`<circle cx="${s*Math.abs(e.f)*U}" cy="0" r="3.5" fill="#fff" stroke="#e94f37" stroke-width="2"/>`).join(""):""}</g>`}
  else if(e.k==="screen"){const L=e.L*U/2;h+=`<g transform="${tr}"><path d="M0 ${-L}V${L}" stroke="${on?"#4f7cff":"#5a6a9a"}" stroke-width="7" stroke-linecap="round"/></g>`}
  else if(e.k==="obj")h+=`<path d="M${e.x} ${e.y}V${e.y-e.h*U+8}" stroke="${st}" stroke-width="4"/><path d="M${e.x-6} ${e.y-e.h*U+10}L${e.x} ${e.y-e.h*U}L${e.x+6} ${e.y-e.h*U+10}Z" fill="${st}"/>`;
  else{h+=`<g transform="${tr}">`+(e.k==="beam"?`<path d="M0 ${-e.wd*U/2}V${e.wd*U/2}" stroke="${st}" stroke-width="5" stroke-linecap="round"/>`:"")+`<circle r="7" fill="#f0a500" stroke="${st}" stroke-width="3"/></g>`}
  if(on&&!["block","prism"].includes(e.k))h+=`<circle cx="${e.x}" cy="${e.y}" r="16" fill="none" stroke="#4f7cff" stroke-width="2" stroke-dasharray="4 3"/>`});
 rays.forEach(r=>{h+=`<path d="M${r.pts.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}" fill="none" stroke="${r.col}" stroke-width="2.4" stroke-linejoin="round" stroke-opacity="${r.col==="#e94f37"?.9:.85}"/>`;if(im&&im.I&&r.col==="#e94f37"&&r.hits>0&&!r.dead&&!im.real){const a=r.fin.q,b=im.I;h+=`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#e94f37" stroke-width="1.5" stroke-dasharray="5 5" opacity=".55"/>`}});
 if(im&&im.I){const o=ob.e.find(e=>e.k==="obj");h+=`<path d="M${im.I[0]} ${OB.AX}L${im.I[0]} ${im.I[1]}" stroke="#8a5cf6" stroke-width="4" ${im.real?"":'stroke-dasharray="6 5"'}/><circle cx="${im.I[0]}" cy="${im.I[1]}" r="5" fill="#8a5cf6"/>`}
 sv.innerHTML=h;obRead()}
function obRead(){const r=$("obr");if(!r)return;const im=ob.res,ch=(c,t)=>`<span class="lb-chip" style="--c:${c}"><i></i>${t}</span>`;let t="";
 if(ob.msg)t=`<span class="lb-err">${esc(ob.msg)}</span>`;else if(im&&im.I){t=ch("#8a5cf6",im.real?"Real image":"Virtual image")+ch("#4f7cff",im.m<0?"Inverted":"Upright")+ch("#e94f37","m = <b>"+(Math.round(im.m*100)/100)+"</b>");if(im.u!=null)t+=ch("#2fbfa5","u = <b>"+im.u.toFixed(1)+" cm</b>")+ch("#f0a500","v = <b>"+im.v.toFixed(1)+" cm</b>")}
 else t=`<span class="lb-hint">${im&&im.msg?esc(im.msg):({sel:"Tap an item to select it. Drag to move it.",del:"Tap an item to remove it."})[ob.tool]||"Tap the grid to place it."}</span>`;r.innerHTML=t;const g=$("obi");if(g)g.innerHTML=obImgHtml()}
function obImgHtml(){const im=ob.res;if(!im)return`<div class="lb-hint">Add an Object and a lens or mirror to see where its image forms.</div>`;if(!im.I)return`<div class="lb-hint">${esc(im.msg)}</div>`;
 let h=`<div class="lb-ri"><span><b>${im.real?"Real":"Virtual"}</b>, ${im.m<0?"inverted":"upright"}</span><small>m = ${Math.round(im.m*100)/100}</small></div>`;
 if(im.u!=null){h+=`<div class="lb-ri"><span>Object distance u</span><small>${im.u.toFixed(1)} cm</small></div><div class="lb-ri"><span>Image distance v</span><small>${im.v.toFixed(1)} cm</small></div>`;if(im.f&&im.el&&im.el.k!=="mirror"){const f=im.el.f,sv=im.real?1:-1,chk=1/im.u+sv/im.v;h+=`<div class="lb-ri"><span>1/u ${im.real?"+":"−"} 1/v</span><small>${chk.toFixed(3)} (1/f = ${(1/f).toFixed(3)})</small></div>`}}return h}
/* screen */
function obSelHtml(){const e=ob.e.find(q=>q.id===ob.sel);if(!e)return`<div class="lb-hint">Tap an item on the grid to edit it.</div>`;const num=(f,v,u,s)=>`<div class="lb-fr" style="margin-top:8px"><span style="font-weight:700;font-size:12px;color:#5a6a9a;min-width:84px">${u}</span><input class="lb-in" data-of="${f}" value="${+(+v).toFixed(3)}" autocomplete="off" spellcheck="false"></div>`;
 let h=`<div class="lb-fr"><b style="background:#1b2a5c">${e.id}</b><span style="font-weight:800;color:#1b2a5c">${OB.nm(e)}</span></div>`;
 if(e.a!=null)h+=num("a",e.a,"Angle (°)");if(e.f!=null)h+=num("f",e.f,e.k==="lens"?"Focal length (cm)":"Focal length (cm)")+`<div class="lb-hint" style="margin-top:4px">${e.k==="lens"?"Positive = converging (convex). Negative = diverging (concave).":"Positive = concave mirror. Negative = convex mirror."}</div>`;
 if(e.L!=null)h+=num("L",e.L,"Length (cm)");if(e.n!=null&&e.k!=="beam"&&e.k!=="point")h+=num("n",e.n,"Refr. index");if(e.W!=null)h+=num("W",e.W,"Width (cm)")+num("H",e.H,"Height (cm)");if(e.S!=null)h+=num("S",e.S,"Side (cm)");
 if(e.wd!=null)h+=num("wd",e.wd,"Beam width (cm)");if(e.k==="beam"||e.k==="point")h+=num("n",e.n,"Number of rays");if(e.sp!=null)h+=num("sp",e.sp,"Spread (°)");if(e.h!=null)h+=num("h",e.h,"Height (cm)");
 if(e.w!=null)h+=`<button class="lb-sw${e.w?" on":""}" style="margin-top:8px" data-ob="white"><span>White light</span><i class="t"></i></button>`+(e.w?`<div class="lb-hint" style="margin-top:4px">Glass bends blue more than red, so a prism splits the colours.</div>`:"");
 if(e.a!=null&&e.k!=="obj")h+=`<div class="lb-seg"><button class="lb-sg" data-ob="rot" data-d="-15">⟲ 15°</button><button class="lb-sg" data-ob="rot" data-d="15">⟳ 15°</button></div>`;
 return h+`<div class="lb-seg"><button class="lb-sg" data-ob="rm" style="color:#e94f37;border-color:#e94f37">✕ Delete</button></div>`}
OB.EX=[["Lens focusing",()=>{obAdd("beam",50,210,{wd:8,n:7});obAdd("lens",310,210,{f:10})}],
 ["Image at 2f",()=>{obAdd("obj",110,210,{h:3});obAdd("lens",310,210,{f:10})}],
 ["Magnifying glass",()=>{obAdd("obj",250,210,{h:2});obAdd("lens",310,210,{f:10})}],
 ["Diverging lens",()=>{obAdd("obj",110,210,{h:3});obAdd("lens",310,210,{f:-10})}],
 ["Concave mirror",()=>{obAdd("beam",60,210,{wd:8,n:7});obAdd("cmirror",520,210,{f:10,L:18})}],
 ["Refraction in glass",()=>{obAdd("ray",120,120,{a:-30});obAdd("block",310,210,{W:14,H:14,n:1.5,a:0})}],
 ["Prism rainbow",()=>{obAdd("ray",110,260,{a:12,w:true});obAdd("prism",310,210,{S:12,n:1.5,a:0})}],
 ["Total internal reflection",()=>{obAdd("point",310,230,{a:90,sp:120,n:11});obAdd("block",310,210,{W:20,H:14,n:1.5,a:0})}]];
SCR.labo=()=>{if(!ob)ob=obNew();setTimeout(obMount,0);const sec=(k,t,ic,col,h)=>`<div class="gsec${ob.open[k]?" open":""}" style="--c:${col}"><button class="gsh" data-ob="sec" data-s="${k}"><span class="lb-ic">${ic}</span><span>${t}</span><i class="gsv"></i></button><div class="gsb"><div class="gsbi"><div class="lb-pad">${h}</div></div></div></div>`;
 const ex=`<div class="lb-seg" style="margin:0">${OB.EX.map((e,i)=>`<button class="lb-sg" data-ob="ex" data-i="${i}">${e[0]}</button>`).join("")}</div>`+(ob.note?`<div class="lb-hint" style="margin-top:8px">${esc(ob.note)}</div>`:""),wd=`<button class="lb-sw${ob.axis?" on":""}" data-ob="axis"><span>Principal axis</span><i class="t"></i></button><button class="lb-sw${ob.e.some(z=>z.w)?" on":""}" style="margin-top:8px" data-ob="whiteall"><span>White light (all sources)</span><i class="t"></i></button>`;
 const T1=[["sel","✥","Select"],["ray","➝","Ray"],["beam","⇉","Beam"],["point","✺","Point"],["obj","↑","Object"]],T2=[["lensc","◖◗","Convex lens"],["lensd","◗◖","Concave lens"],["mirror","▏","Plane mirror"],["mirrorv","⊃","Concave mirror"],["mirrorx","⊂","Convex mirror"],["block","▭","Block"],["prism","△","Prism"],["screen","▌","Screen"],["del","✕","Delete"]];
 const bt=([k,i,t])=>`<button class="lb-dk${ob.tool===k?" on":""}" data-ob="tool" data-k="${k}">${i} ${t}</button>`;
 return `<div class="scr"><div class="ph"><h2>Optics builder</h2></div><div class="body lab2b"><div class="lab2"><div class="gpl"><div class="gpfit" id="gpfit"><div class="vbcv obcv"><svg id="obs" viewBox="0 0 ${OB.W} ${OB.H}"></svg></div></div>
 <div class="lb-dock">${T1.map(bt).join("")}</div><div class="lb-dock" style="margin-top:8px">${T2.map(bt).join("")}<button class="lb-dk" data-ob="rst">↺ Clear all</button></div><div class="lb-read" id="obr"></div></div>
 <div class="gpp card"><div class="gpt"><button class="lb-back" data-ob="back">‹ ALL LABS</button><span class="lb-pt">Optics builder</span></div><div class="gpsc" id="gpsc">${sec("sel","SELECTED","✎","#e94f37",obSelHtml())}${sec("img","IMAGE","◉","#8a5cf6",'<div id="obi"></div>')}${sec("wd","WORLD","◍","#4f7cff",wd)}${sec("ex","EXAMPLES","⌂","#2fbfa5",ex)}</div></div></div></div></div>`};
function obRefresh(){const y=$("gpsc"),sc=y?y.scrollTop:0;$("app").innerHTML=SCR.labo();bind&&bind();const b=$("gpsc");if(b)b.scrollTop=sc;sbarSync&&sbarSync()}
function obOpen(){ob=obNew();S.tab="labs";scr("labo")}
const obSn=v=>Math.round(v/10)*10;
function obPick(x,y){for(let i=ob.e.length-1;i>=0;i--){const e=ob.e[i];if(e.k==="block"||e.k==="prism"){const P=obPoly(e);let ins=false;for(let a=0,b=P.length-1;a<P.length;b=a++)if(((P[a][1]>y)!==(P[b][1]>y))&&x<(P[b][0]-P[a][0])*(y-P[a][1])/(P[b][1]-P[a][1])+P[a][0])ins=!ins;if(ins)return e}
 else if(["lens","mirror","cmirror","screen"].includes(e.k)){const s=obSeg(e),dx=s[1][0]-s[0][0],dy=s[1][1]-s[0][1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-s[0][0])*dx+(y-s[0][1])*dy)/l));if(Math.hypot(x-(s[0][0]+t*dx),y-(s[0][1]+t*dy))<11)return e}
 else if(e.k==="obj"){if(Math.abs(x-e.x)<12&&y<=e.y+8&&y>=e.y-e.h*OB.U-8)return e}else if(Math.hypot(x-e.x,y-e.y)<13)return e}return null}
function obMount(){const sv=$("obs");if(!sv)return;gpFit();if(!ob.rzs){ob.rzs=1;window.addEventListener("resize",()=>gpFit())}obDraw();
 const pt=e=>{const r=sv.getBoundingClientRect();return{x:(e.clientX-r.left)*OB.W/r.width,y:(e.clientY-r.top)*OB.H/r.height}};
 sv.addEventListener("pointerdown",e=>{const q=pt(e);ob.msg="";const h=obPick(q.x,q.y);
  if(ob.tool==="del"){if(h){ob.e=ob.e.filter(z=>z!==h);if(ob.sel===h.id)ob.sel=null}obRefresh();return}
  if(ob.tool!=="sel"){const tm=OB.TM[ob.tool],k=tm?tm[0]:ob.tool,el=obAdd(k,obSn(q.x),obSn(q.y),tm?tm[1]:null);if(k==="obj")el.y=OB.AX;ob.sel=el.id;ob.tool="sel";obRefresh();return}
  const was=ob.sel;ob.sel=h?h.id:null;if(h){ob.drag={e:h,ox:h.x-q.x,oy:h.y-q.y,mv:false};sv.setPointerCapture(e.pointerId);e.preventDefault()}if(was!==ob.sel)obRefresh();else obDraw()});
 sv.addEventListener("pointermove",e=>{const d=ob.drag;if(!d)return;const q=pt(e);d.mv=true;d.e.x=Math.max(0,Math.min(OB.W,obSn(q.x+d.ox)));d.e.y=d.e.k==="obj"?d.e.y:Math.max(0,Math.min(OB.H,obSn(q.y+d.oy)));obDraw()});
 const up=()=>{if(ob.drag&&ob.drag.mv){ob.drag=null;obRefresh()}ob.drag=null};sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",()=>{ob.drag=null});
 document.querySelectorAll("[data-of]").forEach(i=>{const go=()=>{const e=ob.e.find(z=>z.id===ob.sel),f=i.dataset.of,v=parseFloat(i.value);if(!e||!isFinite(v))return;if(f==="f"){if(Math.abs(v)<1){ob.msg="Focal length must be at least 1 cm (negative for diverging).";obRead();return}}else if(f==="n"&&(e.k==="beam"||e.k==="point")){e[f]=Math.max(1,Math.min(25,Math.round(v)));obRefresh();return}else if(f==="n"){if(v<1||v>3){ob.msg="Refractive index must be between 1 and 3.";obRead();return}}else if(f!=="a"&&v<=0)return;e[f]=v;obRefresh()};i.addEventListener("change",go);i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go()}e.stopPropagation()})})}
document.addEventListener("keydown",e=>{if(!ob||!$("obs")||/INPUT|TEXTAREA/.test((e.target||{}).tagName))return;if((e.key==="Delete"||e.key==="Backspace")&&ob.sel){ob.e=ob.e.filter(z=>z.id!==ob.sel);ob.sel=null;obRefresh();e.preventDefault()}else if(e.key==="Escape"){ob.tool="sel";obRefresh()}});
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-ob]");if(!t||!ob)return;const a=t.dataset.ob,s=ob.e.find(z=>z.id===ob.sel);
 if(a==="back"){scr("labs");return}
 if(a==="sec"){const k=t.dataset.s;ob.open[k]=!ob.open[k];t.parentElement.classList.toggle("open",ob.open[k]);return}
 if(a==="tool"){ob.tool=t.dataset.k;obRefresh();return}
 if(a==="rst"){ob.e=[];ob.sel=null;obRefresh();return}
 if(a==="axis"){ob.axis=!ob.axis;obRefresh();return}
 if(a==="ex"){const o=obNew();o.open=ob.open;ob=o;OB.EX[+t.dataset.i][1]();const src=ob.e.find(z=>["ray","beam","point","obj"].includes(z.k))||ob.e[0];if(src)ob.sel=src.id;ob.open.sel=true;ob.open.ex=true;ob.note="Placed: "+ob.e.map(z=>OB.nm(z)+" "+z.id+(z.w?" (white light)":"")).join(", ")+". Tap any item on the grid to change its settings.";obRefresh();return}
 if(a==="whiteall"){const on=!ob.e.some(z=>z.w);ob.e.forEach(z=>{if(z.w!=null)z.w=on});obRefresh();return}
 if(!s)return;if(a==="white"){s.w=!s.w;obRefresh();return}if(a==="rot"){s.a=(s.a||0)+(+t.dataset.d);obRefresh();return}if(a==="rm"){ob.e=ob.e.filter(z=>z!==s);ob.sel=null;obRefresh()}});
