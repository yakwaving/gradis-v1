/* Gradis "draw" question: the learner builds an ER, UML or flowchart diagram from scratch.
   Pick a shape, tap a cell of the grid to place it, give it a name from the label bank, then link shapes
   and set the link's details (cardinality, relationship type, Yes/No ...). Marking compares the structure
   (shapes, names, links, link details) with q.build.solution; where the shapes sit does not matter.

   q.build = { kind:"er"|"uml"|"flowchart", rows, cols, palette:[shapes], labels:[names],
               edgeFields:[{key:"m1"|"m2"|"label"|"kind", name, options}], directed:true|false, arrow:true|false,
               solution:{ nodes:[{shape,text,c,r}], edges:[{from:"text",to:"text", ...fields}] } }  */

const DPN={entity:"Entity",weak:"Weak entity",attr:"Attribute",key:"Key attribute",multi:"Multivalued",derived:"Derived",rel:"Relationship",idrel:"Identifying rel.",class:"Class",actor:"Actor",usecase:"Use case",state:"State",start:"Start dot",end:"End dot",terminator:"Start / End",process:"Process",decision:"Decision",io:"Input / Output",pc:"PC",server:"Server",router:"Router",switch:"Switch",firewall:"Firewall",cloud:"Cloud / Internet",db:"Database",layer:"Layer box",vertex:"Node"};
const DW_H=22;
const dwGeo=q=>{const b=q.build,cols=b.cols||3,rows=b.rows||4;return{cols,rows,cw:100/cols,ch:DW_H}};
const dwPos=(q,c,r)=>{const g=dwGeo(q);return[g.cw*(c+.5),g.ch*(r+.5)]};
function dwNodes(q,list,withId){ /* engine nodes (with sizes) from {id,shape,c,r,text} */
 const g=dwGeo(q),raw=list.map((n,i)=>{const[x,y]=dwPos(q,n.c,n.r),t=dPrep({diagram:{nodes:[{id:"t",shape:n.shape,x:0,y:0}]}},{}).t;
  return{id:n.id||("s"+i),shape:n.shape,x,y,text:n.text||"",w:Math.min(t.w,g.cw-8),_t:t}});
 return dPrep({diagram:{nodes:raw.map(r=>({id:r.id,shape:r.shape,x:r.x,y:r.y,text:r.text,w:r.shape==="start"||r.shape==="end"||r.shape==="actor"?undefined:r.w}))}},{})}
const dwKind=(q,e)=>e.kind||(q.build.arrow?"arrow":"plain");
function dwEdges(q,list){return list.map(e=>{const o={id:e.id,from:e.from,to:e.to,kind:dwKind(q,e)};["label","m1","m2"].forEach(k=>{if(e[k])o[k]=e[k]});return o})}

/* ---------- marking ---------- */
const dwFields=q=>(q.build.edgeFields||[]).map(f=>f.key);
function dwMark(q,a){
 const b=q.build,sol=b.solution,dir=b.directed!==false,keys=dwFields(q);
 const solTexts=new Set(sol.nodes.map(n=>n.text)),used=new Set(),nodeOk={},edgeOk={},byId={};
 let earned=0,pen=0;
 (a.nodes||[]).forEach(u=>{byId[u.id]=u;const s=sol.nodes.find(n=>n.text===u.text);
  if(!u.text||!s){pen++;nodeOk[u.id]=false;return}
  if(used.has(u.text)){pen++;nodeOk[u.id]=false;return}
  used.add(u.text);if(s.shape===u.shape){earned++;nodeOk[u.id]=true}else nodeOk[u.id]=false});
 const hit=new Set();
 (a.edges||[]).forEach(e=>{const A=byId[e.from],B=byId[e.to],ta=A&&A.text,tb=B&&B.text;let m=null,rev=false;
  sol.edges.forEach((s,i)=>{if(m!==null||hit.has(i))return;if(s.from===ta&&s.to===tb)m=i;else if(!dir&&s.from===tb&&s.to===ta){m=i;rev=true}});
  if(m===null){pen++;edgeOk[e.id]=false;return}
  hit.add(m);const s=sol.edges[m];let ok=true;earned++;
  keys.forEach(k=>{const kk=rev&&k==="m1"?"m2":rev&&k==="m2"?"m1":k,got=e[kk]||"";
   if(s[k]!==undefined){if(got===s[k])earned++;else ok=false}else if(got){ok=false;pen+=1}});
  edgeOk[e.id]=ok});
 let total=sol.nodes.length;sol.edges.forEach(s=>{total+=1;keys.forEach(k=>{if(s[k]!==undefined)total++})});
 return{score:Math.max(0,earned-pen)/total,nodeOk,edgeOk,earned,pen,total}}
