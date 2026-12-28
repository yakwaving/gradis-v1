/* Question types for computing subjects, and the shared code panel.
   "code":      complete a code listing by placing blocks into its gaps.
   "bugline":   tap the line(s) of a listing that hold an error.
   "bugfix":    tap the faulty line, then choose (or type) the corrected line.
   "flowchart": a flowchart drawn from data; each node can ask for its shape, its text, or both. */

/* ---------- the code panel: line numbers, colours, indentation kept, long lines scroll ---------- */
const KW=new Set("if then else elseif endif while do enddo endwhile for from to step endfor repeat until case of endcase default other function procedure returns return begin end start stop let constant const var type record array file call and or not xor mod div goto structure endstructure as declare program uses downto in".split(" "));
const KIO=new Set("read readln input write writeln display output print".split(" "));
const KTY=new Set("integer real string character char boolean number".split(" "));
/* Highlighting packs. The language label of a question (q.language) picks one; anything unknown (Algorithm, Pseudocode...) uses the pseudocode pack.
   kw keywords, bi built-in names, ty types, lit literals (true, null...). ci: keywords ignore capitals. cm comments, st strings, op operators are regex sources. */
const HW=s=>new Set(s.split(" "));
const HLP={
 pseudo:{cm:String.raw`\/\/.*|~[^~]*~|\{[^{}\n]*\}`,st:String.raw`"[^"]*"|'[^']*'|“[^”]*”|‘[^’]*’`,op:String.raw`←|<=|>=|<>|:=|\.\.|[-+*\/=<>%]`,ci:1,kw:KW,bi:KIO,ty:KTY,lit:HW(""),caps:0},
 js:{cm:String.raw`\/\/.*|\/\*[\s\S]*?(?:\*\/|$)`,st:String.raw`"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`+"`(?:[^`\\\\]|\\\\.)*`?",op:String.raw`=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|\+\+|--|\*\*|[-+*\/%=<>!&|^~?:]`,ci:0,caps:1,
  kw:HW("async await break case catch class const continue default delete do else export extends finally for function if import in instanceof let new of return static super switch this throw try typeof var void while yield get set"),
  bi:HW("console log Math Array Object String Number Boolean JSON Map Set Promise Date parseInt parseFloat isNaN prompt alert require module"),ty:HW(""),lit:HW("true false null undefined NaN Infinity")},
 py:{cm:String.raw`#.*`,st:String.raw`[fFrRbB]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)`,op:String.raw`==|!=|<=|>=|\/\/|\*\*|:=|->|[-+*\/%=<>@&|^~]`,ci:0,caps:0,
  kw:HW("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case"),
  bi:HW("print input len range int float str bool list dict set tuple sum min max abs sorted reversed enumerate zip map filter open type isinstance round any all self"),ty:HW(""),lit:HW("True False None")},
 sql:{cm:String.raw`--.*|\/\*[\s\S]*?(?:\*\/|$)`,st:String.raw`'(?:[^']|'')*'?`,op:String.raw`<>|<=|>=|!=|\|\||[-+*\/%=<>]`,ci:1,caps:0,
  kw:HW("select from where group by order having join inner left right outer full cross on as and or not in is like between distinct limit offset union all intersect except insert into values update set delete create table drop alter add primary key foreign references default unique index view case when then else end exists asc desc with check constraint"),
  bi:HW(""),ty:HW("int integer text varchar char real float double date datetime boolean numeric decimal"),lit:HW("null true false")},
 c:{cm:String.raw`\/\/.*|\/\*[\s\S]*?(?:\*\/|$)|#[ \t]*(?:include|define|if|ifdef|ifndef|endif)[^\n]*`,st:String.raw`"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?`,op:String.raw`<<|>>|==|!=|<=|>=|&&|\|\||\+\+|--|->|[-+*\/%=<>!&|^~?:]`,ci:0,caps:1,
  kw:HW("if else for while do switch case break continue return goto typedef struct union enum static const extern volatile sizeof class public private protected new delete this try catch throw throws final import package abstract interface implements extends namespace using template virtual override default"),
  bi:HW("printf scanf System out println print cout cin endl main"),ty:HW("int long short char float double bool boolean unsigned signed void string size_t byte var auto"),lit:HW("true false null NULL nullptr")}};
