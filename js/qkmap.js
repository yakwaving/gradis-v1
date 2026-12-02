/* Gradis digital logic part 2: Karnaugh maps (2 to 5 variables), timing diagrams with flip-flops and counters, lesson beats. */
/* ====================== Karnaugh maps ====================== */
const KMC=["#4f7cff","#e5533d","#2bb5a0","#e0a100","#b36ae2","#1c2a5e","#ee7fbb","#6bb04a"];
const kmGray=b=>b===1?[0,1]:[0,1,3,2];
function kmGeo(n){const rb=n===2?1:n===3?1:2,cb=n===2?1:2;return{n,rb,cb,rows:1<<rb,cols:1<<cb,planes:n===5?2:1,rg:kmGray(rb),cg:kmGray(cb)}}
const kmM=(g,r,c,p)=>{const m=(g.rg[r]<<g.cb)|g.cg[c];return g.planes>1?(m<<1)|p:m};
const kmSpec=q=>q.type==="kmap"?q:(q.kmap||q);
const kmVars=s=>s.vars||["A","B","C","D","E"].slice(0,s.n||s.nv||kmN(s));
const kmN=s=>s.n||s.nv||(s.vars?s.vars.length:4);
const kmBits=(x,b)=>{let o="";for(let i=b-1;i>=0;i--)o+=(x>>i)&1;return o};
function kmQM(n,ones,dcs){let cur=new Map();ones.concat(dcs).forEach(x=>cur.set(x+"|0",{v:x,m:0}));const primes=[];
 while(cur.size){const arr=[...cur.values()],used=new Set(),next=new Map();
  for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){const a=arr[i],b=arr[j];if(a.m!==b.m)continue;const d=a.v^b.v;if(d&&!(d&(d-1))){const nv={v:a.v&~d,m:a.m|d};next.set(nv.v+"|"+nv.m,nv);used.add(i);used.add(j)}}
  arr.forEach((x,i)=>{if(!used.has(i))primes.push(x)});cur=next}
 return primes}
const kmCov=(imp,m)=>(m&~imp.m)===imp.v;
const kmPop=x=>{let c=0;while(x){c+=x&1;x>>=1}return c};
function kmMin(n,ones,dcs){if(!ones.length)return{cover:[],lits:0,pis:[]};const pis=kmQM(n,ones,dcs).filter(p=>ones.some(m=>kmCov(p,m))),lit=p=>n-kmPop(p.m);let cover=[],rest=ones.slice();
 ones.forEach(m=>{const c=pis.filter(p=>kmCov(p,m));if(c.length===1&&!cover.includes(c[0]))cover.push(c[0])});rest=rest.filter(m=>!cover.some(p=>kmCov(p,m)));
 let best=null;const rp=pis.filter(p=>!cover.includes(p));
 const go=(chosen,left)=>{if(best&&chosen.length>best.length)return;if(!left.length){const L=chosen.reduce((a,p)=>a+lit(p),0);if(!best||chosen.length<best.length||(chosen.length===best.length&&L<best.lits)){best=chosen.slice();best.lits=L}return}
  const m=left[0];rp.filter(p=>kmCov(p,m)).forEach(p=>go(chosen.concat([p]),left.filter(x=>!kmCov(p,x))))};
 if(rp.length>18){let left=rest.slice(),ch=[];while(left.length){const p=rp.slice().sort((a,b)=>left.filter(x=>kmCov(b,x)).length-left.filter(x=>kmCov(a,x)).length)[0];ch.push(p);left=left.filter(x=>!kmCov(p,x))}best=ch;best.lits=0}else go([],rest);
 const full=cover.concat(best||[]);return{cover:full,lits:full.reduce((a,p)=>a+lit(p),0),pis}}
function kmTerm(imp,n,vars){let t="";for(let j=0;j<n;j++){const bit=n-1-j;if((imp.m>>bit)&1)continue;t+=vars[j]+(((imp.v>>bit)&1)?"":"'")}return t||"1"}
const kmSop=(cover,n,vars)=>cover.length?cover.map(p=>kmTerm(p,n,vars)).join(" + "):"0";
function kmCube(S){if(!S.length)return null;const f=S[0];let mask=0;S.forEach(x=>mask|=x^f);const k=kmPop(mask);if(S.length!==(1<<k))return null;
 const set=new Set(S);let sub=mask;const all=[];for(let s=mask;;s=(s-1)&mask){all.push(f&~mask|s);if(!s)break}return all.every(x=>set.has(x))&&new Set(all).size===S.length?{v:f&~mask,m:mask}:null}