const drawScore=(q,a)=>dwMark(q,a||{nodes:[],edges:[]}).score;
const drawAnswered=a=>!!a&&a.nodes&&a.nodes.length>0;
function dwEdgeTxt(q,s){const dir=q.build.directed!==false,f=(q.build.edgeFields||[]).filter(f=>s[f.key]!==undefined).map(f=>s[f.key]);return s.from+(dir?" → ":" — ")+s.to+(f.length?" ("+f.join(", ")+")":"")}
function drawShowA(q,a){a=a||{nodes:[],edges:[]};return a.nodes.length+" shape"+(a.nodes.length===1?"":"s")+", "+a.edges.length+" link"+(a.edges.length===1?"":"s")}
function drawShowC(q){const s=q.build.solution;return s.nodes.map(n=>n.text).join(", ")+"  |  "+s.edges.map(e=>dwEdgeTxt(q,e)).join("; ")}

/* ---------- authoring check ---------- */
function drawCheck(q){
 const b=q.build;if(!b||typeof b!=="object")return"build is needed";
 const rows=b.rows||4,cols=b.cols||3;
 if(!Array.isArray(b.palette)||!b.palette.length||b.palette.some(p=>!DPN[p]))return"palette must list shapes from: "+Object.keys(DPN).join(", ");
 if(!Array.isArray(b.labels)||b.labels.length<2||new Set(b.labels).size!==b.labels.length)return"labels must be a list of different names";
 const sol=b.solution;if(!sol||!Array.isArray(sol.nodes)||!sol.nodes.length)return"solution.nodes is needed";
 const seen=new Set(),cells=new Set();
 for(const n of sol.nodes){if(!b.palette.includes(n.shape))return"solution shape "+n.shape+" is not in the palette";
  if(!b.labels.includes(n.text))return'solution name "'+n.text+'" is not in labels';if(seen.has(n.text))return'solution name "'+n.text+'" is used twice';seen.add(n.text);
  if(!Number.isInteger(n.c)||!Number.isInteger(n.r)||n.c<0||n.c>=cols||n.r<0||n.r>=rows)return'solution node "'+n.text+'" needs c (0-'+(cols-1)+') and r (0-'+(rows-1)+')';
  const k=n.c+","+n.r;if(cells.has(k))return"two solution nodes share the cell "+k;cells.add(k)}
 const fk=new Set();for(const f of b.edgeFields||[]){if(!["m1","m2","label","kind"].includes(f.key)||!Array.isArray(f.options)||f.options.length<2)return"each edgeField needs key (m1, m2, label or kind) and at least 2 options";fk.add(f.key)}
 for(const e of sol.edges||[]){if(!seen.has(e.from)||!seen.has(e.to))return"a solution link points to a name that is not a solution node";
  for(const k of fk)if(e[k]!==undefined&&!b.edgeFields.find(f=>f.key===k).options.includes(e[k]))return"link value "+e[k]+" is not one of the options"}
 return null}

/* ---------- drawing ---------- */
function dwIcon(shape){const w=Math.min(26,shape==="rel"||shape==="idrel"?24:26),t=dPrep({diagram:{nodes:[{id:"i",shape,x:15,y:9,w:shape==="start"||shape==="end"||shape==="actor"?undefined:w,text:""}]}},{}).i;
 if(t.h>13&&shape!=="actor")t.h=13;
 const C={q:{},a:{},ch:false,R:null,eff:null};return `<svg class="dgs dgi" viewBox="0 0 30 18" aria-hidden="true">${dNode(C,Object.assign(t,{x:15,y:shape==="actor"?10:(D_ICON.includes(shape)?12:9)}))}</svg>`}
