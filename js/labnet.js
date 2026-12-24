/* v1.87 Networking builder lab: three modes. BITS (bit switches, number bases, two's complement, shifts, AND/OR/XOR/NOT, binary addition with
   carries and overflow), SUBNETS (mask, network, broadcast, hosts, equal split, membership test) and NETWORK (place PCs, switches and routers,
   set IPs, masks, gateways, send a packet and read the step-by-step journey, including why it fails). Nothing saved. */
const NW={W:760,H:460};
let nx=null;
const nxB=n=>({n:n||8,v:0,v2:5,res:null,err:""});
function nxNew(){return{mode:"bits",b:nxB(8),s:{ip:"192.168.10.77",p:26,N:4,test:"192.168.10.100",H:50},net:{e:[],l:[],nid:0,lid:0,tool:"sel",sel:null,selL:null,from:null,src:null,dst:null,ttl:64,res:null,k:0,msg:"",drag:null}}}
/* ---------- helpers ---------- */
const nxP=s=>{const m=/^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(String(s||""));if(!m)return null;const o=m.slice(1).map(Number);if(o.some(x=>x>255))return null;return(((o[0]*256+o[1])*256+o[2])*256+o[3])};
const nxS=n=>[Math.floor(n/16777216)%256,Math.floor(n/65536)%256,Math.floor(n/256)%256,n%256].join(".");
const nxM=p=>p<=0?0:p>=32?4294967295:(4294967296-Math.pow(2,32-p));
const nxAnd=(a,b)=>(a&b)>>>0,nxOr=(a,b)=>(a|b)>>>0;
const nxBin=(v,n,g)=>{let s=v.toString(2).padStart(n,"0");return g===false?s:s.replace(/(.{4})(?=.)/g,"$1 ")};
const nxBin8=v=>[24,16,8,0].map(sh=>((Math.floor(v/Math.pow(2,sh)))%256).toString(2).padStart(8,"0")).join(".");
const nxEsc=esc;
/* ---------- BITS ---------- */
function nxBitsSet(v){const b=nx.b;b.v=Math.max(0,Math.min(Math.pow(2,b.n)-1,v));b.err=""}
function nxBitsField(k,val){const b=nx.b,N=Math.pow(2,b.n);val=String(val).trim();let v=NaN;
 if(k==="dec"&&/^\d+$/.test(val))v=parseInt(val,10);else if(k==="bin"){const t=val.replace(/\s/g,"");if(/^[01]+$/.test(t))v=parseInt(t,2)}else if(k==="hex"){const t=val.replace(/^0x/i,"");if(/^[0-9a-f]+$/i.test(t))v=parseInt(t,16)}else if(k==="oct"&&/^[0-7]+$/.test(val))v=parseInt(val,8);
 if(isNaN(v)){b.err="I could not read that number.";return}if(v>=N){b.err=val+" does not fit in "+b.n+" bits (largest is "+(N-1)+").";return}b.v=v;b.err=""}
function nxOp(op){const b=nx.b,n=b.n,N=Math.pow(2,n),v=b.v,w=Math.max(0,Math.min(N-1,b.v2)),R={rows:[],note:"",title:""};const bn=x=>nxBin(x,n);
 if(op==="shl"){const r=(v*2)%N,lost=v>=N/2?1:0;R.title="Shift left 1";R.rows=[["Before",bn(v)],["After",bn(r)]];R.note="Every bit moves one place left and a 0 enters on the right, so the value doubles ("+v+" × 2 = "+v*2+"). The bit that fell off the left was "+lost+(lost?", so the answer overflowed: "+v*2+" needs more than "+n+" bits and became "+r+".":".")}
 else if(op==="shr"){const r=Math.floor(v/2);R.title="Shift right 1";R.rows=[["Before",bn(v)],["After",bn(r)]];R.note="Every bit moves one place right (logical shift), so the value is halved and rounded down. The bit lost on the right was "+(v%2)+"."}
 else if(op==="not"){R.title="NOT (flip every bit)";R.rows=[["Number",bn(v)],["NOT",bn(N-1-v)]];R.note="Every 0 becomes 1 and every 1 becomes 0. NOT "+v+" = "+(N-1-v)+" ("+(N-1)+" − "+v+"). Adding 1 to this gives the two's complement negative: "+((N-v)%N)+"."}
 else if(op==="and"||op==="or"||op==="xor"){let r=0,m=1;for(let i=0;i<n;i++){const x=Math.floor(v/m)%2,y=Math.floor(w/m)%2,z=op==="and"?x&y:op==="or"?x|y:x^y;r+=z*m;m*=2}R.title=op.toUpperCase();R.rows=[["Number A",bn(v)],["Number B",bn(w)],[op.toUpperCase(),bn(r)]];R.note=({and:"AND gives 1 only where both bits are 1 (used to mask bits off).",or:"OR gives 1 where either bit is 1 (used to switch bits on).",xor:"XOR gives 1 where the bits differ (used to flip chosen bits)."})[op]+" Result "+r+"."}
 else if(op==="add"){const c=[0];let r=0,m=1,carry=0;const cin=[];for(let i=0;i<n;i++){cin.push(carry);const x=Math.floor(v/m)%2,y=Math.floor(w/m)%2,s=x+y+carry;r+=(s%2)*m;carry=s>1?1:0;m*=2}
  const cs=cin.slice().reverse().join(""),sa=v>=N/2,sb=w>=N/2,sr=r>=N/2,so=sa===sb&&sr!==sa;
  R.title="Binary addition";R.rows=[["Carries in",(carry?"1 ":"0 ")+nxBin(parseInt(cs,2),n)+""],["Number A",bn(v)],["Number B",bn(w)],["Sum",bn(r)]];R.carryRow=cs;
  R.note=v+" + "+w+" = "+(v+w)+(v+w>=N?". The carry out of the top bit means unsigned overflow: only "+r+" is kept in "+n+" bits.":". It fits in "+n+" bits.")+(so?" As two's complement numbers the signs of A and B are equal but the sign of the sum differs, so this is also a signed overflow.":" No signed overflow.")}
 b.res=R}
