/* Gradis diagram questions: "er" (entity-relationship) and "uml" (class, use-case, sequence, state).
   One engine draws both. A diagram is a set of nodes and edges on a 100-wide canvas.
   Two ways to ask:
     slots  fill mode: text such as "{s1}" in the diagram is a dashed spot; the learner taps it, then picks from that slot's options
     find   find mode: the learner taps the wrong parts (node or edge ids)  */

const DSL=/\{(\w+)\}/;
const DSHAPES=["entity","weak","attr","key","multi","derived","rel","idrel","class","actor","usecase","system","state","start","end","life","terminator","process","decision","io","pc","server","router","switch","firewall","cloud","db","layer","vertex","unknown"];
const DKIND={inheritance:"inheritance",generalization:"inheritance",generalisation:"inheritance",realization:"realization",realisation:"realization",aggregation:"aggregation",composition:"composition",dependency:"dependency",include:"include",extend:"extend",association:"plain",plain:"plain","directed association":"arrow",arrow:"arrow",message:"msg",msg:"msg",return:"return"};
const DSNAME={"key attribute":"key","multivalued attribute":"multi","derived attribute":"derived","plain attribute":"attr","attribute":"attr","entity":"entity","weak entity":"weak","relationship":"rel","identifying relationship":"idrel",router:"router",switch:"switch",server:"server",firewall:"firewall",pc:"pc",computer:"pc",database:"db",cloud:"cloud"};
const dSlot=(q,id)=>(q.slots||[]).find(s=>s.id===id);
const dFill=q=>Array.isArray(q.slots)&&q.slots.length>0;
const dOrd=q=>Array.isArray(q.order)&&q.order.length>0;
function dTxt(q,a,s){return String(s).replace(/\{(\w+)\}/g,(m,id)=>{const sl=dSlot(q,id);if(!sl)return m;const v=a[id];return v==null?"?":String(sl.options[v])})}

/* ---------- marking ---------- */
function diaScore(q,a){
 if(dOrd(q)){const o=a||[],c=q.order;if(q.scoring==="exact")return o.join()===c.join()?1:0;let ok=0;c.forEach((id,i)=>{if(o[i]===id)ok++});return ok/c.length}
 if(dFill(q)){const n=q.slots.length;let ok=0;q.slots.forEach(s=>{if(a&&a[s.id]===s.answer)ok++});return ok/n}
 const pk=a||[],rt=pk.filter(i=>q.find.includes(i)).length,wr=pk.length-rt;return Math.max(0,rt-wr)/q.find.length}
const diaAnswered=(q,a)=>dFill(q)?!!a&&Object.keys(a).length>0:!!a&&a.length>0;
const diaInit=q=>dFill(q)?{}:[];
function dName(q,id){const n=q.diagram.nodes.find(x=>x.id===id);if(n)return n.name||String(n.text||(n.attrs||[])[0]||id).replace(/\{\w+\}/g,"?");
 const e=(q.diagram.edges||[]).find(x=>x.id===id);return e?(e.name||e.label||e.from+" – "+e.to):id}
function diaShowA(q,a){a=a||(dFill(q)?{}:[]);
 if(dOrd(q))return a.length?a.map(i=>dName(q,i)).join(" → "):"—";
 if(dFill(q))return q.slots.map((s,i)=>(i+1)+") "+(a[s.id]!=null?s.options[a[s.id]]:"—")).join("   ");
 return a.length?a.map(i=>dName(q,i)).join(", "):"—"}
function diaShowC(q){
 if(dOrd(q))return q.order.map(i=>dName(q,i)).join(" → ");
 if(dFill(q))return q.slots.map((s,i)=>(i+1)+") "+s.options[s.answer]).join("   ");
 return q.find.map(i=>dName(q,i)).join(", ")}

