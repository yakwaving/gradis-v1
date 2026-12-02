/* Gradis networking engine: bit strips, IPv4/IPv6 addressing and subnetting, packet path and routing table questions, encapsulation figure, converter, lesson beats. */
/* ---------- address maths ---------- */
const nwIp=s=>{const m=String(s==null?"":s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);if(!m)return null;const o=m.slice(1).map(Number);if(o.some(x=>x>255))return null;return((o[0]<<24)|(o[1]<<16)|(o[2]<<8)|o[3])>>>0};
const nwDot=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join(".");
const nwMask=p=>p<=0?0:p>=32?0xFFFFFFFF:((0xFFFFFFFF<<(32-p))>>>0);
const nwBin=(n,b)=>{let s="";for(let i=b-1;i>=0;i--)s+=Math.floor(n/Math.pow(2,i))%2;return s};
const nwBitsDot=s=>{const o=[];for(let i=0;i<s.length;i+=8)o.push(parseInt(s.slice(i,i+8),2));return o.join(".")};
const nwDotBits=d=>{const n=nwIp(d);return n==null?null:nwBin(n,32)};
const nwInt=s=>{const t=String(s==null?"":s).replace(/[^0-9]/g,"");return t===""?NaN:parseInt(t,10)};
const nwPfx=s=>{const m=String(s==null?"":s).trim().match(/^\/?(\d{1,2})$/);return m?+m[1]:NaN};
function nwSub(q){const mode=q.mode||"calc";let p=q.prefix,base=nwIp(q.ip)>>>0,ip=base;
 if(mode==="split"){const k=Math.ceil(Math.log2(q.subnets));const p2=q.prefix+k;const size=Math.pow(2,32-p2);const net0=(base&nwMask(q.prefix))>>>0;const net=(net0+(q.which-1)*size)>>>0;p=p2;base=net;ip=net}
 const m=nwMask(p),net=(ip&m)>>>0,bc=(net|(~m>>>0))>>>0;const hosts=p>=31?(p===31?2:1):Math.pow(2,32-p)-2;
 return{p,m,net,bc,first:p>=31?net:net+1,last:p>=31?bc:bc-1,hosts,wild:(~m>>>0)}}
const NW_F={network:["Network address","d"],broadcast:["Broadcast address","d"],first:["First usable host","d"],last:["Last usable host","d"],hosts:["Usable hosts","n"],mask:["Subnet mask","m"],wildcard:["Wildcard mask","d"],prefix:["Prefix length","p"]};
function nwExp(I,f){switch(f){case"network":return I.net;case"broadcast":return I.bc;case"first":return I.first;case"last":return I.last;case"hosts":return I.hosts;case"mask":return I.m;case"wildcard":return I.wild;case"prefix":return I.p}}
function nwFOk(I,f,v){const k=NW_F[f][1],e=nwExp(I,f);if(k==="d")return nwIp(v)===e;if(k==="n")return nwInt(v)===e;if(k==="p")return nwPfx(v)===e;return nwIp(v)===e||nwPfx(v)===I.p}
function nwFShow(I,f){const e=nwExp(I,f);return NW_F[f][1]==="d"||f==="mask"?nwDot(e)+(f==="mask"?" (/"+I.p+")":""):String(e)}
/* IPv6 */
function nwV6(s){s=String(s==null?"":s).trim().toLowerCase().replace(/\/\d+$/,"");if(!/^[0-9a-f:]+$/.test(s)||/:::/.test(s))return null;const dc=s.split("::");if(dc.length>2)return null;
 const part=x=>x===""?[]:x.split(":");const a=part(dc[0]),b=dc.length===2?part(dc[1]):[];if(dc.length===1&&a.length!==8)return null;if(dc.length===2&&a.length+b.length>7)return null;
 const g=dc.length===2?a.concat(Array(8-a.length-b.length).fill("0"),b):a;if(g.some(x=>!/^[0-9a-f]{1,4}$/.test(x)))return null;return g.map(x=>parseInt(x,16))}