function kmInfo(s){if(s._km)return s._km;const n=kmN(s),ones=(s.minterms||[]).slice(),dcs=(s.dontcares||[]).slice(),mn=kmMin(n,ones,dcs);return s._km={n,ones,dcs,min:mn,sop:kmSop(mn.cover,n,kmVars(s))}}
const kmGroupOk=(s,S)=>{const I=kmInfo(s);if(!S.length)return false;if(!S.every(m=>I.ones.includes(m)||I.dcs.includes(m)))return false;return!!kmCube(S)};
/* a: {c:{m:"0"|"1"|"X"}} fill, {g:[[m..]..]} group, string expr */
function kmCardHtml(s,id,o){o=o||{};const n=kmN(s),g=kmGeo(n),V=kmVars(s),I=kmInfo(s),cs=44,ml=58,mt=36,pw=ml+g.cols*cs+8,ph=mt+g.rows*cs+8,H=ph*g.planes+(g.planes>1?10:0),a=o.a||{},mode=o.mode||"given";
 const val=m=>mode==="fill"?(a.c&&a.c[m]!==undefined?a.c[m]:""):(I.ones.includes(m)?"1":I.dcs.includes(m)?"X":"0");
 const groups=(o.groups!==undefined?o.groups:a.g)||[],cur=o.cur;let svg=`<svg class="gsvg kmsvg" viewBox="0 0 ${pw} ${H}" xmlns="http://www.w3.org/2000/svg" role="img">`;
 for(let p=0;p<g.planes;p++){const oy=p*(ph+10);
  const rv=V.slice(0,g.rb).join(""),cv=V.slice(g.rb,g.rb+g.cb).join(""),pv=g.planes>1?V[4]:"";
  svg+=`<text x="${ml-6}" y="${oy+mt-18}" class="kmvl" text-anchor="end">${esc(rv)}\\${esc(cv)}</text>${g.planes>1?`<text x="${pw-4}" y="${oy+12}" class="kmvl" text-anchor="end">${esc(pv)} = ${p}</text>`:""}`;
  for(let c=0;c<g.cols;c++)svg+=`<text x="${ml+c*cs+cs/2}" y="${oy+mt-6}" class="kmh" text-anchor="middle">${kmBits(g.cg[c],g.cb)}</text>`;
  for(let r=0;r<g.rows;r++){svg+=`<text x="${ml-8}" y="${oy+mt+r*cs+cs/2+4}" class="kmh" text-anchor="end">${kmBits(g.rg[r],g.rb)}</text>`;
   for(let c=0;c<g.cols;c++){const m=kmM(g,r,c,p),v=val(m),x=ml+c*cs,y=oy+mt+r*cs,uncovered=o.ch&&mode==="group"&&I.ones.includes(m)&&!groups.some(G=>G.includes(m)&&kmGroupOk(s,G));
    let fillc=o.mark&&o.mark[m]?" "+o.mark[m]:"";svg+=`<g class="kmc${fillc}${uncovered?" unc":""}"${o.tap?` data-km="${m}"`:""}><rect x="${x}" y="${y}" width="${cs}" height="${cs}" class="kmr"/>${s.showIdx===false?"":`<text x="${x+cs-4}" y="${y+11}" class="kmi" text-anchor="end">${m}</text>`}<text x="${x+cs/2}" y="${y+cs/2+7}" class="kmv${v==="1"?" one":v==="X"?" dc":""}" text-anchor="middle">${v}</text></g>`}}}
 groups.forEach((G,gi)=>{const col=KMC[gi%KMC.length],ok=o.ch?kmGroupOk(s,G):true;let cells="";G.forEach(m=>{for(let p=0;p<g.planes;p++)for(let r=0;r<g.rows;r++)for(let c=0;c<g.cols;c++)if(kmM(g,r,c,p)===m){const ins=3+gi*2.6;cells+=`<rect x="${ml+c*cs+ins}" y="${p*(ph+10)+mt+r*cs+ins}" width="${cs-2*ins}" height="${cs-2*ins}" rx="9" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="${cur===gi?3:2}" ${ok?"":'stroke-dasharray="4 3"'}/>`}});
  svg+=`<g class="kmg stx${o.reveal?" stp":""}" data-kgi="${gi}">${cells}</g>`});
 svg+="</svg>";
 const chips=groups.length&&(o.chips!==false)?`<div class="kmgl" id="kgl${id}">${groups.map((G,gi)=>{const cu=kmCube(G),ok=!o.ch||kmGroupOk(s,G),term=cu?kmTerm(cu,n,V):"";return`<span class="kmchip${cur===gi?" cur":""}${o.ch?(ok?" ok":" bad"):""}${o.reveal?" stp":""}" data-kgi="${gi}" style="--gc:${KMC[gi%KMC.length]}">${G.length?`<i></i>${cu?esc(term):"not a group"}`:"empty"}</span>`}).join("")}</div>`:"";
 return`<div class="card gcard kmcard" data-kid="${id}"><div class="kmw">${svg}</div>${chips}<div class="gro">${o.hint||""}</div></div>`}