/* ---------- authoring check ---------- */
function dcheck(q){
 if(q.type==="draw")return typeof drawCheck==="function"?drawCheck(q):null;
 const D=q.diagram;if(!D||!Array.isArray(D.nodes)||!D.nodes.length)return"diagram.nodes is needed";
 if(typeof D.h!=="number")return"diagram.h (the height of the canvas, width is 100) is needed";
 const ids=new Set();
 for(const n of D.nodes){if(!n.id||ids.has(n.id))return"every node needs its own id";ids.add(n.id);
  if(!DSHAPES.includes(n.shape)&&!DSL.test(String(n.shape)))return"node "+n.id+": shape must be one of "+DSHAPES.join(", ");
  if(typeof n.x!=="number"||typeof n.y!=="number")return"node "+n.id+": x and y are needed"}
 for(const e of D.edges||[]){if(!ids.has(e.from)||!ids.has(e.to))return"an edge points to a node that does not exist";
  if(e.id){if(ids.has(e.id))return"edge id "+e.id+" repeats another id";ids.add(e.id)}}
 const fill=!!(Array.isArray(q.slots)&&q.slots.length),find=!!(Array.isArray(q.find)&&q.find.length),order=!!(Array.isArray(q.order)&&q.order.length);
 if(fill+find+order!==1&&(fill+find+order)>1)return"use only one of slots, find or order";if(!fill&&!find&&!order)return"slots (fill mode), find (tap the wrong parts) or order (tap in order) is needed";
 if(order){const nid=new Set(D.nodes.map(n=>n.id));if(q.order.length<2||new Set(q.order).size!==q.order.length||q.order.some(i=>!nid.has(i)))return"order must list different node ids (at least 2)"}
 if(find){for(const f of q.find)if(!ids.has(f))return'find lists "'+f+'", which is not a node or edge id';
  }
 if(fill){const sid=new Set(),txt=JSON.stringify(D);
  for(const s of q.slots){if(!/^\w+$/.test(s.id||"")||sid.has(s.id))return"every slot needs its own simple id";sid.add(s.id);
   if(!Array.isArray(s.options)||s.options.length<2)return"slot "+s.id+": at least 2 options are needed";
   if(!Number.isInteger(s.answer)||s.answer<0||s.answer>=s.options.length)return"slot "+s.id+": answer must be the number of the right option";
   if(!txt.includes("{"+s.id+"}"))return"slot "+s.id+" is not used in the diagram";
   if(txt.includes('"shape":"{'+s.id+'}"')&&s.options.some(o=>!DSNAME[String(o).toLowerCase().trim()]))return"slot "+s.id+": options must be symbol names (key attribute, multivalued attribute, derived attribute, plain attribute, entity, weak entity, relationship, identifying relationship)";
   if(txt.includes('"kind":"{'+s.id+'}"')&&s.options.some(o=>!DKIND[String(o).toLowerCase().trim()]))return"slot "+s.id+": options must be relationship names (association, inheritance, realization, aggregation, composition, dependency, ...)"}
  for(const m of txt.matchAll(/\{(\w+)\}/g))if(!sid.has(m[1]))return"the diagram uses {"+m[1]+"} but there is no such slot"}
 return null}

/* ---------- geometry ---------- */
const D_ICON=["pc","server","router","switch","firewall","cloud","db"],D_ELL=["attr","key","multi","derived","usecase","start","end","vertex"],D_DIA=["rel","idrel","decision"];
function dPrep(q,a){const N={};a=a||{};
 q.diagram.nodes.forEach(n=>{const m=Object.assign({},n);let sh=m.shape;const sm=DSL.exec(String(sh));
  if(sm){m._ss=sm[1];const sl=dSlot(q,sm[1]),v=a[sm[1]];sh=m.shape=v==null?(sl.options.some(o=>/entity/i.test(o))?"entity":sl.options.every(o=>D_ICON.includes(DSNAME[String(o).toLowerCase().trim()]))?"unknown":"attr"):(DSNAME[String(sl.options[v]).toLowerCase().trim()]||"attr");m._unk=v==null}
  if(sh==="class"){const lh=5.3;m._hdr=7.6+(m.stereo?3.6:0);const la=(m.attrs||[]).length,lm=(m.methods||[]).length;m._a=la?la*lh+1.8:2.6;m._m=lm?lm*lh+1.8:0;m.w=m.w||40;m.h=m._hdr+m._a+m._m}
  else if(sh==="actor"){m.w=m.w||10;m.h=14}
  else if(sh==="start"){m.w=m.h=3.8}else if(sh==="end"){m.w=m.h=5.4}
  else if(sh==="life"){m.w=m.w||24;m.h=7}
  else{const d={entity:[24,9],weak:[24,9],attr:[20,8],key:[20,8],multi:[22,8],derived:[22,8],rel:[24,12],idrel:[26,13],usecase:[q.type==="uml"?38:32,q.type==="uml"?11:10],system:[60,60],state:[24,9],pc:[16,15],server:[16,15],router:[16,15],switch:[16,15],firewall:[16,15],cloud:[18,15],db:[16,15],layer:[60,9],vertex:[12,12],unknown:[16,15],terminator:[26,8],process:[26,9],decision:[28,13],io:[28,9]}[sh]||[24,9];m.w=m.w||d[0];m.h=m.h||d[1]}
  N[m.id]=m});return N}
