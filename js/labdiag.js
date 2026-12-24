/* v1.87 Diagram builder lab: free-form flowcharts, ER diagrams, UML class diagrams and network diagrams. Each kind keeps its own diagram.
   Place shapes, link them, edit the text, and press CHECK to have the diagram marked against the usual exam rules. Nothing saved. */
const DG={W:760,H:480,
K:{flow:{name:"Flowchart",pal:[["start","⬭","Start"],["end","⬭","End"],["proc","▭","Process"],["dec","◇","Decision"],["io","▱","Input / Output"]]},
 er:{name:"ER diagram",pal:[["ent","▭","Entity"],["weak","▣","Weak entity"],["attr","⬭","Attribute"],["rel","◇","Relationship"]]},
 uml:{name:"UML class",pal:[["cls","▤","Class"],["ifc","◫","Interface"]]},
 net:{name:"Network",pal:[["router","✣","Router"],["switch","⇄","Switch"],["pc","▭","PC"],["server","▤","Server"],["cloud","☁","Cloud"],["firewall","▦","Firewall"]]}},
D:{start:"Start",end:"End",proc:"Process",dec:"Condition?",io:"Input / Output",ent:"Entity",weak:"Weak entity",attr:"attribute",rel:"relates",cls:"ClassName",ifc:"Interface",router:"Router",switch:"Switch",pc:"PC",server:"Server",cloud:"Internet",firewall:"Firewall"},
C:{start:["#d8f5ee","#2fbfa5"],end:["#d8f5ee","#2fbfa5"],proc:["#e3ebff","#4f7cff"],dec:["#ffefc2","#d99a00"],io:["#f0e4ff","#8a5cf6"],ent:["#e3ebff","#4f7cff"],weak:["#e3ebff","#4f7cff"],attr:["#d8f5ee","#2fbfa5"],rel:["#ffefc2","#d99a00"],cls:["#fff","#1b2a5c"],ifc:["#fff","#1b2a5c"]},
NC:{router:"#4f7cff",switch:"#2fbfa5",pc:"#8a5cf6",server:"#d99a00",cloud:"#4f7cff",firewall:"#e94f37"},
LT:[["assoc","Association"],["inh","Inheritance"],["agg","Aggregation"],["comp","Composition"],["dep","Dependency"]],
HINT:{sel:"Drag a shape to move it. Tap a shape or line to edit it.",link:"Tap a shape, then the shape to link it to.",del:"Tap a shape or a line to delete it.",add:"Tap the canvas to place the shape."}};
let dg=null;
function dgNew(){return{kind:"flow",d:{flow:{n:[],l:[]},er:{n:[],l:[]},uml:{n:[],l:[]},net:{n:[],l:[]}},tool:"sel",pal:null,sel:null,from:null,msg:"",chk:false,ltype:"assoc",id:1,drag:null,cur:null,selCh:false,foc:false}}
const dgD=()=>dg.d[dg.kind];
const dgNode=id=>dgD().n.find(n=>n.id===id);
const dgSn=v=>Math.round(v/10)*10;
const dgNm=n=>n.txt&&n.txt.trim()?n.txt.trim():"(no text)";
const dgLines=s=>(s||"").split("\n").map(x=>x.trim()).filter(Boolean);
function dgSz(n){const t=n.t;if(t==="start"||t==="end")return[120,44];if(t==="proc")return[120,50];if(t==="dec")return[140,74];if(t==="io")return[140,50];
 if(t==="ent"||t==="weak")return[110,50];if(t==="attr")return[100,44];if(t==="rel")return[124,72];
 if(t==="cls"||t==="ifc"){const hh=t==="ifc"?44:30;return[150,hh+Math.max(1,dgLines(n.attrs).length)*15+6+Math.max(1,dgLines(n.meths).length)*15+6]}
 return t==="cloud"?[80,56]:[64,56]}
const dgShape=n=>n.t==="attr"?"e":(n.t==="dec"||n.t==="rel")?"d":"r";
function dgClamp(n){const[w,h]=dgSz(n),net=DG.NC[n.t]?22:0;n.x=Math.max(w/2+4,Math.min(DG.W-w/2-4,n.x));n.y=Math.max(h/2+4,Math.min(DG.H-h/2-4-net,n.y))}
function dgAdd(t,x,y,txt,ex,noClamp){const n={id:dg.id++,t,x,y,txt:txt!=null?txt:(DG.D[t]||"")};if(t==="cls"){n.attrs="attribute: Type";n.meths="method()"}if(t==="ifc"){n.attrs="";n.meths="method()"}if(t==="attr")n.key=false;if(ex)Object.assign(n,ex);dgD().n.push(n);if(!noClamp)dgClamp(n);return n}
function dgBd(n,tx,ty){const[w,h]=dgSz(n),dx=tx-n.x,dy=ty-n.y;if(!dx&&!dy)return{x:n.x,y:n.y};const hw=w/2,hh=h/2,sh=dgShape(n);let t;
 if(sh==="e")t=1/Math.hypot(dx/hw,dy/hh);else if(sh==="d")t=1/(Math.abs(dx)/hw+Math.abs(dy)/hh);else t=Math.min(hw/Math.abs(dx||1e-9),hh/Math.abs(dy||1e-9));return{x:n.x+dx*t,y:n.y+dy*t}}
