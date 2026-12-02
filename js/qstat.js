/* Gradis statistics: charts (a figure for any question, or as answer options), "chartfill" (the student builds a chart),
   "tree" (probability trees) and "venn" (Venn diagrams). The numbers (mean, quartiles, densities, r ...) are computed here, never typed by the author. */
const STX={geo:{},reg:{},col:["#4f7cff","#e5533d","#2bb5a0","#e0a100","#b36ae2","#1c2a5e"]};
const stCol=i=>STX.col[i%STX.col.length];
const stNum=s=>{s=String(s==null?"":s).trim().replace(/\s+/g,"");if(!s)return NaN;let m;
 if((m=/^(-?\d*\.?\d+)%$/.exec(s)))return parseFloat(m[1])/100;
 if((m=/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(s)))return parseFloat(m[2])?parseFloat(m[1])/parseFloat(m[2]):NaN;
 return/^-?\d*\.?\d+$/.test(s)?parseFloat(s):NaN};
/* ---------- statistics ---------- */
const stSort=d=>d.slice().sort((a,b)=>a-b);
const stMean=d=>d.reduce((a,b)=>a+b,0)/d.length;
const stMed=s=>{const n=s.length,m=n>>1;return n%2?s[m]:(s[m-1]+s[m])/2};
function stQ(d){const s=stSort(d),n=s.length,h=n>>1;return{min:s[0],q1:stMed(s.slice(0,h)),med:stMed(s),q3:stMed(s.slice(n-h)),max:s[n-1]}}
function stSd(d,sample){const m=stMean(d);return Math.sqrt(d.reduce((a,b)=>a+(b-m)*(b-m),0)/(d.length-(sample?1:0)))}
function stMode(d){const c={};d.forEach(v=>c[v]=(c[v]||0)+1);const mx=Math.max(...Object.values(c));return Object.keys(c).filter(k=>c[k]===mx).map(Number).sort((a,b)=>a-b)}
function stSummary(d){const q=stQ(d);return{n:d.length,mean:stMean(d),median:q.med,mode:stMode(d),q1:q.q1,q3:q.q3,iqr:q.q3-q.q1,min:q.min,max:q.max,range:q.max-q.min,sd:stSd(d,false),sds:d.length>1?stSd(d,true):NaN}}
function stReg(pts){const n=pts.length,mx=stMean(pts.map(p=>p.x)),my=stMean(pts.map(p=>p.y));let sxx=0,sxy=0,syy=0;pts.forEach(p=>{sxx+=(p.x-mx)**2;sxy+=(p.x-mx)*(p.y-my);syy+=(p.y-my)**2});const b=sxx?sxy/sxx:0;return{b,a:my-b*mx,r:sxx&&syy?sxy/Math.sqrt(sxx*syy):0}}
const stCeil=v=>{if(!(v>0))return 1;const s=plNice(v,5);return Math.ceil(v/s-1e-9)*s};
function stHist(c){const b=c.bins,k=b.length-1;let f=c.freq;if(!f&&c.data){f=new Array(k).fill(0);c.data.forEach(v=>{for(let i=0;i<k;i++)if(v>=b[i]&&(v<b[i+1]||(i===k-1&&v<=b[i+1]))){f[i]++;break}})}
 f=f||new Array(k).fill(0);const w=f.map((_,i)=>b[i+1]-b[i]),eq=w.every(x=>Math.abs(x-w[0])<1e-9),dens=c.density!=null?!!c.density:!eq;
 return{b,k,f,w,dens,y:f.map((v,i)=>dens?v/w[i]:v)}}
const stData=c=>c.data||(c.groups&&c.groups[0]&&c.groups[0].data)||null;
/* ---------- geometry ---------- */
function stBoxG(c,o){const small=!!o.small,H=small?140:(o.h||220),ml=small?8:(c.yLabel?46:34),mr=10,mt=10,mb=small?8:(c.xLabel?40:26);return{W:300,H,ml,mr,mt,mb,pw:300-ml-mr,ph:H-mt-mb,small}}
const stOpen=(b,id)=>`<svg class="gsvg stsvg" viewBox="0 0 ${b.W} ${b.H}" xmlns="http://www.w3.org/2000/svg" role="img"${id?` data-sg="${id}"`:""}><rect x="${b.ml}" y="${b.mt}" width="${b.pw}" height="${b.ph}" class="gbg"/>`;
function stYAx(b,c,ymax,ymin){ymin=ymin||0;let s="";const st=plNice(ymax-ymin,b.small?3:5),Y=v=>b.mt+b.ph-(v-ymin)/(ymax-ymin)*b.ph;
 for(let v=Math.ceil(ymin/st-1e-9)*st;v<=ymax+1e-9;v+=st){s+=`<line x1="${b.ml}" y1="${Y(v)}" x2="${b.ml+b.pw}" y2="${Y(v)}" class="gg"/>`;if(!b.small)s+=`<text x="${b.ml-4}" y="${Y(v)+3}" class="gtx" text-anchor="end">${plFmt(v)}</text>`}
 s+=`<line x1="${b.ml}" y1="${b.mt}" x2="${b.ml}" y2="${b.mt+b.ph}" class="gax"/><line x1="${b.ml}" y1="${b.mt+b.ph}" x2="${b.ml+b.pw}" y2="${b.mt+b.ph}" class="gax"/>`;
 if(!b.small&&c.yLabel)s+=`<text transform="rotate(-90)" x="${-(b.mt+b.ph/2)}" y="11" class="gtx" text-anchor="middle">${esc(c.yLabel)}</text>`;
 if(!b.small&&c.xLabel)s+=`<text x="${b.ml+b.pw/2}" y="${b.H-4}" class="gtx" text-anchor="middle">${esc(c.xLabel)}</text>`;return s}
function stXNum(b,lo,hi,ticks){let s="";const st=ticks||plNice(hi-lo,b.small?3:6),X=v=>b.ml+(v-lo)/(hi-lo)*b.pw;for(let v=Math.ceil(lo/st-1e-9)*st;v<=hi+1e-9;v+=st){s+=`<line x1="${X(v)}" y1="${b.mt}" x2="${X(v)}" y2="${b.mt+b.ph}" class="gg"/>`;if(!b.small)s+=`<text x="${X(v)}" y="${b.mt+b.ph+11}" class="gtx" text-anchor="middle">${plFmt(v)}</text>`}return s}
const stRng=(lo,hi)=>{const st=plNice((hi-lo)||1,5);return[Math.floor(lo/st+1e-9)*st,Math.ceil(hi/st-1e-9)*st]};
const stPx=(o,i)=>`${o.reveal?" stp":""}`;
/* ---------- the figure ---------- */
/* o: small, id, reveal (parts start hidden, for lessons), vals (override heights/angles/five numbers), tgt, mark */
function stFig(c,o){o=o||{};const k=c.kind;
 switch(k){case"bar":return stBar(c,o);case"hist":return stHistG(c,o);case"pie":return stPie(c,o);case"line":return stLine(c,o);case"scatter":return stScat(c,o);case"box":return stBoxP(c,o);case"freq":return stFreq(c);case"stem":return stStem(c)}return""}
function stSeries(c){return c.series||[{name:c.yName||"",y:c.y||[]}]}
function stBar(c,o){const b=stBoxG(c,o),S=stSeries(c),n=c.x.length,ns=S.length,vals=o.vals;const mx=Math.max(1e-9,...S.map(s=>Math.max(...s.y)),...(vals||[]));const ymax=c.ymax||stCeil(mx);
 const Y=v=>b.mt+b.ph-v/ymax*b.ph,gw=b.pw/n,bw=gw*.72/ns;if(o.id)STX.geo[o.id]={kind:"bar",b,ymax,n};
 let s=stOpen(b,o.id)+stYAx(b,c,ymax);
 for(let i=0;i<n;i++){S.forEach((se,j)=>{const v=vals&&j===0?vals[i]:se.y[i],x=b.ml+i*gw+gw*.14+j*bw,h=Math.max(0,v/ymax*b.ph),nm=(ns>1?se.name+": ":"")+c.x[i]+" = "+plFmt(v);
   const cl=o.mark?(o.mark[i]?" okb":" badb"):"";s+=`<rect class="stb stx${stPx(o)}${cl}" data-i="${i}" data-sv="${esc(nm)}" x="${x}" y="${Y(v)}" width="${bw}" height="${h}" fill="${stCol(j)}"/>`;
   if(o.edit&&j===0&&v>0)s+=`<text x="${x+bw/2}" y="${Y(v)-3}" class="gtx" text-anchor="middle">${plFmt(v)}</text>`});
  if(!b.small)s+=`<text x="${b.ml+i*gw+gw/2}" y="${b.mt+b.ph+11}" class="gtx" text-anchor="middle">${esc(c.x[i])}</text>`}
 if(o.tgt)o.tgt.forEach((t,i)=>{const x=b.ml+i*gw+gw*.08;s+=`<line class="sttg" x1="${x}" x2="${x+gw*.84}" y1="${Y(t)}" y2="${Y(t)}"/>`});
 return s+"</svg>"+stLeg(c,S,ns>1)}
