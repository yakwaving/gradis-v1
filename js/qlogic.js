/* Gradis digital logic: Boolean expressions, logic-circuit figures and the "circuit" question (eval, truth, build, expr, fault).
   Karnaugh maps and timing diagrams are in js/qkmap.js. */
/* ---------- Boolean expressions ---------- */
const BW={AND:"*",OR:"+",XOR:"^",NAND:"nand",NOR:"nor",XNOR:"xnor",NOT:"!"};
function bTok(s){const t=[];s=String(s==null?"":s);let i=0;
 while(i<s.length){const c=s[i];
  if(/\s/.test(c)){i++;continue}
  if(c==="("||c===")"){t.push(c);i++;continue}
  if("+|∨".includes(c)){t.push("+");i++;continue}
  if("·.*&∧•×".includes(c)){t.push("*");i++;continue}
  if("'′’".includes(c)){t.push("'");i++;continue}
  if("!~¬".includes(c)){t.push("!");i++;continue}
  if(c==="^"||c==="⊕"){t.push("^");i++;continue}
  if(c==="0"||c==="1"){t.push({c:+c});i++;continue}
  if(/[A-Za-z]/.test(c)){const m=/^(XNOR|NAND|NOR|XOR|AND|OR|NOT)(?![A-Za-z])/i.exec(s.slice(i));
   if(m){t.push(BW[m[1].toUpperCase()]);i+=m[1].length;continue}
   t.push({v:c.toUpperCase()});i++;continue}
  return null}
 return t}
function bParse(s){const t=bTok(s);if(!t||!t.length)return null;let p=0;const peek=()=>t[p],next=()=>t[p++],sp=x=>x!==undefined&&(typeof x==="object"||x==="("||x==="!");
 const pOr=()=>{let a=pXor();for(;;){const x=peek();if(x==="+"){p++;a={t:"or",a,b:pXor()}}else if(x==="nor"){p++;a={t:"nor",a,b:pXor()}}else break}return a};
 const pXor=()=>{let a=pAnd();for(;;){const x=peek();if(x==="^"){p++;a={t:"xor",a,b:pAnd()}}else if(x==="xnor"){p++;a={t:"xnor",a,b:pAnd()}}else break}return a};
 const pAnd=()=>{let a=pUn();for(;;){const x=peek();if(x==="*"){p++;a={t:"and",a,b:pUn()}}else if(x==="nand"){p++;a={t:"nand",a,b:pUn()}}else if(sp(x)){a={t:"and",a,b:pUn()}}else break}return a};
 const pUn=()=>{if(peek()==="!"){p++;return{t:"not",a:pUn()}}let a=pPrim();while(peek()==="'"){p++;a={t:"not",a}}return a};
 const pPrim=()=>{const x=next();if(x===undefined)throw 0;if(x==="("){const a=pOr();if(next()!==")")throw 0;return a}if(typeof x==="object")return x.v?{t:"v",n:x.v}:{t:"c",v:x.c};throw 0};
 try{const a=pOr();return p===t.length?a:null}catch(_){return null}}
function bEv(n,e){switch(n.t){case"v":return e[n.n]?1:0;case"c":return n.v;case"not":return 1-bEv(n.a,e);case"and":return bEv(n.a,e)&bEv(n.b,e);case"or":return bEv(n.a,e)|bEv(n.b,e);case"xor":return bEv(n.a,e)^bEv(n.b,e);case"nand":return 1-(bEv(n.a,e)&bEv(n.b,e));case"nor":return 1-(bEv(n.a,e)|bEv(n.b,e));case"xnor":return 1-(bEv(n.a,e)^bEv(n.b,e))}return 0}
function bVars(n,o){o=o||new Set();if(n.t==="v")o.add(n.n);if(n.a)bVars(n.a,o);if(n.b)bVars(n.b,o);return o}
const bLits=n=>n.t==="v"?1:(n.a?bLits(n.a):0)+(n.b?bLits(n.b):0);
const bEnv=(vars,i)=>{const e={},n=vars.length;vars.forEach((v,j)=>e[v]=(i>>(n-1-j))&1);return e};
const bTruth=(f,vars)=>{const out=[];for(let i=0;i<(1<<vars.length);i++)out.push(f(bEnv(vars,i)));return out};
const bNorm=n=>n.t==="nand"?{t:"not",a:{t:"and",a:n.a,b:n.b}}:n.t==="nor"?{t:"not",a:{t:"or",a:n.a,b:n.b}}:n.t==="xnor"?{t:"not",a:{t:"xor",a:n.a,b:n.b}}:n;
const bPr={or:1,xor:2,and:3};
function bHtml(n,pp){n=bNorm(n);switch(n.t){case"v":return esc(n.n);case"c":return String(n.v);case"not":return`<span class="ov">${bHtml(n.a,0)}</span>`;
 default:{const a=bNorm(n.a),b=bNorm(n.b),pr=bPr[n.t],ch=x=>{x=bNorm(x);return bPr[x.t]&&bPr[x.t]<pr?"("+bHtml(x,0)+")":bHtml(x,pr)},simple=x=>x.t==="v"||(x.t==="not"&&x.a.t==="v");
  const op=n.t==="and"?(simple(a)&&simple(b)?"":"·"):n.t==="or"?" + ":" ⊕ ";return ch(a)+op+ch(b)}}}