function SCR_NW_BITS(){const b=nx.b,n=b.n,N=Math.pow(2,n),v=b.v;let h=`<div class="nx-h">${n}-bit number</div><div class="nx-bits n${n}">`;
 for(let i=n-1;i>=0;i--){const pv=i<=15?String(Math.pow(2,i)):"2^"+i;h+=`<div class="nx-b"><small>${pv}</small><button class="${Math.floor(v/Math.pow(2,i))%2?"on":""}" data-nx="bit" data-i="${i}">${Math.floor(v/Math.pow(2,i))%2}</button></div>`}
 h+=`</div><div class="nx-sub">Tap a bit to flip it. The number is the sum of the place values of the bits that are 1.</div>`;
 const on=[];for(let i=n-1;i>=0;i--)if(Math.floor(v/Math.pow(2,i))%2)on.push(i<=15?Math.pow(2,i):"2^"+i);h+=`<div class="nx-eq">${on.length?on.join(" + ")+" = <b>"+v+"</b>":"No bits are 1, so the value is <b>0</b>"}</div>`;
 const mag=v%(N/2),sm=(v>=N/2?"−":"")+mag,tc=v>=N/2?v-N:v;
 h+=`<table class="nx-t"><tr><th>Reading</th><th>Value</th></tr><tr><td>Unsigned</td><td>${v}</td></tr><tr><td>Sign and magnitude</td><td>${sm}${v>=N/2&&mag===0?" (negative zero)":""}</td></tr><tr><td>Two's complement</td><td>${tc}${v>=N/2?"  <small>("+v+" − "+N+")</small>":""}</td></tr><tr><td>Hexadecimal</td><td>${v.toString(16).toUpperCase().padStart(n/4,"0")}</td></tr>${n===8?`<tr><td>ASCII</td><td>${v>=32&&v<127?"“"+nxEsc(String.fromCharCode(v))+"”":v<32?"control character":"not printable"}</td></tr>`:""}</table>`;
 if(b.res){const R=b.res;h+=`<div class="nx-h" style="margin-top:14px">${R.title}</div><div class="nx-mono">${R.rows.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join("")}</div><div class="nx-sub">${R.note}</div>`}
 return h};
function nxDivWork(){const b=nx.b;let v=b.v,h="";if(v===0)return`<div class="lb-hint">0 in binary is just 0.</div>`;const rows=[];let x=v;while(x>0){rows.push(`${x} ÷ 2 = ${Math.floor(x/2)} remainder <b>${x%2}</b>`);x=Math.floor(x/2)}
 return rows.map(r=>`<div class="nx-wk">${r}</div>`).join("")+`<div class="lb-hint" style="margin-top:6px">Read the remainders from the bottom up: <b>${v.toString(2)}</b></div>`}
/* ---------- SUBNETS ---------- */
function nxSubCalc(){const s=nx.s,ip=nxP(s.ip);if(ip==null)return null;const p=s.p,m=nxM(p),net=nxAnd(ip,m),bc=nxOr(net,(~m)>>>0),size=Math.pow(2,32-p);
 const hosts=p<=30?size-2:p===31?2:1,first=p<=30?net+1:p===31?net:ip,last=p<=30?bc-1:p===31?bc:ip,o=ip>>>24,cls=o<128?"A":o<192?"B":o<224?"C":o<240?"D (multicast)":"E (reserved)";
 const a=[ip>>>24,(ip>>>16)&255],priv=o===10||(o===172&&a[1]>=16&&a[1]<=31)||(o===192&&a[1]===168),sp=o===127?"loopback":o===169&&a[1]===254?"link-local (APIPA)":priv?"private":"public";
 return{ip,p,m,net,bc,size,hosts,first,last,cls,sp}}
function nxSubSplit(c){const s=nx.s,k=Math.round(Math.log2(s.N)),q=c.p+k;if(q>32)return`<div class="nx-err">A /${c.p} network cannot be split into ${s.N}: the prefix would be /${q}.</div>`;const sz=Math.pow(2,32-q);let h=`<div class="nx-h" style="margin-top:14px">Split into ${s.N} equal subnets (/${q})</div><table class="nx-t"><tr><th>#</th><th>Network</th><th>Usable hosts</th><th>Broadcast</th></tr>`;
 for(let i=0;i<Math.min(s.N,64);i++){const nt=c.net+i*sz,b=nt+sz-1,f=q<=30?nt+1:nt,l=q<=30?b-1:b,has=nxP(s.test)!=null&&nxP(s.test)>=nt&&nxP(s.test)<=b;h+=`<tr${has?' class="hl"':""}><td>${i+1}</td><td>${nxS(nt)}/${q}</td><td>${q>=31?nxS(f)+(q===31?" – "+nxS(l):""):nxS(f)+" – "+nxS(l)}</td><td>${nxS(b)}</td></tr>`}
 return h+"</table>"}
function SCR_NW_SUB(){const s=nx.s,c=nxSubCalc();if(!c)return`<div class="nx-err">Type an IPv4 address such as 192.168.10.77 (four numbers from 0 to 255).</div>`;
 let bar=`<div class="nx-bar">`;for(let i=0;i<32;i++){const bit=Math.floor(c.ip/Math.pow(2,31-i))%2;bar+=`<span class="${i<s.p?"n":"h"}">${bit}</span>`+((i%8===7&&i<31)?'<i>.</i>':"")}bar+=`</div><div class="nx-leg"><b class="n">network bits (${s.p})</b><b class="h">host bits (${32-s.p})</b></div>`;
 const row=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
 let h=`<div class="nx-h">${nxS(c.ip)}/${s.p}</div>${bar}<table class="nx-t">${row("Subnet mask",nxS(c.m)+" = /"+s.p)}${row("Wildcard mask",nxS((~c.m)>>>0))}${row("Network address",nxS(c.net))}${row("Broadcast address",c.p>=31?nxS(c.bc)+(c.p===32?" (single host)":""):nxS(c.bc))}${row("First usable host",nxS(c.first))}${row("Last usable host",nxS(c.last))}${row("Usable hosts",c.hosts.toLocaleString()+(c.p>=31?" <small>(special case: no network or broadcast address is lost)</small>":" <small>(2<sup>"+(32-c.p)+"</sup> − 2)</small>"))}${row("Address class / type","Class "+c.cls+", "+c.sp)}</table>`;
 h+=`<div class="nx-h" style="margin-top:14px">How the network address is found (IP AND mask)</div><div class="nx-mono"><div><span>IP</span><b>${nxBin8(c.ip)}</b></div><div><span>Mask</span><b>${nxBin8(c.m)}</b></div><div><span>AND</span><b>${nxBin8(c.net)}</b></div></div><div class="nx-sub">A bit stays only where both are 1, so every host bit becomes 0. ${nxS(c.net)} is the network address.</div>`;
 const t=nxP(s.test);if(t!=null){const inn=nxAnd(t,c.m)===c.net;h+=`<div class="nx-h" style="margin-top:14px">Is ${nxS(t)} in this subnet?</div><div class="nx-mono"><div><span>Address</span><b>${nxBin8(t)}</b></div><div><span>AND mask</span><b>${nxBin8(nxAnd(t,c.m))}</b></div></div><div class="${inn?"nx-ok":"nx-err"}">${nxS(nxAnd(t,c.m))} ${inn?"=":"≠"} ${nxS(c.net)}, so ${inn?"yes, it is in the network"+(t===c.net?" (but it is the network address itself, so no host can use it)":t===c.bc&&c.p<31?" (but it is the broadcast address, so no host can use it)":""):"no, it is on a different network"}.</div>`}
 return h+nxSubSplit(c)};