function stLeg(c,S,on){return on?`<div class="glg">${S.map((se,j)=>`<span class="gleg"><i style="background:${stCol(j)}"></i>${esc(se.name)}</span>`).join("")}</div>`:""}
function stHistG(c,o){const b=stBoxG(c,o),h=stHist(c),k=h.k,vals=o.vals,y=vals||h.y;const ymax=c.ymax||stCeil(Math.max(1e-9,...h.y,...(vals||[])));
 const lo=h.b[0],hi=h.b[k],X=v=>b.ml+(v-lo)/(hi-lo)*b.pw,Y=v=>b.mt+b.ph-v/ymax*b.ph;if(o.id)STX.geo[o.id]={kind:"hist",b,ymax,n:k,bins:h.b,lo,hi};
 const cc=Object.assign({yLabel:h.dens?"Frequency density":"Frequency"},c);let s=stOpen(b,o.id)+stYAx(b,cc,ymax);
 for(let i=0;i<k;i++){const v=y[i],cl=o.mark?(o.mark[i]?" okb":" badb"):"",tx=`${plFmt(h.b[i])}–${plFmt(h.b[i+1])}: ${h.dens?"frequency density "+plFmt(v)+(vals?"":" (frequency "+plFmt(h.f[i])+")"):"frequency "+plFmt(v)}`;
  s+=`<rect class="stb stx stbh${stPx(o)}${cl}" data-i="${i}" data-sv="${esc(tx)}" x="${X(h.b[i])}" y="${Y(v)}" width="${X(h.b[i+1])-X(h.b[i])}" height="${Math.max(0,v/ymax*b.ph)}" fill="${stCol(0)}"/>`;
  if(o.edit&&v>0)s+=`<text x="${(X(h.b[i])+X(h.b[i+1]))/2}" y="${Y(v)-3}" class="gtx" text-anchor="middle">${plFmt(v)}</text>`}
 if(!b.small)h.b.forEach(v=>{s+=`<text x="${X(v)}" y="${b.mt+b.ph+11}" class="gtx" text-anchor="middle">${plFmt(v)}</text>`});
 if(o.tgt)o.tgt.forEach((t,i)=>{s+=`<line class="sttg" x1="${X(h.b[i])}" x2="${X(h.b[i+1])}" y1="${Y(t)}" y2="${Y(t)}"/>`});
 return s+"</svg>"}
const stArc=(cx,cy,r,a0,a1)=>{if(a1-a0>=359.99)return`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;const p=a=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)],[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${cx} ${cy}L${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z`};
function stPie(c,o){const small=!!o.small,W=300,H=small?140:200,r=small?52:78,cx=W/2,cy=H/2,vals=o.vals,tot=(c.y||[]).reduce((a,b)=>a+b,0);
 const ang=vals?vals.map(v=>Math.max(0,+v||0)):c.y.map(v=>v/tot*360);let s=`<svg class="gsvg stsvg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img"${o.id?` data-sg="${o.id}"`:""}>`;let a=0;
 const sum=ang.reduce((x,y)=>x+y,0);if(vals&&sum<359.9)s+=`<circle cx="${cx}" cy="${cy}" r="${r}" class="stpe"/>`;
 ang.forEach((g,i)=>{if(g<=0)return;const e=Math.min(360,a+g),pc=tot?c.y[i]/tot*100:0,tx=vals?`${c.x[i]}: ${plFmt(g)}°`:`${c.x[i]}: ${plFmt(c.y[i])} (${plFmt(pc)}%, ${plFmt(g)}°)`;
  s+=`<path class="stsl stx${stPx(o)}" data-i="${i}" data-sv="${esc(tx)}" d="${stArc(cx,cy,r,a,e)}" fill="${stCol(i)}"/>`;
  if(!small&&g>=24){const m=(a+g/2)*Math.PI/180;s+=`<text class="stpl" x="${cx+r*.64*Math.sin(m)}" y="${cy-r*.64*Math.cos(m)+3}" text-anchor="middle">${esc(c.x[i])}</text>`}a=e});
 return s+"</svg>"+(o.edit?"":`<div class="glg">${c.x.map((x,i)=>`<span class="gleg"><i style="background:${stCol(i)}"></i>${esc(x)}</span>`).join("")}</div>`)}
function stLine(c,o){const b=stBoxG(c,o),S=stSeries(c),n=c.x.length,num=!!c.numeric&&c.x.every(v=>typeof v==="number");
 const all=[].concat(...S.map(s=>s.y)),yr=c.yr||[0,c.ymax||stCeil(Math.max(...all))],ymin=yr[0],ymax=yr[1];
 const xr=num?(c.xr||stRng(Math.min(...c.x),Math.max(...c.x))):null,X=i=>num?b.ml+(c.x[i]-xr[0])/(xr[1]-xr[0])*b.pw:b.ml+(i+.5)/n*b.pw,Y=v=>b.mt+b.ph-(v-ymin)/(ymax-ymin)*b.ph;
 let s=stOpen(b,o.id)+stYAx(b,c,ymax,ymin);if(num){s+=stXNum(b,xr[0],xr[1])}
 else if(!b.small)c.x.forEach((x,i)=>{s+=`<text x="${X(i)}" y="${b.mt+b.ph+11}" class="gtx" text-anchor="middle">${esc(x)}</text>`});
 S.forEach((se,j)=>{for(let i=0;i<n;i++){if(i)s+=`<line class="stln stx${stPx(o)}" data-i="${i}" x1="${X(i-1)}" y1="${Y(se.y[i-1])}" x2="${X(i)}" y2="${Y(se.y[i])}" stroke="${stCol(j)}"/>`;
  s+=`<circle class="stdot stx${stPx(o)}" data-i="${i}" data-sv="${esc((S.length>1?se.name+": ":"")+c.x[i]+" → "+plFmt(se.y[i]))}" cx="${X(i)}" cy="${Y(se.y[i])}" r="4" fill="${stCol(j)}"/>`}});
 return s+"</svg>"+stLeg(c,S,S.length>1)}
function stScat(c,o){const b=stBoxG(c,o),P=c.points||c.xs.map((x,i)=>({x,y:c.ys[i]})),xr=c.xr||stRng(Math.min(...P.map(p=>p.x)),Math.max(...P.map(p=>p.x))),yr=c.yr||stRng(Math.min(...P.map(p=>p.y)),Math.max(...P.map(p=>p.y)));
 const X=v=>b.ml+(v-xr[0])/(xr[1]-xr[0])*b.pw,Y=v=>b.mt+b.ph-(v-yr[0])/(yr[1]-yr[0])*b.ph;let s=stOpen(b,o.id)+stYAx(b,c,yr[1],yr[0])+stXNum(b,xr[0],xr[1]);
 let rg=null;if(c.fit&&P.length>1){rg=stReg(P);const ya=rg.a+rg.b*xr[0],yb=rg.a+rg.b*xr[1];s+=`<line class="stfit stx${stPx(o)}" data-i="${P.length}" x1="${X(xr[0])}" y1="${Y(ya)}" x2="${X(xr[1])}" y2="${Y(yb)}"/>`}
 P.forEach((p,i)=>{s+=`<circle class="stdot stx${stPx(o)}" data-i="${i}" data-sv="${esc(c.xLabel||"x")} ${plFmt(p.x)}, ${esc(c.yLabel||"y")} ${plFmt(p.y)}" cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="${stCol(0)}"/>`});
 return s+"</svg>"+(rg&&c.fitText!==false?`<div class="gro">Line of best fit: y = ${plFmt(Math.round(rg.b*1e3)/1e3)}x ${rg.a<0?"− ":"+ "}${plFmt(Math.abs(Math.round(rg.a*1e3)/1e3))},  r = ${plFmt(Math.round(rg.r*1e3)/1e3)}</div>`:"")}