function kmInit(q){const m=q.mode||"group";return m==="fill"?{c:{}}:m==="group"?{g:[[]]}:""}
function kmCells(s){const I=kmInfo(s);return Array.from({length:1<<I.n},(_,m)=>m)}
function kmScore(q,a){const I=kmInfo(q),m=q.mode||"group",n=I.n;
 if(m==="fill"){const cs=kmCells(q);return cs.filter(x=>{const e=I.ones.includes(x)?"1":I.dcs.includes(x)?"X":"0";return a&&a.c&&a.c[x]===e}).length/cs.length}
 if(m==="group"){const G=(a&&a.g||[]).filter(x=>x.length);if(!G.length)return 0;const good=G.filter(x=>kmGroupOk(q,x)),cov=I.ones.filter(x=>good.some(Gg=>Gg.includes(x))).length/(I.ones.length||1);return cov*(good.length/G.length)*Math.min(1,I.min.cover.length/G.length)}
 if(m==="expr"){const ast=bParse(a);if(!ast)return 0;const V=kmVars(q);for(const v of bVars(ast))if(!V.includes(v))return 0;for(let x=0;x<(1<<n);x++){if(I.dcs.includes(x))continue;if(bEv(ast,bEnv(V,x))!==(I.ones.includes(x)?1:0))return 0}return bLits(ast)<=I.min.lits?1:0.6}
 return 0}
function kmAnswered(q,a){const m=q.mode||"group";if(m==="fill")return!!a&&Object.keys(a.c).length>0;if(m==="group")return!!a&&a.g.some(x=>x.length);return!!a&&String(a).trim()!==""}
function kmShowC(q){const I=kmInfo(q),m=q.mode||"group";if(m==="fill")return"1s at "+I.ones.join(", ")+(I.dcs.length?"; X at "+I.dcs.join(", "):"");return"minimal: "+I.sop}
function kmShowA(q,a){const m=q.mode||"group";if(!a)return"No answer";if(m==="fill")return"1s at "+Object.keys(a.c).filter(k=>a.c[k]==="1").join(", ")+(Object.keys(a.c).some(k=>a.c[k]==="X")?"; X at "+Object.keys(a.c).filter(k=>a.c[k]==="X").join(", "):"");
 if(m==="group")return a.g.filter(x=>x.length).map(G=>{const cu=kmCube(G);return cu?kmTerm(cu,kmInfo(q).n,kmVars(q)):"["+G.join(",")+"]"}).join(" + ")||"No groups";const ast=bParse(a);return ast?bText(ast):String(a)}