function hlKey(l){l=String(l||"").trim().toLowerCase();
 if(/^(js|javascript|node|node\.?js|ecmascript|typescript|ts)$/.test(l))return"js";
 if(/^(py|python|python ?3)$/.test(l))return"py";
 if(/^(sql|sqlite|mysql|postgres|postgresql|t-?sql)$/.test(l))return"sql";
 if(/^(c|c\+\+|cpp|c#|csharp|java)$/.test(l))return"c";
 return"pseudo"}
/* tokenizes a whole listing (so a block comment or a """string""" can run over several lines) and returns one html string per line; {{n}} gaps are left as they are */
function hlLines(text,lang){
 const P=HLP[hlKey(lang)];
 if(!P.re)P.re=new RegExp(String.raw`(\{\{\d+\}\})|(${P.cm})|(${P.st})|(0[xXbB][0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)|([A-Za-z_$][\w$]*)(\s*\()?|(${P.op})|([\s\S])`,"g");
 const lines=[""],add=(c,s)=>s.split("\n").forEach((p,i)=>{if(i)lines.push("");if(p)lines[lines.length-1]+=c?`<span class="${c}">${esc(p)}</span>`:esc(p)});
 let m;P.re.lastIndex=0;
 while((m=P.re.exec(String(text)))){
  const[t,g,cm,st,nu,id,par,op]=m;
  if(g)lines[lines.length-1]+=t;
  else if(cm)add("tk-c",t);else if(st)add("tk-s",t);else if(nu)add("tk-n",t);
  else if(id){const k=P.ci?id.toLowerCase():id;
   const c=P.lit.has(k)?"tk-n":P.bi.has(k)?"tk-i":P.kw.has(k)?"tk-k":P.ty.has(k)?"tk-t":par?"tk-f":P.caps&&/^[A-Z]/.test(id)?"tk-t":"";
   add(c,id);if(par)add("",par)}
  else if(op)add("tk-o",t);
  else add("",t)}
 return lines}
const hl=(t,lang)=>hlLines(t,lang).join("\n");
/* o.lang: label · o.gap(n): html for a {{n}} gap · o.line(n): {cls, attr} makes line n tappable */
const _CP_ICO=`<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.2L2 8l3.5 3.8M10.5 4.2L14 8l-3.5 3.8"/></svg>`;
function _cpFriendlyLang(lang){
 const raw=String(lang||"").trim();
 if(!raw)return"Pseudocode";
 const k=hlKey(raw);
 if(k==="pseudo"&&/^pseudo(?:code)?|algo(?:rithm)?$/i.test(raw))return"Pseudocode";
 return raw;
}
function codePanel(text,o){o=o||{};
 const clean=String(text==null?"":text).replace(/\n$/,"");
 const rawLines=clean.split("\n");
 const lbl=esc(_cpFriendlyLang(o.lang));
 const cnt=`<span class="lcp-meta">${rawLines.length} line${rawLines.length===1?"":"s"}</span>`;
 const lkLang=hlKey(o.lang);
 const hlFn=lkLang==="pseudo"&&typeof pseudoHighlight==="function"?pseudoHighlight:(s=>hl(s,o.lang));

 if(typeof lkCodeBlocksHtml==="function"){
  const prepped=o.gap?clean.replace(/\{\{(\d+)\}\}/g,"gradisgap$1x"):clean;
  let body=lkCodeBlocksHtml(prepped,{
   lang:lkLang,
   clickAttr:o.line?'data-qbl="1"':"",
   hl:hlFn
  });
  if(o.gap){
   body=body.replace(/gradisgap(\d+)x/g,(_,n)=>o.gap(+n));
  }
  if(o.line){
   let seq=0;
   body=body.replace(/<div\b([^>]*\bblk-line\b[^>]*)>/g,(full,attrs)=>{
    const m=/data-l="(\d+)"/.exec(attrs);
    const ln=m?+m[1]:++seq;
    const L=o.line(ln);
    if(!L)return full;
    const extraCls=("qbl-line "+(L.cls||"")).trim();
    let nextAttrs=attrs.replace(/\bclass="([^"]*)"/,(_,c)=>`class="${c} ${extraCls}"`);
    if(L.attr)nextAttrs+=` ${L.attr} role="button" tabindex="0"`;
    return `<div${nextAttrs}>`;
   });
  }
  const modeCls=(o.line?" is-tappable":"")+(o.gap?" is-gap":"")+(!o.line&&!o.gap?" is-readonly":"");
  return `<div class="blk-panel lcp-panel codebox codebox-blk${modeCls}"><div class="blk-pbar lcp-bar"><span class="lcp-lbl">${_CP_ICO}<span>${lbl}</span></span>${cnt}</div>${body}</div>`;
 }

 const lines=hlLines(clean,o.lang);
 const rows=lines.map((ln,i)=>{
  const body=ln.replace(/\{\{(\d+)\}\}/g,(_,n)=>o.gap?o.gap(+n):"{{"+n+"}}")||"&nbsp;";
  const L=o.line?o.line(i+1):null,num=`<i class="ln">${i+1}</i>`,cc=`<span class="cc">${body}</span>`;
  return L&&L.attr?`<button type="button" class="cl sl ${L.cls||""}" ${L.attr}>${num}${cc}</button>`:`<div class="cl ${L&&L.cls||""}">${num}${cc}</div>`}).join("");
 return `<div class="codebox lcp-panel"><div class="chd lcp-bar"><span class="lcp-lbl">${_CP_ICO}<span>${lbl}</span></span>${cnt}</div><div class="csc"><div class="cp">${rows}</div></div></div>`}
const FSHAPES={terminator:"Start / End",process:"Process",decision:"Decision",io:"Input / Output"};
const FDEF={terminator:[34,12],process:[34,13],decision:[40,19],io:[36,13]};
const fcn=s=>norm(s).replace(/\s+/g,"");            /* typed flowchart text: capitals and spaces don't matter */
const fcSize=n=>[n.w||FDEF[n.shape][0],n.h||FDEF[n.shape][1]];
const fcAsk=n=>n.ask||[];
const fcHeight=q=>q.height||Math.ceil(Math.max(...q.nodes.map(n=>n.y+fcSize(n)[1]/2))+6);

/* ---------- validation (called from normQ) ---------- */
function qcheck(q){
 if(q.type==="code"){
  if(typeof q.code!=="string"||!Array.isArray(q.blocks)||!Array.isArray(q.answers))return"code, blocks and answers are needed";
  const g=[...q.code.matchAll(/\{\{(\d+)\}\}/g)].map(m=>+m[1]).sort((a,b)=>a-b);
  if(!g.length||g.some((x,i)=>x!==i+1))return"gaps must be {{1}}, {{2}}, ... each used once";
  if(g.length!==q.answers.length)return"there are "+g.length+" gaps but "+q.answers.length+" answers";
  const pool=q.blocks.map(b=>String(b).trim());
  for(const a of q.answers){const k=pool.indexOf(String(a).trim());if(k<0)return'answer "'+a+'" is not in blocks';pool.splice(k,1)}
 }
 if(q.type==="bugline"||q.type==="bugfix"){
  if(typeof q.code!=="string")return"code is needed";
  const n=q.code.replace(/\n$/,"").split("\n").length,okL=x=>Number.isInteger(x)&&x>=1&&x<=n;
  if(q.type==="bugline"){if(!Array.isArray(q.bugs)||!q.bugs.length||!q.bugs.every(okL))return"bugs must list line numbers inside the code (1 to "+n+")"}
  else{if(!okL(q.bug))return"bug must be a line number inside the code (1 to "+n+")";
   if(q.accepted!=null){if(!Array.isArray(q.accepted)||!q.accepted.length)return"accepted must list the typed fixes"}
   else{if(!Array.isArray(q.options)||q.options.length<2)return"options (the replacement lines) are needed";if(!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)return"correct must be the number of the right option"}}
 }
 if(q.type==="flowchart"){
  if(!Array.isArray(q.nodes)||!q.nodes.length)return"nodes are needed";
  const ids=new Set();let asks=0;
  for(const n of q.nodes){
   if(!n.id||ids.has(n.id))return"every node needs its own id";ids.add(n.id);
   if(!FSHAPES[n.shape])return"node "+n.id+": shape must be terminator, process, decision or io";
   if(typeof n.x!=="number"||typeof n.y!=="number")return"node "+n.id+": x and y are needed";
   for(const k of fcAsk(n)){asks++;if(k!=="shape"&&k!=="text")return"node "+n.id+': ask can only hold "shape" and "text"';
    if(k==="text"&&(!Array.isArray(n.accepted)||!n.accepted.length))return"node "+n.id+": accepted is needed when text is asked"}}
  if(!asks)return'at least one node needs "ask"';
  for(const e of q.edges||[])if(!ids.has(e.from)||!ids.has(e.to))return"an edge points to a node that does not exist"}
 if(q.flow&&typeof flowCheck==="function"){const fe=flowCheck(q.flow);if(fe)return"flow: "+fe}
 if(q.type==="table"&&typeof tcheck==="function")return tcheck(q);
 if(q.type==="sql"&&typeof sqlCheck==="function")return sqlCheck(q);
 if(q.type==="growth"&&typeof growCheck==="function")return growCheck(q);
 if(q.type==="exec"&&typeof execCheck==="function")return execCheck(q);
 if((q.type==="er"||q.type==="uml"||q.type==="net"||q.type==="graph"||q.type==="draw")&&typeof dcheck==="function")return dcheck(q);
 if(typeof lwCheck==="function"&&(q.type==="case"||q.type==="classify")){const e=lwCheck(q);if(e)return e}
 if(typeof psCheck==="function"&&(q.type==="sim"||q.sim)){const e=psCheck(q);if(e)return e}
 if(typeof ecCheck==="function"&&(q.type==="acirc"||q.ec)){const e=ecCheck(q);if(e)return e}
 if(typeof nwCheck==="function"&&(q.type==="bits"||q.type==="subnet"||q.type==="packet"||q.addr||(q.topo&&q.type!=="packet")||q.rt||q.encap)){const e=nwCheck(q);if(e)return e}
 if(typeof axCheck==="function"&&(q.type==="journal"||q.type==="taccount"||q.type==="tb"||q.type==="statement"||q.ledger)){const e=axCheck(q);if(e)return e}
 if(typeof logicCheck==="function"&&(q.type==="circuit"||q.type==="kmap"||q.type==="timing"||q.circuit||q.timing||q.kmap)){const e=logicCheck(q);if(e)return e}
 if((q.type==="chartfill"||q.type==="tree"||q.type==="venn"||(q.chart&&q.chart.kind&&q.type!=="growth"))&&typeof statCheck==="function")return statCheck(q);
 if(q.type==="plot"&&typeof plotCheck==="function")return plotCheck(q);
 if(q.graph&&q.type!=="plot"&&typeof graphCheck==="function"){const e=graphCheck(q.graph);if(e)return e}
 return typeof mcheck==="function"?mcheck(q):null}

/* ---------- marking ---------- */
const codeOk=(q,a,i)=>a[i]!=null&&String(q.blocks[a[i]]).trim()===String(q.answers[i]).trim();
function codeScore(q,a){let ok=0;q.answers.forEach((_,i)=>{if(codeOk(q,a,i))ok++});return[ok,q.answers.length]}
const blScore=(q,a)=>{const pk=a||[],rt=pk.filter(i=>q.bugs.includes(i)).length,wr=pk.length-rt;return Math.max(0,rt-wr)/q.bugs.length};
const bfLineOk=(q,a)=>!!a&&a.l===q.bug;
const bfFixOk=(q,a)=>!!a&&a.f!=null&&(q.accepted?q.accepted.map(fcn).includes(fcn(a.f)):a.f===q.correct);
const bfFixText=(q,a)=>a&&a.f!=null&&a.f!==""?(q.accepted?String(a.f):q.options[a.f]):"";
const fcOk=(n,k,a)=>k==="shape"?(a.shapes||{})[n.id]===n.shape:n.accepted.map(fcn).includes(fcn((a.text||{})[n.id]));
function flowScore(q,a){let ok=0,t=0;q.nodes.forEach(n=>fcAsk(n).forEach(k=>{t++;if(fcOk(n,k,a))ok++}));return[ok,t]}
const flowAnswered=a=>!!a&&(Object.keys(a.shapes||{}).length>0||Object.values(a.text||{}).some(x=>x&&x.trim()));
const flowAsked=q=>q.nodes.filter(n=>fcAsk(n).length);
const flowLine=(q,a,right)=>flowAsked(q).map((n,i)=>(i+1)+") "+fcAsk(n).map(k=>k==="shape"?(right?FSHAPES[n.shape]:FSHAPES[(a.shapes||{})[n.id]]||"—"):(right?n.accepted[0]:((a.text||{})[n.id]||"—"))).join(" · ")).join("   ");

/* ---------- code blocks ---------- */
function codeUI(q,a,ch,R){
 const used=Object.values(a);
 const gap=n=>{const i=n-1,v=a[i];let c=v!=null?" f":"";if(ch)c+=codeOk(q,a,i)?" ok":" bad";if(R.ui.g===i)c+=" sel";return `<button class="cg${c}${v!=null?sxc(R,"g"+i):""}" data-a="cg:${i}">${v!=null?esc(q.blocks[v]):n}</button>`};
 return `<div class="note">Tap a block, then the gap it belongs in. Tap a filled gap to take its block back.</div>${codePanel(q.code,{lang:q.language,gap})}`
 +`<div class="tray">${q.blocks.map((b,i)=>used.includes(i)?"":`<button class="cbk${R.ui.b===i?" sel"+sxc(R,"b"+i):""}" data-a="cb:${i}">${esc(b)}</button>`).join("")||'<span class="note" style="margin:auto">All blocks placed</span>'}</div>`
 +`<div style="height:14px"></div>`}

/* ---------- find the error / fix the code ---------- */
function bugUI(q,a,ch,R){
 const fix=q.type==="bugfix",sel=fix?(a.l!=null?[a.l]:[]):a,bugs=fix?[q.bug]:q.bugs;
 let text=q.code.replace(/\n$/,"");const ftxt=fix?bfFixText(q,a):"";
 if(fix&&a.l!=null&&ftxt.trim()){const L=text.split("\n"),ind=(L[a.l-1].match(/^\s*/)||[""])[0];L[a.l-1]=ind+ftxt.trim();text=L.join("\n")}
 const line=n=>{const on=sel.includes(n),isb=bugs.includes(n);let c="";
  if(ch)c=on?(isb?"ok":"bad"):isb?"miss":"";else if(on)c="sel"+sxc(R,"l"+n);
  if(fix&&on&&ftxt.trim())c+=" ed";
  return{cls:c,attr:ch?"":`data-a="bl:${n}"`}};
 const many=!fix&&bugs.length>1;
 const note=fix?(q.accepted?"1 · Tap the faulty line.  2 · Type the corrected line.":"1 · Tap the faulty line.  2 · Choose the correct replacement for it."):many?`There are ${bugs.length} errors. Tap every faulty line. A wrong tap costs a point.`:"There is one error. Tap the faulty line.";
 let out=`<div class="note">${note}</div>${codePanel(text,{lang:q.language,line})}`;
 if(fix){
  if(q.accepted)out+=`<div class="note" style="margin-top:4px">Spaces and capitals don't matter</div><input class="inp mono${ch?(bfFixOk(q,a)?" ok":" bad"):""}" data-bf="1" placeholder="Corrected line" value="${esc(a.f||"")}" ${ch?"readonly":""} autocomplete="off" autocapitalize="off" spellcheck="false">`;
  else out+=q.options.map((o,i)=>{let c=a.f===i?" sel"+sxc(R,"f"+i):"";if(ch)c=i===q.correct?" ok":a.f===i?" bad":"";return `<button class="opt codeopt${c}${ch?" lock":""}" data-a="bf:${i}"><span class="k">${"ABCDEF"[i]}</span><span class="oc">${hl(o)}</span></button>`}).join("");
  out+=`<div style="height:6px"></div>`}
 return out}

/* ---------- flowchart (Brilliant-Style v2.6.32 — Explicit Arrows + Behind-Node Orb Verify) ---------- */
const _FC_ICO = `<svg class="lsvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="1.8" width="7" height="3.2" rx="1.6"/><polygon points="8,7.2 12.2,9.8 8,12.4 3.8,9.8"/><path d="M8 5v2.2M8 12.4v2"/></svg>`;
let _fcInstSeq = 1;
const _fcRuns = {};
const _fcStore = {};

function fcShape(shape,w,h,cls){
 const W=w*10,H=h*10,s=4,k=W*.12;
 const sh={
  terminator:`<rect x="${s}" y="${s}" width="${W-2*s}" height="${H-2*s}" rx="${(H-2*s)/2}"/>`,
  process:`<rect x="${s}" y="${s}" width="${W-2*s}" height="${H-2*s}" rx="18"/>`,
  decision:`<polygon points="${W/2},${s} ${W-s},${H/2} ${W/2},${H-s} ${s},${H/2}"/>`,
  io:`<polygon points="${k+s},${s} ${W-s},${s} ${W-k},${H-s} ${s},${H-s}"/>`
 }[shape] || `<rect x="${s}" y="${s}" width="${W-2*s}" height="${H-2*s}" rx="18"/>`;
 return `<svg viewBox="0 0 ${W} ${H}" class="${cls||""}" aria-hidden="true">${sh}</svg>`;
}
function fcAnchor(n,s){const[w,h]=fcSize(n);return s==="b"?[n.x,n.y+h/2]:s==="t"?[n.x,n.y-h/2]:s==="r"?[n.x+w/2,n.y]:[n.x-w/2,n.y]}
function fcSide(n,p){const[w,h]=fcSize(n),dx=p[0]-n.x,dy=p[1]-n.y;return Math.abs(dy)/h>=Math.abs(dx)/w?(dy>0?"b":"t"):(dx>0?"r":"l")}
function fcRoute(e,N){const A=N[e.from],B=N[e.to];
 if(e.via&&e.via.length){const f=e.via[0],l=e.via[e.via.length-1];return[fcAnchor(A,fcSide(A,f)),...e.via,fcAnchor(B,fcSide(B,l))]}
 const sa=fcSide(A,[B.x,B.y]),sb={b:"t",t:"b",r:"l",l:"r"}[sa],p=fcAnchor(A,sa),r=fcAnchor(B,sb);
 if(sa==="b"||sa==="t"){if(Math.abs(p[0]-r[0])<.5)return[p,r];const m=(p[1]+r[1])/2;return[p,[p[0],m],[r[0],m],r]}
 if(Math.abs(p[1]-r[1])<.5)return[p,r];const m=(p[0]+r[0])/2;return[p,[m,p[1]],[m,r[1]],r]}

function _fcPtsToD(pts){
 return pts.map((p,i)=>(i===0?"M":"L")+p[0].toFixed(2)+" "+p[1].toFixed(2)).join(" ");
}

function _fcTrimEnd(pts, dist){
 const out=pts.map(p=>[p[0],p[1]]);
 let rem=dist;
 while(out.length>=2&&rem>0){
  const a=out[out.length-2],b=out[out.length-1];
  const seg=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(seg<=rem&&out.length>2){out.pop();rem-=seg}
  else{
   const t=seg>0.001?Math.min(0.82,rem/seg):0;
   out[out.length-1]=[b[0]-(b[0]-a[0])*t,b[1]-(b[1]-a[1])*t];
   rem=0;
  }
 }
 return out;
}

function _fcArrowGeom(pts){
 let i=pts.length-1,j=i-1;
 while(j>0&&Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])<0.05)j--;
 const p0=pts[Math.max(0,j)],p1=pts[i];
 const dx=p1[0]-p0[0],dy=p1[1]-p0[1];
 const segLen=Math.hypot(dx,dy)||1;
 const ux=dx/segLen,uy=dy/segLen;
 const px=-uy,py=ux;

 /* Keep arrowhead tip cleanly outside target node border; trim shaft cleanly inside chevron notch */
 const tipPull=Math.min(0.65,segLen*0.18);
 const tipX=p1[0]-ux*tipPull,tipY=p1[1]-uy*tipPull;
 const headLen=2.45,headHalfW=1.38,notch=1.55;
 const lx=tipX-ux*headLen+px*headHalfW,ly=tipY-uy*headLen+py*headHalfW;
 const nx=tipX-ux*notch,ny=tipY-uy*notch;
 const rx=tipX-ux*headLen-px*headHalfW,ry=tipY-uy*headLen-py*headHalfW;

 const shaftTrim=Math.min(tipPull+notch+0.12,segLen*0.85);
 const ptsTrim=_fcTrimEnd(pts,shaftTrim);
 const headD=`M${tipX.toFixed(2)} ${tipY.toFixed(2)} L${lx.toFixed(2)} ${ly.toFixed(2)} L${nx.toFixed(2)} ${ny.toFixed(2)} L${rx.toFixed(2)} ${ry.toFixed(2)} Z`;
 return{ptsFull:pts,ptsTrim,dFull:_fcPtsToD(pts),dTrim:_fcPtsToD(ptsTrim),headD,ux,uy};
}