function stFive(g){return g.five||(g.data?(q=>[q.min,q.q1,q.med,q.q3,q.max])(stQ(g.data)):null)}
function stBoxP(c,o){const G=c.groups||[{name:c.name||"",data:c.data,five:c.five}],rows=G.length,small=!!o.small,rh=small?26:38,H=10+rows*rh+(small?8:(c.xLabel?38:24)),b={W:300,H,ml:small?8:(G.some(g=>g.name)?58:14),mr:12,mt:10,mb:H-10-rows*rh,pw:0,ph:rows*rh,small};b.pw=300-b.ml-b.mr;
 const F=G.map((g,i)=>o.vals&&i===0?o.vals:stFive(g)),flat=[].concat(...F,...(o.tgt?[o.tgt]:[])),xr=c.xr||stRng(Math.min(...flat),Math.max(...flat)),X=v=>b.ml+(v-xr[0])/(xr[1]-xr[0])*b.pw;
 if(o.id)STX.geo[o.id]={kind:"box",b,xr};
 let s=stOpen(b,o.id)+stXNum(b,xr[0],xr[1])+`<line x1="${b.ml}" y1="${b.mt+b.ph}" x2="${b.ml+b.pw}" y2="${b.mt+b.ph}" class="gax"/>`;
 if(!b.small&&c.xLabel)s+=`<text x="${b.ml+b.pw/2}" y="${H-4}" class="gtx" text-anchor="middle">${esc(c.xLabel)}</text>`;
 const draw=(f,i,cls,col)=>{const y=b.mt+i*rh+rh/2,hh=rh*.56,[mn,q1,md,q3,mx]=f;return`<g class="${cls}"><line x1="${X(mn)}" x2="${X(q1)}" y1="${y}" y2="${y}" class="stwk"/><line x1="${X(q3)}" x2="${X(mx)}" y1="${y}" y2="${y}" class="stwk"/><line x1="${X(mn)}" x2="${X(mn)}" y1="${y-hh/3}" y2="${y+hh/3}" class="stwk"/><line x1="${X(mx)}" x2="${X(mx)}" y1="${y-hh/3}" y2="${y+hh/3}" class="stwk"/><rect x="${X(q1)}" y="${y-hh/2}" width="${Math.max(0,X(q3)-X(q1))}" height="${hh}" ${col?`fill="${col}"`:""} class="stbx"/><line x1="${X(md)}" x2="${X(md)}" y1="${y-hh/2}" y2="${y+hh/2}" class="stmd"/></g>`};
 G.forEach((g,i)=>{const f=F[i];if(!f)return;const tx=`${g.name?g.name+": ":""}min ${plFmt(f[0])}, Q1 ${plFmt(f[1])}, median ${plFmt(f[2])}, Q3 ${plFmt(f[3])}, max ${plFmt(f[4])}`;
  s+=`<g class="stx${stPx(o)}${o.mark?(o.mark[0]?" okb":" badb"):""}" data-i="${i}" data-sv="${esc(tx)}">${draw(f,i,"stbg",stCol(i)+"55")}</g>`;if(g.name&&!b.small)s+=`<text x="${b.ml-4}" y="${b.mt+i*rh+rh/2+3}" class="gtx" text-anchor="end">${esc(g.name)}</text>`});
 if(o.tgt)s+=draw(o.tgt,0,"stgt");return s+"</svg>"}
function stFreq(c){let cls=c.classes,f=c.freq;if(c.bins){const h=stHist(c);f=h.f;cls=h.b.slice(0,-1).map((v,i)=>plFmt(v)+" – "+plFmt(h.b[i+1]))}
 if(!cls){const d=c.data||[],m={};d.forEach(v=>m[v]=(m[v]||0)+1);cls=Object.keys(m).sort((a,b)=>a-b);f=cls.map(k=>m[k])}
 let cum=0;const tot=f.reduce((a,b)=>a+b,0),cu=c.cum!==false;
 return `<div class="gridw tbw"><table class="g tb stt2"><thead><tr><th>${esc(c.xLabel||"Class")}</th><th>Frequency</th>${cu?"<th>Cumulative</th>":""}</tr></thead><tbody>${cls.map((x,i)=>{cum+=f[i];return`<tr><td>${esc(x)}</td><td>${f[i]}</td>${cu?`<td>${cum}</td>`:""}</tr>`}).join("")}<tr class="tot"><td>Total</td><td>${tot}</td>${cu?"<td></td>":""}</tr></tbody></table></div>`}
function stStem(c){const u=c.unit||1,v=stSort(c.data).map(x=>Math.round(x/u)),m=new Map();v.forEach(i=>{const s=Math.floor(i/10),l=i-s*10;if(!m.has(s))m.set(s,[]);m.get(s).push(l)});
 const keys=[...m.keys()],a=Math.min(...keys),z=Math.max(...keys),rows=[];for(let s=a;s<=z;s++)rows.push(`<tr><td class="stm">${s}</td><td class="stlf">${(m.get(s)||[]).join(" ")}</td></tr>`);
 const k0=v[0],ks=Math.floor(k0/10);return `<div class="stem2"><table>${rows.join("")}</table><div class="stkey">Key: ${ks} | ${k0-ks*10} means ${plFmt(k0*u)}</div></div>`}
/* the card around a figure */
function stCard(c,id,o){o=o||{};const kind=c.kind,live=["bar","hist","pie","line","scatter","box"].includes(kind);
 return `<div class="card gcard stcard" data-sid="${id}">${c.title?`<div class="sttl">${md(c.title)}</div>`:""}<div class="stw">${stFig(c,Object.assign({id},o))}</div>${live&&c.interactive!==false?`<div class="gro" id="gro${id}">${o.hint||"Touch the chart to read values"}</div>`:""}</div>`}
const stId=(q,R,k)=>"s"+(q.id||R.i)+(k||"");
/* option cards */
const stOpt=c=>`<div class="ograph">${stFig(c,{small:true})}</div>`;
/* ---------- readout ---------- */
document.addEventListener("pointerdown",e=>{const sv=e.target.closest&&e.target.closest("[data-sv]");const card=e.target.closest&&e.target.closest(".stcard,.fwc");if(!card||card.querySelector("[data-sg].edit"))return;
 card.querySelectorAll(".sel").forEach(x=>x.classList.remove("sel"));const ro=card.querySelector(".gro");if(sv){sv.classList.add("sel");if(ro)ro.textContent=sv.dataset.sv}});
/* ---------- the stats chip ---------- */
const stOn=q=>!!q&&!!q.stats;
function stStatData(q){const s=q.stats;if(Array.isArray(s))return s;if(s&&s.data)return s.data;const c=q.chart||{};return stData(c)}
function stStats(){const q=curQ(),d=stStatData(q);if(!d||!d.length)return;const m=stSummary(d),f=v=>plFmt(Math.round(v*1e4)/1e4);
 const rows=[["Count (n)",m.n],["Sum",f(d.reduce((a,b)=>a+b,0))],["Mean",f(m.mean)],["Median",f(m.median)],["Mode",m.mode.length>3?"no single mode":m.mode.join(", ")],["Lower quartile Q1",f(m.q1)],["Upper quartile Q3",f(m.q3)],["IQR",f(m.iqr)],["Minimum",f(m.min)],["Maximum",f(m.max)],["Range",f(m.range)],["Standard deviation (÷n)",f(m.sd)],["Standard deviation (÷n−1)",isNaN(m.sds)?"—":f(m.sds)]];
 modal(`<h3>Data summary</h3><div class="stdata">${d.map(v=>plFmt(v)).join(", ")}</div><table class="stsum">${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table><p class="stnote">Quartiles are the medians of the lower and upper halves.</p><button class="btn" data-a="keep">CLOSE</button>`)}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest('[data-a="statso"]'))stStats()});