function dgLinkAdd(a,b){const d=dgD();if(a===b)return;if(d.l.some(l=>(l.a===a&&l.b===b)||(l.a===b&&l.b===a))){dg.msg="Those two are already linked.";return}
 const A=dgNode(a);let lab="";if(dg.kind==="flow"&&A.t==="dec"){const k=d.l.filter(l=>l.a===a).length;lab=k===0?"Yes":k===1?"No":""}
 const l={id:dg.id++,a,b,lab,lt:dg.kind==="flow"?"arrow":dg.kind==="uml"?dg.ltype:"line",ca:"",cb:""};d.l.push(l);return l}
function dgSel(){if(!dg.sel)return null;if(dg.sel.t==="n"){const o=dgNode(dg.sel.id);return o?{t:"n",o}:null}const o=dgD().l.find(l=>l.id===dg.sel.id);return o?{t:"l",o}:null}
function dgDel(t,id){const d=dgD();if(t==="n"){d.n=d.n.filter(n=>n.id!==id);d.l=d.l.filter(l=>l.a!==id&&l.b!==id)}else d.l=d.l.filter(l=>l.id!==id);if(dg.sel&&dg.sel.id===id)dg.sel=null;if(dg.from===id)dg.from=null}
/* checks */
function dgCheck(){const d=dgD(),P=[],k=dg.kind,ln=id=>d.l.filter(l=>l.a===id||l.b===id),nm=id=>"“"+dgNm(dgNode(id))+"”",add=(ids,m)=>P.push({ids,m});
 if(!d.n.length)return{p:[{ids:[],m:"Nothing to check yet. Place some shapes."}],bad:new Set(),empty:true};
 d.n.forEach(n=>{if(!(n.txt||"").trim())add([n.id],"A "+(DG.K[k].pal.find(p=>p[0]===n.t)||[0,0,"shape"])[2].toLowerCase()+" has no text.")});
 if(k==="flow"){const st=d.n.filter(n=>n.t==="start"),en=d.n.filter(n=>n.t==="end");if(st.length!==1)add(st.map(n=>n.id),"Needs exactly one Start (found "+st.length+").");if(!en.length)add([],"Needs at least one End.");
  d.n.forEach(n=>{const i=d.l.filter(l=>l.b===n.id),o=d.l.filter(l=>l.a===n.id);
   if(!i.length&&!o.length&&d.n.length>1){add([n.id],nm(n.id)+" is not connected to anything.");return}
   if(n.t!=="start"&&!i.length)add([n.id],nm(n.id)+" has nothing leading into it.");
   if(n.t==="start"&&i.length)add([n.id],"Start should not have arrows entering it.");
   if(n.t==="end"&&o.length)add([n.id],"End should not have arrows leaving it.");
   if(n.t!=="end"&&!o.length&&(i.length))add([n.id],nm(n.id)+" is a dead end. Link it onward or make it an End.");
   if(n.t==="dec"){if(o.length<2)add([n.id],"Decision "+nm(n.id)+" needs at least two exits.");else if(o.some(l=>!(l.lab||"").trim()))add([n.id],"Label every exit of "+nm(n.id)+" (Yes / No).")}
   else if(o.length>1)add([n.id],nm(n.id)+" has more than one exit. Use a decision.")})}
 else if(k==="er"){d.n.forEach(n=>{const ls=ln(n.id),oth=l=>dgNode(l.a===n.id?l.b:l.a);
   if(n.t==="ent"||n.t==="weak"){const at=ls.map(oth).filter(o=>o&&o.t==="attr");if(!at.length)add([n.id],"Entity "+nm(n.id)+" has no attributes.");else if(n.t==="ent"){const kc=at.filter(a=>a.key).length;if(kc!==1)add([n.id,...at.filter(a=>a.key).map(a=>a.id)],"Entity "+nm(n.id)+" needs exactly one key attribute (has "+kc+").")}
    if(ls.some(l=>{const o=oth(l);return o&&(o.t==="ent"||o.t==="weak")}))add([n.id],"Entities must be joined through a relationship, not directly.")}
   if(n.t==="attr"&&!ls.length)add([n.id],"Attribute "+nm(n.id)+" is not attached to anything.");
   if(n.t==="rel"){const es=ls.filter(l=>{const o=oth(l);return o&&(o.t==="ent"||o.t==="weak")});if(new Set(es.map(l=>oth(l).id)).size<2)add([n.id],"Relationship "+nm(n.id)+" must link two entities.");
    if(es.some(l=>!((l.a===n.id?l.cb:l.ca)||"").trim()))add([n.id],"Add a cardinality (1, N, M) at the entity end of every link of "+nm(n.id)+".")}})}
 else if(k==="uml"){const seen={};d.n.forEach(n=>{const t=(n.txt||"").trim();if(!t)return;if(seen[t])add([n.id,seen[t]],"Two boxes are both called “"+t+"”.");else seen[t]=n.id});
  const ch={};d.l.filter(l=>l.lt==="inh").forEach(l=>{(ch[l.a]=ch[l.a]||[]).push(l.b)});const col={};let cyc=null;
  const dfs=(u,path)=>{col[u]=1;for(const v of ch[u]||[]){if(col[v]===1){cyc=path.slice(path.indexOf(v));return}if(!col[v]){dfs(v,path.concat(v));if(cyc)return}}col[u]=2};
  Object.keys(ch).forEach(u=>{if(!col[u]&&!cyc)dfs(+u,[+u])});if(cyc)add(cyc,"Inheritance loops back on itself.")}
 else{d.n.forEach(n=>{if(!ln(n.id).length&&d.n.length>1)add([n.id],"“"+dgNm(n)+"” is not connected to anything.")});
  const comp={};let c=0;d.n.forEach(n=>{if(comp[n.id])return;c++;const q=[n.id];comp[n.id]=c;while(q.length){const u=q.pop();d.l.forEach(l=>{const v=l.a===u?l.b:l.b===u?l.a:0;if(v&&!comp[v]){comp[v]=c;q.push(v)}})}});
  if(c>1){const sz={};d.n.forEach(n=>sz[comp[n.id]]=(sz[comp[n.id]]||0)+1);const big=+Object.keys(sz).sort((a,b)=>sz[b]-sz[a])[0];add(d.n.filter(n=>comp[n.id]!==big&&ln(n.id).length).map(n=>n.id),"The network is in "+c+" separate groups.")}}
 const bad=new Set();P.forEach(p=>p.ids.forEach(i=>bad.add(i)));return{p:P,bad}}