function _fcEdgeLabel(e, pts){
 if(!e.label)return "";
 const [p0,p1]=pts,down=Math.abs(p1[1]-p0[1])>=Math.abs(p1[0]-p0[0]);
 const raw=String(e.label).trim(),low=raw.toLowerCase();
 const tone=(low==="yes"||low==="true"||low==="y")?" is-yes":(low==="no"||low==="false"||low==="n")?" is-no":"";
 const pw=Math.max(10,raw.length*2.25+4.4),ph=5.6;
 const cx=down?(p0[0]+pw/2+1.6):((p0[0]+p1[0])/2);
 const cy=down?(p0[1]+4.2):(p0[1]-3.6);
 return `<g class="fel-pill${tone}"><rect x="${(cx-pw/2).toFixed(1)}" y="${(cy-ph/2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="2.8"/><text x="${cx.toFixed(1)}" y="${(cy+1.15).toFixed(1)}" text-anchor="middle">${esc(raw)}</text></g>`;
}

function _fcCorrectionHint(n, a){
 const ask=fcAsk(n);
 const parts=[];
 if(ask.includes("shape")&&!fcOk(n,"shape",a))parts.push(FSHAPES[n.shape]);
 if(ask.includes("text")&&!fcOk(n,"text",a)&&Array.isArray(n.accepted)&&n.accepted.length)parts.push(n.accepted[0]);
 return parts.length?"Use "+parts.join(" · "):"";
}