const nwV6Full=g=>g.map(x=>x.toString(16).padStart(4,"0")).join(":");
function nwV6Short(g){let best=-1,bl=0;for(let i=0;i<8;){if(g[i]===0){let j=i;while(j<8&&g[j]===0)j++;if(j-i>bl){bl=j-i;best=i}i=j}else i++}
 const h=g.map(x=>x.toString(16));if(bl<2)return h.join(":");return h.slice(0,best).join(":")+"::"+h.slice(best+bl).join(":")}
const nwV6Eq=(a,b)=>a&&b&&a.every((x,i)=>x===b[i]);
function nwV6Net(g,p){return g.map((x,i)=>{const lo=i*16;if(p>=lo+16)return x;if(p<=lo)return 0;const k=p-lo;return(x&((0xFFFF<<(16-k))&0xFFFF))})}
/* ---------- bit strips ---------- */
function nwStrip(bs,o){o=o||{};const n=bs.length,rows=Math.ceil(n/8);let h=`<div class="nws${o.small?" sm":""}">`;
 for(let r=0;r<rows;r++){const seg=bs.slice(r*8,r*8+8);
  if(o.vals&&r===0&&!o.small)h+=`<div class="nwv">${[128,64,32,16,8,4,2,1].map(v=>`<span>${v}</span>`).join("")}</div>`;
  h+=`<div class="nwr">`+[...seg].map((c,i)=>{const idx=r*8+i;let cl="nwbit"+(c==="1"?" b1":"");if(o.pfx!=null)cl+=idx<o.pfx?" net":" host";if(o.st&&o.st[idx])cl+=" "+o.st[idx];if(o.hl&&o.hl[idx])cl+=" hl";
   return o.edit?`<button type="button" class="${cl}" data-nb="${idx}">${c}</button>`:`<span class="${cl}">${c}</span>`}).join("")+(o.dec!==false?`<span class="nwd">${parseInt(seg,2)}</span>`:"")+`</div>`}
 return h+"</div>"}
function nwAddrCard(sp,id,o){o=o||{};const ip=nwIp(sp.ip),p=sp.prefix,b=nwBin(ip,32);
 return `<div class="card nwcard" data-nwf="${id}"><div class="nwt">${esc(nwDot(ip))}${p!=null?"/"+p:""}</div>${nwStrip(b,{small:true,pfx:p,dec:true,hl:o.hl})}${p!=null?`<div class="nwleg"><i class="nl net"></i> network bits <i class="nl host"></i> host bits</div>`:""}</div>`}
/* ---------- topology ---------- */
const NW_K={pc:"PC",server:"SRV",router:"R",switch:"SW",cloud:"NET",phone:"PH",ap:"AP",fw:"FW"};
function nwTopo(t,o){o=o||{};const N=t.nodes,by={};N.forEach(n=>by[n.id]=n);const P=n=>[10+n.x*2.8,10+n.y*1.7];
 const path=o.path||[],pi={};path.forEach((id,i)=>pi[id]=i);const on=(a,b)=>pi[a]!=null&&pi[b]!=null&&Math.abs(pi[a]-pi[b])===1;
 let s=`<svg class="nwsvg" viewBox="0 0 300 190" data-nwt>`;
 (t.links||[]).forEach(([a,b])=>{if(!by[a]||!by[b])return;const p=P(by[a]),q=P(by[b]);s+=`<line class="nwl${on(a,b)?" on":""}${o.show&&o.show.some(l=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a))?" ok":""}" data-nwl="${a}|${b}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`});
 N.forEach(n=>{const p=P(n),i=pi[n.id],cl="nwn "+(n.kind||"pc")+(i!=null?" on":"")+(o.cur===n.id?" cur":"")+(o.st&&o.st[n.id]?" "+o.st[n.id]:"");
  s+=`<g class="${cl}" data-nwn="${esc(n.id)}"${o.tap?` data-np="${esc(n.id)}"`:""} transform="translate(${p[0]} ${p[1]})"><circle r="15" class="nwc"/><text class="nwk" y="4" text-anchor="middle">${NW_K[n.kind||"pc"]||"?"}</text><text class="nwlb" y="28" text-anchor="middle">${esc(n.label||n.id)}</text>${i!=null&&o.nums?`<circle class="nwo" cx="12" cy="-12" r="8"/><text class="nwon" x="12" y="-9" text-anchor="middle">${i+1}</text>`:""}</g>`});
 return s+"</svg>"}