/* drawing */
const dgE=(s,w)=>{s=s||"";const m=Math.floor(w/5.2);return esc(s.length>m?s.slice(0,m-1)+"…":s)};
function dgTx(txt,uw,y,x,anchor,extra){txt=txt||"";const fs=Math.max(10,Math.min(14,uw/Math.max(1,txt.length*.56)));const m=Math.floor(uw/(fs*.56));const s=txt.length>m?txt.slice(0,Math.max(1,m-1))+"…":txt;
 return`<text x="${x||0}" y="${y+fs*.35}" text-anchor="${anchor||"middle"}" font-size="${fs}" font-weight="700" fill="#1b2a5c" font-family="DM Sans,sans-serif"${extra||""}>${esc(s)}</text>`}
function dgIcon(t,c){const L=`stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
 if(t==="router")return`<circle r="11" ${L}/><path ${L} d="M-22 0H-13M13 0H22M0 -20V-13M0 13V20M-18 -4l-4 4 4 4M18 -4l4 4-4 4"/>`;
 if(t==="switch")return`<rect x="-23" y="-9" width="46" height="18" rx="4" fill="${c}"/><path ${L} d="M-14 -16h28M10 -19l4 3-4 3M14 16h-28M-10 13l-4 3 4 3" stroke-width="2.5"/><g fill="#fff"><rect x="-17" y="-3" width="6" height="6"/><rect x="-7" y="-3" width="6" height="6"/><rect x="3" y="-3" width="6" height="6"/><rect x="13" y="-3" width="6" height="6"/></g>`;
 if(t==="pc")return`<rect x="-19" y="-19" width="38" height="25" rx="3" ${L}/><path ${L} d="M-9 17H9M0 6V17"/>`;
 if(t==="server")return[-20,-6,8].map(y=>`<rect x="-19" y="${y}" width="38" height="12" rx="3" ${L}/><circle cx="-11" cy="${y+6}" r="2" fill="${c}"/>`).join("");
 if(t==="cloud")return`<g fill="${c}"><circle cx="-16" cy="4" r="10"/><circle cx="-2" cy="-6" r="14"/><circle cx="14" cy="2" r="11"/><rect x="-16" y="4" width="30" height="10"/></g>`;
 return`<rect x="-22" y="-19" width="44" height="38" rx="3" ${L}/><path ${L} d="M-22 -6H22M-22 7H22M0 -19V-6M-11 -6V7M11 -6V7M0 7V19" stroke-width="2.5"/>`}
function dgNodeSvg(n,bad,sel,from){const[w,h]=dgSz(n),hw=w/2,hh=h/2,t=n.t,st=DG.C[t]||["#fff","#1b2a5c"],f=bad?"#ffe3df":st[0],sc=bad?"#e94f37":st[1],sw=bad?4:2.5;let b="";
 const S=`fill="${f}" stroke="${sc}" stroke-width="${sw}"`;
 if(t==="start"||t==="end")b=`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="${hh}" ${S}/>`+dgTx(n.txt,w-30,0);
 else if(t==="proc")b=`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="6" ${S}/>`+dgTx(n.txt,w-16,0);
 else if(t==="dec")b=`<path d="M0 ${-hh}L${hw} 0L0 ${hh}L${-hw} 0Z" ${S}/>`+dgTx(n.txt,w*.58,0);
 else if(t==="io")b=`<path d="M${-hw+14} ${-hh}H${hw}L${hw-14} ${hh}H${-hw}Z" ${S}/>`+dgTx(n.txt,w-48,0);
 else if(t==="ent")b=`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="4" ${S}/>`+dgTx(n.txt,w-14,0);
 else if(t==="weak")b=`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="4" ${S}/><rect x="${-hw+5}" y="${-hh+5}" width="${w-10}" height="${h-10}" rx="2" fill="none" stroke="${sc}" stroke-width="${sw-.5}"/>`+dgTx(n.txt,w-26,0);
 else if(t==="attr")b=`<ellipse rx="${hw}" ry="${hh}" ${S}/>`+dgTx(n.txt,w-24,0,0,"middle",n.key?' text-decoration="underline"':"");
 else if(t==="rel")b=`<path d="M0 ${-hh}L${hw} 0L0 ${hh}L${-hw} 0Z" ${S}/>`+dgTx(n.txt,w*.56,0);
 else if(t==="cls"||t==="ifc"){const hd=t==="ifc"?44:30,A=dgLines(n.attrs),M=dgLines(n.meths),ah=Math.max(1,A.length)*15+6,x0=-hw+8;
  b=`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="${sc}" stroke-width="${sw}"/><rect x="${-hw}" y="${-hh}" width="${w}" height="${hd}" rx="3" fill="${bad?"#ffe3df":"#e3ebff"}" stroke="${sc}" stroke-width="${sw}"/>`
   +(t==="ifc"?`<text y="${-hh+14}" text-anchor="middle" font-size="11" font-style="italic" fill="#51608f" font-family="DM Sans,sans-serif">«interface»</text>`:"")+dgTx(n.txt,w-16,-hh+(t==="ifc"?31:15))
   +`<line x1="${-hw}" x2="${hw}" y1="${-hh+hd+ah}" y2="${-hh+hd+ah}" stroke="${sc}" stroke-width="2"/>`
   +A.map((s,i)=>`<text x="${x0}" y="${-hh+hd+15+i*15}" font-size="12" fill="#1b2a5c" font-family="DM Sans,sans-serif">${dgE(s,w-16)}</text>`).join("")+M.map((s,i)=>`<text x="${x0}" y="${-hh+hd+ah+15+i*15}" font-size="12" fill="#1b2a5c" font-family="DM Sans,sans-serif">${dgE(s,w-16)}</text>`).join("")}
 else{const c=bad?"#e94f37":DG.NC[t];b=(t==="cloud"?"":`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="10" ${S.replace(sc,bad?"#e94f37":"#c9d5f5")}/>`)+dgIcon(t,c)+`<text y="${hh+16}" text-anchor="middle" font-size="12" font-weight="700" fill="${bad?"#e94f37":"#1b2a5c"}" font-family="DM Sans,sans-serif" paint-order="stroke" stroke="#fff" stroke-width="4">${dgE(n.txt,110)}</text>`}
 const ring=sel?`<rect x="${-hw-6}" y="${-hh-6}" width="${w+12}" height="${h+12}" rx="12" fill="none" stroke="#4f7cff" stroke-width="2" stroke-dasharray="6 4"/>`:from?`<rect x="${-hw-7}" y="${-hh-7}" width="${w+14}" height="${h+14}" rx="13" fill="none" stroke="#2fbfa5" stroke-width="4"/>`:"";
 return`<g transform="translate(${n.x} ${n.y})">${ring}${b}</g>`}