function dClip(n,tx,ty){const dx=tx-n.x,dy=ty-n.y;if(!dx&&!dy)return[n.x,n.y];const hw=n.w/2,hh=n.h/2;let t;
 if(D_ELL.includes(n.shape))t=1/Math.hypot(dx/hw,dy/hh);else if(D_DIA.includes(n.shape))t=1/(Math.abs(dx)/hw+Math.abs(dy)/hh);
 else t=Math.min(dx?hw/Math.abs(dx):1e9,dy?hh/Math.abs(dy):1e9);
 return[n.x+dx*t,n.y+dy*t]}
const dr=v=>Math.round(v*100)/100;

/* ---------- drawing ---------- */
/* text; if it holds a {slot} it becomes a tappable spot */
function dText(C,x,y,str,o){o=o||{};const{q,a,ch}=C;const K=q.type==="uml"?1.2:1;let sz=(o.size||3.1)*K;const m=DSL.exec(String(str)),raw=dTxt(q,a,str);
 if(o.maxw&&raw.length*sz*.56>o.maxw)sz=Math.max(1.9,o.maxw/(raw.length*.56));
 const an=o.anchor||"middle",t=`<text x="${dr(x)}" y="${dr(y+sz*.36)}" text-anchor="${an}" font-size="${sz}"${o.bold?' font-weight="800"':""}${o.ul?' text-decoration="underline"':""}${o.it?' font-style="italic"':""}>${esc(raw)}</text>`;
 if(!m)return t;
 const id=m[1],sl=dSlot(q,id),w=Math.max(raw.length*sz*.58+3.2,q.type==="uml"?12:9),h=o.anchor==="start"?sz+1.8:sz+(q.type==="uml"?3.6:3),rx=an==="middle"?x-w/2:an==="start"?x-1.3:x-w+1.3;
 let st=ch?(a[id]===sl.answer?"ok":"bad"):(a[id]==null?"empty":"full");if(!ch&&C.eff===id)st+=" sel";
 const pop=C.R&&C.R.sx&&C.R.sx.i===C.R.i&&C.R.sx.v==="d"+id?" pop":"";
 return `<g class="dsl ${st}${pop}"${ch?"":` data-a="dsl:${id}"`}><rect x="${dr(rx)}" y="${dr(y-h/2)}" width="${dr(w)}" height="${dr(h)}" rx="1.4"/>${t}</g>`}