function nwRt(rt,o){o=o||{};return `<div class="nwrt">${rt.router?`<div class="nwrh">Routing table of ${esc(rt.router)}</div>`:""}<table class="nwtb"><thead><tr><th>Destination</th><th>Next hop</th></tr></thead><tbody>${rt.rows.map((r,i)=>`<tr data-nwrow="${i}" class="${o.sel===i?"sel ":""}${o.st&&o.st[i]?o.st[i]:""}"${o.tap?` data-nr="${i}"`:""}><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table></div>`}
function nwMatch(rows,dest){const d=nwIp(dest);let best=-1,bl=-1;const all=[];rows.forEach((r,i)=>{const[ip,pl]=String(r[0]).split("/"),p=+pl,n=nwIp(ip);if(n!=null&&(d&nwMask(p))>>>0===(n&nwMask(p))>>>0){all.push(i);if(p>bl){bl=p;best=i}else if(p===bl)best=-2}});return{best,all}}
/* ---------- encapsulation ---------- */
function nwEncap(e,o){o=o||{};const L=e.layers;let h=`<div class="card nwcard" data-nwf="enc">${e.title?`<div class="nwt">${esc(e.title)}</div>`:""}<div class="nwe">`;
 L.forEach((l,i)=>{const hd=L.slice(1,i+1).filter(x=>x.hdr),tr=L.slice(1,i+1).filter(x=>x.trailer);h+=`<div class="nwer" data-li="${i}"><span class="nwen">${esc(l.name)}</span><span class="nwec">${hd.reverse().map(x=>`<b class="nwh">${esc(x.hdr)}</b>`).join("")}<b class="nwdata">${esc(L[0].pdu||"Data")}</b>${tr.map(x=>`<b class="nwh tr">${esc(x.trailer)}</b>`).join("")}</span></div>`});return h+"</div></div>"}
/* ---------- question logic ---------- */
function nwInit(q){switch(q.type){
 case"bits":return(q.mode==="toBinary"||q.mode==="mask")?"0".repeat(q.mode==="mask"?32:(q.bits||8)):"";
 case"subnet":return{};
 case"packet":return q.mode==="nexthop"?null:[q.from]}return null}
function nwBitsExp(q){const b=q.bits||8,m=q.mode;
 if(m==="toDecimal")return b===32?nwBitsDot(q.value):String(parseInt(q.value,2));
 if(m==="toBinary")return b===32?nwDotBits(q.n):nwBin(q.n,b);
 if(m==="mask")return nwBin(nwMask(q.prefix),32);
 if(m==="hex")return parseInt(q.value,2).toString(16).toUpperCase().padStart(b/4,"0");
 if(m==="maskToPrefix")return String((nwDotBits(q.mask).match(/1/g)||[]).length)}
function nwScore(q,a){if(a==null)return 0;const t=q.type;
 if(t==="bits"){const e=nwBitsExp(q),m=q.mode;if(m==="toBinary"||m==="mask")return a===e?1:0;if(m==="toDecimal")return(q.bits||8)===32?(nwIp(a)===nwIp(e)?1:0):(nwInt(a)===+e?1:0);
  if(m==="hex")return String(a).trim().replace(/^0x/i,"").replace(/^0+(?=.)/,"").toUpperCase()===e.replace(/^0+(?=.)/,"")?1:0;return nwPfx(a)===+e?1:0}
 if(t==="subnet"){const m=q.mode||"calc";
  if(m==="calc"||m==="split"){const I=nwSub(q),F=q.ask||["network","broadcast","first","last","hosts"];return F.filter(f=>nwFOk(I,f,a[f])).length/F.length}
  const g=nwV6(a.x);if(!g)return 0;
  if(m==="v6short"){const e=nwV6(q.ip);if(!nwV6Eq(g,e))return 0;return String(a.x).trim().toLowerCase()===nwV6Short(e)?1:.5}
  if(m==="v6expand"){const e=nwV6(q.ip);if(!nwV6Eq(g,e))return 0;return String(a.x).trim().toLowerCase()===nwV6Full(e)?1:.5}
  if(m==="v6net")return nwV6Eq(g,nwV6Net(nwV6(q.ip),q.prefix))?1:0}
 if(t==="packet"){if(q.mode==="nexthop"){return a===nwMatch(q.routes,q.dest).best?1:0}
  const r=q.route,n=Math.max(r.length,a.length);let ok=0;a.forEach((x,i)=>{if(r[i]===x)ok++});return ok/n}
 return 0}
function nwAnswered(q,a){if(a==null)return false;const t=q.type;if(t==="bits")return(q.mode==="toBinary"||q.mode==="mask")?/1/.test(a):String(a).trim()!=="";
 if(t==="subnet")return Object.values(a).some(v=>String(v).trim()!=="");if(t==="packet")return q.mode==="nexthop"?a>=0:a.length>1;return false}
function nwShowC(q){const t=q.type;
 if(t==="bits"){const e=nwBitsExp(q);return q.mode==="toBinary"||q.mode==="mask"?e.replace(/(.{8})(?=.)/g,"$1.")+(e.length===32?" ("+nwBitsDot(e)+")":""):e}
 if(t==="subnet"){const m=q.mode||"calc";if(m==="calc"||m==="split"){const I=nwSub(q);return(q.ask||["network","broadcast","first","last","hosts"]).map(f=>NW_F[f][0]+": "+nwFShow(I,f)).join("; ")}
  if(m==="v6short")return nwV6Short(nwV6(q.ip));if(m==="v6expand")return nwV6Full(nwV6(q.ip));return nwV6Short(nwV6Net(nwV6(q.ip),q.prefix))+"/"+q.prefix}
 if(t==="packet")return q.mode==="nexthop"?q.routes[nwMatch(q.routes,q.dest).best].join(" via "):q.route.join(" → ");return""}
function nwShowA(q,a){if(a==null)return"No answer";const t=q.type;if(t==="bits")return String(a)||"No answer";
 if(t==="subnet")return Object.entries(a).map(([k,v])=>(NW_F[k]?NW_F[k][0]+": ":"")+(v||"?")).join("; ")||"No answer";
 if(t==="packet")return q.mode==="nexthop"?(a>=0?q.routes[a].join(" via "):"No answer"):a.join(" → ");return""}
/* ---------- UI ---------- */
const nwWrap=h=>`<div data-nww>${h}</div>`;
function nwUI(q,a,ch,R){let h="";const t=q.type;
 if(t==="bits"){const m=q.mode,b=q.bits||8,e=nwBitsExp(q),sc=ch?nwScore(q,a):null;
  if(m==="toDecimal"||m==="hex"){h+=`<div class="card nwcard">${nwStrip(q.value,{vals:true,dec:m==="toDecimal"&&b===32?false:false})}</div>`;
   h+=`<div class="card nwin-c"><label class="nwlab">${m==="hex"?"Hexadecimal":b===32?"Dotted decimal":"Decimal value"}</label><input class="nwin${ch?sc?" ok":" bad":""}" data-ni="x" value="${esc(a)}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${m==="hex"?"e.g. 3F":"type the value"}"${ch?" disabled":""}></div>`}
  else if(m==="maskToPrefix")h+=`<div class="card nwcard"><div class="nwt">${esc(q.mask)}</div>${nwStrip(nwDotBits(q.mask),{small:true,dec:true})}</div><div class="card nwin-c"><label class="nwlab">Prefix length</label><input class="nwin${ch?sc?" ok":" bad":""}" data-ni="x" value="${esc(a)}" inputmode="numeric" placeholder="e.g. /24" autocomplete="off"${ch?" disabled":""}></div>`;
  else{const st={};if(ch)[...a].forEach((c,i)=>st[i]=c===e[i]?"ok":"bad");
   h+=`<div class="card nwcard">${q.mode==="toBinary"?`<div class="nwt">${b===32?esc(q.n):"Number: "+esc(q.n)}</div>`:`<div class="nwt">Mask for /${q.prefix}</div>`}${nwStrip(a,{vals:true,edit:!ch,st,dec:q.total!==false})}${ch?"":`<button type="button" class="lcb" data-nu="clr">CLEAR</button>`}</div>`}
  if(ch&&!sc)h+=`<div class="gro">Answer: ${esc(nwShowC(q))}</div>`}
 else if(t==="subnet"){const m=q.mode||"calc";
  if(m==="calc"||m==="split"){const I=nwSub(q),F=q.ask||["network","broadcast","first","last","hosts"];
   h+=nwAddrCard(m==="split"?{ip:q.ip,prefix:q.prefix}:{ip:q.ip,prefix:q.prefix},"q");
   h+=`<div class="card nwfs">${F.map(f=>{const ok=ch&&nwFOk(I,f,a[f]);return `<div class="nwf"><label class="nwlab">${NW_F[f][0]}</label><input class="nwin${ch?ok?" ok":" bad":""}" data-ni="f|${f}" value="${esc(a[f]||"")}" autocomplete="off" spellcheck="false" inputmode="${NW_F[f][1]==="n"||NW_F[f][1]==="p"?"numeric":"decimal"}" placeholder="${NW_F[f][1]==="n"?"number":NW_F[f][1]==="p"?"/24":"0.0.0.0"}"${ch?" disabled":""}></div>`}).join("")}</div>`;
   if(ch&&nwScore(q,a)<1)h+=`<div class="gro">${esc(nwShowC(q))}</div>`}
  else{const lab=m==="v6short"?"Shortest form":m==="v6expand"?"Full form (8 groups of 4)":"Network prefix address";const sc=ch?nwScore(q,a):null;
   h+=`<div class="card nwcard"><div class="nwt nwv6">${esc(q.ip)}${m==="v6net"?"/"+q.prefix:""}</div></div><div class="card nwin-c"><label class="nwlab">${lab}</label><input class="nwin${ch?sc>=1?" ok":sc>0?" part":" bad":""}" data-ni="x" value="${esc(a.x||"")}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="2001:db8::1"${ch?" disabled":""}></div>`;
   if(ch&&sc<1)h+=`<div class="gro">${sc>0?"Right address, but not in the required form. ":""}Answer: ${esc(nwShowC(q))}</div>`}}
 else if(t==="packet"){
  if(q.mode==="nexthop"){const M=nwMatch(q.routes,q.dest),st={};if(ch){M.all.forEach(i=>st[i]="mt");if(a>=0)st[a]=(a===M.best?"ok":"bad")}
   h+=`<div class="card nwcard"><div class="nwt">A packet for ${esc(q.dest)} arrives at ${esc(q.router||"the router")}</div></div>`+nwRt({router:q.router,rows:q.routes},{sel:a,st,tap:!ch});if(!ch)h+=`<div class="note">Tap the row the router will use</div>`;
   if(ch&&a!==M.best)h+=`<div class="gro">The router uses the matching row with the longest prefix: ${esc(q.routes[M.best].join(" via "))}</div>`}
  else{const last=a[a.length-1],st={};if(ch)a.forEach((id,i)=>st[id]=q.route[i]===id?"ok":"bad");
   h+=nwTopoCard(q.topo,{path:a,cur:last,tap:!ch,nums:true,st});
   if(!ch)h+=`<div class="note">Tap each device along the route, starting after ${esc(q.from)}. It must be directly connected.</div><div class="kmbt"><button type="button" class="lcb" data-nu="undo">UNDO</button></div>`;
   if(ch&&nwScore(q,a)<1)h+=`<div class="gro">Route: ${esc(q.route.join(" → "))}</div>`}}
 return nwWrap(h)}