function kmapUI(q,a,ch,R){const id="k"+(q.id||R.i),m=q.mode||"group",I=kmInfo(q),V=kmVars(q);KM.reg[id]=q;let h="";
 if(m==="fill"){const marks={};if(ch)kmCells(q).forEach(x=>{const e=I.ones.includes(x)?"1":I.dcs.includes(x)?"X":"0";marks[x]=a.c[x]===e?"okc":"badc"});
  h+=kmCardHtml(q,id,{mode:"fill",a,tap:!ch,ch,mark:marks,hint:ch?"Teal = right, red = wrong":(I.dcs.length?"Tap a cell: 1, then 0, then X":"Tap a cell to switch it between 1 and 0")});
  if(q.table)h+=`<div class="gro">${esc(q.table)}</div>`;return h}
 if(m==="group"){const cur=a.g.length-1;h+=kmCardHtml(q,id,{mode:"group",a,tap:!ch,ch,cur:ch?-1:cur,hint:ch?(kmScore(q,a)>=1?"All groups are valid and minimal":"Dashed outline = not a valid group; red ring = a 1 that is not covered"):"Tap the cells of one group, then NEW GROUP for the next"});
  if(!ch)h+=`<div class="kmbt"><button type="button" class="lcb" data-kb="new">NEW GROUP</button><button type="button" class="lcb" data-kb="undo">UNDO GROUP</button><button type="button" class="lcb" data-kb="clear">CLEAR ALL</button></div>`;
  if(ch&&kmScore(q,a)<1)h+=`<div class="gro">A minimal answer: ${esc(I.sop)}</div>`;return h}
 const ast=bParse(a),okq=ch&&kmScore(q,a)>=1;h+=kmCardHtml(q,id,{mode:"given",hint:"Read the map, then write the simplest expression."});
 h+=`<div class="card lcq"><label class="lcel">${esc(q.name||"Q")} =</label><input id="kex" class="lexp${ch?(okq?" ok":" bad"):""}" value="${esc(a||"")}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. A'B + CD" ${ch?"disabled":""}><div class="lcpv" id="kpv">${a?(ast?bHtml(ast):"<span class='lcer'>Cannot read this yet</span>"):"<span class='lcmt'>Your expression appears here</span>"}</div>
  ${ch?"":`<div class="lckeys">${["·","+","'","(",")","⌫"].map(k=>`<button type="button" class="lck" data-kk="${k}">${k}</button>`).join("")}${V.map(k=>`<button type="button" class="lck v" data-kk="${k}">${esc(k)}</button>`).join("")}</div>`}${ch&&!okq?`<div class="gro">Minimal: ${esc(I.sop)}</div>`:""}</div>`;return h}
const KM={reg:{}};
function kmapCheck(q){const s=kmSpec(q);const n=s.n||(s.vars?s.vars.length:0);if(![2,3,4,5].includes(n))return"kmap needs vars (2 to 5 names) or n";if(!Array.isArray(s.minterms))return"kmap needs minterms (list of numbers)";const max=1<<n;
 for(const x of(s.minterms||[]).concat(s.dontcares||[]))if(!Number.isInteger(x)||x<0||x>=max)return"minterm "+x+" is outside 0 to "+(max-1);
 for(const x of s.minterms)if((s.dontcares||[]).includes(x))return"minterm "+x+" is also a don't-care";if(q.type==="kmap"&&!["fill","group","expr"].includes(q.mode||"group"))return'kmap mode must be "fill", "group" or "expr"';
 if(q.type==="kmap"&&(q.mode==="group"||q.mode==="expr")&&!s.minterms.length)return"needs at least one minterm";return null}
function kmRedraw(){const R=S.run,q=curQ();if(!R||!q)return;const id="k"+(q.id||R.i),card=document.querySelector(`.kmcard[data-kid="${id}"]`);if(!card)return;const a=R.ans[R.i],m=q.mode||"group";
 const tmp=document.createElement("div");tmp.innerHTML=kmCardHtml(q,id,{mode:m,a,tap:true,cur:m==="group"?a.g.length-1:undefined,hint:card.querySelector(".gro")?card.querySelector(".gro").textContent:""});card.replaceWith(tmp.firstChild)}