function bText(n){n=bNorm(n);switch(n.t){case"v":return n.n;case"c":return String(n.v);case"not":return(n.a.t==="v"?n.a.n:"("+bText(n.a)+")")+"'";
 default:{const pr=bPr[n.t],ch=x=>{x=bNorm(x);return bPr[x.t]&&bPr[x.t]<pr?"("+bText(x)+")":bText(x)};return ch(n.a)+(n.t==="and"?"·":n.t==="or"?" + ":" ⊕ ")+ch(n.b)}}}
/* ---------- circuits ---------- */
const LCT=["AND","OR","NOT","NAND","NOR","XOR","XNOR","BUF"];
const lcGate=(t,v)=>{switch(t){case"AND":return v.every(x=>x)?1:0;case"OR":return v.some(x=>x)?1:0;case"NOT":return 1-v[0];case"BUF":return v[0];case"NAND":return v.every(x=>x)?0:1;case"NOR":return v.some(x=>x)?0:1;case"XOR":return v.reduce((a,b)=>a^b,0);case"XNOR":return 1-v.reduce((a,b)=>a^b,0)}return 0};
const LCB={HA:{ins:["A","B"],outs:["S","C"],f:v=>[v[0]^v[1],v[0]&v[1]]},FA:{ins:["A","B","Cin"],outs:["S","Cout"],f:v=>{const s=v[0]+v[1]+v[2];return[s&1,s>>1]}},
 MUX2:{ins:["D0","D1","S"],outs:["Y"],f:v=>[v[2]?v[1]:v[0]]},MUX4:{ins:["D0","D1","D2","D3","S1","S0"],outs:["Y"],f:v=>[v[(v[4]<<1)|v[5]]]},
 DEC24:{ins:["A1","A0"],outs:["Y0","Y1","Y2","Y3"],f:v=>[0,1,2,3].map(k=>k===((v[0]<<1)|v[1])?1:0)},SEG7:{ins:["a","b","c","d","e","f","g"],outs:[],f:()=>[]}};
const lcNames=c=>(c.inputs||[]).map(x=>typeof x==="string"?x:x.name);
const lcOuts=c=>{const o=c.outs||(c.out!=null?[].concat(c.out):[]);return o.map((x,i)=>typeof x==="string"?{ref:x,name:o.length>1?"Q"+i:"Q"}:{ref:x.ref,name:x.name||(o.length>1?"Q"+i:"Q")})};
const lcG=c=>{const m={};(c.gates||[]).forEach(g=>m[g.id]=g);return m};
function lcLevels(c){const L={},G=lcG(c);lcNames(c).forEach(n=>L[n]=0);const lv=g=>{if(L[g.id]!==undefined)return L[g.id];L[g.id]=0;let m=0;g.in.forEach(r=>{const id=r.split(".")[0];m=Math.max(m,G[id]?lv(G[id]):0)});return L[g.id]=m+1};(c.gates||[]).forEach(lv);return L}
/* all node values for the given input values; unknown slot gates (type "?") give undefined */
function lcEval(c,iv){const v={},G=lcG(c),L=lcLevels(c);lcNames(c).forEach(n=>v[n]=iv[n]?1:0);
 const gs=(c.gates||[]).slice().sort((a,b)=>L[a.id]-L[b.id]);
 gs.forEach(g=>{const ins=g.in.map(r=>v[r]);const blk=LCB[g.type];
  if(blk){if(ins.some(x=>x===undefined)){blk.outs.forEach(o=>v[g.id+"."+o]=undefined);return}const o=blk.f(ins);blk.outs.forEach((n,i)=>v[g.id+"."+n]=o[i])}
  else if(LCT.includes(g.type)){v[g.id]=ins.some(x=>x===undefined)?undefined:lcGate(g.type,ins)}else v[g.id]=undefined});return v}
function lcExpr(c,ref,G){G=G||lcG(c);if(lcNames(c).includes(ref))return{t:"v",n:ref.toUpperCase()};const g=G[ref];if(!g||!LCT.includes(g.type))return null;
 const a=g.in.map(r=>lcExpr(c,r,G));if(a.some(x=>!x))return null;const fold=t=>a.slice(1).reduce((x,y)=>({t,a:x,b:y}),a[0]);
 switch(g.type){case"AND":return fold("and");case"OR":return fold("or");case"XOR":return fold("xor");case"NAND":return{t:"not",a:fold("and")};case"NOR":return{t:"not",a:fold("or")};case"XNOR":return{t:"not",a:fold("xor")};case"NOT":return{t:"not",a:a[0]};case"BUF":return a[0]}return null}