const nwTopoCard=(t,o)=>`<div class="card nwcard">${nwTopo(t,o)}</div>`;
function nwRedraw(){const R=S.run,q=curQ(),w=document.querySelector("[data-nww]");if(!R||!q||!w)return;w.outerHTML=nwUI(q,R.ans[R.i],R.checked,R);refreshBtn()}
/* ---------- figures on ordinary questions, converter ---------- */
function nwConv(){return `<details class="nwconv"><summary>CONVERTER</summary><div class="nwcg"><label>Decimal<input data-nc="d" inputmode="numeric" autocomplete="off"></label><label>Binary<input data-nc="b" autocomplete="off"></label><label>Hex<input data-nc="h" autocomplete="off" autocapitalize="characters"></label></div></details>`}
function nwFigure(q,R){let h="";if(q.type!=="subnet"&&q.addr)h+=nwAddrCard(q.addr,"qa");if(q.type!=="packet"&&q.topo)h+=nwTopoCard(q.topo,{path:q.topo.path||[],show:q.topo.show,nums:!!q.topo.path});if(q.rt)h+=nwRt(q.rt,{});if(q.encap)h+=nwEncap(q.encap);
 if(R&&R.mode==="study"&&q.converter!==false&&(q.type==="bits"||q.type==="subnet"&&(q.mode||"calc").slice(0,2)!=="v6"))h+=nwConv();return h}