document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest("[data-km]");const R=S.run;if(!c||!R||R.checked||S.scr!=="q")return;const q=curQ();if(!q||q.type!=="kmap")return;const a=R.ans[R.i],m=+c.dataset.km;
 if((q.mode||"group")==="fill"){const dc=kmInfo(q).dcs.length>0,cur=a.c[m];a.c[m]=cur===undefined?"1":cur==="1"?"0":cur==="0"&&dc?"X":"1";if(cur==="X"&&false)a.c[m]="1"}
 else if((q.mode||"group")==="group"){const G=a.g[a.g.length-1],i=G.indexOf(m);if(i>=0)G.splice(i,1);else G.push(m)}else return;kmRedraw();refreshBtn();e.preventDefault()});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-kb],[data-kk]");const R=S.run;if(!b||!R||R.checked)return;const q=curQ();if(!q||q.type!=="kmap")return;const a=R.ans[R.i];
 if(b.dataset.kb){if(b.dataset.kb==="new"){if(a.g[a.g.length-1].length)a.g.push([])}else if(b.dataset.kb==="undo"){a.g.pop();if(!a.g.length)a.g.push([])}else R.ans[R.i]={g:[[]]};kmRedraw();refreshBtn();return}
 if(b.dataset.kk!=null){const inp=document.getElementById("kex");if(!inp)return;const k=b.dataset.kk;let v=inp.value;v=k==="⌫"?v.slice(0,-1):v+k;inp.value=v;R.ans[R.i]=v;kmPv(v);refreshBtn();inp.focus()}});
const kmPv=v=>{const p=document.getElementById("kpv");if(!p)return;const ast=bParse(v);p.innerHTML=v?(ast?bHtml(ast):"<span class='lcer'>Cannot read this yet</span>"):"<span class='lcmt'>Your expression appears here</span>"};
document.addEventListener("input",e=>{if(e.target.id!=="kex")return;const R=S.run;if(!R)return;R.ans[R.i]=e.target.value;kmPv(e.target.value)});
/* ====================== timing diagrams ====================== */
const TMF={DFF:{ins:["D"]},TFF:{ins:["T"]},JKFF:{ins:["J","K"]},SRFF:{ins:["S","R"]},COUNTER:{ins:[]},SHIFT:{ins:["in"]}};
const tmEls=T=>T.element?[].concat(T.element):[];
const tmOutName=(e,k)=>{const o=e.out||"Q";return(e.type==="COUNTER"||e.type==="SHIFT")?o+k:o};
function tmSim(T){const N=T.slots,W={};(T.signals||[]).forEach(s=>W[s.name]=s.wave.split("").map(Number));const hold={};
 tmEls(T).forEach(e=>{const t=e.type;
  if(LCT.includes(t)){const o=e.out||"Q";W[o]=Array.from({length:N},(_,s)=>lcGate(t,e.in.map(n=>W[n][s])));return}
  const init=e.init!==undefined?e.init:0;
  if(t==="COUNTER"){const b=e.bits||3,mod=1<<b,v=[init];for(let s=1;s<N;s++){const en=e.en?W[e.en][s-1]:1;v.push(en?((v[s-1]+(e.dir==="down"?-1:1))%mod+mod)%mod:v[s-1])}for(let k=0;k<b;k++)W[tmOutName(e,k)]=v.map(x=>(x>>k)&1);return}
  if(t==="SHIFT"){const b=e.bits||3,Q=Array.from({length:b},()=>[0]);for(let s=1;s<N;s++)for(let k=0;k<b;k++)Q[k].push(k===0?W[e.in][s-1]:Q[k-1][s-1]);Q.forEach((w,k)=>W[tmOutName(e,k)]=w);return}
  const q=[init];for(let s=1;s<N;s++){const p=q[s-1];let n=p;
   if(t==="DFF")n=W[e.D][s-1];else if(t==="TFF")n=W[e.T][s-1]?1-p:p;else if(t==="JKFF"){const j=W[e.J][s-1],k=W[e.K][s-1];n=j&&k?1-p:j?1:k?0:p}else if(t==="SRFF"){const S2=W[e.S][s-1],r=W[e.R][s-1];n=S2&&!r?1:r&&!S2?0:p}q.push(n)}
  W[e.out||"Q"]=q});return W}