const lcWith=(c,as)=>Object.assign({},c,{gates:(c.gates||[]).map(g=>g.type==="?"&&as&&as[g.id]?Object.assign({},g,{type:as[g.id]}):g)});
function lcCheck(c){if(!c||typeof c!=="object")return"circuit must be an object";const N=lcNames(c);if(!N.length)return"circuit needs inputs";if(new Set(N).size!==N.length)return"duplicate input names";
 const G=lcG(c),ids=new Set(N);for(const g of c.gates||[]){if(!g.id||ids.has(g.id))return"gate ids must be unique and not equal an input name";ids.add(g.id);
  if(g.type!=="?"&&!LCT.includes(g.type)&&!LCB[g.type])return"unknown gate type "+g.type;if(!Array.isArray(g.in)||!g.in.length)return"gate "+g.id+" needs in";
  const b=LCB[g.type];if(b&&g.in.length!==b.ins.length)return g.type+" needs "+b.ins.length+" inputs";if((g.type==="NOT"||g.type==="BUF")&&g.in.length!==1)return g.type+" needs 1 input";if(["AND","OR","NAND","NOR","XOR","XNOR"].includes(g.type)&&g.in.length<2)return g.type+" needs 2 or more inputs"}
 const refOk=r=>{const[id,o]=String(r).split(".");if(N.includes(id)&&o===undefined)return true;const g=G[id];if(!g)return false;const b=LCB[g.type];return b?b.outs.includes(o):o===undefined};
 for(const g of c.gates||[])for(const r of g.in)if(!refOk(r))return"gate "+g.id+" uses an unknown signal "+r;
 const seen={},cyc=id=>{if(seen[id]===1)return true;if(seen[id]===2)return false;seen[id]=1;const g=G[id];if(g)for(const r of g.in){const x=r.split(".")[0];if(G[x]&&cyc(x))return true}seen[id]=2;return false};for(const g of c.gates||[])if(cyc(g.id))return"the circuit has a loop";
 for(const o of lcOuts(c))if(!refOk(o.ref))return"unknown output "+o.ref;if(!lcOuts(c).length&&!(c.gates||[]).some(g=>g.type==="SEG7"))return"circuit needs out";return null}
/* ---------- layout and drawing ---------- */
function lcLayout(c){const L=lcLevels(c),G=c.gates||[],names=lcNames(c),maxL=Math.max(0,...G.map(g=>L[g.id])),pos={},pin={};
 const size=g=>{const b=LCB[g.type];if(b){const n=Math.max(b.ins.length,b.outs.length,2);return g.type==="SEG7"?{w:66,h:96,bub:0}:{w:66,h:Math.max(n,b.outs.length+1)*22+10,bub:0}}const nb=["NAND","NOR","XNOR","NOT","?"].includes(g.type);const n=g.in.length;return{w:g.type==="NOT"||g.type==="BUF"?36:44,h:Math.max(34,n*14+6),bub:nb?9:0}};
 const colX=l=>46+l*96,srcY=ref=>{const id=ref.split(".")[0];return pin[ref]?pin[ref].y:pos[id]?pos[id].y:0};
 names.forEach((n,i)=>{pos[n]={x:10,y:26+i*50,w:30,h:26,input:true};pin[n]={x:44,y:26+i*50}});
 for(let l=1;l<=maxL;l++){const gs=G.filter(g=>L[g.id]===l).map(g=>({g,sz:size(g),by:g.in.reduce((a,r)=>a+srcY(r),0)/g.in.length})).sort((a,b)=>a.by-b.by);let bottom=-1e9;
  gs.forEach(o=>{const y=Math.max(o.by,bottom+o.sz.h/2+10);bottom=y+o.sz.h/2;pos[o.g.id]={x:colX(l),y,w:o.sz.w,h:o.sz.h,bub:o.sz.bub,g:o.g};
   const b=LCB[o.g.type];if(b){b.outs.forEach((n,k)=>pin[o.g.id+"."+n]={x:colX(l)+o.sz.w,y:y-o.sz.h/2+(k+1)*o.sz.h/(b.outs.length+1)})}else pin[o.g.id]={x:colX(l)+o.sz.w+o.sz.bub,y}})}
 let top=1e9,bot=-1e9;Object.values(pos).forEach(p=>{top=Math.min(top,p.y-p.h/2);bot=Math.max(bot,p.y+p.h/2)});const dy=12-top;Object.values(pos).forEach(p=>p.y+=dy);Object.values(pin).forEach(p=>p.y+=dy);
 const outs=lcOuts(c),right=colX(maxL)+80,W=Math.max(right+66,210),H=bot+dy+14;return{L,pos,pin,maxL,W,H,outs,outX:W-52}}