/* ---------- authoring checks ---------- */
function nwTopoCheck(t,tag){if(!t||!Array.isArray(t.nodes)||!t.nodes.length||!Array.isArray(t.links))return tag+" needs nodes and links";const ids=new Set(t.nodes.map(n=>n.id));for(const n of t.nodes)if(typeof n.x!=="number"||typeof n.y!=="number")return tag+": node "+n.id+" needs x and y (0 to 100)";for(const l of t.links)if(!ids.has(l[0])||!ids.has(l[1]))return tag+": link "+l.join("-")+" uses an unknown node";return null}
function nwRowsCheck(rows,tag){if(!Array.isArray(rows)||!rows.length)return tag+" needs rows";for(const r of rows){const m=String(r[0]).match(/^(\d+\.\d+\.\d+\.\d+)\/(\d{1,2})$/);if(!m||nwIp(m[1])==null||+m[2]>32)return tag+": bad prefix "+r[0]+" (use a.b.c.d/n)"}return null}
function nwCheck(q){const t=q.type;let e=null;
 if(t==="bits"){const m=q.mode,b=q.bits||8;if(![8,16,32].includes(b))return"bits must be 8, 16 or 32";if(!["toDecimal","toBinary","mask","hex","maskToPrefix"].includes(m))return"bits mode must be toDecimal, toBinary, mask, hex or maskToPrefix";
  if((m==="toDecimal"||m==="hex")&&!(typeof q.value==="string"&&q.value.length===b&&/^[01]+$/.test(q.value)))return"bits value must be a string of "+b+" ones and zeros";
  if(m==="toBinary"&&(b===32?nwIp(q.n)==null:!(Number.isInteger(q.n)&&q.n>=0&&q.n<Math.pow(2,b))))return"bits n must be a number that fits "+b+" bits (or a dotted address for 32)";
  if(m==="mask"&&!(Number.isInteger(q.prefix)&&q.prefix>=0&&q.prefix<=32))return"mask needs prefix 0 to 32";if(m==="maskToPrefix"){const bs=nwDotBits(q.mask);if(!bs||!/^1*0*$/.test(bs))return"maskToPrefix needs a valid dotted mask"}}
 else if(t==="subnet"){const m=q.mode||"calc";
  if(m==="calc"||m==="split"){if(nwIp(q.ip)==null)return"subnet needs ip like 192.168.10.77";if(!Number.isInteger(q.prefix)||q.prefix<1||q.prefix>30)return"subnet prefix must be 1 to 30";for(const f of(q.ask||[]))if(!NW_F[f])return"unknown subnet field "+f;
   if(m==="split"){if(!Number.isInteger(q.subnets)||q.subnets<2||!Number.isInteger(q.which)||q.which<1||q.which>q.subnets)return"split needs subnets and which (1 to subnets)";if(q.prefix+Math.ceil(Math.log2(q.subnets))>30)return"split makes subnets that are too small"}}
  else if(["v6short","v6expand","v6net"].includes(m)){if(!nwV6(q.ip))return"subnet ip is not a valid IPv6 address";if(m==="v6net"&&!(Number.isInteger(q.prefix)&&q.prefix>=1&&q.prefix<=128))return"v6net needs prefix 1 to 128"}
  else return"subnet mode must be calc, split, v6short, v6expand or v6net"}
 else if(t==="packet"){if(q.mode==="nexthop"){e=nwRowsCheck(q.routes,"routes");if(e)return e;if(nwIp(q.dest)==null)return"packet needs dest";const M=nwMatch(q.routes,q.dest);if(M.best<0)return M.all.length?"two matching rows have the same prefix length":"no route matches dest"}
  else{e=nwTopoCheck(q.topo,"topo");if(e)return e;const r=q.route;if(!Array.isArray(r)||r.length<2||r[0]!==q.from||r[r.length-1]!==q.to)return"route must go from "+q.from+" to "+q.to;const L=new Set(q.topo.links.map(l=>l[0]+"|"+l[1]).concat(q.topo.links.map(l=>l[1]+"|"+l[0])));for(let i=1;i<r.length;i++)if(!L.has(r[i-1]+"|"+r[i]))return"route step "+r[i-1]+" to "+r[i]+" is not a link"}}
 if(q.addr&&nwIp(q.addr.ip)==null)return"addr.ip is not a valid address";if(q.topo&&t!=="packet"){e=nwTopoCheck(q.topo,"topo");if(e)return e}if(q.rt){e=nwRowsCheck(q.rt.rows,"rt");if(e)return e}if(q.encap&&(!Array.isArray(q.encap.layers)||q.encap.layers.length<2))return"encap needs layers";return null}