function dNode(C,n){const x=n.x,y=n.y,w=n.w,h=n.h,sh=n.shape,S="shp";let g="",lab=n.text!=null?n.text:"";
 const rect=(ix,cls)=>`<rect class="${cls||S}" x="${dr(x-w/2+ix)}" y="${dr(y-h/2+ix)}" width="${dr(w-2*ix)}" height="${dr(h-2*ix)}"/>`;
 const ell=(ix,cls)=>`<ellipse class="${cls||S}" cx="${x}" cy="${y}" rx="${dr(w/2-ix)}" ry="${dr(h/2-ix)}"/>`;
 const dia=ix=>{const a=w/2-ix*1.6,b=h/2-ix;return `<polygon class="${S}" points="${x},${dr(y-b)} ${dr(x+a)},${y} ${x},${dr(y+b)} ${dr(x-a)},${y}"/>`};
 switch(sh){
 case"entity":g=rect(0,"shp ent")+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),bold:1});break;
 case"weak":g=rect(0,"shp ent")+rect(1,"shp in")+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),bold:1});break;
 case"attr":g=ell(0)+dText(C,x,y,lab);break;
 case"key":g=ell(0)+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),ul:1});break;
 case"multi":g=ell(0)+ell(1,"shp in")+dText(C,x,y,lab);break;
 case"derived":g=ell(0,"shp dsh")+dText(C,x,y,lab);break;
 case"rel":g=dia(0)+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),size:2.9,bold:1});break;
 case"idrel":g=dia(0)+dia(1)+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),size:2.7,bold:1});break;
 case"usecase":g=ell(0)+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),size:3});break;
 case"state":g=`<rect class="${S}" x="${dr(x-w/2)}" y="${dr(y-h/2)}" width="${w}" height="${h}" rx="3.2"/>`+dText(C,x,y,lab);break;
 case"terminator":g=`<rect class="${S}" x="${dr(x-w/2)}" y="${dr(y-h/2)}" width="${w}" height="${h}" rx="${dr(h/2)}"/>`+dText(C,x,y,lab,{maxw:w-6,size:2.9});break;
 case"process":g=`<rect class="${S}" x="${dr(x-w/2)}" y="${dr(y-h/2)}" width="${w}" height="${h}" rx="1.2"/>`+dText(C,x,y,lab,{maxw:w-4,size:2.9});break;
 case"decision":g=dia(0)+dText(C,x,y,lab,{maxw:w-11,size:2.8});break;
 case"io":{const k=3;g=`<polygon class="${S}" points="${dr(x-w/2+k)},${dr(y-h/2)} ${dr(x+w/2)},${dr(y-h/2)} ${dr(x+w/2-k)},${dr(y+h/2)} ${dr(x-w/2)},${dr(y+h/2)}"/>`+dText(C,x,y,lab,{maxw:w-9,size:2.9});break}
 case"unknown":g=`<rect class="shp dsh" x="${dr(x-4.8)}" y="${dr(y-8)}" width="9.6" height="9.6" rx="1.6"/><text x="${x}" y="${dr(y-3)}" text-anchor="middle" font-size="4.6" font-weight="800">?</text>`+dText(C,x,y+5.9,lab,{size:2.8,bold:1,maxw:w+8});break;
 case"vertex":g=ell(0,"shp ent")+dText(C,x,y,lab,{bold:1,size:3.2,maxw:w-3});break;
 case"layer":g=`<rect class="shp ent" x="${dr(x-w/2)}" y="${dr(y-h/2)}" width="${w}" height="${h}" rx="1.6"/>`+dText(C,x,y,lab,{bold:1,size:3,maxw:w-4});break;
 case"pc":case"server":case"router":case"switch":case"firewall":case"cloud":case"db":{const cy=y-3;g=dIcon(sh,x,cy)+dText(C,x,y+5.9,lab,{size:2.8,bold:1,maxw:w+8});break}
 case"system":g=`<rect class="sys" x="${dr(x-w/2)}" y="${dr(y-h/2)}" width="${w}" height="${h}" rx="1.5"/>`+dText(C,x-w/2+2.4,y-h/2+3.6,lab,{anchor:"start",bold:1,size:3});break;
 case"start":g=`<circle class="shp fil" cx="${x}" cy="${y}" r="1.9"/>`;break;
 case"end":g=`<circle class="shp" cx="${x}" cy="${y}" r="2.7"/><circle class="shp fil" cx="${x}" cy="${y}" r="1.5"/>`;break;
 case"actor":{const t=y-7;g=`<g class="shp lin"><circle cx="${x}" cy="${dr(t+1.8)}" r="1.7"/><path d="M${x} ${dr(t+3.5)}V${dr(t+7.2)}M${dr(x-2.8)} ${dr(t+4.9)}H${dr(x+2.8)}M${x} ${dr(t+7.2)}L${dr(x-2.4)} ${dr(t+10.2)}M${x} ${dr(t+7.2)}L${dr(x+2.4)} ${dr(t+10.2)}"/></g>`+dText(C,x,t+12.6,lab,{size:2.9,bold:1});break}
 case"life":g=`<line class="lf" x1="${x}" y1="${dr(y+h/2)}" x2="${x}" y2="${dr(y+(n.len||40))}"/><rect class="shp" x="${dr(x-w/2)}" y="${dr(y-h/2)}" width="${w}" height="${h}" rx="1"/>`+dText(C,x,y,lab,{maxw:w-(sh==="rel"||sh==="idrel"||sh==="decision"?10:4.5),size:2.9,bold:1});break;
 case"class":{const top=y-h/2,lh=5.3,L=x-w/2+2;
  g=`<rect class="shp ent" x="${dr(x-w/2)}" y="${dr(top)}" width="${w}" height="${dr(h)}"/>`
   +`<rect class="hd" x="${dr(x-w/2)}" y="${dr(top)}" width="${w}" height="${dr(n._hdr)}"/>`
   +`<line class="dv" x1="${dr(x-w/2)}" y1="${dr(top+n._hdr)}" x2="${dr(x+w/2)}" y2="${dr(top+n._hdr)}"/>`;
  if(n._m)g+=`<line class="dv" x1="${dr(x-w/2)}" y1="${dr(top+n._hdr+n._a)}" x2="${dr(x+w/2)}" y2="${dr(top+n._hdr+n._a)}"/>`;
  if(n.stereo)g+=dText(C,x,top+3.2,"«"+n.stereo+"»",{size:2.5});
  g+=dText(C,x,top+n._hdr-3.8,lab,{bold:1,it:n.abstract,size:3,maxw:w-3});
  (n.attrs||[]).forEach((s,i)=>{g+=dText(C,L,top+n._hdr+1.4+lh*(i+.5),s,{anchor:"start",size:2.8,maxw:w-3.4})});
  (n.methods||[]).forEach((s,i)=>{g+=dText(C,L,top+n._hdr+n._a+1.4+lh*(i+.5),s,{anchor:"start",size:2.8,maxw:w-3.4})});break}
 }
 if(n._ss)g+=dText(C,x,y+h/2+3.2,"{"+n._ss+"}",{size:2.7,bold:1});
 return g}