function dgGeo(l){const a=dgNode(l.a),b=dgNode(l.b);if(!a||!b)return null;const pa=dgBd(a,b.x,b.y),pb=dgBd(b,a.x,a.y),dx=pb.x-pa.x,dy=pb.y-pa.y,len=Math.hypot(dx,dy)||1;return{pa,pb,ux:dx/len,uy:dy/len,len}}
function dgLinkSvg(l,sel){const g=dgGeo(l);if(!g)return"";const{pa,pb,ux,uy}=g,nx=-uy,ny=ux,N="#1b2a5c",k=dg.kind,f=v=>v.toFixed(1),P=(a,b)=>f(pb.x-ux*a+nx*b)+","+f(pb.y-uy*a+ny*b);
 let s=sel?`<line x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" stroke="#4f7cff" stroke-opacity=".3" stroke-width="12" stroke-linecap="round"/>`:"";
 s+=`<line x1="${f(pa.x)}" y1="${f(pa.y)}" x2="${f(pb.x)}" y2="${f(pb.y)}" stroke="${N}" stroke-width="2.5"${l.lt==="dep"?' stroke-dasharray="7 5"':""}/>`;
 if(k==="flow")s+=`<polygon points="${P(0,0)} ${P(13,6.5)} ${P(13,-6.5)}" fill="${N}"/>`;
 else if(l.lt==="inh")s+=`<polygon points="${P(0,0)} ${P(15,8)} ${P(15,-8)}" fill="#fff" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/>`;
 else if(l.lt==="agg"||l.lt==="comp")s+=`<polygon points="${P(0,0)} ${P(10,6.5)} ${P(20,0)} ${P(10,-6.5)}" fill="${l.lt==="comp"?N:"#fff"}" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/>`;
 else if(l.lt==="dep")s+=`<polyline points="${P(13,7)} ${P(0,0)} ${P(13,-7)}" fill="none" stroke="${N}" stroke-width="2.5"/>`;
 return s}