const lcGid=(q,R)=>"c"+(q.id||R.i);
function lcShapePath(t,w,h){const h2=h/2;switch(t){case"AND":case"NAND":return`M0 ${-h2}H${w-h2*0.9}A${h2*0.9} ${h2} 0 0 1 ${w-h2*0.9} ${h2}H0Z`;
 case"OR":case"NOR":return`M0 ${-h2}Q${w*.5} ${-h2} ${w} 0Q${w*.5} ${h2} 0 ${h2}Q${w*.28} 0 0 ${-h2}Z`;
 case"XOR":case"XNOR":return`M6 ${-h2}Q${w*.55} ${-h2} ${w} 0Q${w*.55} ${h2} 6 ${h2}Q${w*.28+6} 0 6 ${-h2}Z`;
 case"NOT":case"BUF":return`M0 ${-h2}L${w} 0L0 ${h2}Z`}return`M0 ${-h2}H${w}V${h2}H0Z`}
const lcV=(v)=>v===1?"v1":v===0?"v0":"vu";
/* o: vals (node values to show), hide (refs to keep neutral), fixed, pick (gate id selectable), sel, mark {gate:ok|bad}, assign, id */
function lcSvg(c,o){o=o||{};const ly=lcLayout(c),vals=o.vals||{},hid=new Set(o.hide||[]),val=r=>hid.has(r)?undefined:vals[r];if(o.id)LC.lay[o.id]=ly;
 let w="",g="";const G=c.gates||[],cnt={};G.forEach(x=>x.in.forEach(r=>cnt[r]=(cnt[r]||0)+1));
 const wire=(r,tx,ty,key)=>{const s=ly.pin[r];if(!s)return"";const xm=Math.max(s.x+8,tx-12);return`<path class="lw ${lcV(val(r))}" data-n="${r}" d="M${s.x} ${s.y}H${xm}V${ty}H${tx}"/>`};
 G.forEach(x=>{const p=ly.pos[x.id],n=x.in.length,b=LCB[x.type];x.in.forEach((r,j)=>{const ty=p.y-p.h/2+(j+1)*p.h/(n+1);w+=wire(r,p.x,ty)})});
 Object.keys(cnt).forEach(r=>{if(cnt[r]>1&&ly.pin[r])g+=`<circle cx="${ly.pin[r].x+6}" cy="${ly.pin[r].y}" r="2.8" class="lj"/>`});
 lcNames(c).forEach((nm,i)=>{const p=ly.pos[nm],v=val(nm);g+=`<g class="lin${o.fixed?"":" tg"}" data-lin="${nm}"><rect x="${p.x-2}" y="${p.y-13}" width="46" height="26" rx="8" class="lib"/><text x="${p.x+7}" y="${p.y+5}" class="lil">${esc(nm)}</text><text x="${p.x+30}" y="${p.y+5}" class="liv ${lcV(v)}" data-iv="${nm}">${v===undefined?"":v}</text></g>`});
 G.forEach(x=>{const p=ly.pos[x.id],b=LCB[x.type],gv=b?undefined:val(x.id),cl=o.mark&&o.mark[x.id]?" "+o.mark[x.id]:"",sel=o.sel===x.id?" sel":"",pk=o.pick?` data-lg="${x.id}"`:"",sl=x.type==="?"?` data-ls="${x.id}"`:"";
  if(x.type==="SEG7"){const sv=x.in.map(r=>val(r)),seg=(k,pts)=>`<polygon points="${pts}" class="sg ${sv[k]===1?"on":""}" data-seg="${x.in[k]}|${k}"/>`;
   g+=`<g class="lgt${cl}"${pk} transform="translate(${p.x} ${p.y-p.h/2})"><rect width="${p.w}" height="${p.h}" rx="8" class="lgb blk"/>${seg(0,"20,14 46,14 42,19 24,19")}${seg(5,"17,17 22,22 22,40 17,45 14,40 14,22")}${seg(1,"49,17 52,22 52,40 49,45 44,40 44,22")}${seg(6,"20,48 46,48 42,43 24,43 20,48")}${seg(4,"17,51 22,56 22,74 17,79 14,74 14,56")}${seg(2,"49,51 52,56 52,74 49,79 44,74 44,56")}${seg(3,"20,82 46,82 42,77 24,77")}<text x="33" y="10" class="lbl" text-anchor="middle">7-SEG</text></g>`;return}
  if(b){g+=`<g class="lgt${cl}${sel}"${pk} transform="translate(${p.x} ${p.y-p.h/2})"><rect width="${p.w}" height="${p.h}" rx="8" class="lgb blk"/><text x="${p.w/2}" y="${p.h/2+4}" class="lbl" text-anchor="middle">${x.type}</text>`;
   b.ins.forEach((nm,j)=>g+=`<text x="4" y="${(j+1)*p.h/(b.ins.length+1)+3}" class="lpn">${nm}</text>`);b.outs.forEach((nm,j)=>{const ov=val(x.id+"."+nm);g+=`<text x="${p.w-4}" y="${(j+1)*p.h/(b.outs.length+1)+3}" class="lpn ${lcV(ov)}" text-anchor="end" data-bo="${x.id}.${nm}">${nm}</text>`});g+=`</g>`;return}
  const slot=x.type==="?",t=o.assign&&o.assign[x.id]||x.type;
  if(slot&&!(o.assign&&o.assign[x.id])){g+=`<g class="lgt slot${cl}${sel}"${sl} transform="translate(${p.x} ${p.y})"><rect x="0" y="${-p.h/2}" width="${p.w}" height="${p.h}" rx="9" class="lgs"/><text x="${p.w/2}" y="5" class="lbl" text-anchor="middle">?</text></g>`;return}
  const bub=["NAND","NOR","XNOR","NOT"].includes(t);
  g+=`<g class="lgt${cl}${sel}"${pk}${sl} transform="translate(${p.x} ${p.y})"><path d="${lcShapePath(t,p.w-(p.bub&&!bub?0:0),p.h)}" class="lgb${gv===1?" on":""}" data-g="${x.id}"/>${t==="XOR"||t==="XNOR"?`<path d="M0 ${-p.h/2}Q${p.w*.28} 0 0 ${p.h/2}" class="lgx"/>`:""}${bub?`<circle cx="${p.w+4.5}" cy="0" r="4.5" class="lgbb"/>`:""}<text x="${p.w*.42}" y="3" class="lgl" text-anchor="middle">${t==="NOT"||t==="BUF"?"":t}</text></g>`});
 ly.outs.forEach(ou=>{const s=ly.pin[ou.ref],v=val(ou.ref);if(!s)return;const x=ly.outX;w+=`<path class="lw ${lcV(v)}" data-n="${ou.ref}" d="M${s.x} ${s.y}H${x-11}"/>`;
  g+=`<g class="lout"><circle cx="${x}" cy="${s.y}" r="10" class="lamp${v===1?" on":""}" data-lamp="${ou.ref}"/><text x="${x}" y="${s.y+4}" class="lampv" text-anchor="middle" data-lv="${ou.ref}">${v===undefined?"?":v}</text><text x="${x+15}" y="${s.y+4}" class="lil">${esc(ou.name)}</text></g>`});
 return`<svg class="gsvg lcsvg" viewBox="0 0 ${ly.W} ${ly.H}" xmlns="http://www.w3.org/2000/svg" role="img">${w}${g}</svg>`}