/* ---------- NETWORK model ---------- */
const nxDev=id=>nx.net.e.find(e=>e.id===id),nxLinks=d=>nx.net.l.filter(l=>l.a===d.id||l.b===d.id);
const NWK={host:"PC",sw:"Switch",router:"Router"};
function nxAddDev(k,x,y,o){const n=nx.net,c=n.e.filter(e=>e.k===k).length+1;const e=Object.assign({k,id:++n.nid,x,y,name:NWK[k]+c},k==="host"?{ip:"192.168.1."+(9+c),p:24,gw:""}:k==="router"?{def:""}:{},o||{});n.e.push(e);return e}
function nxLink(a,b,ia,ib){const n=nx.net,l={id:++n.lid,a:a.id,b:b.id,i:{}};if(a.k==="router")l.i[a.id]=ia||{ip:"192.168."+l.id+".1",p:24};if(b.k==="router")l.i[b.id]=ib||{ip:"192.168."+l.id+".2",p:24};if(a.k==="router"&&b.k==="router"&&!ib)l.i[b.id]={ip:"192.168."+l.id+".2",p:24};n.l.push(l);return l}
const nxIpOf=(d,l)=>d.k==="host"?nxP(d.ip):d.k==="router"&&l&&l.i[d.id]?nxP(l.i[d.id].ip):null;
function nxSeg(d,lk){const n=nx.net,out=[],seen=new Set([d.id]);const go=(from,l,pl)=>{const to=nxDev(l.a===from?l.b:l.a),p=pl.concat(l.id);if(to.k==="sw"){if(seen.has(to.id))return;seen.add(to.id);nxLinks(to).filter(x=>x!==l).forEach(x=>go(to.id,x,p))}else if(to.id!==d.id)out.push({d:to,last:l,path:p})};go(d.id,lk,[]);return out}
function nxSim(sid,dstTxt,ttl){const R={ok:false,steps:[]},st=R.steps,S=nxDev(sid);
 const push=(t,dev,links)=>st.push({t,dev:dev==null?null:dev,links:links||[]}),fail=(t,dev)=>{push("✖ "+t,dev);R.ok=false;return R};
 const D=nxP(dstTxt);if(D==null)return fail("The destination address is not a valid IPv4 address.",sid);
 const ln=nxLinks(S)[0];if(!ln)return fail(S.name+" is not connected to anything.",sid);const sip=nxP(S.ip);if(sip==null)return fail(S.name+" has no valid IP address.",sid);
 const sm=nxM(S.p),same=nxAnd(sip,sm)===nxAnd(D,sm);
 push(`<b>${nxEsc(S.name)}</b> (${nxEsc(S.ip)}/${S.p}) wants to reach <b>${nxS(D)}</b>. It ANDs both addresses with its own mask: ${nxS(nxAnd(sip,sm))} (own network) and ${nxS(nxAnd(D,sm))} (destination). ${same?"They match: the destination is on the <b>same network</b>, so it sends directly.":"They differ: the destination is on <b>another network</b>, so it sends the packet to its default gateway."}`,sid);
 let tgt=D;if(!same){const g=nxP(S.gw);if(g==null)return fail(S.name+" has no default gateway set, so it cannot send to another network.",sid);if(nxAnd(g,sm)!==nxAnd(sip,sm))return fail("The gateway "+nxS(g)+" is not on "+S.name+"'s own network ("+nxS(nxAnd(sip,sm))+"/"+S.p+"), so "+S.name+" cannot reach it.",sid);tgt=g;push(`Gateway is ${nxS(g)}.`,sid)}
 const arp=(from,l,ip,why)=>{const seg=nxSeg(from,l),hit=seg.find(x=>nxIpOf(x.d,x.last)===ip);if(!hit){push(`${nxEsc(from.name)} broadcasts an ARP request: “who has ${nxS(ip)}?” Nobody on this network answers.`,from.id,seg.length?[]:[]);return null}
  const sw=hit.path.length>1?" The frame crosses "+(hit.path.length-1)+" switch"+(hit.path.length>2?"es":"")+" (they forward by MAC address and never change the IP packet).":"";push(`${nxEsc(from.name)} broadcasts ARP: “who has ${nxS(ip)}?” <b>${nxEsc(hit.d.name)}</b> replies with its MAC address and the frame is sent there.${sw}`,hit.d.id,hit.path);return hit};
 let hit=arp(S,ln,tgt);if(!hit)return fail(same?"No device with address "+nxS(D)+" is on "+S.name+"'s network, so the packet is never delivered.":"Nothing answers at the gateway address "+nxS(tgt)+" (wrong gateway?).",sid);
 if(same){push(`✔ Delivered to <b>${nxEsc(hit.d.name)}</b>.`,hit.d.id);R.ok=true;return R}
 if(hit.d.k!=="router")return fail(nxEsc(hit.d.name)+" has the gateway address, but it is a PC, not a router: it will not forward the packet.",hit.d.id);
 let r=hit.d,hops=0;
 while(hops++<20){ttl--;push(`<b>${nxEsc(r.name)}</b> receives the packet and lowers the TTL to <b>${ttl}</b>.`,r.id);if(ttl<=0)return fail("The TTL has reached 0, so "+r.name+" discards the packet (this stops packets looping forever).",r.id);
  const ifs=nxLinks(r).map(l=>({l,i:l.i[r.id]})).filter(x=>x.i&&nxP(x.i.ip)!=null),dir=ifs.find(x=>nxAnd(nxP(x.i.ip),nxM(x.i.p))===nxAnd(D,nxM(x.i.p)));
  if(dir){push(`${nxEsc(r.name)} checks its routing table: ${nxS(D)} is inside ${nxS(nxAnd(nxP(dir.i.ip),nxM(dir.i.p)))}/${dir.i.p}, the network on its interface ${nxEsc(dir.i.ip)}. It is directly connected, so the router delivers it.`,r.id);
   const h2=arp(r,dir.l,D);if(!h2)return fail("No device with address "+nxS(D)+" is on that network, so the packet is never delivered.",r.id);push(`✔ Delivered to <b>${nxEsc(h2.d.name)}</b>.`,h2.d.id);R.ok=true;return R}
  const nh=nxP(r.def);if(nh==null)return fail(r.name+" has no route to "+nxS(D)+" and no default route, so it drops the packet (destination unreachable).",r.id);
  const out=ifs.find(x=>nxAnd(nxP(x.i.ip),nxM(x.i.p))===nxAnd(nh,nxM(x.i.p)));if(!out)return fail(r.name+"'s default route points to "+nxS(nh)+", which is not on any of its connected networks.",r.id);
  push(`${nxEsc(r.name)} has no connected network containing ${nxS(D)}, so it uses its default route and forwards to the next hop <b>${nxS(nh)}</b>.`,r.id);
  const h3=arp(r,out.l,nh);if(!h3)return fail("Nothing answers at the next hop "+nxS(nh)+".",r.id);if(h3.d.k!=="router")return fail("The next hop "+nxS(nh)+" is not a router.",h3.d.id);r=h3.d}
 return fail("The packet is still travelling after 20 hops: there is a routing loop.",r.id)}