/* Your answer / Correct answer slider (v1.68.2): shown on a wrong or partly right figure, flips the drawing between the two */
const stView=(R,id)=>((R&&R.ui&&R.ui.yc)||{})[id]||"you";
const stPager=(id,R,panes)=>{const v=stView(R,id)==="ok"?1:0;return `<div class="ycp" data-yc="${id}"><div class="ych"><b class="${v?"ok":""}">${panes[v].label}</b><span class="ycd"><i class="${v?"":"on"}"></i><i class="${v?"on":""}"></i></span></div><div class="ycs2">${panes.map(p=>`<div class="ycpn">${p.html}</div>`).join("")}</div></div>`};
/* Exam mode (v1.68): the figure does not help while you work, it answers when you check */
const stExam=()=>!!(S.run&&S.run.mode!=="study");
/* ====================== chartfill ====================== */
function cfTargets(q){if(q.targets)return q.targets;const c=q.chart;switch(q.mode){case"hist":return stHist(c).y;case"pie":{const t=c.y.reduce((a,b)=>a+b,0);return c.y.map(v=>v/t*360)}case"box":return stFive(c.groups?c.groups[0]:c);default:return stSeries(c)[0].y}}
const cfTol=q=>q.tol!=null?q.tol:(q.mode==="pie"?1:q.mode==="box"?0.5:0.05);
function cfOk(q,a){const T=cfTargets(q),tol=cfTol(q);return T.map((t,i)=>{const v=q.mode==="pie"?stNum(a&&a[i]):+(a&&a[i]);return Math.abs(v-t)<=tol+1e-9})}
const cfScore=(q,a)=>{const o=cfOk(q,a||[]);return o.filter(Boolean).length/o.length};
function cfInit(q){const c=q.chart;if(q.mode==="pie")return c.x.map(()=>"");if(q.mode==="box"){const xr=cfXr(q);return[0,0,0,0,0].map(()=>xr[0])}return cfTargets(q).map(()=>0)}
function cfXr(q){const c=q.chart,t=cfTargets(q);return c.xr||stRng(Math.min(...t)-(q.pad||0),Math.max(...t)+(q.pad!=null?q.pad:0))}
const cfAnswered=(q,a)=>!!a&&(q.mode==="pie"?a.some(v=>String(v).trim()!==""):q.mode==="box"?a.some(v=>v!==cfXr(q)[0]):a.some(v=>v>0));
const cfShowC=q=>{const T=cfTargets(q),c=q.chart;if(q.mode==="pie")return c.x.map((x,i)=>x+" "+plFmt(Math.round(T[i]*10)/10)+"°").join(", ");if(q.mode==="box")return["min","Q1","median","Q3","max"].map((n,i)=>n+" "+plFmt(T[i])).join(", ");
 const lab=q.mode==="hist"?stHist(c).b.slice(0,-1).map((v,i)=>plFmt(v)+"–"+plFmt(stHist(c).b[i+1])):c.x;return lab.map((x,i)=>x+" "+plFmt(Math.round(T[i]*1e3)/1e3)).join(", ")};
const cfShowA=(q,a)=>{if(!a)return"No answer";if(q.mode==="pie")return a.map((v,i)=>q.chart.x[i]+" "+(String(v).trim()||"—")+"°").join(", ");if(q.mode==="box")return["min","Q1","median","Q3","max"].map((n,i)=>n+" "+plFmt(a[i])).join(", ");return a.map(v=>plFmt(v)).join(", ")};
function cfSkeleton(q){const c=Object.assign({},q.chart);delete c.freq;delete c.data;if(q.mode==="bar")c.y=c.y.map(()=>0);return c}
function cfFig(q,a,ch,id){const c=q.chart,T=cfTargets(q),ok=ch?cfOk(q,a):null;
 if(q.mode==="pie"){const hide=!ch&&stExam();const ang=hide?c.x.map(()=>0):(a||[]).map(v=>{const n=stNum(v);return isNaN(n)?0:n});return stPie(c,{id,vals:ang,edit:true})}
 if(q.mode==="box"){const g=c.groups?c.groups[0]:c;return stBoxP({kind:"box",xr:cfXr(q),xLabel:c.xLabel,groups:[{name:g.name||"",five:[0,0,0,0,0]}]},{id,vals:a,tgt:ch&&!ok.every(Boolean)?T:null,mark:ch?[ok.every(Boolean)]:null})}
 if(q.mode==="hist"){const h=stHist(c);return stHistG(Object.assign({},c,{freq:null,data:null,bins:h.b,density:h.dens,ymax:c.ymax||stCeil(Math.max(...T)*1.1)}),{id,vals:a,edit:true,mark:ok,tgt:ch?T:null})}
 return stBar(Object.assign({},c,{ymax:c.ymax||stCeil(Math.max(...T)*1.1)}),{id,vals:a,edit:true,mark:ok,tgt:ch?T:null})}
function chartfillUI(q,a,ch,R){const id=stId(q,R),T=cfTargets(q);STX.reg[id]={q};
 const wrongPie=ch&&q.mode==="pie"&&!cfOk(q,a).every(Boolean);const body=wrongPie?stPager(id,R,[{label:"YOUR ANSWER",html:cfFig(q,a,ch,id)},{label:"CORRECT ANSWER",html:cfFig(q,T.map(String),ch,id)}]):cfFig(q,a,ch,id);let ctl="";
 if(q.mode==="pie")ctl=`<div class="stin">${q.chart.x.map((x,i)=>`<label><i style="background:${stCol(i)}"></i><span>${esc(x)}</span><input class="stnum${ch?(cfOk(q,a)[i]?" ok":" bad"):""}" inputmode="decimal" data-sx="${id}|${i}" value="${esc(a[i])}" ${ch?"disabled":""}><b>°</b></label>`).join("")}</div>`;
 if(q.mode==="box"){const xr=cfXr(q),sp=q.snap||plNice(xr[1]-xr[0],20)/ (q.snap?1:1),st=q.snap||Math.max(.1,(xr[1]-xr[0])/100);ctl=`<div class="stsl5">${["Minimum","Lower quartile Q1","Median","Upper quartile Q3","Maximum"].map((n,i)=>`<label class="gpr"><span>${n} = <b id="sv${id}${i}">${plFmt(a[i])}</b></span><input type="range" min="${xr[0]}" max="${xr[1]}" step="${st}" value="${a[i]}" data-sx="${id}|${i}" ${ch?"disabled":""}></label>`).join("")}</div>`}
 const hint=q.mode==="pie"?(stExam()?"Type each angle. The pie is drawn and coloured when you check.":"Type each angle. The pie redraws as you type."):q.mode==="box"?"Move the sliders to build the box plot.":"Touch a column and drag up or down to set its height.";
 const fix=ch&&!cfOk(q,a).every(Boolean)?(q.mode==="pie"?"":`<div class="gro">Correct: ${esc(cfShowC(q))}</div>`):`<div class="gro">${ch?"All correct":hint}</div>`;
 const data=q.showData?`<div class="stdata">${(q.chart.data||[]).map(plFmt).join(", ")}</div>`:"";
 return `<div class="note fix">${esc(q.instruction||{pie:"Work out each angle.",box:"Draw the box plot.",hist:"Draw the histogram.",bar:"Draw the bar chart."}[q.mode]||"Draw the chart.")}</div>${data}<div class="card gcard stcard" data-sid="${id}"><div class="stw stedit-w ${q.mode==="bars"||q.mode==="bar"||q.mode==="hist"?"edit":""}">${body.replace("<svg ",(q.mode==="bar"||q.mode==="hist")&&!ch?'<svg class="edit" ':"<svg ")}</div>${fix}${ctl}</div>`}
function chartfillCheck(q){const c=q.chart;if(!c||typeof c!=="object")return"chartfill needs a chart";if(!["bar","hist","pie","box"].includes(q.mode))return'chartfill needs mode "bar", "hist", "pie" or "box"';
 if(q.mode==="bar"&&(!Array.isArray(c.x)||(!Array.isArray(c.y)&&!q.targets)))return"bar mode needs chart.x and chart.y (the answer)";
 if(q.mode==="hist"&&(!Array.isArray(c.bins)||(!c.freq&&!c.data&&!q.targets)))return"hist mode needs chart.bins and chart.freq (or data)";
 if(q.mode==="pie"&&(!Array.isArray(c.x)||!Array.isArray(c.y)))return"pie mode needs chart.x and chart.y";
 if(q.mode==="box"&&!cfTargets(q))return"box mode needs chart.data or chart.five";return null}
/* touch on the bars */
let STD=null;
function stEditSet(e,d){const g=STX.geo[d.id],r=STX.reg[d.id],R=S.run;if(!g||!r||!R)return;const svg=document.querySelector(`[data-sg="${d.id}"]`);if(!svg)return;const bb=svg.getBoundingClientRect(),py=(e.clientY-bb.top)/bb.height*g.b.H,
  snap=r.q.snap||(g.ymax>=20?1:g.ymax>=5?0.5:g.ymax>=1?0.1:0.01);let v=(g.b.mt+g.b.ph-py)/g.b.ph*g.ymax;v=Math.min(g.ymax,Math.max(0,Math.round(v/snap)*snap));v=Math.round(v*1e6)/1e6;
  const a=R.ans[R.i];a[d.i]=v;stRedraw(d.id)}
function stRedraw(id){const r=STX.reg[id],R=S.run;if(!r||!R)return;const w=document.querySelector(`.stcard[data-sid="${id}"] .stw`);if(!w)return;const h=cfFig(r.q,R.ans[R.i],false,id);w.innerHTML=(r.q.mode==="bar"||r.q.mode==="hist")?h.replace("<svg ",'<svg class="edit" '):h}
document.addEventListener("pointerdown",e=>{const svg=e.target.closest&&e.target.closest("svg.edit[data-sg]");if(!svg||!S.run||S.run.checked)return;const id=svg.dataset.sg,g=STX.geo[id];if(!g)return;const bb=svg.getBoundingClientRect(),px=(e.clientX-bb.left)/bb.width*g.b.W;let i=-1;
 if(g.kind==="bar"){i=Math.floor((px-g.b.ml)/g.b.pw*g.n)}else{const f=(px-g.b.ml)/g.b.pw*(g.hi-g.lo)+g.lo;for(let k=0;k<g.n;k++)if(f>=g.bins[k]&&f<g.bins[k+1]){i=k;break}}
 if(i<0||i>=g.n)return;STD={id,i};e.preventDefault();stEditSet(e,STD)});