const LC={reg:{},lay:{}};
function lcRead(c,vals){const o=lcOuts(c),G=lcG(c);return o.map(x=>{const e=lcExpr(c,x.ref,G);return`${esc(x.name)} = ${vals[x.ref]===undefined?"?":vals[x.ref]}${e?`  <span class="lex">${bHtml(e)}</span>`:""}`}).join("<br>")}
function lcCard(c,id,o){o=o||{};const iv={};lcNames(c).forEach(n=>iv[n]=(o.inputs&&o.inputs[n])?1:0);let vals=lcEval(c,iv);if(o.show==="inputs"){const v2={};lcNames(c).forEach(n=>v2[n]=vals[n]);vals=v2}
 LC.reg[id]={c,iv,fixed:!!o.fixed,hide:o.hide||[]};
 return`<div class="card gcard lccard" data-lid="${id}">${o.title?`<div class="sttl">${md(o.title)}</div>`:""}<div class="lcw">${lcSvg(c,Object.assign({},o,{vals,id,fixed:o.fixed}))}</div><div class="gro lcro" id="lro${id}">${o.hint!=null?o.hint:(o.fixed?"":"Tap an input to switch it")}</div>${o.readout!==false&&!o.fixed?`<div class="lcrd" id="lrd${id}">${lcRead(c,vals)}</div>`:""}</div>`}
/* repaint after an input change; the signal travels one column at a time */
function lcPaint(id,vals,animate){const r=LC.reg[id],card=document.querySelector(`.lccard[data-lid="${id}"]`);if(!r||!card)return;const L=lcLevels(r.c),hid=new Set(r.hide||[]),val=k=>hid.has(k)?undefined:vals[k],dl=k=>animate?((L[k.split(".")[0]]||0)*0.22)+"s":"0s";
 card.querySelectorAll("[data-n]").forEach(e=>{const k=e.dataset.n;e.style.transitionDelay=dl(k);e.setAttribute("class","lw "+lcV(val(k)))});
 card.querySelectorAll("[data-g]").forEach(e=>{const k=e.dataset.g;e.style.transitionDelay=dl(k);e.classList.toggle("on",val(k)===1)});
 card.querySelectorAll("[data-lamp]").forEach(e=>{const k=e.dataset.lamp;e.style.transitionDelay=dl(k);e.classList.toggle("on",val(k)===1)});
 card.querySelectorAll("[data-lv]").forEach(e=>{const v=val(e.dataset.lv);e.textContent=v===undefined?"?":v});
 card.querySelectorAll("[data-iv]").forEach(e=>{const v=val(e.dataset.iv);e.textContent=v===undefined?"":v;e.setAttribute("class","liv "+lcV(v))});
 card.querySelectorAll("[data-seg]").forEach(e=>{const[k]=e.dataset.seg.split("|");e.style.transitionDelay=dl(k);e.classList.toggle("on",val(k)===1)});
 card.querySelectorAll("[data-bo]").forEach(e=>{e.setAttribute("class","lpn "+lcV(val(e.dataset.bo)))});
 const rd=document.getElementById("lrd"+id);if(rd)rd.innerHTML=lcRead(r.c,vals)}