function nxChecks(){const n=nx.net,out=[],seen={};n.e.forEach(d=>{if(d.k==="host"){const ip=nxP(d.ip);if(ip==null)out.push(d.name+" has an invalid IP address.");else(seen[d.ip]=seen[d.ip]||[]).push(d.name);if(d.gw&&nxP(d.gw)==null)out.push(d.name+" has an invalid gateway.")}
  if(d.k==="router")nxLinks(d).forEach(l=>{const i=l.i[d.id];if(i){if(nxP(i.ip)==null)out.push(d.name+" has an invalid interface address.");else(seen[i.ip]=seen[i.ip]||[]).push(d.name)}});if(!nxLinks(d).length)out.push(d.name+" is not connected to anything.")});
 Object.keys(seen).forEach(ip=>{if(seen[ip].length>1)out.push("Duplicate address "+ip+": "+seen[ip].join(" and ")+".")});return out}
/* ---------- NETWORK drawing ---------- */
function nxIcon(d,hot,cur){const col=hot?"#2fbfa5":"#1b2a5c",sel=nx.net.sel===d.id,bad=nxChecks().some(t=>t.startsWith(d.name+" ")),x=d.x,y=d.y;let g="";
 if(d.k==="host")g=`<rect x="${x-26}" y="${y-18}" width="52" height="34" rx="6" fill="#fff" stroke="${col}" stroke-width="3"/><rect x="${x-20}" y="${y-12}" width="40" height="22" rx="3" fill="#e3ebff"/><rect x="${x-12}" y="${y+16}" width="24" height="5" rx="2" fill="${col}"/>`;
 else if(d.k==="sw")g=`<rect x="${x-30}" y="${y-13}" width="60" height="26" rx="6" fill="#fff" stroke="${col}" stroke-width="3"/>${[-21,-10,1,12].map(o=>`<rect x="${x+o}" y="${y-5}" width="8" height="10" rx="2" fill="#4f7cff"/>`).join("")}`;
 else g=`<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="${col}" stroke-width="3"/><path d="M${x-14} ${y-5}h22m-6-6l6 6-6 6M${x+14} ${y+7}h-22m6-6l-6 6 6 6" stroke="#e94f37" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(sel||cur)g=`<rect x="${x-36}" y="${y-30}" width="72" height="${d.k==="host"?64:60}" rx="12" fill="none" stroke="${cur?"#f6a623":"#4f7cff"}" stroke-width="3" stroke-dasharray="7 5"/>`+g;
 if(bad)g+=`<circle cx="${x+26}" cy="${y-24}" r="8" fill="#e94f37"/><text x="${x+26}" y="${y-20}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">!</text>`;
 const lab=`<text x="${x}" y="${y+(d.k==="host"?40:d.k==="sw"?30:42)}" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2a5c">${nxEsc(d.name)}</text>`+(d.k==="host"?`<text x="${x}" y="${y+54}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5a6a9a">${nxEsc(d.ip)}/${d.p}</text>`:"");
 return g+lab}