document.addEventListener("pointermove",e=>{if(STD)stEditSet(e,STD)});
document.addEventListener("pointerup",()=>{if(!STD)return;STD=null;const R=S.run;setTimeout(()=>{if(R&&S.run===R){refreshBtn();const ok=R.ans[R.i];/* keep the chart as drawn */}},0)});
document.addEventListener("touchmove",e=>{if(STD)e.preventDefault()},{passive:false});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.sx==null)return;const[id,i]=t.dataset.sx.split("|"),r=STX.reg[id],R=S.run;if(!r||!R)return;const a=R.ans[R.i];
 if(r.q.type==="venn"){if(i==="x"){a.x=t.value;const st=document.getElementById("vns"+id);if(st)st.innerHTML=vnStatus(a.x,r.q.sets.length);refreshBtn();return}a.c[i]=t.value;return}
 if(r.q.type==="tree"){return}
 if(r.q.mode==="pie"){a[+i]=t.value;if(stExam())return;const w=document.querySelector(`.stcard[data-sid="${id}"] .stw`);if(w)w.innerHTML=cfFig(r.q,a,false,id)}
 else{a[+i]=parseFloat(t.value);const b=document.getElementById("sv"+id+i);if(b)b.textContent=plFmt(a[+i]);const w=document.querySelector(`.stcard[data-sid="${id}"] .stw`);if(w)w.innerHTML=cfFig(r.q,a,false,id)}});
/* ====================== probability tree ====================== */
function trNode(t,path){let n=t;for(const k of String(path).split(".")){if(!n||!n.branches)return null;n=n.branches[+k]}return n}
const trRat=s=>{const m=/^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(String(s));return m&&+m[2]?[+m[1],+m[2]]:null};
const trGcd=(a,b)=>b?trGcd(b,a%b):a;
function trProd(t,path){const ps=[];let n=t;path.split(".").forEach(k=>{n=n.branches[+k];ps.push(n.p)});
 const rs=ps.map(trRat);if(rs.every(Boolean)){let N=1,D=1;rs.forEach(r=>{N*=r[0];D*=r[1]});const g=trGcd(N,D)||1;N/=g;D/=g;return D===1?String(N):N+"/"+D}
 const v=ps.reduce((a,p)=>a*stNum(p),1);return plFmt(Math.round(v*1e4)/1e4)}
function trLay(t){let leaf=0,maxd=0;const L=[];(function go(n,path,d){maxd=Math.max(maxd,d);const ch=n.branches||[];if(!ch.length){n._y=leaf++;L.push(path);return}ch.forEach((c,i)=>go(c,path?path+"."+i:String(i),d+1));n._y=(ch[0]._y+ch[ch.length-1]._y)/2;n._d=d})(t,"",0);return{leaves:leaf,depth:maxd,L}}
function trPaths(t){const out=[];(function go(n,path){(n.branches||[]).forEach((c,i)=>{const p=path?path+"."+i:String(i);out.push(p);go(c,p)})})(t,"");return out}
const trLeaves=t=>{const out=[];(function go(n,path){const ch=n.branches||[];if(!ch.length&&path)out.push(path);ch.forEach((c,i)=>go(c,path?path+"."+i:String(i)))})(t,"");return out};
function trLabel(t,path){const o=[];let n=t;path.split(".").forEach(k=>{n=n.branches[+k];o.push(n.label)});return o.join("")}
/* o: id, a (answer), ch (checked), q, reveal, flow, sel, products */
function trFig(t,o){o=o||{};const q=o.q||{},a=o.a||{b:{},s:[],v:""},ch=!!o.ch,id=o.id||"t",L=trLay(t),colW=o.colW||104,rowH=o.rowH||62,mx=22,rw=96,W=mx+L.depth*colW+rw,H=L.leaves*rowH+14;
 const px=d=>mx+d*colW,py=y=>10+y*rowH+rowH/2,bl=q.blanks||[],pathOk=q.paths||[];let svg="",inp="";
 const root={x:px(0),y:py(t._y)};svg+=`<circle cx="${root.x}" cy="${root.y}" r="4.5" class="trd"/>`;
 (function go(n,path,d,from){(n.branches||[]).forEach((c,i)=>{const p=path?path+"."+i:String(i),x1=from.x,y1=from.y,x2=px(d+1),y2=py(c._y),mxp=(x1+x2)/2,myp=(y1+y2)/2,blank=bl.includes(p);
   let g=`<g class="trb stx${o.reveal?" stp":""}" data-tp="${p}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="trl"/><circle cx="${x2}" cy="${y2}" r="4" class="trd"/>`;
   const lx=mxp-(y2<y1?-0:0),ly=myp;
   g+=`<text x="${x1+(x2-x1)*.84}" y="${y1+(y2-y1)*.84-7}" class="trn" text-anchor="middle">${esc(c.label)}</text>`;
   if(blank&&!o.flow){const v=a.b[p]!=null?a.b[p]:"",okp=ch&&Math.abs(stNum(v)-stNum(c.p))<=Math.max(1e-6,q.tol||0);
    inp+=`<input class="trin${ch?(okp?" ok":" bad"):""}" data-sx="${id}|${p}" data-tb="${p}" inputmode="text" style="left:${mxp-26}px;top:${myp-15}px" value="${esc(v)}" ${ch?"disabled":""} aria-label="probability">`;
    if(ch&&!okp)g+=`<text x="${mxp}" y="${myp+27}" class="trc" text-anchor="middle">${esc(c.p)}</text>`}
   else g+=`<text x="${mxp}" y="${myp-8}" class="trp" text-anchor="middle">${esc(c.p!=null?c.p:"")}</text>`;
   if(!(c.branches||[]).length){const sel=(a.s||[]).includes(p),good=pathOk.includes(p),cls=ch?(sel?(good?"okl":"badl"):(good&&q.paths?"missl":"")):(sel?"sel":"");
    const prod=(o.products||ch||q.products)&&!(o.hideProd)?` = ${trProd(t,p)}`:"";
    g+=`<g class="trleaf ${cls}" ${q.paths&&!ch?`data-leaf="${p}"`:""}><rect x="${x2+8}" y="${y2-15}" width="${rw-12}" height="30" rx="8" class="trlf"/><text x="${x2+14}" y="${y2+4}" class="trt">${esc(trLabel(t,p))}${prod}</text></g>`}
   svg+=g+`</g>`;go(c,p,d+1,{x:x2,y:y2})})})(t,"",0,root);
 return `<div class="trw"><div class="tr" style="width:${W}px;height:${H}px"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" ${o.flow?'id="fltr"':""}>${svg}</svg>${inp}</div></div>`}
function treeInit(){return{b:{},s:[],v:""}}
function treeParts(q){const p=[];if(q.blanks&&q.blanks.length)p.push("b");if(q.paths)p.push("s");if(q.answer!=null&&q.answer!=="")p.push("v");return p}
const trTol=q=>Math.max(1e-6,q.tol||0);
function treeScore(q,a){a=a||treeInit();const sc=[],P=treeParts(q);
 if(P.includes("b")){let ok=0;q.blanks.forEach(k=>{const n=trNode(q.tree,k);if(n&&Math.abs(stNum(a.b[k])-stNum(n.p))<=trTol(q))ok++});sc.push(ok/q.blanks.length)}
 if(P.includes("s")){const S=a.s||[],g=S.filter(x=>q.paths.includes(x)).length,bd=S.length-g;sc.push(Math.max(0,(g-bd)/q.paths.length))}
 if(P.includes("v"))sc.push(Math.abs(stNum(a.v)-stNum(q.answer))<=trTol(q)?1:0);
 return sc.length?sc.reduce((x,y)=>x+y,0)/sc.length:0}