function tmOuts(T){const o=[];tmEls(T).forEach(e=>{if(e.type==="COUNTER"||e.type==="SHIFT")for(let k=0;k<(e.bits||3);k++)o.push(tmOutName(e,k));else o.push(e.out||"Q")});return o}
const tmSeq=T=>tmEls(T).some(e=>!LCT.includes(e.type));
/* o: vals {name:[null|0|1]}, show: names drawn ({} all), reveal, edit (names), tgt {name:[...]}, mark {name:[ok..]}, id */
function tmSvg(T,o){o=o||{};const N=T.slots,sw=N<=8?32:N<=12?24:18,ml=48,rh=36,W=ml+N*sw+8,sim=tmSim(T),hide=new Set(T.hide||[]),rows=[];
 if(T.clock!==false)rows.push({name:"CLK",clk:true});(T.signals||[]).forEach(s=>{if(!hide.has(s.name))rows.push({name:s.name,w:s.wave.split("").map(Number)})});
 const outs=T.outs||tmOuts(T);outs.forEach(n=>{if(o.edit&&o.edit.includes(n))rows.push({name:n,edit:true});else if(!hide.has(n)&&(o.showOuts!==false))rows.push({name:n,w:sim[n]})});
 const H=14+rows.length*rh+4;let s=`<svg class="gsvg tmsvg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img">`;
 for(let k=0;k<N;k++){s+=`<line x1="${ml+k*sw}" y1="12" x2="${ml+k*sw}" y2="${H-2}" class="tmg"/><text x="${ml+k*sw+sw/2}" y="9" class="tmn" text-anchor="middle">${k}</text>`}s+=`<line x1="${ml+N*sw}" y1="12" x2="${ml+N*sw}" y2="${H-2}" class="tmg"/>`;
 rows.forEach((r,i)=>{const top=14+i*rh,hi=top+8,lo=top+rh-10,mid=(hi+lo)/2;s+=`<text x="${ml-6}" y="${mid+4}" class="tml" text-anchor="end">${esc(r.name)}</text>`;
  if(r.clk){for(let k=0;k<N;k++){const x=ml+k*sw;s+=`<path class="tw clk stx${o.reveal?" stp":""}" data-sl="${k}" d="M${x} ${lo}V${hi}H${x+sw/2}V${lo}H${x+sw}"/>`}return}
  const w=r.edit?(o.vals&&o.vals[r.name]||[]):r.w,tg=o.tgt&&o.tgt[r.name],mk=o.mark&&o.mark[r.name];let prev=null;
  for(let k=0;k<N;k++){const v=w[k],x=ml+k*sw,y=v===1?hi:v===0?lo:mid,py=prev===null?y:prev;
   if(v===null||v===undefined){s+=`<line x1="${x+3}" y1="${mid}" x2="${x+sw-3}" y2="${mid}" class="tw unset stx${o.reveal?" stp":""}" data-sl="${k}"/>`;prev=null}
   else{s+=`<path class="tw stx${o.reveal?" stp":""}${mk&&mk[k]===false?" badw":mk&&mk[k]?" okw":""}" data-sl="${k}" d="M${x} ${py}${py!==y?"V"+y:""}H${x+sw}"/>`;prev=y}
   if(tg&&mk&&mk[k]===false)s+=`<path class="tw tgw" d="M${x} ${tg[k]===1?hi:lo}H${x+sw}"/>`}
  if(r.edit)for(let k=0;k<N;k++){const lock=k===0&&tmSeq(T)&&T.lock0!==false;s+=`<rect x="${ml+k*sw}" y="${top}" width="${sw}" height="${rh}" class="tmh${lock?" lock":""}" ${lock?"":`data-tm="${r.name}|${k}"`}/>`}});
 return s+"</svg>"}
