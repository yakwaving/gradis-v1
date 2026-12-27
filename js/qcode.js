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

/* ---------- flowchart ---------- */
function fcShape(shape,w,h,cls){const W=w*10,H=h*10,s=4,k=W*.12;
 const sh={terminator:`<rect x="${s}" y="${s}" width="${W-2*s}" height="${H-2*s}" rx="${(H-2*s)/2}"/>`,process:`<rect x="${s}" y="${s}" width="${W-2*s}" height="${H-2*s}" rx="10"/>`,
  decision:`<polygon points="${W/2},${s} ${W-s},${H/2} ${W/2},${H-s} ${s},${H/2}"/>`,io:`<polygon points="${k+s},${s} ${W-s},${s} ${W-k},${H-s} ${s},${H-s}"/>`}[shape];
 return `<svg viewBox="0 0 ${W} ${H}" class="${cls||""}" aria-hidden="true">${sh}</svg>`}
function fcAnchor(n,s){const[w,h]=fcSize(n);return s==="b"?[n.x,n.y+h/2]:s==="t"?[n.x,n.y-h/2]:s==="r"?[n.x+w/2,n.y]:[n.x-w/2,n.y]}
function fcSide(n,p){const[w,h]=fcSize(n),dx=p[0]-n.x,dy=p[1]-n.y;return Math.abs(dy)/h>=Math.abs(dx)/w?(dy>0?"b":"t"):(dx>0?"r":"l")}
function fcRoute(e,N){const A=N[e.from],B=N[e.to];
 if(e.via&&e.via.length){const f=e.via[0],l=e.via[e.via.length-1];return[fcAnchor(A,fcSide(A,f)),...e.via,fcAnchor(B,fcSide(B,l))]}
 const sa=fcSide(A,[B.x,B.y]),sb={b:"t",t:"b",r:"l",l:"r"}[sa],p=fcAnchor(A,sa),r=fcAnchor(B,sb);
 if(sa==="b"||sa==="t"){if(Math.abs(p[0]-r[0])<.5)return[p,r];const m=(p[1]+r[1])/2;return[p,[p[0],m],[r[0],m],r]}
 if(Math.abs(p[1]-r[1])<.5)return[p,r];const m=(p[0]+r[0])/2;return[p,[m,p[1]],[m,r[1]],r]}
function flowUI(q,a,ch,R){
 const H=fcHeight(q),N={};q.nodes.forEach(n=>N[n.id]=n);let num=0;
 const edges=(q.edges||[]).map(e=>{const pts=fcRoute(e,N),d=pts.map(p=>p.map(v=>Math.round(v*10)/10).join(",")).join(" ");
  const[p0,p1]=pts,down=Math.abs(p1[1]-p0[1])>=Math.abs(p1[0]-p0[0]);
  const lb=e.label?(down?`<text x="${p0[0]+1.6}" y="${p0[1]+4.6}" class="fel">${esc(e.label)}</text>`:`<text x="${(p0[0]+p1[0])/2}" y="${p0[1]-1.8}" class="fel" text-anchor="middle">${esc(e.label)}</text>`):"";
  return `<polyline points="${d}" class="fep" marker-end="url(#fca)"/>${lb}`}).join("");
 const nodes=q.nodes.map(n=>{
  const[w,h]=fcSize(n),ask=fcAsk(n),aS=ask.includes("shape"),aT=ask.includes("text"),shp=aS?(a.shapes||{})[n.id]:n.shape;
  let c=ask.length?" ask":"";if(aS)c+=" slot"+(shp?"":" empty");if(R.ui.n===n.id)c+=" sel";if(shp&&aS)c+=sxc(R,"n"+n.id);
  if(ch&&ask.length)c+=ask.every(k=>fcOk(n,k,a))?" ok":" bad";
  const badge=ask.length?`<i class="fnb">${++num}</i>`:"";
  const txt=aT?`<input class="fcin${ch?(fcOk(n,"text",a)?" ok":" bad"):""}" data-fc="${esc(n.id)}" value="${esc((a.text||{})[n.id]||"")}" ${ch?"readonly":""} autocomplete="off" autocapitalize="off" aria-label="Text for shape ${num}">`:esc(n.text||"");
  return `<div class="fn ${n.shape}${c}" style="left:${n.x-w/2}%;top:${(n.y-h/2)/H*100}%;width:${w}%;height:${h/H*100}%"><div class="fs"${aS&&!ch?` data-a="fcn:${esc(n.id)}"`:""}>${fcShape(shp||"process",w,h)}</div><div class="ft${n.shape==="decision"?" dc":""}">${txt}</div>${badge}</div>`}).join("");
 const anyShape=q.nodes.some(n=>fcAsk(n).includes("shape"));
 const pal=anyShape?`<div class="fpal-box" data-fc-left="1"><div class="lbl fpal-lbl">FLOWCHART SHAPES</div><div class="fpal">${(q.shapes||Object.keys(FSHAPES)).map(s=>`<button class="fps" data-a="fcs:${s}">${fcShape(s,5.2,3,"fpi")}<span>${FSHAPES[s]}</span></button>`).join("")}</div></div>`:"";
 const note=anyShape?"Tap a dashed slot, then the shape that belongs there. Tap a placed shape to remove it."+(q.nodes.some(n=>fcAsk(n).includes("text"))?" Type the missing text into the boxes.":""):"Type the missing text into the boxes.";
 return `<div class="note" data-fc-left="1">${note}</div><div class="card fcb"><div class="fcw" style="aspect-ratio:100/${H}"><svg class="fce" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="fca" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1c2a5e"/></marker></defs>${edges}</svg>${nodes}</div></div>${pal}`
 +`<div style="height:14px"></div>`}