/* small device pictures for network and architecture diagrams, centred on (x,cy) */
function dIcon(sh,x,cy){const f=v=>dr(v),E="shp ent",L="shp lin",F="shp fil";
 switch(sh){
 case"pc":return `<rect class="${E}" x="${f(x-4.6)}" y="${f(cy-4.4)}" width="9.2" height="6.4" rx=".8"/><path class="${L}" d="M${f(x-1.4)} ${f(cy+2)}L${f(x-2)} ${f(cy+4.2)}H${f(x+2)}L${f(x+1.4)} ${f(cy+2)}M${f(x-3.2)} ${f(cy+4.2)}H${f(x+3.2)}"/>`;
 case"server":return [0,1,2].map(i=>`<rect class="${E}" x="${f(x-4.6)}" y="${f(cy-5.6+i*3.7)}" width="9.2" height="3.3" rx=".5"/><circle class="${F}" cx="${f(x-2.8)}" cy="${f(cy-3.95+i*3.7)}" r=".5"/><path class="${L}" d="M${f(x+.4)} ${f(cy-3.95+i*3.7)}H${f(x+3.6)}"/>`).join("");
 case"router":return `<path class="${L}" d="M${f(x-3.4)} ${f(cy-1.2)}L${f(x-4.4)} ${f(cy-5)}M${f(x+3.4)} ${f(cy-1.2)}L${f(x+4.4)} ${f(cy-5)}"/><rect class="${E}" x="${f(x-5.6)}" y="${f(cy-1.4)}" width="11.2" height="4.4" rx="1"/><circle class="${F}" cx="${f(x-3)}" cy="${f(cy+.8)}" r=".5"/><circle class="${F}" cx="${f(x-1.2)}" cy="${f(cy+.8)}" r=".5"/><path class="${L}" d="M${f(x+1)} ${f(cy+.8)}H${f(x+4)}"/>`;
 case"switch":return `<rect class="${E}" x="${f(x-6.4)}" y="${f(cy-2.6)}" width="12.8" height="5.2" rx=".8"/>`+[0,1,2,3].map(i=>`<rect class="shp" x="${f(x-4.8+i*2.5)}" y="${f(cy-.6)}" width="1.6" height="1.5"/>`).join("")+`<path class="${L}" d="M${f(x-4.6)} ${f(cy-1.4)}H${f(x+4.6)}"/>`;
 case"firewall":return `<rect class="${E}" x="${f(x-5.2)}" y="${f(cy-4.6)}" width="10.4" height="8.8" rx=".4"/><path class="${L}" d="M${f(x-5.2)} ${f(cy-1.7)}H${f(x+5.2)}M${f(x-5.2)} ${f(cy+1.3)}H${f(x+5.2)}M${f(x)} ${f(cy-4.6)}V${f(cy-1.7)}M${f(x-2.6)} ${f(cy-1.7)}V${f(cy+1.3)}M${f(x+2.6)} ${f(cy-1.7)}V${f(cy+1.3)}M${f(x)} ${f(cy+1.3)}V${f(cy+4.2)}"/>`;
 case"cloud":return `<path class="${E}" d="M${f(x-6)} ${f(cy+3.4)}a3 3 0 0 1 .3-6a4.2 4.2 0 0 1 7.8-1.2a3.4 3.4 0 0 1 4.6 3.2a2.6 2.6 0 0 1-.7 4z"/>`;
 case"db":return `<path class="${E}" d="M${f(x-4.8)} ${f(cy-3.6)}v7.4a4.8 1.7 0 0 0 9.6 0v-7.4"/><ellipse class="${E}" cx="${f(x)}" cy="${f(cy-3.6)}" rx="4.8" ry="1.7"/><path class="${L}" d="M${f(x-4.8)} ${f(cy)}a4.8 1.7 0 0 0 9.6 0"/>`}
 return""}