document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest("[data-lin]");if(!t||!t.classList.contains("tg"))return;const card=t.closest(".lccard"),id=card.dataset.lid,r=LC.reg[id];if(!r||r.fixed)return;const n=t.dataset.lin;r.iv[n]=r.iv[n]?0:1;lcPaint(id,lcEval(r.c,r.iv),true);e.preventDefault()});
/* ====================== the circuit question ====================== */
const lcMode=q=>q.mode||"eval";
function lcVars(q){return q.circuit?lcNames(q.circuit):(q.vars||[...bVars(bParse(q.expr)||{t:"c",v:0})].sort())}
function lcTruthFn(q){if(q.circuit){const c=q.circuit;return{vars:lcNames(c),f:(env,ref)=>lcEval(c,env)[ref]}}const ast=bParse(q.expr);return{vars:lcVars(q),f:(env)=>bEv(ast,env)}}
function lcCols(q){if(q.cols)return q.cols;return q.circuit?lcOuts(q.circuit).map(o=>o.ref):["expr"]}
function lcColName(q,ref){if(ref==="expr")return q.exprName||"Q";const o=q.circuit&&lcOuts(q.circuit).find(x=>x.ref===ref);return o?o.name:ref}
function lcTarget(q){const T=lcTruthFn(q),cols=lcCols(q),n=T.vars.length,rows=1<<n,out=[];for(let r=0;r<rows;r++){const env=bEnv(T.vars,r);out.push(cols.map(c=>T.f(env,c)))}return out}
function lcInit(q){const m=lcMode(q);if(m==="eval"||m==="truth"||m==="build")return{};if(m==="expr")return"";return null}
function lcScore(q,a){const m=lcMode(q);
 if(m==="eval"){const v=lcEval(q.circuit,q.inputs||{}),A=[].concat(q.ask);return A.filter(r=>a&&a[r]===v[r]).length/A.length}
 if(m==="truth"){const T=lcTarget(q);let ok=0,n=0;T.forEach((row,r)=>row.forEach((v,c)=>{n++;if(a&&a[r+"|"+c]===v)ok++}));return n?ok/n:0}
 if(m==="build"){const c=q.circuit,sol=lcWith(c,q.solution),st=lcWith(c,a||{}),N=lcNames(c),rows=1<<N.length,outs=lcOuts(c);if((c.gates||[]).some(g=>g.type==="?"&&!(a&&a[g.id])))return 0;let same=0;
  for(let r=0;r<rows;r++){const env=bEnv(N,r),A=lcEval(sol,env),B=lcEval(st,env);if(outs.every(o=>A[o.ref]===B[o.ref]))same++}
  if(same===rows&&(!q.exact||(c.gates||[]).every(g=>g.type!=="?"||(a[g.id]===q.solution[g.id]))))return 1;
  const slots=(c.gates||[]).filter(g=>g.type==="?");return Math.min(0.5,0.5*same/rows)*(q.exact?0:1)+(q.exact?slots.filter(g=>a[g.id]===q.solution[g.id]).length/slots.length*0.5:0)}
 if(m==="expr"){const ast=bParse(a);if(!ast)return 0;const N=lcNames(q.circuit),vs=bVars(ast);for(const v of vs)if(!N.includes(v))return 0;const ref=q.ref||lcOuts(q.circuit)[0].ref;
  for(let r=0;r<(1<<N.length);r++){const env=bEnv(N,r);if(bEv(ast,env)!==lcEval(q.circuit,env)[ref])return 0}
  return q.maxLits&&bLits(ast)>q.maxLits?0.5:1}
 if(m==="fault")return a&&a===q.fault?1:0;return 0}
function lcAnswered(q,a){const m=lcMode(q);if(m==="eval"){const A=[].concat(q.ask);return!!a&&A.every(r=>a[r]!==undefined)}if(m==="truth"){const T=lcTarget(q);return!!a&&T.every((row,r)=>row.every((_,c)=>a[r+"|"+c]!==undefined))}
 if(m==="build"){return!!a&&(q.circuit.gates||[]).filter(g=>g.type==="?").every(g=>a[g.id])}if(m==="expr")return!!a&&String(a).trim()!=="";return!!a}
function lcShowC(q){const m=lcMode(q);if(m==="eval"){const v=lcEval(q.circuit,q.inputs||{});return[].concat(q.ask).map(r=>r+" = "+v[r]).join(", ")}
 if(m==="truth")return lcTarget(q).map((row,r)=>row.join("")).join(" | ");if(m==="build")return Object.keys(q.solution).map(k=>k+" = "+q.solution[k]).join(", ");
 if(m==="expr"){return q.answerText||bText(lcExpr(q.circuit,q.ref||lcOuts(q.circuit)[0].ref))}return"gate "+q.fault}