function treeAnswered(q,a){if(!a)return false;const P=treeParts(q);return P.some(p=>p==="b"?Object.values(a.b).some(v=>String(v).trim()):p==="s"?a.s.length>0:String(a.v).trim()!=="")&&(!P.includes("v")||String(a.v).trim()!==""||P.length>1)}
function treeShowC(q){const o=[];if(q.blanks)o.push(q.blanks.map(k=>trLabel(q.tree,k)+"  "+trNode(q.tree,k).p).join(", "));if(q.paths)o.push("paths: "+q.paths.map(p=>trLabel(q.tree,p)).join(", "));if(q.answer!=null&&q.answer!=="")o.push((q.ask||"answer")+" = "+q.answer);return o.join("; ")}
function treeShowA(q,a){a=a||treeInit();const o=[];if(q.blanks)o.push(q.blanks.map(k=>trLabel(q.tree,k)+" "+(a.b[k]||"—")).join(", "));if(q.paths)o.push("paths: "+((a.s||[]).map(p=>trLabel(q.tree,p)).join(", ")||"—"));if(q.answer!=null&&q.answer!=="")o.push("answer "+(a.v||"—"));return o.join("; ")}
function treeUI(q,a,ch,R){const id=stId(q,R);STX.reg[id]={q};let h="";
 const P=treeParts(q),steps=[];if(P.includes("b"))steps.push("Fill in the missing probabilities.");if(P.includes("s"))steps.push("Tap every outcome that counts.");if(P.includes("v"))steps.push("Then work out the answer.");
 h+=`<div class="note fix">${steps.join(" ")}</div><div class="card gcard stcard trcard" data-sid="${id}">${trFig(q.tree,{id,a,ch,q})}</div>`;
 if(P.includes("v")){const v=a.v||"",okv=ch&&Math.abs(stNum(v)-stNum(q.answer))<=trTol(q);h+=`<div class="card trans"><label>${md(q.ask||"Answer")} =<input class="trin${ch?(okv?" ok":" bad"):""}" id="trv" inputmode="text" data-sx="${id}|v" data-tv="1" value="${esc(v)}" ${ch?"disabled":""} placeholder="fraction or decimal"></label>${ch&&!okv?`<div class="gro">Correct: ${esc(q.answer)}</div>`:""}</div>`}
 return h}
function treeCheck(q){const t=q.tree;if(!t||!Array.isArray(t.branches)||!t.branches.length)return"tree needs tree.branches";const all=trPaths(t);let bad=null;
 (function go(n,path){(n.branches||[]).forEach((c,i)=>{const p=path?path+"."+i:String(i);if(c.p==null||isNaN(stNum(c.p)))bad="branch "+p+" needs p (a fraction or decimal)";go(c,p)})})(t,"");if(bad)return bad;
 for(const k of q.blanks||[])if(!all.includes(k))return'blanks has an unknown branch "'+k+'"';
 if(q.paths){const lv=trLeaves(t);for(const k of q.paths)if(!lv.includes(k))return'paths must be leaves (end branches), got "'+k+'"'}
 if(!treeParts(q).length)return"tree needs blanks, paths or answer";if(q.answer!=null&&isNaN(stNum(q.answer)))return"tree answer must be a number or a fraction";return null}
document.addEventListener("pointerdown",e=>{const lf=e.target.closest&&e.target.closest("[data-leaf]");if(!lf)return;const R=S.run;if(!R||R.checked)return;const p=lf.dataset.leaf,a=R.ans[R.i];if(!a||!a.s)return;
 const i=a.s.indexOf(p);if(i>=0)a.s.splice(i,1);else a.s.push(p);lf.classList.toggle("sel");refreshBtn();e.preventDefault()});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset)return;const R=S.run;if(!R||S.scr!=="q")return;const a=R.ans[R.i];
 if(t.dataset.tb!=null&&a&&a.b){a.b[t.dataset.tb]=t.value}
 else if(t.dataset.tv!=null&&a){a.v=t.value}});
/* ====================== venn ====================== */
const VN={2:{W:300,H:190,c:[[108,95,66],[192,95,66]],ctr:{a:[66,95],ab:[150,95],b:[234,95],o:[30,164]}},
 3:{W:300,H:230,c:[[114,84,60],[186,84,60],[150,146,60]],ctr:{a:[92,62],b:[208,62],c:[150,176],ab:[150,50],ac:[112,128],bc:[188,128],abc:[150,100],o:[30,204]}}};
/* relations between two sets (v1.72, Labs): overlapping is the default; disjoint and subset change the drawing */
const VNR={disjoint:{W:300,H:190,c:[[88,95,62],[212,95,62]],ctr:{a:[88,95],ab:[150,95],b:[212,95],o:[30,164]},lab:[[88,30],[212,30]],hide:["ab"]},
 subset:{W:300,H:190,c:[[128,95,76],[158,95,34]],ctr:{a:[84,95],ab:[158,95],b:[158,95],o:[30,164]},lab:[[60,26],[236,60]],hide:["b"],pt:{b:[[196,62],[236,60]]}}};
const vnG=q=>{const n=q.sets.length;return n===2&&q.rel&&VNR[q.rel]?VNR[q.rel]:VN[n]};
const vnKeys=n=>n===2?["a","ab","b","o"]:["a","b","c","ab","ac","bc","abc","o"];
function vnAt(n,x,y,g){g=g||VN[n];let k="";g.c.forEach((c,i)=>{if(Math.hypot(x-c[0],y-c[1])<=c[2])k+="abc"[i]});return k||"o"}
function vnRegion(n,key,id,g){g=g||VN[n];const inside=[],out=[];g.c.forEach((c,i)=>{(key!=="o"&&key.includes("abc"[i])?inside:out).push(i)});
 const m=`vm${id}${key}`;let s=`<mask id="${m}"><rect width="${g.W}" height="${g.H}" fill="#fff"/>${out.map(i=>`<circle cx="${g.c[i][0]}" cy="${g.c[i][1]}" r="${g.c[i][2]}" fill="#000"/>`).join("")}</mask>`;
 let body=`<rect width="${g.W}" height="${g.H}" mask="url(#${m})" class="vnfill"/>`;inside.forEach(i=>{const cp=`vc${id}${key}${i}`;s+=`<clipPath id="${cp}"><circle cx="${g.c[i][0]}" cy="${g.c[i][1]}" r="${g.c[i][2]}"/></clipPath>`;body=`<g clip-path="url(#${cp})">${body}</g>`});return s+body}