/* edge symbol at tip (x,y); ang = direction of travel, degrees */
function dSym(kind,x,y,ang){const P={inheritance:`<polygon class="sym hol" points="0,0 -3.4,-2 -3.4,2"/>`,realization:`<polygon class="sym hol" points="0,0 -3.4,-2 -3.4,2"/>`,
 aggregation:`<polygon class="sym hol" points="0,0 -2.4,-1.5 -4.8,0 -2.4,1.5"/>`,composition:`<polygon class="sym fil" points="0,0 -2.4,-1.5 -4.8,0 -2.4,1.5"/>`,
 arrow:`<polyline class="sym opn" points="-2.8,-1.6 0,0 -2.8,1.6"/>`,dependency:`<polyline class="sym opn" points="-2.8,-1.6 0,0 -2.8,1.6"/>`,include:`<polyline class="sym opn" points="-2.8,-1.6 0,0 -2.8,1.6"/>`,extend:`<polyline class="sym opn" points="-2.8,-1.6 0,0 -2.8,1.6"/>`,return:`<polyline class="sym opn" points="-2.8,-1.6 0,0 -2.8,1.6"/>`,
 msg:`<polygon class="sym fil" points="0,0 -3,-1.5 -3,1.5"/>`}[kind];
 return P?`<g transform="translate(${dr(x)} ${dr(y)}) rotate(${dr(ang)})">${P}</g>`:""}