function dgLinkLab(l){const g=dgGeo(l);if(!g)return"";const{pa,pb,ux,uy}=g,nx=-uy,ny=ux,T=(x,y,t)=>t&&t.trim()?`<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#e94f37" font-family="DM Sans,sans-serif" paint-order="stroke" stroke="#fff" stroke-width="5">${esc(t.trim())}</text>`:"";
 const dd=dg.kind==="uml"&&(l.lt==="agg"||l.lt==="comp"||l.lt==="inh")?30:24;
 return T((pa.x+pb.x)/2+nx*13,(pa.y+pb.y)/2+ny*13,l.lab)+T(pa.x+ux*24+nx*13,pa.y+uy*24+ny*13,l.ca)+T(pb.x-ux*dd+nx*13,pb.y-uy*dd+ny*13,l.cb)}
function dgSvg(){const sv=$("dgs");if(!sv)return;const d=dgD(),ck=dg.chk?dgCheck():null,bad=ck?ck.bad:new Set(),ss=dgSel();let s="";
 d.l.forEach(l=>{s+=dgLinkSvg(l,ss&&ss.t==="l"&&ss.o===l)});d.n.forEach(n=>{s+=dgNodeSvg(n,bad.has(n.id),ss&&ss.t==="n"&&ss.o===n,dg.from===n.id)});d.l.forEach(l=>{s+=dgLinkLab(l)});
 if(dg.tool==="link"&&dg.from&&dg.cur){const a=dgNode(dg.from);if(a)s+=`<line x1="${a.x}" y1="${a.y}" x2="${dg.cur.x}" y2="${dg.cur.y}" stroke="#2fbfa5" stroke-width="3" stroke-dasharray="7 5"/>`}
 if(!d.n.length)s+=`<text x="${DG.W/2}" y="${DG.H/2}" text-anchor="middle" font-size="20" font-weight="800" fill="#9fb2e6" font-family="DM Sans,sans-serif">Pick a shape below, then tap here</text>`;sv.innerHTML=s}
function dgCkHtml(){if(!dg.chk)return`<div class="lb-hint">Press the button to mark your ${DG.K[dg.kind].name.toLowerCase()}. Shapes with a problem turn coral.</div>`;const c=dgCheck();
 return c.p.length?`<ul class="dg-pl">${c.p.map(p=>`<li>${esc(p.m)}</li>`).join("")}</ul>`:`<div class="dg-ok">✓ Every check passes.</div>`}
function dgRead(){const r=$("dgr");if(!r)return;const d=dgD();let h=`<span class="lb-chip" style="--c:#4f7cff"><i></i>${DG.K[dg.kind].name} <b>${d.n.length} shapes · ${d.l.length} links</b></span>`;
 if(dg.msg)h+=`<span class="lb-err">${esc(dg.msg)}</span>`;
 else if(dg.chk){const c=dgCheck();h+=c.empty?`<span class="lb-hint">${esc(c.p[0].m)}</span>`:c.p.length?`<span class="lb-chip" style="--c:#e94f37"><i></i>${c.p.length} problem${c.p.length>1?"s":""} <b>see CHECK</b></span>`:`<span class="lb-chip" style="--c:#2fbfa5"><i></i>All checks pass</span>`}
 else h+=`<span class="lb-hint">${DG.HINT[dg.tool]}</span>`;r.innerHTML=h;const ck=$("dgck");if(ck)ck.innerHTML=dgCkHtml()}