function lcShowA(q,a){const m=lcMode(q);if(!a)return"No answer";if(m==="eval")return[].concat(q.ask).map(r=>r+" = "+(a[r]===undefined?"—":a[r])).join(", ");
 if(m==="truth"){const T=lcTarget(q);return T.map((row,r)=>row.map((_,c)=>a[r+"|"+c]===undefined?"–":a[r+"|"+c]).join("")).join(" | ")}if(m==="build")return(q.circuit.gates||[]).filter(g=>g.type==="?").map(g=>g.id+" = "+(a[g.id]||"—")).join(", ");
 if(m==="expr"){const ast=bParse(a);return ast?bText(ast):String(a)}return"gate "+a}
function circuitUI(q,a,ch,R){const m=lcMode(q),id=lcGid(q,R);let h="";const c=q.circuit;
 if(m==="eval"){const A=[].concat(q.ask),v=lcEval(c,q.inputs||{}),res=ch;
  h+=lcCard(c,id,{fixed:true,inputs:q.inputs,show:ch?"all":"inputs",hint:ch?"All the signals are shown":"The inputs are set. Work out the signals.",hide:[]});
  h+=`<div class="card lcq">${A.map(r=>{const cur=a[r],ok=ch&&cur===v[r];return`<div class="lcqr"><b>${esc((lcOuts(c).find(o=>o.ref===r)||{name:r}).name)}</b>${[0,1].map(x=>`<button type="button" class="lcb${cur===x?" on":""}${ch&&cur===x?(ok?" ok":" bad"):""}" data-lq="${r}|${x}" ${ch?"disabled":""}>${x}</button>`).join("")}${ch&&!ok?`<span class="lcfx">${v[r]}</span>`:""}</div>`}).join("")}</div>`;return h}
 if(m==="truth"){const T=lcTarget(q),V=lcVars(q),cols=lcCols(q);
  if(c)h+=lcCard(c,id,{fixed:false,hint:"Tap an input to try a row",readout:false});
  else h+=`<div class="card lcq"><div class="lcex">${esc(q.exprName||"Q")} = ${bHtml(bParse(q.expr))}</div></div>`;
  h+=`<div class="card lcq"><div class="gridw tbw"><table class="lctt"><thead><tr>${V.map(x=>`<th>${esc(x)}</th>`).join("")}${cols.map(x=>`<th class="o">${esc(lcColName(q,x))}</th>`).join("")}</tr></thead><tbody>`+
   T.map((row,r)=>`<tr>${V.map((_,j)=>`<td>${(r>>(V.length-1-j))&1}</td>`).join("")}${row.map((v,j)=>{const cur=a[r+"|"+j],ok=ch&&cur===v;return`<td class="o"><button type="button" class="lct${ch?(ok?" ok":" bad"):""}" data-lt="${r}|${j}" ${ch?"disabled":""}>${cur===undefined?"":cur}</button>${ch&&!ok?`<i class="lcfx">${v}</i>`:""}</td>`}).join("")}</tr>`).join("")+`</tbody></table></div></div>`;return h}
 if(m==="build"){const sel=R.ui.lcs,bank=q.bank||["AND","OR","NOT","NAND","NOR","XOR"],full=(c.gates||[]).filter(g=>g.type==="?").every(g=>a[g.id]);let vals=null;
  const sol=lcWith(c,q.solution);const mark={};if(ch)(c.gates||[]).forEach(g=>{if(g.type==="?")mark[g.id]=a[g.id]===q.solution[g.id]?"okg":"badg"});
  h+=`<div class="card gcard lccard" data-lid="${id}"><div class="lcw">${lcSvg(c,{id,vals:full?lcEval(lcWith(c,a),q.inputs||{}):{},assign:a,sel,mark,fixed:true})}</div><div class="gro lcro">${ch?"Teal = correct gate, red = wrong gate":"Tap a ? box, then pick the gate"}</div></div>`;LC.reg[id]={c,iv:{},fixed:true,hide:[]};
  h+=`<div class="card lcq lcbank">${bank.map(t=>`<button type="button" class="lcb gt" data-lb="${t}" ${ch?"disabled":""}>${t}</button>`).join("")}</div>`;
  if(ch&&!lcShowEq(q,a))h+=`<div class="gro">Correct gates: ${esc(lcShowC(q))}</div>`;return h}
 if(m==="expr"){const ast=bParse(a),bad=a&&!ast;
  h+=lcCard(c,id,{fixed:false,hint:"Tap an input to try it",readout:false});
  const okq=ch&&lcScore(q,a)>=1;
  h+=`<div class="card lcq"><label class="lcel">${esc(lcOuts(c)[0].name)} =</label><input id="lex" class="lexp${ch?(okq?" ok":" bad"):""}" value="${esc(a||"")}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. A·B + C'" ${ch?"disabled":""}>
   <div class="lcpv" id="lpv">${a?(ast?bHtml(ast):"<span class='lcer'>Cannot read this yet</span>"):"<span class='lcmt'>Your expression appears here</span>"}</div>
   ${ch?"":`<div class="lckeys">${["·","+","'","⊕","(",")","⌫"].map(k=>`<button type="button" class="lck" data-lk="${k}">${k}</button>`).join("")}${lcNames(c).map(k=>`<button type="button" class="lck v" data-lk="${k}">${esc(k)}</button>`).join("")}</div>`}
   ${ch&&!okq?`<div class="gro">One answer: ${esc(lcShowC(q))}</div>`:""}</div>`;return h}
 if(m==="fault"){h+=lcCard(c,id,{fixed:false,pick:true,sel:a,hint:ch?"The faulty gate is marked":"Tap the faulty gate",readout:false,mark:ch?{[q.fault]:"okg",...(a&&a!==q.fault?{[a]:"badg"}:{})}:null});return h}return h}