function _fcWait(ms){return new Promise(r=>setTimeout(r,ms))}

function _fcMakeOrbPath(pts, N, e){
 const A=N[e.from],B=N[e.to];
 const out=pts.map(p=>[p[0],p[1]]);
 if(A&&out.length){
  const p0=out[0],dx=A.x-p0[0],dy=A.y-p0[1],len=Math.hypot(dx,dy)||1;
  const pull=Math.min(3.2,len*0.6);
  out.unshift([p0[0]+(dx/len)*pull,p0[1]+(dy/len)*pull]);
 }
 if(B&&out.length){
  const pL=out[out.length-1],dx=B.x-pL[0],dy=B.y-pL[1],len=Math.hypot(dx,dy)||1;
  const push=Math.min(3.8,len*0.65);
  out.push([pL[0]+(dx/len)*push,pL[1]+(dy/len)*push]);
 }
 return out;
}

function _fcSamplePolyline(pts, t){
 if(!pts||!pts.length)return[0,0];
 if(pts.length===1)return pts[0];
 let total=0;const segs=[];
 for(let i=0;i<pts.length-1;i++){
  const d=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);
  segs.push(d);total+=d;
 }
 if(total<=0.001)return pts[pts.length-1];
 let target=Math.max(0,Math.min(1,t))*total;
 for(let i=0;i<segs.length;i++){
  if(target<=segs[i]||i===segs.length-1){
   const u=segs[i]>0.001?Math.max(0,Math.min(1,target/segs[i])):1;
   return[pts[i][0]+(pts[i+1][0]-pts[i][0])*u,pts[i][1]+(pts[i+1][1]-pts[i][1])*u];
  }
  target-=segs[i];
 }
 return pts[pts.length-1];
}