function nxSvg(){const sv=$("nxs");if(!sv)return;const n=nx.net,res=n.res,k=n.k;let hotL=new Set(),hotD=new Set(),cur=null;if(res){res.steps.slice(0,k+1).forEach(s=>{s.links.forEach(l=>hotL.add(l));if(s.dev!=null)hotD.add(s.dev)});cur=res.steps[k]&&res.steps[k].dev}
 let s="";n.l.forEach(l=>{const a=nxDev(l.a),b=nxDev(l.b),hot=hotL.has(l.id);s+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot?"#2fbfa5":n.selL===l.id?"#4f7cff":"#9fb2e6"}" stroke-width="${hot?6:n.selL===l.id?5:4}" stroke-linecap="round"/>`;
  [[a,b],[b,a]].forEach(([r,o])=>{const i=r.k==="router"&&l.i[r.id];if(i){const dx=o.x-r.x,dy=o.y-r.y,d=Math.hypot(dx,dy)||1,px=r.x+dx/d*58,py=r.y+dy/d*58;s+=`<text x="${px}" y="${py-4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e94f37" stroke="#fff" stroke-width="3.5" paint-order="stroke">${nxEsc(i.ip)}/${i.p}</text>`}})});
 n.e.forEach(d=>{s+=nxIcon(d,hotD.has(d.id),cur===d.id)});
 if(n.from){const d=nxDev(n.from);if(d)s+=`<circle cx="${d.x}" cy="${d.y}" r="38" fill="none" stroke="#f6a623" stroke-width="4" stroke-dasharray="8 6"/>`}
 if(!n.e.length)s+=`<text x="${NW.W/2}" y="${NW.H/2}" text-anchor="middle" font-size="18" font-weight="800" fill="#9fb2e6">Pick a device below, tap here to place it, or load an example</text>`;sv.innerHTML=s}
function nxRead(){const r=$("nxr");if(!r)return;let h="";
 if(nx.mode==="bits"){const b=nx.b;h=b.err?`<span class="lb-err">${nxEsc(b.err)}</span>`:`<span class="lb-chip x">${b.v}</span><span class="lb-chip" style="--c:#4f7cff"><i></i>${b.v.toString(2).padStart(b.n,"0")}</span><span class="lb-chip" style="--c:#e94f37"><i></i>0x${b.v.toString(16).toUpperCase()}</span>`}
 else if(nx.mode==="sub"){const c=nxSubCalc();h=c?`<span class="lb-chip x">/${c.p}</span><span class="lb-chip" style="--c:#4f7cff"><i></i>${nxS(c.net)}</span><span class="lb-chip" style="--c:#e94f37"><i></i>${c.hosts.toLocaleString()} hosts</span>`:`<span class="lb-err">Not a valid address</span>`}
 else{const n=nx.net,ck=nxChecks();if(n.msg)h=`<span class="lb-err">${nxEsc(n.msg)}</span>`;else if(n.res){const R=n.res;h=`<button class="lb-sg" data-nx="kp">◀</button><span class="lb-chip ${R.ok?"x":""}" style="${R.ok?"":"--c:#e94f37"}">${R.ok&&n.k===R.steps.length-1?"✔ delivered":!R.ok&&n.k===R.steps.length-1?"✖ failed":"step "+(n.k+1)+" of "+R.steps.length}</span><button class="lb-sg" data-nx="kn">▶</button>`}else h=`<span class="lb-chip" style="--c:#4f7cff"><i></i>${n.e.length} devices</span><span class="lb-chip" style="--c:${ck.length?"#e94f37":"#2fbfa5"}"><i></i>${ck.length?ck.length+" to fix":"no problems"}</span>`}
 r.innerHTML=h}
/* ---------- screen ---------- */
const nxIn=(k,lab,val,ph)=>`<label class="nx-fl"><span>${lab}</span><input class="lb-in" id="nxf-${k}" data-nxf="${k}" value="${nxEsc(val)}" placeholder="${ph||""}" autocomplete="off" spellcheck="false"></label>`;
function nxSelHtml(){const n=nx.net;if(n.selL){const l=n.l.find(x=>x.id===n.selL);if(!l)return"";const a=nxDev(l.a),b=nxDev(l.b);return`<div class="lb-fr"><b style="background:#1b2a5c">⎯</b><span style="font-weight:800;color:#1b2a5c">Cable ${nxEsc(a.name)} – ${nxEsc(b.name)}</span></div><div class="lb-seg"><button class="lb-sg" data-nx="rm" style="color:#e94f37;border-color:#e94f37">✕ Remove cable</button></div>`}
 const d=nxDev(n.sel);if(!d)return`<div class="lb-hint">Tap a device on the grid to edit its name and addresses.</div>`;let h=`<div class="lb-fr"><b style="background:#1b2a5c">${d.k==="host"?"PC":d.k==="sw"?"SW":"R"}</b><span style="font-weight:800;color:#1b2a5c">${NWK[d.k]}</span></div>`+nxIn("name","Name",d.name);
 if(d.k==="host")h+=nxIn("ip","IP address",d.ip)+nxIn("p","Prefix /",String(d.p))+`<div class="lb-hint">Mask: ${nxS(nxM(d.p))}</div>`+nxIn("gw","Default gateway",d.gw,"e.g. 192.168.1.1");
 if(d.k==="router"){nxLinks(d).forEach(l=>{const o=nxDev(l.a===d.id?l.b:l.a),i=l.i[d.id];h+=`<div class="nx-if"><b>Interface to ${nxEsc(o.name)}</b><div class="nx-pair"><input class="lb-in" id="nxi-${l.id}" data-nxi="${l.id}" data-w="ip" value="${nxEsc(i.ip)}" autocomplete="off" spellcheck="false"><span>/</span><input class="lb-in" id="nxp-${l.id}" data-nxi="${l.id}" data-w="p" value="${i.p}" autocomplete="off"></div></div>`});h+=nxIn("def","Default route (next hop)",d.def,"empty = none")}
 return h+`<div class="lb-seg"><button class="lb-sg" data-nx="rm" style="color:#e94f37;border-color:#e94f37">✕ Delete</button></div>`}
function nxSendHtml(){const n=nx.net,hs=n.e.filter(e=>e.k==="host"),sel=(k,v)=>`<select class="lb-in" data-nxf="${k}" id="nxf-${k}"><option value="">choose…</option>${hs.map(h=>`<option value="${h.id}"${String(v)===String(h.id)?" selected":""}>${nxEsc(h.name)} (${nxEsc(h.ip)})</option>`).join("")}</select>`;
 let h=`<label class="nx-fl"><span>From</span>${sel("src",n.src)}</label><label class="nx-fl"><span>To</span>${sel("dst",n.dst)}</label>${nxIn("ttl","TTL",String(n.ttl))}<button class="lb-add" data-nx="send">SEND THE PACKET</button>`;
 if(n.res){h+=`<div class="nx-steps">${n.res.steps.map((s,i)=>`<div class="nx-st${i===n.k?" cur":""}${i>n.k?" later":""}${s.t.startsWith("✖")?" bad":s.t.startsWith("✔")?" good":""}" data-nx="goto" data-i="${i}"><i>${i+1}</i><span>${s.t}</span></div>`).join("")}</div>`}return h}