function dwSvg(q,nodes,edges,o){ /* static or interactive picture; o:{vb,mk,tap,sel,from,cells} */
 const N=dwNodes(q,nodes),E=dwEdges(q,edges),C={q:{},a:{},ch:!!o.mk,R:null,eff:null},mk=o.mk||{};
 let out="";
 if(o.cells)out+=o.cells;
 out+=E.map(e=>{const r=dEdge(C,e,N);let cls="dfe";if(o.mk)cls+=mk.edgeOk[e.id]?" ok":" bad";if(o.sel&&o.sel.t==="e"&&o.sel.id===e.id)cls+=" dsel";
  return `<g class="${cls}"${o.tap?` data-a="dbe:${e.id}"`:""}>${o.tap?r.hit:""}${r.svg}</g>`}).join("");
 out+=nodes.map(n=>{const m=N[n.id||("s"+nodes.indexOf(n))];let cls="dfn dfe";if(o.mk)cls+=mk.nodeOk[n.id]?" ok":" bad";if(o.sel&&o.sel.t==="n"&&o.sel.id===n.id)cls+=" dsel";if(o.from===n.id)cls+=" dfrom";
  const bx=m.shape==="actor"?[m.x-m.w/2-1,m.y-m.h/2-1,m.w+2,m.h+2]:[m.x-m.w/2,m.y-m.h/2,m.w,m.h];
  const hit=o.tap?`<rect class="hit" x="${dr(bx[0])}" y="${dr(bx[1])}" width="${dr(bx[2])}" height="${dr(bx[3])}"/>`:"";
  return `<g class="${cls}"${o.tap?` data-a="dbn:${n.id}"`:""}>${hit}${dNode(C,Object.assign({},m,{text:m.text||(o.mk?"":"?")}))}</g>`}).join("");
 return `<svg class="dgs" viewBox="${o.vb}" role="img" aria-label="Diagram">${out}</svg>`}

function drawUI(q,a,ch,R){
 const b=q.build,ui=(R&&R.ui)||{},g=dwGeo(q),tool=ui.dt||"add",dp=tool==="add"?ui.dp:null,H=g.rows*g.ch;
 const nodeById=id=>a.nodes.find(n=>n.id===id),edgeById=id=>a.edges.find(e=>e.id===id);
 const sel=ui.dn&&nodeById(ui.dn)?{t:"n",id:ui.dn}:ui.de&&edgeById(ui.de)?{t:"e",id:ui.de}:null;
 /* grid: faint dots, and dashed cells where a shape can go */
 let cells="";
 for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++){const[x,y]=dwPos(q,c,r),busy=a.nodes.some(n=>n.c===c&&n.r===r);
  if(dp&&!ch&&!busy)cells+=`<g data-a="dbc:${c}:${r}"><rect class="gcell" x="${dr(x-g.cw/2+1.2)}" y="${dr(y-g.ch/2+1.2)}" width="${dr(g.cw-2.4)}" height="${dr(g.ch-2.4)}" rx="2.5"/></g>`;
  else if(!busy)cells+=`<circle class="gdot" cx="${dr(x)}" cy="${dr(y)}" r=".7"/>`}
 const mk=ch?dwMark(q,a):null;
 const svg=dwSvg(q,a.nodes,a.edges,{vb:`0 0 100 ${H}`,cells,mk,tap:!ch,sel:ch?null:sel,from:ui.df});
 let note="",bar="",panel="";
 if(!ch){
  note=tool==="link"?(ui.df?"Now tap the shape it connects to.":"Tap the first shape, then the second one, to link them."):tool==="del"?"Tap a shape or a link to remove it.":dp?"Tap a dotted cell to place the shape.":"Pick a shape below, then tap a cell to place it. Tap a shape to name it.";
  bar=`<div class="dgt-row">${b.palette.map(p=>`<button class="dgt${dp===p?" sel":""}" data-a="dbp:${p}">${dwIcon(p)}<span>${DPN[p]}</span></button>`).join("")}</div><div class="dgt-row"><button class="dgt tl${tool==="link"?" sel":""}" data-a="dbt:link"><b>⟷</b><span>Link shapes</span></button><button class="dgt tl${tool==="del"?" sel":""}" data-a="dbt:del"><b>✕</b><span>Remove</span></button></div>`;
  if(sel&&sel.t==="n"){const n=nodeById(sel.id),usedBy=new Set(a.nodes.filter(x=>x.id!==n.id).map(x=>x.text));
   panel=`<div class="dgp"><div class="dgh">Name this ${DPN[n.shape].toLowerCase()}</div><div class="dgo">${b.labels.map((l,i)=>`<button class="dgc${n.text===l?" sel":""}"${usedBy.has(l)?" disabled":""} data-a="dbl:${i}">${esc(l)}</button>`).join("")}</div></div>`}
  else if(sel&&sel.t==="e"){const e=edgeById(sel.id),A=nodeById(e.from),B=nodeById(e.to),nm=x=>x&&x.text?x.text:"the shape",fl=b.edgeFields||[];
   panel=`<div class="dgp"><div class="dgh">Link: ${esc(nm(A))} ${b.directed!==false?"→":"—"} ${esc(nm(B))}</div>`
    +fl.map(f=>`<div class="dgh dgh2">${esc(f.name.replace("{from}",nm(A)).replace("{to}",nm(B)))}</div><div class="dgo">${f.options.map((o,i)=>`<button class="dgc${e[f.key]===o?" sel":""}" data-a="dbf:${f.key}:${i}">${esc(o)}</button>`).join("")}</div>`).join("")
    +(b.directed!==false?`<div class="dgo" style="margin-top:10px"><button class="dgc" data-a="dbr:">Swap direction</button></div>`:"")+(fl.length||b.directed!==false?"":`<div class="note" style="margin:0">Nothing else to set. Tap Remove to delete it.</div>`)+`</div>`}
 }
 let ans="";
 if(ch){const s=b.solution,nodes=s.nodes.map((n,i)=>({id:"s"+i,shape:n.shape,c:n.c,r:n.r,text:n.text})),idOf={};s.nodes.forEach((n,i)=>idOf[n.text]=i);
  const edges=s.edges.map((e,i)=>Object.assign({},e,{id:"x"+i,from:"s"+idOf[e.from],to:"s"+idOf[e.to]}));
  const full=mk.score>=1;
  ans=`<div class="dgh" style="margin:14px 0 8px">${full?"Your diagram matches the model answer":"Model answer"}</div><div class="card dgb">${dwSvg(q,nodes,edges,{vb:`0 0 100 ${H}`})}</div>`}
 return (note?`<div class="note">${note}</div>`:"")+bar+`<div class="card dgb dgw">${svg}</div>${panel}${ans}<div style="height:14px"></div>`}