function dEdge(C,e,N){const A=N[e.from],B=N[e.to];let pts;
 if(e.y!=null)pts=[[A.x,e.y],[B.x,e.y]];
 else{const via=e.via||[],fa=via.length?via[0]:[B.x,B.y],lb=via.length?via[via.length-1]:[A.x,A.y];pts=[dClip(A,fa[0],fa[1]),...via,dClip(B,lb[0],lb[1])]}
 const{q,a}=C;let kind=dKind(q,a,e.kind);const unk=kind==null;if(unk)kind="plain";
 const dash=unk||e.dashed||["realization","dependency","include","extend","return"].includes(kind);
 const first=pts[0],second=pts[1],pen=pts[pts.length-2],last=pts[pts.length-1];
 const ang=Math.atan2(last[1]-pen[1],last[0]-pen[0])*180/Math.PI;
 const d=pts.map(p=>dr(p[0])+","+dr(p[1])).join(" ");
 let g="";
 if(e.double&&pts.length===2){const dx=last[0]-first[0],dy=last[1]-first[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*.55,ny=dx/L*.55;
  [1,-1].forEach(s=>{g+=`<line class="ln" x1="${dr(first[0]+nx*s)}" y1="${dr(first[1]+ny*s)}" x2="${dr(last[0]+nx*s)}" y2="${dr(last[1]+ny*s)}"/>`})}
 else g+=`<polyline class="ln${dash?" dsh":""}" points="${d}"/>`;
 g+=dSym(kind,last[0],last[1],ang);
 /* label positions */
 const off=(p,r,dist,side)=>{const dx=r[0]-p[0],dy=r[1]-p[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;let nx=-uy,ny=ux;if(ny>0||(Math.abs(ny)<.2&&nx<0)){nx=-nx;ny=-ny}return[p[0]+ux*dist+nx*side,p[1]+uy*dist+ny*side]};
 if(e.m1!=null){const p=off(first,second,4.2,2.4);g+=dText(C,p[0],p[1],e.m1,{size:3,bold:1})}
 if(e.m2!=null){const p=off(last,pen,4.2,2.4);g+=dText(C,p[0],p[1],e.m2,{size:3,bold:1})}
 const kslot=DSL.test(String(e.kind||""));
 let mid;{let tot=0;const seg=[];for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(l);tot+=l}
  let t=tot/2,i=0;while(i<seg.length-1&&t>seg[i]){t-=seg[i];i++}const f=seg[i]?t/seg[i]:0;mid=[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f,pts[i],pts[i+1]]}
 if(kslot)g+=dText(C,mid[0],mid[1],e.kind,{size:2.8,bold:1});
 if(e.label!=null){const flat=Math.abs(mid[3][1]-mid[2][1])<=Math.abs(mid[3][0]-mid[2][0]);
  const lx=flat?mid[0]:mid[0]+(e.lx!=null?e.lx:2.2),ly=flat?mid[1]-(kslot?5.4:2.3):mid[1];
  g+=dText(C,lx,ly,e.label,{size:2.8,anchor:flat?"middle":(e.lx<0?"end":"start"),it:e.italic})}
 const hit=e.id&&!dFill(q)?`<polyline class="hit" points="${d}"/>`:"";
 return{svg:g,hit}}
function dKind(q,a,k){const m=DSL.exec(String(k||""));if(!m)return DKIND[String(k||"plain").toLowerCase()]||"plain";const sl=dSlot(q,m[1]),v=a[m[1]];if(v==null)return null;return DKIND[String(sl.options[v]).toLowerCase().trim()]||"plain"}

const nodesAll=N=>Object.values(N);
function diaUI(q,a,ch,R){
 const fill=dFill(q),ui=(R&&R.ui)||{},N=dPrep(q,a),H=q.diagram.h;
 let eff=null;if(fill&&!ch){eff=dSlot(q,ui.s)?ui.s:null;if(!eff){const f=q.slots.find(s=>a[s.id]==null);eff=f?f.id:null}}
 const C={q,a,ch,R,eff};
 let y0=1e9,y1=-1e9;nodesAll(N).forEach(n=>{y0=Math.min(y0,n.y-n.h/2);y1=Math.max(y1,n.y+(n.shape==="life"?(n.len||40)-n.h/2:n.h/2)+(n._ss?5.5:0))});
 (q.diagram.edges||[]).forEach(e=>{(e.via||[]).forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});if(e.y!=null){y0=Math.min(y0,e.y-6);y1=Math.max(y1,e.y+2)}});
 y0=Math.max(0,y0-4);y1=Math.min(y1+4,y1+4);let x0=0,x1=100;if(q.type==="uml"){let a0=1e9,a1=-1e9;nodesAll(N).forEach(n=>{a0=Math.min(a0,n.x-n.w/2);a1=Math.max(a1,n.x+n.w/2)});(q.diagram.edges||[]).forEach(e=>(e.via||[]).forEach(p=>{a0=Math.min(a0,p[0]);a1=Math.max(a1,p[0])}));x0=Math.max(0,a0-5);x1=Math.min(100,a1+5);if(x1-x0<64){const c=(x0+x1)/2;x0=Math.max(0,c-32);x1=Math.min(100,x0+64)}}
 const vb=dr(x0)+" "+dr(y0)+" "+dr(x1-x0)+" "+dr(y1-y0);
 const mode=fill?"fill":dOrd(q)?"order":"find";
 const stOrd=id=>{const k=a.indexOf(id);return ch?(k<0?"":(q.order[k]===id?" ok":" bad")):(k>=0?" sel":"")};
 const stFind=id=>{const on=a.includes(id),isb=q.find.includes(id);return ch?(on?(isb?" ok":" bad"):isb?" miss":""):(on?" sel":"")};
 const nodes=Object.values(N),sys=nodes.filter(n=>n.shape==="system"),rest=nodes.filter(n=>n.shape!=="system");
 let out=sys.map(n=>dNode(C,n)).join("");
 const E=(q.diagram.edges||[]).map(e=>{const r=dEdge(C,e,N),tap=mode==="find"&&e.id;const cls="dfe"+(tap?stFind(e.id):"");return `<g class="${cls}" data-e="${esc(e.from+">"+e.to)}"${tap&&!ch?` data-a="dfx:${e.id}"`:""}>${tap?r.hit:""}${r.svg}</g>`}).join("");
 out+=E;
 out+=rest.map(n=>{const body=dNode(C,n);if(fill)return `<g class="dfn" data-n="${esc(n.id)}">${body}</g>`;
  const bx=n.shape==="actor"?[n.x-n.w/2-1,n.y-n.h/2-1,n.w+2,n.h+2]:[n.x-n.w/2,n.y-n.h/2,n.w,n.h];
  const sf=mode==="order"?stOrd(n.id):stFind(n.id),k=a.indexOf(n.id),badge=mode==="order"&&k>=0?`<g class="dbd"><circle cx="${dr(n.x+n.w/2-.6)}" cy="${dr(n.y-n.h/2+.6)}" r="2.3"/><text x="${dr(n.x+n.w/2-.6)}" y="${dr(n.y-n.h/2+1.6)}" text-anchor="middle" font-size="2.9">${k+1}</text></g>`:"";
  return `<g class="dfn dfe${sf}" data-n="${esc(n.id)}"${ch?"":` data-a="${mode==="order"?"dor":"dfx"}:${n.id}"`}><rect class="hit" x="${dr(bx[0])}" y="${dr(bx[1])}" width="${dr(bx[2])}" height="${dr(bx[3])}"/>${body}${badge}</g>`}).join("");
 let note,pal="",fix="";
 if(fill){note=ch?"":"Tap a dashed spot in the diagram, then choose what belongs there. Tap a filled spot to change it.";
  if(!ch){const sl=eff?dSlot(q,eff):null,idx=sl?q.slots.indexOf(sl)+1:0;
   pal=sl?`<div class="dgp"><div class="dgh">Spot ${idx} of ${q.slots.length}</div><div class="dgo">${sl.options.map((o,i)=>`<button class="dgc${a[sl.id]===i?" sel":""}" data-a="dsc:${i}">${esc(o)}</button>`).join("")}</div></div>`:`<div class="dgp"><div class="dgh">All spots filled</div><div class="note" style="margin:0">Tap any spot to change it, or press Check.</div></div>`}
  else{const bad=q.slots.map((s,i)=>[s,i]).filter(([s])=>a[s.id]!==s.answer);
   if(bad.length)fix=`<div class="dgx">${bad.map(([s,i])=>`<div><span>${i+1}</span>${esc(s.options[s.answer])}</div>`).join("")}</div>`}}
 else if(mode==="order"){note=ch?"":"Tap the nodes in the order they are visited. Tap a numbered node to take it, and the ones after it, back.";
  if(ch)fix=`<div class="dgx"><div style="display:block">Correct order: ${q.order.map(i=>esc(dName(q,i))).join(" → ")}</div></div>`}
 else{const n=q.find.length;note=ch?"":(n>1?`There are ${n} mistakes. Tap every wrong part. A wrong tap costs a point.`:"There is one mistake. Tap the wrong part.")}
 return (note?`<div class="note">${note}</div>`:"")+`<div class="card dgb"><svg class="dgs${q.type==="uml"?" dgu":""}" viewBox="${vb}" role="img" aria-label="Diagram">${out}</svg></div>${pal}${fix}<div style="height:14px"></div>`}

/* ---------- taps ---------- */
function diaTap(k,v,q,a,R){
 if(k==="dsl"){R.ui.s=v;R.sx=null;return true}
 if(k==="dsc"){const sl=dSlot(q,R.ui.s&&dSlot(q,R.ui.s)?R.ui.s:(q.slots.find(s=>a[s.id]==null)||{}).id);if(!sl)return true;a[sl.id]=+v;R.sx={i:R.i,v:"d"+sl.id};R.ui.s=null;return true}
 if(k==="dor"){R.sx=null;const j=a.indexOf(v);if(j>=0)a.splice(j);else a.push(v);return true}
 if(k==="dfx"){R.sx=null;const s=a.indexOf(v);if(s>=0)a.splice(s,1);else{if(q.find.length===1)a.length=0;a.push(v)}return true}
 return false}