function vnFig(q,o){const n=q.sets.length,g=vnG(q),hid=g.hide||[],id=o.id,a=o.a||{c:{},s:[]},ch=!!o.ch,mode=q.mode||"count";let s=`<svg viewBox="0 0 ${g.W} ${g.H}" class="gsvg vnsvg" xmlns="http://www.w3.org/2000/svg" ${!ch&&!o.plain&&mode==="tap"&&!vnEx(q)?`data-vn="${id}"`:""}><rect x="2" y="2" width="${g.W-4}" height="${g.H-4}" rx="8" class="vnu"/>`;
 const sh=a.s||[],T=q.shade||[];
 if(mode==="tap")vnKeys(n).forEach(k=>{const on=sh.includes(k),good=T.includes(k);const cl=o.plain?(on?o.plain:""):ch?(on?(good?"okr":"badr"):(good?"missr":"")):(on?"sel":"");if(cl&&!hid.includes(k))s+=`<g class="vnr ${cl}">${vnRegion(n,k,id,g)}</g>`});
 g.c.forEach((c,i)=>{s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" class="vnc" stroke="${stCol(i)}"/>`;const lx=[[40,28],[262,28],[150,222]][i];const lp=g.lab?g.lab[i]:null;s+=`<text x="${lp?lp[0]:n===2?(i?236:64):(i===0?66:i===1?234:150)}" y="${lp?lp[1]:n===2?30:(i===2?224:26)}" class="vnl" fill="${stCol(i)}" text-anchor="middle">${esc(q.sets[i])}</text>`});
 if(q.universe)s+=`<text x="${g.W-10}" y="${g.H-10}" class="vnl" text-anchor="end" fill="#44527f">${esc(q.universe)}</text>`;
 const given=q.given||{};let inp="";
 if(mode==="count")vnKeys(n).forEach(k=>{const[cx,cy]=g.ctr[k];if(k==="o"&&q.outside===false)return;if(hid.includes(k))return;if(given[k]!=null)s+=`<text x="${cx}" y="${cy+5}" class="vng" text-anchor="middle">${esc(given[k])}</text>`;
  else{const v=a.c[k]!=null?a.c[k]:"",okk=ch&&stNum(v)===+q.counts[k];inp+=`<input class="vnin${ch?(okk?" ok":" bad"):""}" data-sx="${id}|${k}" data-vk="${k}" inputmode="numeric" style="left:${cx/g.W*100}%;top:${cy/g.H*100}%" value="${esc(v)}" ${ch?"disabled":""} aria-label="${k}">`;
   if(ch&&!okk)s+=`<text x="${cx}" y="${cy+22}" class="trc" text-anchor="middle">${q.counts[k]}</text>`}});
 return `<div class="vnw">${s}</svg>${inp}</div>`}
/* ---- set expressions (v1.68): write A∩B' in Exam, tap regions and read the expression in Study ---- */
const vnEx=q=>(q.mode||"count")==="tap"&&stExam();
const vnN=n=>vnKeys(n).length,vnFull=n=>(1<<vnN(n))-1;
const vnKeysOf=(n,m)=>vnKeys(n).filter((k,i)=>m>>i&1);
const vnMaskOf=(n,ks)=>vnKeys(n).reduce((m,k,i)=>ks.includes(k)?m|1<<i:m,0);
function vnAtom(n,i){return vnKeys(n).reduce((m,k,j)=>k!=="o"&&k.includes("abc"[i])?m|1<<j:m,0)}
function vnParse(text,n){let t=String(text).replace(/\s+/g,"").replace(/[&*·^]/g,"∩").replace(/[+|]/g,"∪").replace(/[’′!]/g,"'").replace(/[−-]/g,"\\").replace(/n/g,"∩").replace(/u/g,"∪");
 if(!t)return{ok:false,err:"type an expression"};let p=0;const F=vnFull(n);
 const fail=m=>{throw new Error(m)};
 function prim(){const c=t[p];let v;
  if(c==="("){p++;v=expr();if(t[p]!==")")fail("a bracket is not closed");p++}
  else if(c==="U"){p++;v=F}
  else if(c&&/[A-Ca-c]/.test(c)){const i="abc".indexOf(c.toLowerCase());if(i>=n)fail("there is no set "+c.toUpperCase());p++;v=vnAtom(n,i)}
  else fail(c?"unexpected "+c:"the expression ends too early");
  while(t[p]==="'"){p++;v=~v&F}return v}
 function expr(){let v=prim(),op=null;
  while(t[p]==="∩"||t[p]==="∪"||t[p]==="\\"){const o=t[p];if(op&&op!==o)fail("add brackets when you mix "+op+" and "+o);op=o;p++;const w=prim();v=o==="∩"?v&w:o==="∪"?v|w:v&~w&F}
  return v}
 try{const m=expr();if(p<t.length)fail("unexpected "+t[p]);return{ok:true,mask:m}}catch(e){return{ok:false,err:e.message}}}
function vnStatus(x,n){if(!String(x).trim())return"Use the buttons or your keyboard. Add brackets when you mix ∩ and ∪.";const r=vnParse(x,n);return r.ok?"Looks fine. Shading shows when you check.":"Not yet: "+esc(r.err)}
function vnSelOf(q,a){const r=vnParse(a&&a.x||"",q.sets.length);return r.ok?vnKeysOf(q.sets.length,r.mask):[]}
const VNC={};
function vnExpr(n,mask){const key=n+":"+mask;if(VNC[key]!=null)return VNC[key];const F=vnFull(n),best=new Map();
 const put=(m,s,op)=>{const b=best.get(m);if(!b||s.length<b.s.length){best.set(m,{s,op});return true}return false};
 for(let i=0;i<n;i++)put(vnAtom(n,i),"ABC"[i],null);put(F,"U",null);
 const wrap=(e,op)=>e.op&&(e.op!==op||op==="\\")?"("+e.s+")":e.s;
 for(let it=0;it<8;it++){let ch=false;const E=[...best.entries()];
  for(const[m,e]of E){const c=~m&F;if(!e.s.endsWith("'")&&put(c,(e.op?"("+e.s+")":e.s)+"'",null))ch=true;
   for(const[m2,e2]of E){for(const op of["∩","∪"]){const r=op==="∩"?m&m2:op==="∪"?m|m2:m&~m2&F;if(!r&&op!=="\\")continue;if(r===0)continue;
     const s2=wrap(e,op)+op+wrap(e2,op);if(s2.length<20&&put(r,s2,op))ch=true}}}
  if(!ch)break}
 const e=best.get(mask);let out=e?e.s:vnKeysOf(n,mask).map(k=>"?").join("∪");
 if(!e){out=vnKeysOf(n,mask).map(k=>k==="o"?"(A∪B"+(n>2?"∪C":"")+")'":"ABC".slice(0,n).split("").map((c,x)=>k.includes("abc"[x])?c:c+"'").join("∩")).map((x,_,A)=>A.length>1?"("+x+")":x).join("∪")}
 return VNC[key]=out}
const vnExprKeys=(q,ks)=>ks.length?vnExpr(q.sets.length,vnMaskOf(q.sets.length,ks)):"∅ (nothing shaded)";
function vnExpLine(q,ks,ch){const e=vnExprKeys(q,ks||[]);let h=ks&&ks.length?`Shaded: <b>${esc(e)}</b>`:"Tap regions to see the expression";
 if(ch){const ok=(ks||[]).slice().sort().join()===(q.shade||[]).slice().sort().join();if(!ok)h+=`<br>Correct: <b>${esc(vnExprKeys(q,q.shade||[]))}</b>`}return h}
function vennInit(){return{c:{},s:[],x:""}}
function vennKeysAsked(q){return(q.mode||"count")==="tap"?(q.shade||[]):vnKeys(q.sets.length).filter(k=>!(q.given&&q.given[k]!=null)&&!(k==="o"&&q.outside===false))}
function vennScore(q,a){a=a||vennInit();if((q.mode||"count")==="tap"){const S=vnEx(q)?vnSelOf(q,a):(a.s||[]),T=q.shade||[],g=S.filter(x=>T.includes(x)).length,b=S.length-g;return T.length?Math.max(0,(g-b)/T.length):0}
 const K=vennKeysAsked(q);return K.length?K.filter(k=>stNum(a.c[k])===+q.counts[k]).length/K.length:0}
function vennAnswered(q,a){if(!a)return false;if(vnEx(q))return String(a.x||"").trim()!=="";return(q.mode||"count")==="tap"?a.s.length>0:Object.values(a.c).some(v=>String(v).trim()!=="")}
const vnName=(q,k)=>k==="o"?"outside":(k.length===1?"only ":"")+k.split("").map(c=>q.sets["abc".indexOf(c)]).join(" and ");
function vennShowC(q){if(vnEx(q))return"expression: "+vnExprKeys(q,q.shade||[])+"  (any equal expression)";return(q.mode||"count")==="tap"?"shade: "+(q.shade||[]).map(k=>vnName(q,k)).join("; "):vennKeysAsked(q).map(k=>vnName(q,k)+" = "+q.counts[k]).join(", ")}
function vennShowA(q,a){a=a||vennInit();if(vnEx(q))return"expression: "+(String(a.x||"").trim()||"—");return(q.mode||"count")==="tap"?"shaded: "+((a.s||[]).map(k=>vnName(q,k)).join("; ")||"—"):vennKeysAsked(q).map(k=>vnName(q,k)+" = "+((a.c[k]||"—"))).join(", ")}
function vennUI(q,a,ch,R){const id=stId(q,R);STX.reg[id]={q};const tap=(q.mode||"count")==="tap",ex=vnEx(q),n=q.sets.length;let aa=a,extra="";
 const legend=tap?`<div class="vnleg">${q.sets.map((t,i)=>`<span><b>${"ABC"[i]}</b> = ${esc(t)}</span>`).join("")}</div>`:"";
 if(ex){const p=vnParse(a.x||"",n);if(ch)aa=Object.assign({},a,{s:p.ok?vnKeysOf(n,p.mask):[]});
  const good=ch&&p.ok&&vnSelOf(q,a).slice().sort().join()===(q.shade||[]).slice().sort().join();
  extra=`<div class="vnxr"><input class="vnxin${ch?(good?" ok":" bad"):""}" id="vnxi${id}" data-sx="${id}|x" value="${esc(a.x||"")}" placeholder="e.g. A∩B'" autocomplete="off" autocapitalize="characters" spellcheck="false" ${ch?"disabled":""} aria-label="Set expression"></div>`;
  if(!ch)extra+=`<div class="vnks">${[...q.sets.map((t,i)=>"ABC"[i]),"∩","∪","'","(",")","⌫"].map(t=>`<button type="button" class="vnk" data-vx="${id}|${t}">${t}</button>`).join("")}</div><div class="gro" id="vns${id}">${vnStatus(a.x||"",n)}</div>`;
  else extra+=`<div class="gro">${p.ok?"Your expression shades the "+(vnKeysOf(n,p.mask).length?"region(s) coloured above.":"empty set."):"Could not read it: "+esc(p.err)}${good?"":`<br>Correct: <b>${esc(vnExprKeys(q,q.shade||[]))}</b>`}</div>`}
 else if(tap)extra=`<div class="gro vnexp" id="vnx${id}">${vnExpLine(q,a.s||[],ch)}</div>`;
 let fig=vnFig(q,{id,a:aa,ch});
 if(ch&&tap){const sy=(aa.s||[]).slice().sort().join(),sc=(q.shade||[]).slice().sort().join();if(sy!==sc)fig=stPager(id,R,[{label:"YOUR ANSWER",html:vnFig(q,{id,a:aa,ch:true,plain:"sel"})},{label:"CORRECT ANSWER",html:vnFig(q,{id,a:Object.assign({},aa,{s:q.shade.slice()}),ch:true,plain:"okr"})}])}
 const ins=q.instruction||(ex?"Write the expression for the region. The diagram shades when you check.":tap?"Tap the regions to shade them. The expression appears below.":"Type the number in each region.");
 return `<div class="note fix">${esc(ins)}</div><div class="card gcard stcard" data-sid="${id}">${fig}${legend}${extra}</div>`}
function vennCheck(q){if(!Array.isArray(q.sets)||q.sets.length<2||q.sets.length>3)return"venn needs sets with 2 or 3 names";const K=vnKeys(q.sets.length);
 if((q.mode||"count")==="tap"){if(!Array.isArray(q.shade)||!q.shade.length||q.shade.some(k=>!K.includes(k)))return"venn tap needs shade: region keys from "+K.join(", ")}
 else{if(!q.counts)return"venn count needs counts for every region ("+K.join(", ")+")";for(const k of K)if(!(k==="o"&&q.outside===false)&&(typeof q.counts[k]!=="number"))return"counts."+k+" is missing"}return null}
document.addEventListener("pointerdown",e=>{const svg=e.target.closest&&e.target.closest("svg[data-vn]");if(!svg)return;const R=S.run;if(!R||R.checked)return;const q=curQ(),n=q.sets.length,g=vnG(q),bb=svg.getBoundingClientRect();
 const k=vnAt(n,(e.clientX-bb.left)/bb.width*g.W,(e.clientY-bb.top)/bb.height*g.H,g),a=R.ans[R.i],i=a.s.indexOf(k);if(i>=0)a.s.splice(i,1);else a.s.push(k);
 const id=svg.dataset.vn,w=svg.closest(".stcard");w.querySelector(".vnw").outerHTML=vnFig(q,{id,a});const xl=document.getElementById("vnx"+id);if(xl)xl.innerHTML=vnExpLine(q,a.s,false);refreshBtn();e.preventDefault()});
/* ---------- checks for the figure ---------- */
function chartCheck(c){if(!c||typeof c!=="object")return"chart must be an object";const k=c.kind;
 if(!["bar","hist","pie","line","scatter","box","freq","stem"].includes(k))return'chart.kind must be "bar", "hist", "pie", "line", "scatter", "box", "freq" or "stem"';
 const arr=v=>Array.isArray(v)&&v.length>0;
 if(k==="bar"||k==="line"){if(!arr(c.x))return"chart.x (labels) is needed";const S=stSeries(c);for(const s of S)if(!arr(s.y)||s.y.length!==c.x.length||s.y.some(v=>typeof v!=="number"))return"chart.y must be numbers, one per label"}
 if(k==="pie"){if(!arr(c.x)||!arr(c.y)||c.x.length!==c.y.length)return"pie needs x (labels) and y (values) of the same length"}
 if(k==="hist"||(k==="freq"&&c.bins)){if(!arr(c.bins)||c.bins.length<2)return"chart.bins (class boundaries) is needed";for(let i=1;i<c.bins.length;i++)if(!(c.bins[i]>c.bins[i-1]))return"chart.bins must increase";if(c.freq&&c.freq.length!==c.bins.length-1)return"chart.freq needs one value per class";if(!c.freq&&!arr(c.data))return"chart needs freq or data"}
 if(k==="scatter"&&!(arr(c.points)||(arr(c.xs)&&arr(c.ys)&&c.xs.length===c.ys.length)))return"scatter needs points [{x,y}] or xs and ys";
 if(k==="box"&&!(arr(c.data)||arr(c.five)||arr(c.groups)))return"box needs data, five or groups";
 if(k==="stem"&&!arr(c.data))return"stem needs data";if(k==="freq"&&!c.bins&&!c.classes&&!arr(c.data))return"freq needs bins, classes or data";return null}
function statCheck(q){if(q.type==="chartfill")return chartfillCheck(q);if(q.type==="tree")return treeCheck(q);if(q.type==="venn")return vennCheck(q);
 if(q.chart&&q.chart.kind&&q.type!=="growth")return chartCheck(q.chart);return null}
/* ---------- lessons: figure beats ---------- */
function stFlowFig(f){let h="";if(f.chart)h+=`<div class="card gcard stcard fwc" id="flch">${f.chart.title?`<div class="sttl">${md(f.chart.title)}</div>`:""}<div class="stw">${stFig(f.chart,{id:"flch",reveal:true})}</div><div class="gro">Touch the chart to read values</div></div>`;
 if(f.tree)h+=`<div class="card gcard fwc trcard" id="fltrw">${trFig(f.tree,{id:"fltr",flow:true,reveal:true,q:{products:f.products!==false},hideProd:f.products===false})}</div>`;return h}
/* snapshot field: n = parts shown, hl = highlighted parts, tr = {show,hl} for trees */
function stFlowApply(s){const c=document.getElementById("flch"),t=document.getElementById("fltr");const sh=s.fig||{n:0,hl:[],tshow:[],thl:[]};
 if(c)c.querySelectorAll("[data-i]").forEach(e=>{const i=+e.dataset.i;e.classList.toggle("stp",i>=sh.n);e.classList.toggle("sth",sh.hl.includes(i))});
 if(t)t.querySelectorAll("[data-tp]").forEach(e=>{const p=e.dataset.tp;e.classList.toggle("stp",!sh.tshow.includes(p));e.classList.toggle("sth",sh.thl.includes(p))})}
function stFlowSnap(prev,b,f){const p=prev||{n:0,hl:[],tshow:[],thl:[]};let n=p.n,hl=p.hl,tshow=p.tshow,thl=p.thl;
 if(b.show!=null)n=b.show==="all"?1e6:b.show;if(b.hl!=null)hl=[].concat(b.hl);
 if(b.tree){const T=b.tree;if(T.show!=null){const all=trPaths(f.tree);tshow=T.show==="all"?all:Array.from(new Set(tshow.concat(T.show)))}if(T.hl!=null)thl=[].concat(T.hl)}
 return{n,hl,tshow,thl}}
function stFlowCheck(f){if(f.chart){const e=chartCheck(f.chart);if(e)return"flow.chart: "+e}if(f.tree){if(!f.tree.branches)return"flow.tree needs branches";for(const p of trPaths(f.tree)){const n=trNode(f.tree,p);if(n.p==null)return"flow.tree branch "+p+" needs p"}}return null}

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-vx]");if(!b)return;const R=S.run;if(!R||R.checked)return;const[id,...r]=b.dataset.vx.split("|"),tok=r.join("|"),inp=document.getElementById("vnxi"+id);if(!inp)return;
 inp.value=tok==="⌫"?Array.from(inp.value).slice(0,-1).join(""):inp.value+tok;inp.dispatchEvent(new Event("input",{bubbles:true}))});