/* ---------- taps ---------- */
function drawTap(k,v,q,a,R){
 const ui=R.ui,b=q.build,dir=b.directed!==false;R.sx=null;
 const rmNode=id=>{a.nodes=a.nodes.filter(n=>n.id!==id);a.edges=a.edges.filter(e=>e.from!==id&&e.to!==id)};
 if(k==="dbp"){ui.dt="add";ui.dp=ui.dp===v?null:v;ui.dn=ui.de=ui.df=null;return true}
 if(k==="dbt"){ui.dt=ui.dt===v?"add":v;ui.dp=null;ui.dn=ui.de=ui.df=null;return true}
 if(k==="dbc"){const[c,r]=v.split(":").map(Number);if(!ui.dp||a.nodes.some(n=>n.c===c&&n.r===r))return true;
  const id="n"+(a.n++);a.nodes.push({id,shape:ui.dp,c,r,text:""});ui.dn=id;ui.de=null;return true}
 if(k==="dbn"){const n=a.nodes.find(x=>x.id===v);if(!n)return true;
  if(ui.dt==="del"){rmNode(v);ui.dn=ui.de=null;return true}
  if(ui.dt==="link"){if(!ui.df){ui.df=v;return true}if(ui.df===v){ui.df=null;return true}
   const f=ui.df,dup=a.edges.some(e=>(e.from===f&&e.to===v)||(!dir&&e.from===v&&e.to===f));ui.df=null;
   if(dup){toast("ALREADY LINKED");return true}
   const id="e"+(a.n++);a.edges.push({id,from:f,to:v});ui.de=id;ui.dn=null;return true}
  ui.dn=ui.dn===v?null:v;ui.de=null;return true}
 if(k==="dbe"){if(ui.dt==="del"){a.edges=a.edges.filter(e=>e.id!==v);ui.de=null;return true}ui.de=ui.de===v?null:v;ui.dn=null;return true}
 if(k==="dbl"){const n=a.nodes.find(x=>x.id===ui.dn);if(!n)return true;const l=b.labels[+v];
  if(a.nodes.some(x=>x.id!==n.id&&x.text===l))return true;n.text=n.text===l?"":l;R.sx={i:R.i,v:"dn"+n.id};return true}
 if(k==="dbf"){const e=a.edges.find(x=>x.id===ui.de);if(!e)return true;const j=v.indexOf(":"),key=v.slice(0,j),f=(b.edgeFields||[]).find(x=>x.key===key);if(!f)return true;
  const o=f.options[+v.slice(j+1)];e[key]=e[key]===o?"":o;return true}
 if(k==="dbr"){const e=a.edges.find(x=>x.id===ui.de);if(!e)return true;[e.from,e.to]=[e.to,e.from];const m=e.m1;e.m1=e.m2;e.m2=m;return true}
 return false}