/* ---------- events ---------- */
document.addEventListener("input",e=>{const el=e.target;if(el.dataset&&el.dataset.nc){const v=el.value.trim();let n=NaN;if(el.dataset.nc==="d")n=/^\d+$/.test(v)?parseInt(v,10):NaN;else if(el.dataset.nc==="b")n=/^[01]+$/.test(v)?parseInt(v,2):NaN;else n=/^[0-9a-fA-F]+$/.test(v)?parseInt(v,16):NaN;
  const w=el.closest(".nwcg");[["d",x=>String(x)],["b",x=>x.toString(2)],["h",x=>x.toString(16).toUpperCase()]].forEach(([k,f])=>{if(k!==el.dataset.nc)w.querySelector(`[data-nc="${k}"]`).value=isNaN(n)?"":f(n)});return}
 if(!el.dataset||!el.dataset.ni)return;const R=S.run;if(!R||R.checked)return;const k=el.dataset.ni.split("|");if(k[0]==="x"){if(typeof R.ans[R.i]==="object"&&R.ans[R.i]!==null)R.ans[R.i].x=el.value;else R.ans[R.i]=el.value}else R.ans[R.i][k[1]]=el.value;refreshBtn()});
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-nb],[data-np],[data-nr],[data-nu]");if(!t)return;const R=S.run;if(!R||R.checked)return;const q=curQ();if(!q)return;let a=R.ans[R.i];
 if(t.dataset.nb!==undefined){const i=+t.dataset.nb;a=a.slice(0,i)+(a[i]==="1"?"0":"1")+a.slice(i+1);R.ans[R.i]=a}
 else if(t.dataset.np!==undefined){const id=t.dataset.np,last=a[a.length-1];if(id===last||a.includes(id))return;const ok=q.topo.links.some(l=>(l[0]===last&&l[1]===id)||(l[1]===last&&l[0]===id));if(!ok)return;a.push(id)}
 else if(t.dataset.nr!==undefined)R.ans[R.i]=+t.dataset.nr;
 else if(t.dataset.nu==="undo"){if(a.length>1)a.pop()}else if(t.dataset.nu==="clr")R.ans[R.i]="0".repeat(a.length);
 nwRedraw()});