const NWEX=[["Two PCs on one switch",()=>{const a=nxAddDev("host",150,230,{ip:"192.168.1.10",p:24}),b=nxAddDev("host",610,230,{ip:"192.168.1.20",p:24}),s=nxAddDev("sw",380,230);nxLink(a,s);nxLink(s,b)}],
 ["Two subnets and a router",()=>{const a=nxAddDev("host",90,150,{ip:"192.168.1.10",p:24,gw:"192.168.1.1"}),s1=nxAddDev("sw",230,230),r=nxAddDev("router",380,230),s2=nxAddDev("sw",530,230),b=nxAddDev("host",670,150,{ip:"192.168.2.20",p:24,gw:"192.168.2.1"});nxAddDev("host",90,330,{ip:"192.168.1.11",p:24,gw:"192.168.1.1"});nxLink(a,s1);nxLink(s1,r,null,{ip:"192.168.1.1",p:24});nxLink(r,s2,{ip:"192.168.2.1",p:24});nxLink(s2,b);const c=nx.net.e[5];nxLink(c,s1)}],
 ["Wrong gateway (fails)",()=>{const a=nxAddDev("host",90,230,{ip:"192.168.1.10",p:24,gw:"192.168.1.254"}),s1=nxAddDev("sw",230,230),r=nxAddDev("router",380,230),s2=nxAddDev("sw",530,230),b=nxAddDev("host",670,230,{ip:"192.168.2.20",p:24,gw:"192.168.2.1"});nxLink(a,s1);nxLink(s1,r,null,{ip:"192.168.1.1",p:24});nxLink(r,s2,{ip:"192.168.2.1",p:24});nxLink(s2,b)}],
 ["Three routers in a row",()=>{const a=nxAddDev("host",60,230,{ip:"10.0.1.10",p:24,gw:"10.0.1.1"}),r1=nxAddDev("router",230,230,{def:"10.0.12.2"}),r2=nxAddDev("router",380,230,{def:"10.0.23.2"}),r3=nxAddDev("router",530,230),b=nxAddDev("host",700,230,{ip:"10.0.3.10",p:24,gw:"10.0.3.1"});nxLink(a,r1,null,{ip:"10.0.1.1",p:24});nxLink(r1,r2,{ip:"10.0.12.1",p:30},{ip:"10.0.12.2",p:30});nxLink(r2,r3,{ip:"10.0.23.1",p:30},{ip:"10.0.23.2",p:30});nxLink(r3,b,{ip:"10.0.3.1",p:24})}],
 ["TTL runs out",()=>{NWEX[3][1]();nx.net.ttl=2}]];
function nxLoadEx(i){const keep=nx.net.tool;nx.net={e:[],l:[],nid:0,lid:0,tool:"sel",sel:null,selL:null,from:null,src:null,dst:null,ttl:64,res:null,k:0,msg:"",drag:null};NWEX[i][1]();const hs=nx.net.e.filter(e=>e.k==="host");nx.net.src=hs[0].id;nx.net.dst=hs[hs.length>2&&i===1?1:hs.length-1].id;if(i===1)nx.net.dst=hs[1].id;LK.open.nxn=Object.assign(LK.open.nxn||{},{send:true});nxRun()}
function nxRun(){const n=nx.net;n.msg="";if(!n.src||!n.dst){n.msg="Choose a source and a destination PC.";n.res=null;return}const s=nxDev(+n.src),d=nxDev(+n.dst);if(!s||!d){n.res=null;return}if(s===d){n.msg="Source and destination are the same PC.";n.res=null;return}n.res=nxSim(s.id,d.ip,Math.max(1,parseInt(n.ttl,10)||64));n.k=n.res.steps.length-1}
SCR.labnw=()=>{if(!nx)nx=nxNew();lkAfter(nxMount);const m=nx.mode;
 const modes=`<button class="lb-dk${m==="bits"?" on":""}" data-nx="mode" data-k="bits">Bits and numbers</button><button class="lb-dk${m==="sub"?" on":""}" data-nx="mode" data-k="sub">Subnets</button><button class="lb-dk${m==="net"?" on":""}" data-nx="mode" data-k="net">Network</button>`;
 if(m==="bits"){const b=nx.b,sz=[8,16,32].map(n=>`<button class="lb-dk${b.n===n?" on":""}" data-nx="size" data-k="${n}">${n} bit</button>`).join("");
  const num=`${nxIn("dec","Decimal",String(b.v))}${nxIn("bin","Binary",nxBin(b.v,b.n))}${nxIn("hex","Hexadecimal",b.v.toString(16).toUpperCase())}${nxIn("oct","Octal",b.v.toString(8))}${b.err?`<div class="nx-err">${nxEsc(b.err)}</div>`:""}<div class="lb-seg"><button class="lb-sg" data-nx="zero">Set to 0</button><button class="lb-sg" data-nx="rand">Random</button></div>`;
  const ops=`${nxIn("v2","Second number B (decimal)",String(b.v2))}<div class="lb-seg"><button class="lb-sg" data-nx="op" data-k="shl">Shift left</button><button class="lb-sg" data-nx="op" data-k="shr">Shift right</button><button class="lb-sg" data-nx="op" data-k="not">NOT</button></div><div class="lb-seg"><button class="lb-sg" data-nx="op" data-k="and">AND</button><button class="lb-sg" data-nx="op" data-k="or">OR</button><button class="lb-sg" data-nx="op" data-k="xor">XOR</button><button class="lb-sg" data-nx="op" data-k="add">A + B</button></div><div class="lb-seg"><button class="lb-sg" data-nx="use">Use the result as the number</button></div>`;
  return lkFrame({id:"nxb",name:"Networking builder",paper:SCR_NW_BITS(),docks:[modes,sz],read:"nxr",open:{num:true,ops:true},secs:[["num","NUMBER","#","#4f7cff",num],["ops","OPERATIONS","⊕","#e94f37",ops],["wk","DECIMAL TO BINARY WORKING","÷","#2fbfa5",nxDivWork()]]})}
 if(m==="sub"){const s=nx.s,sp=[2,4,8,16,32,64].map(n=>`<button class="lb-sg${s.N===n?" on":""}" data-nx="split" data-k="${n}">${n}</button>`).join("");
  const adr=`${nxIn("ip","IP address",s.ip)}<div class="lb-sl"><label><span>Prefix length</span><output id="nxpo">/${s.p}</output></label><input type="range" min="0" max="32" step="1" value="${s.p}" data-nxr="p" style="--p:${s.p/32*100}%"></div>${nxIn("mask","Subnet mask",nxS(nxM(s.p)))}`;
  const spl=`<div class="lb-seg" style="margin:0">${sp}</div>${nxIn("test","Is this address in the subnet?",s.test)}`;
  const hs=`${nxIn("H","Hosts needed",String(s.H))}<div class="lb-hint" id="nxh">${nxNeed()}</div>`;
  return lkFrame({id:"nxs",name:"Networking builder",paper:SCR_NW_SUB(),docks:[modes],read:"nxr",open:{adr:true,spl:true},secs:[["adr","ADDRESS AND MASK","⌗","#4f7cff",adr],["spl","SPLIT AND TEST","⑂","#e94f37",spl],["hs","HOW BIG A SUBNET?","⊞","#2fbfa5",hs]]})}
 const n=nx.net,T=[["sel","✥","Select"],["host","▭","PC"],["sw","▬","Switch"],["router","◉","Router"],["link","⎯","Cable"],["del","✕","Delete"]];
 const tools=T.map(([k,i,t])=>`<button class="lb-dk${n.tool===k?" on":""}" data-nx="tool" data-k="${k}">${i} ${t}</button>`).join("")+`<button class="lb-dk" data-nx="clr">↺ Clear all</button>`;
 const ck=nxChecks(),cks=ck.length?ck.map(t=>`<div class="nx-ck">⚠ ${nxEsc(t)}</div>`).join(""):`<div class="lb-hint">No problems found: no duplicate addresses and every device is connected.</div>`;
 return lkFrame({id:"nxn",name:"Networking builder",W:NW.W,H:NW.H,canvas:`<svg id="nxs" viewBox="0 0 ${NW.W} ${NW.H}"></svg>`,docks:[modes,tools],read:"nxr",open:{sel:true,send:true},secs:[["sel","SELECTED","✎","#e94f37",nxSelHtml()],["send","SEND A PACKET","➤","#4f7cff",nxSendHtml()],["ex","EXAMPLES","⌂","#2fbfa5",`<div class="lb-seg" style="margin:0">${NWEX.map((e,i)=>`<button class="lb-sg" data-nx="ex" data-i="${i}">${e[0]}</button>`).join("")}</div>`],["ck","CHECKS","✓","#8a5cf6",cks]]})};