const TM={reg:{}};
function tmCard(T,id,o){o=o||{};TM.reg[id]=T;return`<div class="card gcard tmcard" data-tid="${id}">${o.title?`<div class="sttl">${md(o.title)}</div>`:""}<div class="tmw">${tmSvg(T,Object.assign({},o,{id}))}</div>${o.hint?`<div class="gro">${o.hint}</div>`:""}</div>`}
function tmEdit(q){return(q.timing.outs||tmOuts(q.timing)).slice()}
function tmInit(q){const T=q.timing,sim=tmSim(T),a={};tmEdit(q).forEach(n=>{a[n]=Array.from({length:T.slots},(_,k)=>(k===0&&tmSeq(T)&&T.lock0!==false)?sim[n][0]:null)});return a}
function tmScore(q,a){const T=q.timing,sim=tmSim(T);let ok=0,n=0;tmEdit(q).forEach(nm=>{for(let k=0;k<T.slots;k++){if(k===0&&tmSeq(T)&&T.lock0!==false)continue;n++;if(a&&a[nm]&&a[nm][k]===sim[nm][k])ok++}});return n?ok/n:0}
function tmAnswered(q,a){const T=q.timing;return!!a&&tmEdit(q).every(nm=>a[nm].every(v=>v!==null))}
const tmWave=w=>w.map(v=>v===null?"–":v).join("");
function tmShowC(q){const sim=tmSim(q.timing);return tmEdit(q).map(n=>n+" = "+tmWave(sim[n])).join("; ")}
function tmShowA(q,a){return a?tmEdit(q).map(n=>n+" = "+tmWave(a[n])).join("; "):"No answer"}
function timingUI(q,a,ch,R){const T=q.timing,id="t"+(q.id||R.i),sim=tmSim(T),mark={},tgt={};
 if(ch)tmEdit(q).forEach(n=>{mark[n]=a[n].map((v,k)=>(k===0&&tmSeq(T)&&T.lock0!==false)?true:v===sim[n][k]);tgt[n]=sim[n]});
 const desc=tmEls(T).length?`<div class="note fix">${esc(q.instruction||tmDesc(T))}</div>`:"";
 return desc+tmCard(T,id,{edit:tmEdit(q),vals:a,mark:ch?mark:null,tgt:ch?tgt:null,hint:ch?"Teal dashed = the correct wave where yours differs":"Tap a slot to set it high or low"})}
function tmDesc(T){const e=tmEls(T)[0];if(!e)return"";const n={DFF:"D flip-flop",TFF:"T flip-flop",JKFF:"JK flip-flop",SRFF:"SR flip-flop",COUNTER:e.dir==="down"?(e.bits||3)+"-bit down counter":(e.bits||3)+"-bit up counter",SHIFT:(e.bits||3)+"-bit shift register"}[e.type]||e.type+" gate";
 return"Draw the output of the "+n+(LCT.includes(e.type)?".":". It changes at the start of each slot, using the inputs of the slot before.")}
function tmCheck(T){if(!T||typeof T!=="object")return"timing must be an object";if(!Number.isInteger(T.slots)||T.slots<2||T.slots>16)return"timing.slots must be 2 to 16";const names=new Set();
 for(const s of T.signals||[]){if(!s.name||typeof s.wave!=="string"||s.wave.length!==T.slots||/[^01]/.test(s.wave))return"signal "+s.name+" needs a wave of "+T.slots+" characters, each 0 or 1";names.add(s.name)}
 for(const e of tmEls(T)){const t=e.type;if(!LCT.includes(t)&&!TMF[t])return"unknown element "+t;
  if(LCT.includes(t)){for(const n of e.in||[])if(!names.has(n))return"unknown signal "+n;names.add(e.out||"Q");continue}
  for(const k of TMF[t].ins)if(!names.has(e[k]))return t+" needs "+k+" naming a signal";if(e.en&&!names.has(e.en))return"unknown enable signal "+e.en;
  if(t==="SRFF"){const S2=T.signals.find(s=>s.name===e.S).wave,r=T.signals.find(s=>s.name===e.R).wave;for(let k=0;k<T.slots;k++)if(S2[k]==="1"&&r[k]==="1")return"SRFF: S and R must not both be 1"}
  if(t==="COUNTER"||t==="SHIFT"){for(let k=0;k<(e.bits||3);k++)names.add(tmOutName(e,k))}else names.add(e.out||"Q")}
 for(const n of T.outs||[])if(!names.has(n))return"unknown output "+n;return null}
function timingCheck(q){const e=tmCheck(q.timing);if(e)return e;if(!tmEls(q.timing).length)return"timing question needs an element";return null}
document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest("[data-tm]");const R=S.run;if(!c||!R||R.checked||S.scr!=="q")return;const q=curQ();if(!q||q.type!=="timing")return;const[n,k]=c.dataset.tm.split("|"),a=R.ans[R.i],cur=a[n][+k];a[n][+k]=cur===null?1:cur===1?0:1;
 const card=c.closest(".tmcard");card.querySelector(".tmw").innerHTML=tmSvg(q.timing,{edit:tmEdit(q),vals:a});refreshBtn();e.preventDefault()});