/* ---------- lessons ---------- */
const _nwFig=lgFlowFig,_nwSnap=lgFlowSnap,_nwApply=lgFlowApply,_nwFCheck=lgFlowCheck;
lgFlowFig=function(f){let h=_nwFig(f);if(f.bits)h+=`<div class="card nwcard" data-nwf="fb"><div class="nwt">${esc(f.bits.title||"")}</div><div data-nwfb data-b="${f.bits.bits||8}">${nwStrip("0".repeat(f.bits.bits||8),{vals:true})}</div></div>`;
 if(f.addr)h+=nwAddrCard(f.addr,"fa");if(f.topo)h+=`<div class="card nwcard" data-nwf="ft" data-path="${esc((f.topo.path||[]).join(","))}">${nwTopo(f.topo,{})}</div>`;if(f.rt)h+=`<div data-nwf="fr">${nwRt(f.rt,{})}</div>`;if(f.encap)h+=nwEncap(f.encap);return h};
lgFlowSnap=function(prev,b,f){const o=_nwSnap(prev,b,f),p=prev&&prev.nw?prev.nw:{b:null,pk:-1,rr:-1,es:f.encap?0:999,pf:f.addr?f.addr.prefix:null};
 o.nw={b:b.bset!==undefined?b.bset:p.b,pk:b.pkt!==undefined?b.pkt:p.pk,rr:b.rrow!==undefined?b.rrow:p.rr,es:b.eshow!==undefined?(b.eshow==="all"?999:b.eshow):p.es,pf:b.pfx!==undefined?b.pfx:p.pf,pb:p.b};return o};