function dgRepaint(){dgSvg();dgRead()}
/* examples */
const dgX=(n,l)=>({n,l});
DG.EX={flow:[["Largest of two numbers",dgX([["start",380,34],["io",380,104,"Input A, B"],["dec",380,194,"A > B?"],["proc",230,294,"Max = A"],["proc",530,294,"Max = B"],["io",380,374,"Output Max"],["end",380,440]],[[0,1],[1,2],[2,3,"Yes"],[2,4,"No"],[3,5],[4,5],[5,6]])],
 ["Loop: sum 1 to 10",dgX([["start",380,34],["proc",380,104,"Sum = 0, N = 1"],["dec",380,200,"N <= 10?"],["proc",590,150,"Sum = Sum + N"],["proc",590,260,"N = N + 1"],["io",380,320,"Output Sum"],["end",380,420]],[[0,1],[1,2],[2,3,"Yes"],[3,4],[4,2],[2,5,"No"],[5,6]])],
 ["Broken: no End, unlabelled exits",dgX([["start",380,34],["proc",380,110,"Read N"],["dec",380,205,"N > 0?"],["proc",230,310,"Print N"],["proc",530,310,"Print 0"],["proc",530,400,"Spare step"]],[[0,1],[1,2],[2,3,""],[2,4,""],[4,3]])]],
 er:[["Student, Course, Teacher",dgX([["ent",110,260,"Student"],["ent",380,260,"Course"],["ent",660,260,"Teacher"],["attr",50,140,"StudentID",{key:true}],["attr",170,140,"Name"],["attr",320,140,"CourseID",{key:true}],["attr",440,140,"Title"],["attr",590,140,"TeacherID",{key:true}],["attr",700,140,"Name"],["rel",245,260,"Enrols"],["rel",520,260,"Teaches"]],[[0,3],[0,4],[1,5],[1,6],[2,7],[2,8],[0,9,"","line","M",""],[9,1,"","line","","N"],[1,10,"","line","N",""],[10,2,"","line","","1"]])],
 ["Library",dgX([["ent",120,260,"Member"],["ent",640,260,"Book"],["attr",70,140,"MemberID",{key:true}],["attr",190,140,"Name"],["attr",590,140,"ISBN",{key:true}],["attr",710,140,"Title"],["rel",380,260,"Borrows"],["attr",380,380,"DueDate"]],[[0,2],[0,3],[1,4],[1,5],[0,6,"","line","1",""],[6,1,"","line","","N"],[6,7]])]],
 uml:[["Animal, Dog and Cat",dgX([["cls",380,90,"Animal",{attrs:"name: String\nage: int",meths:"makeSound()\neat()"}],["cls",220,310,"Dog",{attrs:"breed: String",meths:"makeSound()\nfetch()"}],["cls",540,310,"Cat",{attrs:"indoor: boolean",meths:"makeSound()\nscratch()"}]],[[1,0,"","inh"],[2,0,"","inh"]])],
 ["Order composition",dgX([["cls",110,240,"Customer",{attrs:"name: String\nemail: String",meths:"placeOrder()"}],["cls",380,240,"Order",{attrs:"date: Date\ntotal: double",meths:"addLine()"}],["cls",650,240,"OrderLine",{attrs:"qty: int\nprice: double",meths:""}]],[[0,1,"places","assoc","1","0..*"],[2,1,"","comp","*","1"]])]],
 net:[["Home network",dgX([["cloud",380,50],["router",380,150,"Router"],["switch",380,250,"Switch"],["pc",220,370,"Laptop"],["pc",380,370,"Desktop"],["server",540,370,"NAS"]],[[0,1],[1,2],[2,3],[2,4],[2,5]])],
 ["Office with two switches",dgX([["cloud",380,40],["firewall",380,120,"Firewall"],["router",380,200,"Router"],["switch",220,290,"Switch A"],["switch",540,290,"Switch B"],["pc",140,400,"PC 1"],["pc",300,400,"PC 2"],["pc",460,400,"PC 3"],["server",620,400,"Server"]],[[0,1],[1,2],[2,3],[2,4],[3,5],[3,6],[4,7],[4,8]])]]};
function dgLoad(i){const e=DG.EX[dg.kind][i][1],d=dgD();d.n=[];d.l=[];const ids=e.n.map(r=>dgAdd(r[0],r[1],r[2],r[3],r[4],true).id);
 e.l.forEach(r=>d.l.push({id:dg.id++,a:ids[r[0]],b:ids[r[1]],lab:r[2]||"",lt:r[3]||(dg.kind==="flow"?"arrow":dg.kind==="uml"?"assoc":"line"),ca:r[4]||"",cb:r[5]||""}));dg.sel=null;dg.from=null;dg.chk=false;dg.msg=""}