function _fcAnimateEdge(card, ei, orbPts, durationMs, token, instId){
 return new Promise(resolve=>{
  const trail=card.querySelector(`[data-fc-trail="${ei}"]`);
  const head=card.querySelector(`[data-fc-head="${ei}"]`);
  const orbLayer=card.querySelector(".fc-orb-layer");
  if(!trail||!orbLayer){resolve();return}

  let len=20;
  try{len=trail.getTotalLength()||20}catch(_){}
  trail.classList.remove("is-ok","is-bad");
  trail.classList.add("is-scan");
  trail.style.transition="none";
  trail.style.strokeDasharray=`${len}`;
  trail.style.strokeDashoffset=`${len}`;
  trail.style.opacity="1";
  if(head){head.classList.remove("is-ok","is-bad");head.classList.add("is-scan")}

  const NS="http://www.w3.org/2000/svg";
  const g=document.createElementNS(NS,"g");
  g.setAttribute("class","fc-orb");
  const halo=document.createElementNS(NS,"circle");
  halo.setAttribute("r","3.1");halo.setAttribute("class","fc-orb-halo");
  const core=document.createElementNS(NS,"circle");
  core.setAttribute("r","1.55");core.setAttribute("class","fc-orb-core");
  g.appendChild(halo);g.appendChild(core);
  orbLayer.appendChild(g);

  const t0=performance.now();
  function frame(now){
   if(_fcRuns[instId]!==token||!document.body.contains(card)){g.remove();resolve();return}
   const raw=Math.min(1,(now-t0)/Math.max(120,durationMs));
   const ease=raw<0.5?2*raw*raw:1-Math.pow(-2*raw+2,2)/2;
   const [x,y]=_fcSamplePolyline(orbPts,ease);
   g.setAttribute("transform",`translate(${x.toFixed(2)},${y.toFixed(2)})`);
   /* Emerge smoothly from behind source node and fade cleanly behind target node */
   let op=1;
   if(raw<0.14)op=raw/0.14;
   else if(raw>0.80)op=Math.max(0,(1-raw)/0.20);
   g.setAttribute("opacity",op.toFixed(2));
   const trailProg=Math.min(1,raw/0.86);
   trail.style.strokeDashoffset=`${(len*(1-trailProg)).toFixed(2)}`;
   if(raw<1)requestAnimationFrame(frame);
   else{
    trail.style.strokeDashoffset="0";
    g.remove();
    resolve();
   }
  }
  requestAnimationFrame(frame);
 });
}