function nxNeed(){const H=parseInt(nx.s.H,10);if(!(H>=0))return"Type a number of hosts.";const bits=Math.max(2,Math.ceil(Math.log2(H+2))),p=32-bits;return H<=0?"At least 1 host.":`${H} hosts + the network address + the broadcast address = ${H+2} addresses. The next power of two is 2<sup>${bits}</sup> = ${Math.pow(2,bits)}, so you need ${bits} host bits: prefix <b>/${p}</b> (mask ${nxS(nxM(p))}), which gives ${Math.pow(2,bits)-2} usable hosts.`+(H===2?" (A /31 also works for a link between two routers.)":"")}
function nxMount(){const sv=$("nxs");if(!sv){lkMount(0,0);nxRead();return}lkMount(NW.W,NW.H);nxSvg();nxRead();
 if(sv._lkBound)return;sv._lkBound=true;
 const n=nx.net,pt=e=>{const r=sv.getBoundingClientRect();return{x:(e.clientX-r.left)*NW.W/r.width,y:(e.clientY-r.top)*NW.H/r.height}};
 const hit=p=>{for(let i=n.e.length-1;i>=0;i--){const d=n.e[i];if(Math.abs(p.x-d.x)<=32&&Math.abs(p.y-d.y)<=28)return d}return null};
 const hitL=p=>{for(const l of n.l){const a=nxDev(l.a),b=nxDev(l.b),dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y);if(d<9)return l}return null};
 const sn=v=>Math.round(v/10)*10,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 sv.addEventListener("pointerdown",e=>{const p=pt(e),h=hit(p);n.msg="";const t=n.tool;
  if(t==="del"){if(h){n.l=n.l.filter(l=>l.a!==h.id&&l.b!==h.id);n.e=n.e.filter(d=>d!==h);if(n.sel===h.id)n.sel=null;if(n.src===h.id)n.src=null;if(n.dst===h.id)n.dst=null;n.res=null;lkRefresh("labnw")}else{const l=hitL(p);if(l){n.l=n.l.filter(x=>x!==l);n.res=null;lkRefresh("labnw")}}return}
  if(t==="link"){if(!h){n.from=null;nxSvg();return}if(!n.from){n.from=h.id;nxSvg();return}if(n.from===h.id){n.from=null;nxSvg();return}const a=nxDev(n.from);n.from=null;
   const cap=d=>d.k==="host"?1:d.k==="router"?4:99,dup=n.l.some(l=>(l.a===a.id&&l.b===h.id)||(l.a===h.id&&l.b===a.id));
   if(dup)n.msg="Those two are already joined.";else if(nxLinks(a).length>=cap(a))n.msg=a.name+" has no free port ("+(a.k==="host"?"a PC has one cable":"a router has four interfaces")+").";else if(nxLinks(h).length>=cap(h))n.msg=h.name+" has no free port ("+(h.k==="host"?"a PC has one cable":"a router has four interfaces")+").";else{nxLink(a,h);n.res=null}lkRefresh("labnw");return}
  if(t!=="sel"){const d=nxAddDev(t,cl(sn(p.x),40,NW.W-40),cl(sn(p.y),40,NW.H-60));n.sel=d.id;n.selL=null;n.tool="sel";n.res=null;lkRefresh("labnw");return}
  const was=n.sel;if(h){n.sel=h.id;n.selL=null;n.drag={d:h,ox:h.x-p.x,oy:h.y-p.y,mv:false};sv.setPointerCapture(e.pointerId);e.preventDefault()}else{const l=hitL(p);n.sel=null;n.selL=l?l.id:null}if(was!==n.sel||!h)lkRefresh("labnw");else nxSvg()});
 sv.addEventListener("pointermove",e=>{if(!n.drag)return;const p=pt(e),d=n.drag.d;d.x=cl(sn(p.x+n.drag.ox),40,NW.W-40);d.y=cl(sn(p.y+n.drag.oy),40,NW.H-60);n.drag.mv=true;nxSvg()});
 const up=()=>{if(n.drag&&n.drag.mv){n.drag=null;nxSvg()}else n.drag=null};sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up)}