/* panels */
function dgSelHtml(){const s=dgSel();if(!s)return`<div class="lb-hint">Tap a shape or a line to edit its text and options.</div>`;const o=s.o;
 if(s.t==="n"){const cl=o.t==="cls"||o.t==="ifc";let h=`<label class="dg-lb">${cl?"Class name":"Text"}</label><input id="dgt" class="lb-in dg-in" data-dgi="txt" value="${esc(o.txt)}" autocomplete="off" spellcheck="false">`;
  if(cl)h+=`<label class="dg-lb">Attributes (one per line)</label><textarea class="lb-in dg-in dg-ta" data-dgi="attrs" spellcheck="false">${esc(o.attrs)}</textarea><label class="dg-lb">Methods (one per line)</label><textarea class="lb-in dg-in dg-ta" data-dgi="meths" spellcheck="false">${esc(o.meths)}</textarea>`;
  if(o.t==="attr")h+=`<button class="lb-sg${o.key?" on":""}" data-dg="key" style="margin-top:8px">${o.key?"✓ ":""}Key attribute (underlined)</button>`;
  return h+`<button class="lb-sg" data-dg="delsel" style="margin-top:8px">DELETE THIS SHAPE</button>`}
 const A=dgNode(o.a),B=dgNode(o.b),k=dg.kind;let h=`<div class="dg-ft"><b>${esc(dgNm(A))}</b> → <b>${esc(dgNm(B))}</b></div>`;
 if(k==="flow"){h+=`<label class="dg-lb">Label on the arrow</label><input id="dgl" class="lb-in dg-in" data-dgi="lab" value="${esc(o.lab)}" placeholder="Yes / No" autocomplete="off"><div class="lb-seg" style="margin-top:6px"><button class="lb-sg" data-dg="qlab" data-k="Yes">Yes</button><button class="lb-sg" data-dg="qlab" data-k="No">No</button></div>`}
 if(k==="er"||k==="uml"){if(k==="uml")h+=`<label class="dg-lb">Link type</label><div class="dg-ch">${DG.LT.map(([v,t])=>`<button class="lb-sg${o.lt===v?" on":""}" data-dg="slt" data-k="${v}">${t}</button>`).join("")}</div><label class="dg-lb">Name of the link</label><input id="dgl" class="lb-in dg-in" data-dgi="lab" value="${esc(o.lab)}" autocomplete="off">`;
  h+=`<label class="dg-lb">Near ${esc(dgNm(A))} (${k==="er"?"1, N or M":"e.g. 1, 0..*"})</label><input id="dgca" class="lb-in dg-in" data-dgi="ca" value="${esc(o.ca)}" autocomplete="off"><label class="dg-lb">Near ${esc(dgNm(B))}</label><input id="dgcb" class="lb-in dg-in" data-dgi="cb" value="${esc(o.cb)}" autocomplete="off">`}
 if(k==="net")h+=`<label class="dg-lb">Label (optional, e.g. 1 Gbps)</label><input id="dgl" class="lb-in dg-in" data-dgi="lab" value="${esc(o.lab)}" autocomplete="off">`;
 return h+`<button class="lb-sg" data-dg="delsel" style="margin-top:8px">DELETE THIS LINK</button>`}
SCR.labdg=()=>{if(!dg)dg=dgNew();lkAfter(dgMount);const k=dg.kind,K=DG.K[k],btn=(act,key,on,txt)=>`<button class="lb-dk${on?" on":""}" data-dg="${act}" data-k="${key}">${txt}</button>`;
 const docks=[Object.keys(DG.K).map(x=>btn("kind",x,k===x,DG.K[x].name)).join(""),
  [["sel","✥","Select"],["link","⛓","Link"],["del","✕","Delete"]].map(([t,i,n])=>btn("tool",t,dg.tool===t,i+" "+n)).join("")+`<span class="dg-sep"></span>`+K.pal.map(([t,i,n])=>btn("pal",t,dg.tool==="add"&&dg.pal===t,i+" "+n)).join("")];
 const secs=[["sel","SELECTED","✎","#e94f37",dgSelHtml()]];
 if(k==="uml")secs.push(["lt","NEW LINK TYPE","⛓","#8a5cf6",`<div class="dg-ch">${DG.LT.map(([v,t])=>`<button class="lb-sg${dg.ltype===v?" on":""}" data-dg="nlt" data-k="${v}">${t}</button>`).join("")}</div><div class="lb-hint" style="margin-top:6px">The arrowhead or diamond sits at the second shape you tap: the parent, or the whole.</div>`]);
 secs.push(["chk","CHECK","✓","#2fbfa5",`<button class="lb-add" data-dg="chk">${dg.chk?"CHECK AGAIN":"CHECK MY DIAGRAM"}</button><div id="dgck" style="margin-top:10px">${dgCkHtml()}</div>`]);
 secs.push(["ex","EXAMPLES","⌂","#4f7cff",`<div class="lb-seg" style="margin:0">${DG.EX[k].map((e,i)=>`<button class="lb-sg" data-dg="ex" data-i="${i}">${e[0]}</button>`).join("")}</div><button class="lb-sg" data-dg="clr" style="margin-top:10px;width:100%">CLEAR THIS DIAGRAM</button>`]);
 return lkFrame({id:"dg",name:"Diagram builder",canvas:`<svg id="dgs" viewBox="0 0 ${DG.W} ${DG.H}"></svg>`,docks,read:"dgr",secs,open:{sel:true,chk:true,ex:false}})};