async function _fcRunVerify(instId, q, a){
 const card=document.getElementById(instId);
 if(!card||!q||!Array.isArray(q.nodes))return;
 const token=(_fcRuns[instId]||0)+1;
 _fcRuns[instId]=token;
 const alive=()=>_fcRuns[instId]===token&&document.body.contains(card);

 const N={};q.nodes.forEach(n=>N[n.id]=n);
 const edges=q.edges||[];
 const outMap={};
 q.nodes.forEach(n=>outMap[n.id]=[]);
 edges.forEach((e,ei)=>{if(outMap[e.from])outMap[e.from].push({e,ei})});

 /* Reset card to neutral pre-scan state for clean replay */
 const pill=card.querySelector("[data-fc-pill]");
 if(pill){pill.className="fc-cnt is-checking";pill.textContent="Checking…"}
 card.querySelectorAll(".fc-orb-layer").forEach(l=>l.innerHTML="");
 card.querySelectorAll("[data-fc-trail]").forEach(el=>{
  el.classList.remove("is-scan","is-ok","is-bad");
  el.style.opacity="0";
  try{const L=el.getTotalLength()||20;el.style.strokeDasharray=`${L}`;el.style.strokeDashoffset=`${L}`}catch(_){}
 });
 card.querySelectorAll("[data-fc-head]").forEach(el=>el.classList.remove("is-scan","is-ok","is-bad"));
 card.querySelectorAll("[data-fc-node]").forEach(el=>{
  el.classList.remove("ok","bad","is-scan","is-visited","fc-shake");
  const rb=el.querySelector(".fc-res-badge");if(rb)rb.classList.remove("is-show","ok","bad");
  const tp=el.querySelector(".fc-tip");if(tp)tp.classList.remove("is-show");
  const inp=el.querySelector(".fcin");if(inp)inp.classList.remove("ok","bad");
 });

 const startNode=q.nodes.find(n=>n.shape==="terminator")||q.nodes[0];
 if(!startNode)return;

 const evalNode=async(nid, incomingEdgeIdxs)=>{
  if(!alive())return true;
  const n=N[nid];
  const el=card.querySelector(`[data-fc-node="${nid}"]`);
  const ask=fcAsk(n);
  if(!ask.length){
   if(el){el.classList.add("is-visited")}
   incomingEdgeIdxs.forEach(ei=>{
    const tr=card.querySelector(`[data-fc-trail="${ei}"]`);
    const hd=card.querySelector(`[data-fc-head="${ei}"]`);
    if(tr){tr.classList.remove("is-scan","is-bad");tr.classList.add("is-ok")}
    if(hd){hd.classList.remove("is-scan","is-bad");hd.classList.add("is-ok")}
   });
   await _fcWait(150);
   return true;
  }

  /* Behind-node scanning beat (orb is already hidden behind node) */
  if(el)el.classList.add("is-scan");
  await _fcWait(270);
  if(!alive())return false;

  const ok=ask.every(k=>fcOk(n,k,a));
  const stCls=ok?"is-ok":"is-bad";
  incomingEdgeIdxs.forEach(ei=>{
   const tr=card.querySelector(`[data-fc-trail="${ei}"]`);
   const hd=card.querySelector(`[data-fc-head="${ei}"]`);
   if(tr){tr.classList.remove("is-scan","is-ok","is-bad");tr.classList.add(stCls)}
   if(hd){hd.classList.remove("is-scan","is-ok","is-bad");hd.classList.add(stCls)}
  });
  if(el){
   el.classList.remove("is-scan");
   el.classList.add(ok?"ok":"bad");
   if(!ok){el.classList.remove("fc-shake");void el.offsetWidth;el.classList.add("fc-shake")}
   const inp=el.querySelector(".fcin");
   if(inp)inp.classList.add(fcOk(n,"text",a)?"ok":"bad");
   const rb=el.querySelector(".fc-res-badge");
   if(rb){rb.textContent=ok?"✓":"✗";rb.classList.add("is-show",ok?"ok":"bad")}
   const tp=el.querySelector(".fc-tip");
   if(tp&&!ok)tp.classList.add("is-show");
  }
  await _fcWait(ok?220:360);
  return ok;
 };

 const doneEdges=new Set();
 const visited=new Set([startNode.id]);
 const deferredExits=[];
 const sEl=card.querySelector(`[data-fc-node="${startNode.id}"]`);
 if(sEl)sEl.classList.add("is-visited");
 await _fcWait(140);

 let frontier=[startNode.id];
 let safety=0;
 while((frontier.length||deferredExits.length)&&safety++<30){
  if(!alive())return;
  let batch=[];
  if(frontier.length){
   for(const uid of frontier){
    const outs=(outMap[uid]||[]).filter(o=>!doneEdges.has(o.ei));
    if(!outs.length)continue;
    const nonTerm=outs.filter(o=>N[o.e.to]&&N[o.e.to].shape!=="terminator");
    const directTerm=outs.filter(o=>N[o.e.to]&&N[o.e.to].shape==="terminator");
    if(nonTerm.length&&directTerm.length){
     batch.push(...nonTerm);
     deferredExits.push(...directTerm);
    }else{
     batch.push(...outs);
    }
   }
  }
  if(!batch.length&&deferredExits.length){
   const nextEx=deferredExits.shift();
   if(!doneEdges.has(nextEx.ei))batch.push(nextEx);
  }
  if(!batch.length)break;

  batch.forEach(o=>doneEdges.add(o.ei));
  await Promise.all(batch.map(o=>{
   const pts=fcRoute(o.e,N);
   const orbPts=_fcMakeOrbPath(pts,N,o.e);
   const segTotal=pts.reduce((s,p,idx)=>idx?s+Math.hypot(p[0]-pts[idx-1][0],p[1]-pts[idx-1][1]):0,0);
   const dur=Math.max(300,Math.min(620,220+segTotal*5.5));
   return _fcAnimateEdge(card,o.ei,orbPts,dur,token,instId);
  }));
  if(!alive())return;

  /* Group arrived edges by target node so merged branches resolve cleanly once */
  const byTarget={};
  batch.forEach(o=>{
   const tid=o.e.to;
   if(!byTarget[tid])byTarget[tid]=[];
   byTarget[tid].push(o.ei);
  });

  const nextFrontier=[];
  await Promise.all(Object.keys(byTarget).map(async tid=>{
   const edgeIdxs=byTarget[tid];
   if(visited.has(tid)){
    /* Loop-back return arrow arrived behind an already-checked node */
    edgeIdxs.forEach(ei=>{
     const tr=card.querySelector(`[data-fc-trail="${ei}"]`);
     const hd=card.querySelector(`[data-fc-head="${ei}"]`);
     if(tr){tr.classList.remove("is-scan","is-bad");tr.classList.add("is-ok")}
     if(hd){hd.classList.remove("is-scan","is-bad");hd.classList.add("is-ok")}
    });
    return;
   }
   visited.add(tid);
   await evalNode(tid,edgeIdxs);
   nextFrontier.push(tid);
  }));
  frontier=nextFrontier;
 }

 if(!alive())return;
 /* Ensure any remaining untouched edges/nodes show final static status */
 const [got,tot]=flowScore(q,a);
 if(pill){
  const perfect=got===tot;
  pill.className="fc-cnt "+(perfect?"is-done":"is-bad");
  pill.textContent=perfect?`✓ Verified (${got}/${tot})`:`✗ ${got}/${tot} Correct`;
 }
}