/* ---------- events ---------- */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-nx]");if(!t||!nx||!$("lkpaper")&&!$("nxs"))return;const a=t.dataset.nx,k=t.dataset.k,R=()=>lkRefresh("labnw");
 if(a==="mode"){nx.mode=k;R();return}
 if(a==="bit"){const i=+t.dataset.i,b=nx.b,on=Math.floor(b.v/Math.pow(2,i))%2;b.v+=on?-Math.pow(2,i):Math.pow(2,i);b.err="";b.res=null;R();return}
 if(a==="size"){const b=nx.b;b.n=+k;b.v=b.v%Math.pow(2,b.n);b.res=null;b.err="";R();return}
 if(a==="zero"){nx.b.v=0;nx.b.res=null;R();return}if(a==="rand"){nx.b.v=Math.floor(Math.random()*Math.pow(2,nx.b.n));nx.b.res=null;nx.b.err="";R();return}
 if(a==="op"){nxOp(k);R();return}
 if(a==="use"){const b=nx.b;if(b.res){const row=b.res.rows[b.res.rows.length-1][1].replace(/\s/g,"");const bits=row.replace(/^.* /,"");const v=parseInt(row.slice(-b.n),2);if(!isNaN(v)){b.v=v;b.res=null}}R();return}
 if(a==="split"){nx.s.N=+k;R();return}
 if(a==="tool"){nx.net.tool=k;nx.net.from=null;nx.net.msg="";R();return}
 if(a==="clr"){nx.net=nxNew().net;R();return}
 if(a==="ex"){nxLoadEx(+t.dataset.i);R();return}
 if(a==="send"){nxRun();R();return}
 if(a==="kp"||a==="kn"){const n=nx.net;if(n.res){n.k=Math.max(0,Math.min(n.res.steps.length-1,n.k+(a==="kn"?1:-1)));nxSvg();nxRead();const st=document.querySelectorAll(".nx-st");st.forEach((x,i)=>{x.classList.toggle("cur",i===n.k);x.classList.toggle("later",i>n.k)})}return}
 if(a==="goto"){const n=nx.net;n.k=+t.dataset.i;nxSvg();nxRead();document.querySelectorAll(".nx-st").forEach((x,i)=>{x.classList.toggle("cur",i===n.k);x.classList.toggle("later",i>n.k)});return}
 if(a==="rm"){const n=nx.net;if(n.selL){n.l=n.l.filter(l=>l.id!==n.selL);n.selL=null}else if(n.sel){const id=n.sel;n.l=n.l.filter(l=>l.a!==id&&l.b!==id);n.e=n.e.filter(d=>d.id!==id);n.sel=null;if(n.src===id)n.src=null;if(n.dst===id)n.dst=null}n.res=null;R();return}});
document.addEventListener("change",e=>{const el=e.target;if(!nx||!el.dataset)return;const R=()=>lkRefresh("labnw");
 if(el.dataset.nxi!=null){const l=nx.net.l.find(x=>x.id===+el.dataset.nxi),d=nxDev(nx.net.sel);if(l&&d&&l.i[d.id]){if(el.dataset.w==="ip")l.i[d.id].ip=el.value.trim();else{const p=parseInt(el.value,10);if(p>=0&&p<=32)l.i[d.id].p=p}nx.net.res=null;R()}return}
 const k=el.dataset.nxf;if(k==null)return;const v=el.value;
 if(nx.mode==="bits"){if(["dec","bin","hex","oct"].includes(k)){nxBitsField(k,v);nx.b.res=null}else if(k==="v2"){const x=parseInt(v,10);nx.b.v2=isNaN(x)?0:Math.max(0,Math.min(Math.pow(2,nx.b.n)-1,x))}R();return}
 if(nx.mode==="sub"){if(k==="ip")nx.s.ip=v.trim();else if(k==="test")nx.s.test=v.trim();else if(k==="H")nx.s.H=v;else if(k==="mask"){const m=nxP(v);if(m!=null){let p=0;while(p<32&&(m&Math.pow(2,31-p)))p++;if(nxM(p)===m)nx.s.p=p}}R();return}
 const n=nx.net,d=nxDev(n.sel);
 if(k==="src"){n.src=v?+v:null;nxRun();R();return}if(k==="dst"){n.dst=v?+v:null;nxRun();R();return}if(k==="ttl"){n.ttl=v;return}
 if(d){if(k==="name")d.name=v.trim()||d.name;else if(k==="ip")d.ip=v.trim();else if(k==="gw")d.gw=v.trim();else if(k==="def")d.def=v.trim();else if(k==="p"){const p=parseInt(v,10);if(p>=0&&p<=32)d.p=p}n.res=null;R()}});
document.addEventListener("input",e=>{const el=e.target;if(!nx||!el.dataset||el.dataset.nxr!=="p")return;nx.s.p=+el.value;el.style.setProperty("--p",nx.s.p/32*100+"%");const o=$("nxpo");if(o)o.textContent="/"+nx.s.p;const pp=$("lkpaper");if(pp)pp.innerHTML=SCR_NW_SUB();const m=$("nxf-mask");if(m)m.value=nxS(nxM(nx.s.p));nxRead()});
document.addEventListener("keydown",e=>{const el=e.target;if(el&&el.dataset&&(el.dataset.nxf!=null||el.dataset.nxi!=null)){e.stopPropagation();if(e.key==="Enter"){e.preventDefault();el.blur()}}},true);
function nxOpen(){nx=nxNew();S.tab="labs";scr("labnw")}