const lcShowEq=(q,a)=>lcScore(q,a)>=1;
function circuitCheck(q){const e=lcCheckQ(q);return e}
function lcCheckQ(q){const m=lcMode(q);if(!["eval","truth","build","expr","fault"].includes(m))return'circuit mode must be "eval", "truth", "build", "expr" or "fault"';
 if(m==="truth"&&!q.circuit&&!q.expr)return"truth needs a circuit or an expr";if(m!=="truth"||q.circuit){const e=lcCheck(q.circuit);if(e)return e}
 if(m==="truth"&&q.expr){if(!bParse(q.expr))return"cannot read expr "+q.expr;if((q.vars||[...bVars(bParse(q.expr))]).length>5)return"at most 5 variables"}
 if(m==="truth"&&lcVars(q).length>4)return"truth tables allow at most 4 inputs";
 if(m==="eval"){if(!q.inputs||!q.ask)return"eval needs inputs ({A:1,...}) and ask (signals to find)";const v=lcEval(q.circuit,q.inputs);for(const r of[].concat(q.ask))if(v[r]===undefined)return"ask has an unknown signal "+r}
 if(m==="build"){const slots=(q.circuit.gates||[]).filter(g=>g.type==="?");if(!slots.length)return'build needs gates with type "?"';if(!q.solution)return"build needs solution {gateId:type}";for(const g of slots)if(!LCT.includes(q.solution[g.id]))return"solution for "+g.id+" must be a gate type"}
 if(m==="expr"&&!lcOuts(q.circuit).length)return"expr needs an output";if(m==="expr"&&!lcExpr(q.circuit,q.ref||lcOuts(q.circuit)[0].ref)&&!q.answerText)return"this circuit has blocks; give answerText";
 if(m==="fault"&&!lcG(q.circuit)[q.fault])return"fault must be a gate id";return null}
/* ---------- events ---------- */
function lcSet(f){const R=S.run;if(!R)return;f(R,R.ans[R.i]);}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-lq],[data-lt],[data-lb],[data-lk]");if(!b||!S.run||S.run.checked)return;const R=S.run,q=curQ();if(!q)return;
 if(b.dataset.lq!=null){const[r,x]=b.dataset.lq.split("|");R.ans[R.i][r]=+x;renderQ();return}
 if(b.dataset.lt!=null){const a=R.ans[R.i],k=b.dataset.lt,c=a[k];a[k]=c===undefined?1:c===1?0:1;b.textContent=a[k];refreshBtn();return}
 if(b.dataset.lb!=null){const s=R.ui.lcs;if(!s){toast("TAP A ? BOX FIRST");return}R.ans[R.i][s]=b.dataset.lb;R.ui.lcs=null;renderQ();return}
 if(b.dataset.lk!=null){const inp=document.getElementById("lex");if(!inp)return;let v=inp.value;const k=b.dataset.lk;if(k==="⌫")v=v.slice(0,-1);else v+=k;inp.value=v;R.ans[R.i]=v;lcPv(v);refreshBtn();inp.focus()}});
document.addEventListener("pointerdown",e=>{const sl=e.target.closest&&e.target.closest("[data-ls]");const R=S.run;if(sl&&R&&!R.checked&&S.scr==="q"){const q=curQ();if(q&&q.type==="circuit"&&lcMode(q)==="build"){R.ui.lcs=sl.dataset.ls;renderQ();e.preventDefault();return}}
 const gt=e.target.closest&&e.target.closest("[data-lg]");if(gt&&R&&!R.checked&&S.scr==="q"){const q=curQ();if(q&&q.type==="circuit"&&lcMode(q)==="fault"){R.ans[R.i]=gt.dataset.lg;renderQ();e.preventDefault()}}});
function lcPv(v){const p=document.getElementById("lpv");if(!p)return;const ast=bParse(v);p.innerHTML=v?(ast?bHtml(ast):"<span class='lcer'>Cannot read this yet</span>"):"<span class='lcmt'>Your expression appears here</span>"}
document.addEventListener("input",e=>{if(e.target.id!=="lex")return;const R=S.run;if(!R)return;R.ans[R.i]=e.target.value;lcPv(e.target.value)});