lgFlowApply=async function(s,animate,wait){await _nwApply(s,animate,wait);const n=s.lfig&&s.lfig.nw;if(!n)return;
 const fb=document.querySelector("[data-nwfb]");if(fb){const bits=n.b||"0".repeat(+fb.dataset.b),prev=n.pb||"",hl={};[...bits].forEach((c,i)=>{if(prev&&prev[i]!==c)hl[i]=1});fb.innerHTML=nwStrip(bits,{vals:true,hl})}
 const fa=document.querySelector('[data-nwf="fa"]');if(fa&&n.pf!=null){const ip=fa.querySelector(".nwt").textContent.split("/")[0];fa.outerHTML=nwAddrCard({ip,prefix:n.pf},"fa")}
 const ft=document.querySelector('[data-nwf="ft"]');if(ft){const nodes=ft.querySelectorAll("[data-nwn]"),path=ft.dataset.path?ft.dataset.path.split(","):[];nodes.forEach(x=>{const i=path.indexOf(x.dataset.nwn);x.classList.toggle("on",i>=0&&i<=n.pk);x.classList.toggle("cur",i===n.pk)});ft.querySelectorAll("[data-nwl]").forEach(l=>{const[a,b]=l.dataset.nwl.split("|"),i=path.indexOf(a),j=path.indexOf(b);l.classList.toggle("on",i>=0&&j>=0&&Math.abs(i-j)===1&&Math.max(i,j)<=n.pk)})}
 document.querySelectorAll('[data-nwf="fr"] [data-nwrow]').forEach(r=>r.classList.toggle("ok",+r.dataset.nwrow===n.rr));
 document.querySelectorAll('[data-nwf="enc"] [data-li]').forEach(e=>{const i=+e.dataset.li;e.classList.toggle("acx",i>=n.es);e.classList.toggle("acg",i===n.es-1&&n.es<999)})};
lgFlowCheck=function(f){const e=_nwFCheck(f);if(e)return e;
 if(f.bits&&![8,16,32].includes(f.bits.bits||8))return"flow.bits must be 8, 16 or 32";if(f.addr&&nwIp(f.addr.ip)==null)return"flow.addr.ip is not valid";if(f.topo){const x=nwTopoCheck(f.topo,"flow.topo");if(x)return x;if(f.topo.path&&f.topo.path.some(id=>!f.topo.nodes.some(n=>n.id===id)))return"flow.topo.path names an unknown node"}if(f.rt){const x=nwRowsCheck(f.rt.rows,"flow.rt");if(x)return x}
 if(f.encap&&(!Array.isArray(f.encap.layers)||f.encap.layers.length<2))return"flow.encap needs layers";
 for(const b of f.beats||[]){if(b.bset!==undefined&&!/^[01]+$/.test(b.bset))return"beat bset must be ones and zeros"}return null};