/* ====================== figures on ordinary questions, option cards ====================== */
function lgFigure(q,R){let h="";if(q.type!=="circuit"&&q.circuit){const o=q.circuitOpts||{};h+=lcCard(q.circuit,"cf"+(q.id||R.i),{inputs:o.inputs,fixed:o.fixed,show:o.show,hide:o.hide,title:o.title,hint:o.hint})}
 if(q.type!=="timing"&&q.timing)h+=tmCard(q.timing,"tf"+(q.id||R.i),{title:q.timing.title,hint:""});
 if(q.type!=="kmap"&&q.kmap)h+=kmCardHtml(q.kmap,"kf"+(q.id||R.i),{mode:"given",hint:q.kmap.hint||""});return h}
/* ====================== lessons ====================== */
function lgFlowFig(f){let h="";if(f.circuit)h+=lcCard(f.circuit,"flc",{fixed:true,inputs:{},show:"all",readout:false,hint:"",title:f.circuit.title});
 if(f.timing)h+=tmCard(f.timing,"flt",{reveal:true,title:f.timing.title});
 if(f.kmap)h+=kmCardHtml(f.kmap,"flk",{mode:"given",groups:f.kmap.groups||[],reveal:true,hint:"",chips:true});return h}
function lgFlowSnap(prev,b,f){const p=prev||{set:{},chl:[],tn:0,kg:0};let set=p.set,chl=p.chl,tn=p.tn,kg=p.kg;
 if(b.set)set=Object.assign({},set,b.set);if(b.chl!==undefined)chl=[].concat(b.chl);if(b.tshow!==undefined)tn=b.tshow==="all"?99:b.tshow;if(b.kg!==undefined)kg=b.kg==="all"?99:b.kg;return{set,chl,tn,kg}}
async function lgFlowApply(s,animate,wait){const f=s.lfig||{set:{},chl:[],tn:0,kg:0};const c=document.querySelector('[data-lid="flc"]');
 if(c){const r=LC.reg.flc;if(r){const iv={};Object.keys(f.set).forEach(k=>iv[k]=f.set[k]);r.iv=iv;lcPaint("flc",lcEval(r.c,iv),animate);c.querySelectorAll(".lgt").forEach(x=>x.classList.remove("hlg"));f.chl.forEach(id=>{const g=c.querySelector(`[data-g="${id}"]`);if(g&&g.parentNode)g.parentNode.classList.add("hlg")})}}
 const t=document.querySelector('[data-tid="flt"]');if(t)t.querySelectorAll("[data-sl]").forEach(e=>e.classList.toggle("stp",+e.dataset.sl>=f.tn));
 const k=document.querySelector('[data-kid="flk"]');if(k)k.querySelectorAll("[data-kgi]").forEach(e=>e.classList.toggle("stp",+e.dataset.kgi>=f.kg));
 if(animate&&wait)await wait(c?(LC.lay.flc?(LC.lay.flc.maxL+1)*230+400:800):800)}
function lgFlowCheck(f){if(f.circuit){const e=lcCheck(f.circuit);if(e)return"flow.circuit: "+e}if(f.timing){const e=tmCheck(f.timing);if(e)return"flow.timing: "+e}if(f.kmap){const e=kmapCheck({type:"x",kmap:f.kmap});if(e)return"flow.kmap: "+e;for(const G of f.kmap.groups||[])if(!kmCube(G))return"flow.kmap group "+JSON.stringify(G)+" is not a valid group"}return null}
/* all new checks in one place */
function logicCheck(q){if(q.type==="circuit")return circuitCheck(q);if(q.type==="kmap")return kmapCheck(q);if(q.type==="timing")return timingCheck(q);
 if(q.circuit){const e=lcCheck(q.circuit);if(e)return e}if(q.timing){const e=tmCheck(q.timing);if(e)return e}if(q.kmap){const e=kmapCheck(q);if(e)return e}return null}