/* swipe pager: shows YOUR ANSWER, slides to CORRECT ANSWER after 2 s, swipe or tap the header to change */
function ycInit(el){if(el.dataset.i)return;el.dataset.i=1;const sc=el.querySelector(".ycs2"),id=el.dataset.yc,R=S.run,b=el.querySelector(".ych b"),d=el.querySelectorAll(".ycd i");let t=0,hold=false;if(!R)return;R.ui.yc=R.ui.yc||{};
 const hdr=p=>{const ok=p>=1;b.textContent=ok?"CORRECT ANSWER":"YOUR ANSWER";b.classList.toggle("ok",ok);d[0].classList.toggle("on",!ok);d[1].classList.toggle("on",ok);R.ui.yc[id]=ok?"ok":"you"};
 const stop=()=>{hold=true;clearTimeout(t)};
 sc.addEventListener("scroll",()=>hdr(Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth))),{passive:true});
 sc.addEventListener("touchstart",stop,{passive:true});sc.addEventListener("pointerdown",stop,{passive:true});
 el.querySelector(".ych").addEventListener("click",()=>{stop();sc.scrollTo({left:sc.scrollLeft<sc.clientWidth/2?sc.clientWidth:0,behavior:"smooth"})});
 if(R.ui.yc[id]==="ok"){sc.scrollLeft=sc.clientWidth}
 else t=setTimeout(()=>{if(!hold&&document.body.contains(el))sc.scrollTo({left:sc.clientWidth,behavior:"smooth"})},2000)}
new MutationObserver(()=>document.querySelectorAll(".ycp:not([data-i])").forEach(ycInit)).observe(document.body,{childList:true,subtree:true});