function dgMount(){const sv=$("dgs");if(!sv)return;lkMount(DG.W,DG.H);dgRepaint();
 document.querySelectorAll("#gpsc input,#gpsc textarea").forEach(i=>{if(i._lkBound)return;i._lkBound=true;i.addEventListener("keydown",e=>e.stopPropagation())});
 if(dg.foc){dg.foc=false;const i=$("dgt");if(i){i.focus();i.select()}}
 if(sv._lkBound)return;sv._lkBound=true;
 const pt=e=>{const r=sv.getBoundingClientRect();return{x:(e.clientX-r.left)*DG.W/r.width,y:(e.clientY-r.top)*DG.H/r.height}};
 const hitN=p=>{const d=dgD();for(let i=d.n.length-1;i>=0;i--){const n=d.n[i],[w,h]=dgSz(n);if(Math.abs(p.x-n.x)<=w/2+2&&Math.abs(p.y-n.y)<=h/2+2)return n}return null};
 const hitL=p=>{let b=null,bd=9;dgD().l.forEach(l=>{const g=dgGeo(l);if(!g)return;const t=Math.max(0,Math.min(g.len,(p.x-g.pa.x)*g.ux+(p.y-g.pa.y)*g.uy)),d=Math.hypot(g.pa.x+g.ux*t-p.x,g.pa.y+g.uy*t-p.y);if(d<bd){bd=d;b=l}});return b};
 const setSel=s=>{const a=dg.sel,same=a&&s&&a.t===s.t&&a.id===s.id;if(!same&&(a||s))dg.selCh=true;dg.sel=s};
 sv.addEventListener("pointerdown",e=>{const p=pt(e),n=hitN(p),t=dg.tool;dg.msg="";
  if(t==="add"){const o=dgAdd(dg.pal,dgSn(p.x),dgSn(p.y));setSel({t:"n",id:o.id});dg.tool="sel";dg.foc=true;dg.selCh=true;dgRepaint();return}
  if(t==="del"){if(n)dgDel("n",n.id);else{const l=hitL(p);if(l)dgDel("l",l.id)}dg.selCh=true;dgRepaint();return}
  if(t==="link"){if(!n){dg.from=null}else if(!dg.from)dg.from=n.id;else if(dg.from!==n.id){const l=dgLinkAdd(dg.from,n.id);dg.from=null;if(l){setSel({t:"l",id:l.id})}}else dg.from=null;dg.cur=null;dg.selCh=true;dgRepaint();return}
  if(n){setSel({t:"n",id:n.id});dg.drag={n,dx:n.x-p.x,dy:n.y-p.y};sv.setPointerCapture(e.pointerId);e.preventDefault()}
  else{const l=hitL(p);setSel(l?{t:"l",id:l.id}:null)}dgRepaint()});
 sv.addEventListener("pointermove",e=>{const p=pt(e);if(dg.drag){const n=dg.drag.n;n.x=dgSn(p.x+dg.drag.dx);n.y=dgSn(p.y+dg.drag.dy);dgClamp(n);dgRepaint()}else if(dg.tool==="link"&&dg.from){dg.cur=p;dgSvg()}});
 const up=()=>{dg.drag=null;if(dg.selCh){dg.selCh=false;lkRefresh("labdg")}};sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up)}
function dgOpen(){dg=dgNew();LK.open.dg=null;delete LK.open.dg;S.tab="labs";scr("labdg")}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-dg]");if(!t||!dg||!$("dgs"))return;const a=t.dataset.dg,k=t.dataset.k,s=dgSel();dg.msg="";
 if(a==="kind"){dg.kind=k;dg.tool="sel";dg.sel=null;dg.from=null;dg.chk=false}
 else if(a==="tool"){dg.tool=k;dg.from=null}
 else if(a==="pal"){dg.tool="add";dg.pal=k;dg.from=null}
 else if(a==="ex")dgLoad(+t.dataset.i);
 else if(a==="clr"){const d=dgD();d.n=[];d.l=[];dg.sel=null;dg.from=null;dg.chk=false}
 else if(a==="chk")dg.chk=true;
 else if(a==="key"&&s&&s.t==="n")s.o.key=!s.o.key;
 else if(a==="delsel"&&s){dgDel(s.t,s.o.id)}
 else if(a==="qlab"&&s&&s.t==="l")s.o.lab=k;
 else if(a==="slt"&&s&&s.t==="l")s.o.lt=k;
 else if(a==="nlt"){dg.ltype=k;if(s&&s.t==="l")s.o.lt=k}
 else return;
 lkRefresh("labdg")});
document.addEventListener("input",e=>{const el=e.target;if(!dg||!el.dataset||!el.dataset.dgi||!$("dgs"))return;const s=dgSel();if(!s)return;s.o[el.dataset.dgi]=el.value;dgRepaint()});
document.addEventListener("keydown",e=>{if(!dg||!$("dgs")||(e.key!=="Delete"&&e.key!=="Backspace"))return;const a=document.activeElement;if(a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA"))return;const s=dgSel();if(!s)return;e.preventDefault();dgDel(s.t,s.o.id);lkRefresh("labdg")});