document.addEventListener("click",e=>{
 const btn=e.target&&e.target.closest&&e.target.closest("[data-fc-replay]");
 if(!btn)return;
 const instId=btn.getAttribute("data-fc-replay");
 const rec=_fcStore[instId];
 if(rec)_fcRunVerify(instId,rec.q,rec.a);
});

function flowUI(q,a,ch,R){
 const H=fcHeight(q),N={};q.nodes.forEach(n=>N[n.id]=n);let num=0;
 const instId=`fc-card-${++_fcInstSeq}`;
 const animKey=ch?`${q.id||"fc"}:${JSON.stringify(a||{})}`:"";
 const isCalm=typeof calm==="function"&&calm();
 const shouldAnim=!!(ch&&R&&R.ui&&!isCalm&&R.ui._fcAnimDone!==animKey);
 if(!ch&&R&&R.ui)delete R.ui._fcAnimDone;
 if(shouldAnim)R.ui._fcAnimDone=animKey;

 const edges=(q.edges||[]).map((e,ei)=>{
  const pts=fcRoute(e,N);
  const g=_fcArrowGeom(pts);
  const targetN=N[e.to];
  const staticEdgeCls=(ch&&!shouldAnim)
   ? (targetN&&fcAsk(targetN).length?(fcAsk(targetN).every(k=>fcOk(targetN,k,a))?" is-ok":" is-bad"):" is-ok")
   : "";
  const trailStyle=(ch&&!shouldAnim)?"":" style=\"opacity:0\"";
  return `<g class="fc-edge" data-ei="${ei}">` +
   `<path d="${g.dTrim}" class="fep-base"/>` +
   `<path d="${g.dTrim}" class="fep-trail${staticEdgeCls}" data-fc-trail="${ei}"${trailStyle}/>` +
   `<path d="${g.headD}" class="fc-head${staticEdgeCls}" data-fc-head="${ei}"/>` +
   `${_fcEdgeLabel(e,pts)}` +
  `</g>`;
 }).join("");

 let totalSlots=0,filledSlots=0;
 const nodes=q.nodes.map(n=>{
  const[w,h]=fcSize(n),ask=fcAsk(n),aS=ask.includes("shape"),aT=ask.includes("text"),shp=aS?(a.shapes||{})[n.id]:n.shape;
  if(aS){totalSlots++;if(shp)filledSlots++}
  if(aT){totalSlots++;if(((a.text||{})[n.id]||"").trim())filledSlots++}
  const visShape=aS?(shp||"slot"):n.shape;
  const nodeOk=ask.length?ask.every(k=>fcOk(n,k,a)):true;
  let c=ask.length?" ask":"";
  if(aS)c+=" slot"+(shp?"":" empty");
  if(R&&R.ui&&R.ui.n===n.id)c+=" sel";
  if(shp&&aS&&R)c+=sxc(R,"n"+n.id);
  if(ch&&!shouldAnim&&ask.length)c+=nodeOk?" ok":" bad";
  const badge=ask.length?`<i class="fnb">${++num}</i>`:"";
  const resBadge=ask.length
   ? `<i class="fc-res-badge${ch&&!shouldAnim?(" is-show "+(nodeOk?"ok":"bad")):""}" aria-hidden="true">${ch&&!shouldAnim?(nodeOk?"✓":"✗"):""}</i>`
   : "";
  const hintTxt=ask.length?_fcCorrectionHint(n,a):"";
  const tipHtml=(ask.length&&hintTxt)
   ? `<span class="fc-tip${ch&&!shouldAnim&&!nodeOk?" is-show":""}">${esc(hintTxt)}</span>`
   : "";
  const inpCls=ch&&!shouldAnim?(fcOk(n,"text",a)?" ok":" bad"):"";
  const txt=aT
   ? `<input class="fcin${inpCls}" data-fc="${esc(n.id)}" value="${esc((a.text||{})[n.id]||"")}" placeholder="Type…" ${ch?"readonly":""} autocomplete="off" autocapitalize="off" aria-label="Text for shape ${num}">`
   : esc(n.text||"");
  const isDec=aS?(shp==="decision"):(n.shape==="decision");
  return `<div class="fn fc-s-${visShape}${c}" data-fc-node="${esc(n.id)}" style="left:${n.x-w/2}%;top:${(n.y-h/2)/H*100}%;width:${w}%;height:${h/H*100}%"><div class="fs"${aS&&!ch?` data-a="fcn:${esc(n.id)}"`:""}>${fcShape(shp||"process",w,h)}</div><div class="ft${isDec?" dc":""}">${txt}</div>${badge}${resBadge}${tipHtml}</div>`;
 }).join("");

 const anyShape=q.nodes.some(n=>fcAsk(n).includes("shape"));
 const pal=anyShape
  ? `<div class="fpal-box" data-fc-left="1"><div class="lbl fpal-lbl">FLOWCHART SHAPES</div><div class="fpal">${(q.shapes||Object.keys(FSHAPES)).map(s=>`<button type="button" class="fps fc-s-${s}" data-a="fcs:${s}">${fcShape(s,5.2,3,"fpi")}<span>${FSHAPES[s]}</span></button>`).join("")}</div></div>`
  : "";
 const note=anyShape
  ? "Tap a dashed slot, then pick the matching flowchart shape. Tap a placed shape to remove it."+(q.nodes.some(n=>fcAsk(n).includes("text"))?" Type the missing text into the boxes.":"")
  : "Type the missing condition or step inside each numbered box.";

 let hdrPill="";
 if(ch){
  const [got,tot]=flowScore(q,a);
  if(shouldAnim){
   hdrPill=`<button type="button" class="fc-cnt is-checking" data-fc-pill="1" data-fc-replay="${instId}" title="Tap to replay verification">Checking…</button>`;
  }else{
   const perfect=got===tot;
   hdrPill=`<button type="button" class="fc-cnt ${perfect?"is-done":"is-bad"}" data-fc-pill="1" data-fc-replay="${instId}" title="Tap to replay verification">${perfect?`✓ Verified (${got}/${tot})`:`✗ ${got}/${tot} Correct`}</button>`;
  }
  _fcStore[instId]={q,a};
  if(shouldAnim)setTimeout(()=>_fcRunVerify(instId,q,a),35);
 }else if(totalSlots){
  const allFilled=filledSlots>=totalSlots;
  hdrPill=`<span class="fc-cnt${allFilled?" is-done":""}">${filledSlots} / ${totalSlots} filled</span>`;
 }

 return `<div class="note" data-fc-left="1">${note}</div>` +
  `<div class="card fcb" id="${instId}">` +
   `<div class="fc-bar"><span class="fc-lbl">${_FC_ICO}<span>Flowchart</span></span>${hdrPill}</div>` +
   `<div class="fc-stage"><div class="fcw" style="aspect-ratio:100/${H}"><svg class="fce" viewBox="0 0 100 ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${edges}<g class="fc-orb-layer"></g></svg>${nodes}</div></div>` +
  `</div>` +
  `${pal}<div style="height:14px"></div>`;
}
