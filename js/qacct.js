/* Gradis accounting engine: journal, T-accounts, trial balance, financial statements, ledger figures, lesson beats. */
const AX_AL=[["debtors","tradereceivables","accountsreceivable","receivables"],["creditors","tradepayables","accountspayable","payables"],["sales","revenue","turnover"],["stock","inventory"],["capital","ownersequity","ownerscapital"],["bank","bankaccount"],["cash","cashinhand","cashatbank"]];
const axNorm=s=>String(s==null?"":s).toLowerCase().replace(/a\/c/g,"").replace(/\baccount\b/g,"").replace(/[^a-z0-9]/g,"");
function axKey(q,s){const n=axNorm(s);const al=q&&q.alias?Object.entries(q.alias).map(([k,v])=>[k].concat(v).map(axNorm)):[];for(const g of AX_AL.concat(al))if(g.includes(n))return g[0];return n}
const axNum=s=>{const t=String(s==null?"":s).replace(/[^0-9.\-]/g,"");if(t===""||t==="-"||t===".")return NaN;return parseFloat(t)};
const axEq=(a,b)=>Math.abs(a-b)<0.005;
function axFmt(n){const r=Math.round(n*100)/100;return r.toLocaleString("en-US",{minimumFractionDigits:Number.isInteger(r)?0:2,maximumFractionDigits:2})}
const axSide=s=>s==="d"||s==="dr"?"Dr":"Cr";const axSd=b=>b[2]==="dr"?"d":"c";
/* ---------- T-account derivation ---------- */
function axTA(q){const L=(q.accounts||[]).map(a=>typeof a==="string"?{name:a,dr:[],cr:[]}:{name:a.name,open:a.open,dr:(a.dr||[]).map(x=>x.slice()),cr:(a.cr||[]).map(x=>x.slice())});
 (q.transactions||[]).forEach((t,k)=>{const d=L.find(a=>a.name===t.dr),c=L.find(a=>a.name===t.cr),dt=t.date?t.date+" ":"";if(d)d.dr.push([dt+t.cr,t.amt,k]);if(c)c.cr.push([dt+t.dr,t.amt,k])});return L}
function axBal(a){const sd=(a.open&&a.open[0]==="dr"?a.open[1]:0)+a.dr.reduce((s,x)=>s+x[1],0),sc=(a.open&&a.open[0]==="cr"?a.open[1]:0)+a.cr.reduce((s,x)=>s+x[1],0);return{sd,sc,bal:sd-sc}}
function axTHtml(L,o){o=o||{};let h='<div class="actg">';L.forEach(a=>{const B=axBal(a);let Dl=a.dr.map(x=>({l:x[0],v:x[1],k:x[2]})),Cl=a.cr.map(x=>({l:x[0],v:x[1],k:x[2]}));
  if(a.open)(a.open[0]==="dr"?Dl:Cl).unshift({l:"Balance b/d",v:a.open[1]});
  if(o.post){Dl=[];Cl=[];(o.post.p||[]).forEach((p,i)=>{if(p.acct!==a.name)return;(p.side==="d"?Dl:Cl).push({l:"#"+(p.t+1),v:o.post.tx[p.t].amt,px:i,st:o.post.st&&o.post.st[i]})})}
  let tot=null,bd=null;if(o.bal&&!o.post){const T=Math.max(B.sd,B.sc);if(B.bal>0){Cl.push({l:"Balance c/d",v:B.bal,b:1});bd={s:"d",v:B.bal}}else if(B.bal<0){Dl.push({l:"Balance c/d",v:-B.bal,b:1});bd={s:"c",v:-B.bal}}tot=T}
  const n=Math.max(Dl.length,Cl.length,1);let rows="";
  const cell=(x)=>x?`<td class="l${x.b?" cd":""}"${x.k!=null?` data-li="${x.k}"`:""}>${esc(x.l)}</td><td class="n${x.st?" "+x.st:""}"${x.k!=null?` data-li="${x.k}"`:""}${x.px!=null?` data-ac="px|${x.px}"`:""}>${axFmt(x.v)}</td>`:'<td class="l"></td><td class="n"></td>';
  for(let i=0;i<n;i++)rows+=`<tr>${cell(Dl[i])}${cell(Cl[i])}</tr>`;
  if(tot!=null)rows+=`<tr class="tot"><td></td><td class="n">${axFmt(tot)}</td><td></td><td class="n">${axFmt(tot)}</td></tr><tr><td class="l cd">${bd.s==="d"?"Balance b/d":""}</td><td class="n">${bd.s==="d"?axFmt(bd.v):""}</td><td class="l cd">${bd.s==="c"?"Balance b/d":""}</td><td class="n">${bd.s==="c"?axFmt(bd.v):""}</td></tr>`;
  const sel=o.post&&o.post.sel!=null;
  h+=`<div class="act"><div class="acth">${esc(a.name)}</div><table class="actt"><thead><tr><th colspan="2">${sel?`<button type="button" class="acpb" data-ac="pt|${esc(a.name)}|d">Dr ▸ place here</button>`:"Dr"}</th><th colspan="2">${sel?`<button type="button" class="acpb" data-ac="pt|${esc(a.name)}|c">Cr ▸ place here</button>`:"Cr"}</th></tr></thead><tbody>${rows}</tbody></table></div>`});return h+"</div>"}
/* ---------- journal ---------- */
function axJLines(e,s){return(s==="d"?e.dr:e.cr)||[]}
function axJHtml(q,o){o=o||{};const E=q.entries||[];let h=`<div class="acjw"><table class="acj"><thead><tr><th>Date</th><th>Particulars</th><th class="n">Dr${q.cur?" "+esc(q.cur):""}</th><th class="n">Cr${q.cur?" "+esc(q.cur):""}</th></tr></thead>`;
 E.forEach((e,ei)=>{h+=`<tbody data-li="${ei}">`;let first=1;["d","c"].forEach(s=>axJLines(e,s).forEach((ln,i)=>{const dt=first?esc(e.date||""):"";first=0;
  if(o.edit){const L=o.a.e[ei][s][i],st=o.st&&o.st[ei]&&o.st[ei][s][i],cl=st==null?"":st===1?" ok":st>0?" part":" bad";
   const ac=`<input class="aci${cl}" data-ai="J|${ei}|${s}|${i}|a" value="${esc(L.a)}" placeholder="${s==="c"?"To … account":"Account"}" autocomplete="off" spellcheck="false"${o.ch?" disabled":""}>`,am=`<input class="acn${cl}" data-ai="J|${ei}|${s}|${i}|v" value="${esc(L.v)}" inputmode="decimal" placeholder="0" autocomplete="off"${o.ch?" disabled":""}>`;
   h+=`<tr class="${s==="c"?"cr":""}"><td class="djd">${dt}</td><td>${ac}</td><td class="n">${s==="d"?am:""}</td><td class="n">${s==="c"?am:""}</td></tr>`}
  else h+=`<tr class="${s==="c"?"cr":""}"><td class="djd">${dt}</td><td>${s==="c"?'<span class="to">To</span> ':""}${esc(ln[0])}</td><td class="n">${s==="d"?axFmt(ln[1]):""}</td><td class="n">${s==="c"?axFmt(ln[1]):""}</td></tr>`}));
  if(e.narr)h+=`<tr class="nar"><td></td><td colspan="3">(${esc(e.narr)})</td></tr>`;h+="</tbody>"});return h+"</table></div>"}
function axJMatch(q,a){const E=q.entries||[];let sc=0,tot=0;const st=[];
 E.forEach((e,ei)=>{const so={d:[],c:[]};["d","c"].forEach(s=>{const ex=axJLines(e,s).map(x=>[axKey(q,x[0]),x[1]]),ls=(a&&a.e[ei]?a.e[ei][s]:[]),used=ex.map(()=>0),res=ls.map(()=>0);tot+=ex.length;
   ls.forEach((L,j)=>{const k=axKey(q,L.a),v=axNum(L.v);const i=ex.findIndex((x,i)=>!used[i]&&k&&x[0]===k&&axEq(v,x[1]));if(i>=0){used[i]=1;res[j]=1}});
   ls.forEach((L,j)=>{if(res[j])return;const k=axKey(q,L.a);const i=ex.findIndex((x,i)=>!used[i]&&k&&x[0]===k);if(i>=0){used[i]=1;res[j]=.5}});
   res.forEach(r=>sc+=r);so[s]=res});st.push(so)});return{sc,tot,st}}
/* ---------- trial balance ---------- */
function axTbHtml(q,o){o=o||{};const B=q.balances||[];let sd=0,sc=0;let h=`<div class="acjw"><table class="acj tb"><thead><tr><th>Account</th><th class="n">Dr${q.cur?" "+esc(q.cur):""}</th><th class="n">Cr${q.cur?" "+esc(q.cur):""}</th></tr></thead><tbody>`;
 B.forEach((b,i)=>{if(o.omit&&b[0]===o.omit)return;const sh=o.sort?(o.a.s[b[0]]||""):axSd(b);
  if(sh==="d")sd+=b[1];else if(sh==="c")sc+=b[1];
  const cl=o.st&&o.st[b[0]]?" "+o.st[b[0]]:"";
  const c=s=>o.sort&&!o.ch?`<td class="n"><button type="button" class="tbc${sh===s?" on":""}${sh===s?cl:""}" data-ac="ts|${esc(b[0])}|${s}">${sh===s?axFmt(b[1]):"tap"}</button></td>`:`<td class="n${sh===s?cl:""}">${sh===s?axFmt(b[1]):""}</td>`;
  h+=`<tr data-li="${i}"><td>${esc(b[0])}</td>${c("d")}${c("c")}</tr>`});
 if(o.totals)h+=`<tr class="tot"><td>Totals</td><td class="n">${o.edit?`<input class="acn${o.tcl&&o.tcl.d||""}" data-ai="T|d" value="${esc(o.a.t.d)}" inputmode="decimal" placeholder="0"${o.ch?" disabled":""}>`:axFmt(sd)}</td><td class="n">${o.edit?`<input class="acn${o.tcl&&o.tcl.c||""}" data-ai="T|c" value="${esc(o.a.t.c)}" inputmode="decimal" placeholder="0"${o.ch?" disabled":""}>`:axFmt(sc)}</td></tr>`;
 else if(o.sums)h+=`<tr class="tot"><td>Totals</td><td class="n">${axFmt(sd)}</td><td class="n">${axFmt(sc)}</td></tr>`;
 return h+"</tbody></table></div>"}
function axTbSums(q){let sd=0,sc=0;(q.balances||[]).forEach(b=>{if(b[2]==="dr")sd+=b[1];else sc+=b[1]});return{sd,sc}}
/* ---------- statements ---------- */
function axStVals(q){const R=q.rows||[],V=[];const val=i=>{if(V[i]!==undefined)return V[i];const r=R[i];let v=r.v;if(r.sum||r.minus){const c=(r.sum||[]).reduce((s,j)=>s+val(j),0)-(r.minus||[]).reduce((s,j)=>s+val(j),0);v=c}V[i]=v;return v};R.forEach((r,i)=>val(i));return V}
function axStHtml(q,o){o=o||{};const R=q.rows||[],V=axStVals(q);let h=`<div class="acjw"><div class="acst"><div class="acsh">${esc(q.title||"")}</div>${q.sub?`<div class="acss">${esc(q.sub)}</div>`:""}<table class="acj st"><tbody>`;
 R.forEach((r,i)=>{if(r.h){h+=`<tr class="hd" data-li="${i}"><td colspan="2">${esc(r.label)}</td></tr>`;return}
  const cl=o.st&&o.st[i]?" "+o.st[i]:"";let cellv;
  if(r.blank&&o.edit)cellv=`<input class="acn${cl}" data-ai="S|${i}" value="${esc(o.a[i]||"")}" inputmode="decimal" placeholder="?" autocomplete="off"${o.ch?" disabled":""}>`;
  else cellv=r.blank&&!o.show?"":(r.neg?"("+axFmt(Math.abs(V[i]))+")":axFmt(V[i]));
  h+=`<tr class="${r.total?"tot":""}${r.sub2?" ind":""}" data-li="${i}"><td class="lb">${esc(r.label)}</td><td class="n">${cellv}</td></tr>`});return h+"</tbody></table></div></div>"}
/* ---------- figures (read only) ---------- */
function axLedger(sp,id){let h="";const k=sp.kind;
 if(k==="journal")h=axJHtml(sp);else if(k==="t"||k==="taccount")h=axTHtml(axTA(sp),{bal:sp.bal});else if(k==="tb")h=axTbHtml(sp,{sums:sp.sums!==false});else if(k==="statement")h=axStHtml(sp,{show:true});
 return `<div class="card acfig" data-acf="${id}">${sp.title?`<div class="actl">${esc(sp.title)}</div>`:""}${h}</div>`}
function axFigure(q,R){return q.ledger?axLedger(q.ledger,"q"):""}
/* ---------- question logic ---------- */
function axInit(q){switch(q.type){
 case"journal":return{e:(q.entries||[]).map(e=>({d:(e.dr||[]).map(()=>({a:"",v:""})),c:(e.cr||[]).map(()=>({a:"",v:""}))}))};
 case"taccount":return q.mode==="balance"?{b:{}}:{p:[],sel:null};
 case"tb":return q.mode==="find"?{v:"",s:""}:{s:{},t:{d:"",c:""}};
 case"statement":return{}}return null}
function axAskList(q){return(q.ask&&q.ask.length?q.ask:axTA(q).map(a=>a.name))}
function axScore(q,a){if(!a)return 0;switch(q.type){
 case"journal":{const m=axJMatch(q,a);return m.tot?m.sc/m.tot:0}
 case"taccount":{if(q.mode==="balance"){const L=axTA(q),ask=axAskList(q);let sc=0;ask.forEach(n=>{const A=L.find(x=>x.name===n),B=axBal(A),r=a.b[n]||{v:"",s:""},ev=Math.abs(B.bal),es=B.bal>0?"dr":B.bal<0?"cr":"";if(axEq(axNum(r.v),ev))sc+=.6;if(es===""?(axEq(axNum(r.v),0)):r.s===es)sc+=.4});return sc/ask.length}
  const n=(q.transactions||[]).length;let sc=0;q.transactions.forEach((t,k)=>{if((a.p||[]).some(p=>p.t===k&&p.side==="d"&&p.acct===t.dr))sc++;if((a.p||[]).some(p=>p.t===k&&p.side==="c"&&p.acct===t.cr))sc++});
  const wrong=(a.p||[]).filter(p=>{const t=q.transactions[p.t];return!(t&&((p.side==="d"&&p.acct===t.dr)||(p.side==="c"&&p.acct===t.cr)))}).length;return Math.max(0,sc-wrong*.5)/(2*n)}
 case"tb":{if(q.mode==="find"){const it=(q.balances||[]).find(b=>b[0]===q.omit);let sc=0;if(axEq(axNum(a.v),it[1]))sc+=.6;if(a.s===axSd(it))sc+=.4;return sc}
  let n=q.balances.length,sc=0;q.balances.forEach(b=>{if(a.s[b[0]]===axSd(b))sc++});if(q.totals){const T=axTbSums(q);n+=2;if(axEq(axNum(a.t.d),T.sd))sc++;if(axEq(axNum(a.t.c),T.sc))sc++}return sc/n}
 case"statement":{const V=axStVals(q),bl=q.rows.map((r,i)=>r.blank?i:-1).filter(i=>i>=0);let sc=0;bl.forEach(i=>{const x=axNum(a[i]),e=V[i];if(axEq(x,e)||(q.rows[i].neg&&axEq(Math.abs(x),Math.abs(e))))sc++});return bl.length?sc/bl.length:0}}return 0}
function axAnswered(q,a){if(!a)return false;switch(q.type){
 case"journal":return a.e.some(e=>e.d.concat(e.c).some(l=>l.a.trim()!==""||l.v.trim()!==""));
 case"taccount":return q.mode==="balance"?Object.values(a.b).some(r=>String(r.v).trim()!==""):(a.p||[]).length>0;
 case"tb":return q.mode==="find"?String(a.v).trim()!=="":Object.keys(a.s).length>0||a.t.d!==""||a.t.c!=="";
 case"statement":return Object.values(a).some(v=>String(v).trim()!=="")}return false}
function axShowC(q){switch(q.type){
 case"journal":return(q.entries||[]).map(e=>"Dr "+e.dr.map(x=>x[0]+" "+axFmt(x[1])).join(", ")+"; Cr "+e.cr.map(x=>x[0]+" "+axFmt(x[1])).join(", ")).join(" | ");
 case"taccount":if(q.mode==="balance")return axAskList(q).map(n=>{const B=axBal(axTA(q).find(x=>x.name===n));return n+": "+axFmt(Math.abs(B.bal))+(B.bal>0?" Dr":B.bal<0?" Cr":"")}).join("; ");return q.transactions.map((t,k)=>"#"+(k+1)+" Dr "+t.dr+", Cr "+t.cr).join("; ");
 case"tb":if(q.mode==="find"){const it=q.balances.find(b=>b[0]===q.omit);return it[0]+" "+axFmt(it[1])+" "+axSide(axSd(it))}return q.balances.map(b=>b[0]+" "+axSide(axSd(b))).join("; ");
 case"statement":{const V=axStVals(q);return q.rows.map((r,i)=>r.blank?r.label+" "+axFmt(V[i]):"").filter(Boolean).join("; ")}}return""}
function axShowA(q,a){if(!a)return"No answer";switch(q.type){
 case"journal":return a.e.map(e=>"Dr "+e.d.map(l=>(l.a||"?")+" "+(l.v||"?")).join(", ")+"; Cr "+e.c.map(l=>(l.a||"?")+" "+(l.v||"?")).join(", ")).join(" | ");
 case"taccount":if(q.mode==="balance")return Object.entries(a.b).map(([n,r])=>n+": "+(r.v||"?")+" "+(r.s?axSide(r.s==="dr"?"d":"c"):"")).join("; ")||"No answer";return(a.p||[]).map(p=>"#"+(p.t+1)+" → "+p.acct+" "+axSide(p.side)).join("; ")||"No answer";
 case"tb":if(q.mode==="find")return(a.v||"?")+" "+(a.s?axSide(a.s):"");return Object.entries(a.s).map(([n,s])=>n+" "+axSide(s)).join("; ")||"No answer";
 case"statement":return Object.entries(a).map(([i,v])=>q.rows[i].label+" "+(v||"?")).join("; ")||"No answer"}return""}
/* ---------- UI ---------- */
const axWrap=h=>`<div data-acw>${h}</div>`;
function axUI(q,a,ch,R){const ui=R&&R.ui||{};let h="";
 if(q.type==="journal"){const m=ch?axJMatch(q,a):null;h+=axJHtml(q,{edit:true,a,ch,st:m&&m.st});
  if(!ch&&q.bank!==false&&q.accounts&&q.accounts.length)h+=`<div class="note">Type an account, or tap one below</div><div class="tray acbank">${q.accounts.map(n=>`<button type="button" class="lab" data-ab="${esc(n)}">${esc(n)}</button>`).join("")}</div>`;
  if(ch&&axScore(q,a)<1)h+=`<div class="gro">Correct entry:</div>`+axJHtml(q)}
 else if(q.type==="taccount"){
  if(q.mode==="balance"){const L=axTA(q),ask=axAskList(q);h+=axTHtml(L,{});h+=`<div class="acbal">${ask.map(n=>{const B=axBal(L.find(x=>x.name===n)),r=a.b[n]||{v:"",s:""},es=B.bal>0?"dr":B.bal<0?"cr":"",okv=ch&&axEq(axNum(r.v),Math.abs(B.bal)),oks=ch&&(es===""?axEq(axNum(r.v),0):r.s===es);
    return `<div class="acbr"><span class="acbn">${esc(n)}</span><input class="acn${ch?okv?" ok":" bad":""}" data-ai="B|${esc(n)}" value="${esc(r.v)}" inputmode="decimal" placeholder="Balance"${ch?" disabled":""}><button type="button" class="acsd${ch?oks?" ok":" bad":""}${r.s?" on":""}" data-ac="bs|${esc(n)}"${ch?" disabled":""}>${r.s?axSide(r.s==="dr"?"d":"c"):"Dr/Cr"}</button></div>`}).join("")}</div>`;
   if(ch&&axScore(q,a)<1)h+=`<div class="gro">Balances carried down:</div>`+axTHtml(L,{bal:true})}
  else{const tx=q.transactions||[],sel=a.sel,st={};(a.p||[]).forEach((p,i)=>{const t=tx[p.t];st[i]=ch?((p.side==="d"&&p.acct===t.dr)||(p.side==="c"&&p.acct===t.cr)?"ok":"bad"):""});
   if(!ch)h+=`<div class="note">Tap a transaction, then tap the Dr or Cr side of the account. Each transaction goes in two accounts.</div>`;
   h+=`<div class="tray actx">${tx.map((t,k)=>{const nd=(a.p||[]).filter(p=>p.t===k).length;return `<button type="button" class="lab${sel===k?" sel":""}" data-ac="pc|${k}"${ch?" disabled":""}>${k+1}. ${esc(t.text||"")} · ${axFmt(t.amt)}${nd?` <i>(${nd}/2)</i>`:""}</button>`}).join("")}</div>`;
   h+=axTHtml(axTA(Object.assign({},q,{transactions:[]})),{post:{p:a.p,tx,sel:ch?null:sel,st}});
   if(ch&&axScore(q,a)<1)h+=`<div class="gro">Correct postings:</div>`+axTHtml(axTA(q),{})}}
 else if(q.type==="tb"){
  if(q.mode==="find"){const sh=q.balances.filter(b=>b[0]!==q.omit),T=sh.reduce((s,b)=>(b[2]==="dr"?s.d+=b[1]:s.c+=b[1],s),{d:0,c:0}),it=q.balances.find(b=>b[0]===q.omit);
   h+=axTbHtml(q,{omit:q.omit,sums:true});h+=`<div class="note">The totals do not agree. Find the missing figure.</div><div class="acbr"><span class="acbn">${esc(q.omit)}</span><input class="acn${ch?axEq(axNum(a.v),it[1])?" ok":" bad":""}" data-ai="F|v" value="${esc(a.v)}" inputmode="decimal" placeholder="Amount"${ch?" disabled":""}><button type="button" class="acsd${a.s?" on":""}${ch?a.s===axSd(it)?" ok":" bad":""}" data-ac="fs"${ch?" disabled":""}>${a.s?axSide(a.s):"Dr/Cr"}</button></div>`;
   if(ch&&axScore(q,a)<1)h+=`<div class="gro">Answer: ${esc(axShowC(q))}. Totals Dr ${axFmt(T.d)}, Cr ${axFmt(T.c)} before it.</div>`}
  else{const st={};if(ch)q.balances.forEach(b=>st[b[0]]=a.s[b[0]]===axSd(b)?"ok":"bad");const T=axTbSums(q),tcl=ch&&q.totals?{d:axEq(axNum(a.t.d),T.sd)?" ok":" bad",c:axEq(axNum(a.t.c),T.sc)?" ok":" bad"}:null;
   h+=axTbHtml(q,{sort:true,a,ch,st,totals:!!q.totals,edit:true,tcl});if(!ch)h+=`<div class="note">Tap the Dr or Cr column for each account${q.totals?", then type the totals":""}</div>`;
   if(ch&&axScore(q,a)<1)h+=`<div class="gro">Correct trial balance:</div>`+axTbHtml(q,{sums:true})}}
 else if(q.type==="statement"){const V=axStVals(q),st={};if(ch)q.rows.forEach((r,i)=>{if(r.blank){const x=axNum(a[i]);st[i]=axEq(x,V[i])||(r.neg&&axEq(Math.abs(x),Math.abs(V[i])))?"ok":"bad"}});
  h+=axStHtml(q,{edit:true,a,ch,st});if(ch&&axScore(q,a)<1)h+=`<div class="gro">Completed statement:</div>`+axStHtml(q,{show:true})}
 return axWrap(h)}
function axRedraw(){const R=S.run,q=curQ(),w=document.querySelector("[data-acw]");if(!R||!q||!w)return;w.outerHTML=axUI(q,R.ans[R.i],R.checked,R);refreshBtn()}
/* ---------- authoring checks ---------- */
function axCheckLedger(sp){if(!sp||typeof sp!=="object")return"ledger must be an object";const k=sp.kind;
 if(k==="journal")return axJCheck(sp);if(k==="t"||k==="taccount"){if(!Array.isArray(sp.accounts)||!sp.accounts.length)return"ledger t needs accounts";return axTCheck(sp)}
 if(k==="tb")return axTbCheck(sp);if(k==="statement")return axStCheck(sp);return"ledger.kind must be journal, t, tb or statement"}
function axJCheck(q){if(!Array.isArray(q.entries)||!q.entries.length)return"journal needs entries";for(const[i,e]of q.entries.entries()){if(!Array.isArray(e.dr)||!Array.isArray(e.cr)||!e.dr.length||!e.cr.length)return"journal entry "+(i+1)+" needs dr and cr lists of [account, amount]";
  for(const l of e.dr.concat(e.cr))if(!Array.isArray(l)||typeof l[0]!=="string"||typeof l[1]!=="number")return"journal entry "+(i+1)+": each line is [\"Account\", number]";
  const d=e.dr.reduce((s,x)=>s+x[1],0),c=e.cr.reduce((s,x)=>s+x[1],0);if(!axEq(d,c))return"journal entry "+(i+1)+" does not balance (Dr "+d+" vs Cr "+c+")"}return null}
function axTCheck(q){const names=(q.accounts||[]).map(a=>typeof a==="string"?a:a.name);if(q.transactions){for(const[k,t]of q.transactions.entries()){if(!names.includes(t.dr)||!names.includes(t.cr))return"transaction "+(k+1)+": dr and cr must be in accounts"+(t.dr===t.cr?" and different":"");if(typeof t.amt!=="number")return"transaction "+(k+1)+" needs a numeric amt"}}
 if(q.mode==="balance"&&q.ask)for(const n of q.ask)if(!names.includes(n))return"ask names an unknown account: "+n;return null}
function axTbCheck(q){if(!Array.isArray(q.balances)||!q.balances.length)return"tb needs balances: [[\"Cash\",4200,\"dr\"], ...]";for(const b of q.balances)if(!Array.isArray(b)||typeof b[1]!=="number"||!["dr","cr"].includes(b[2]))return"each tb balance is [name, number, \"dr\" or \"cr\"]";
 if(q.mode!=="find"){const T=axTbSums(q);if(!axEq(T.sd,T.sc))return"trial balance does not balance (Dr "+T.sd+" vs Cr "+T.sc+")"}else if(!q.balances.some(b=>b[0]===q.omit))return"tb find needs omit naming one balance";return null}
function axStCheck(q){if(!Array.isArray(q.rows)||!q.rows.length)return"statement needs rows";for(const[i,r]of q.rows.entries()){if(r.h)continue;if(typeof r.label!=="string")return"row "+(i+1)+" needs a label";
  if(r.sum||r.minus){for(const j of(r.sum||[]).concat(r.minus||[]))if(!Number.isInteger(j)||j<0||j>=i)return"row "+(i+1)+": sum/minus must point to earlier rows";if(typeof r.v==="number"){const c=axStVals(q)[i];}}else if(typeof r.v!=="number")return"row "+(i+1)+" needs a number v or a sum"}
 const V=axStVals(q);for(const[i,r]of q.rows.entries())if(r.sum&&typeof r.v==="number"&&!axEq(V[i],r.v))return"row "+(i+1)+": v does not match its sum";return null}
function axCheck(q){const t=q.type;let e=null;
 if(t==="journal")e=axJCheck(q);else if(t==="taccount"){if(!Array.isArray(q.accounts)||!q.accounts.length)return"taccount needs accounts";if(q.mode!=="balance"&&(!Array.isArray(q.transactions)||!q.transactions.length))return"taccount post needs transactions";e=axTCheck(q)}
 else if(t==="tb")e=axTbCheck(q);else if(t==="statement")e=axStCheck(q);
 if(e)return e;if(q.ledger)return axCheckLedger(q.ledger);return null}
/* ---------- events ---------- */
function axSet(a,k,v){const p=k.split("|");switch(p[0]){
 case"J":a.e[+p[1]][p[2]][+p[3]][p[4]]=v;break;case"B":(a.b[p[1]]=a.b[p[1]]||{v:"",s:""}).v=v;break;case"T":a.t[p[1]]=v;break;case"S":a[p[1]]=v;break;case"F":a.v=v}}
document.addEventListener("input",e=>{const el=e.target;if(!el.dataset||!el.dataset.ai)return;const R=S.run;if(!R||R.checked)return;axSet(R.ans[R.i],el.dataset.ai,el.value);refreshBtn()});
document.addEventListener("focusin",e=>{const el=e.target;if(el.dataset&&el.dataset.ai&&S.run)S.run.ui.af=el.dataset.ai});
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("[data-ab]");if(!b)return;e.preventDefault();const R=S.run;if(!R||R.checked)return;let el=R.ui.af&&document.querySelector(`[data-ai="${R.ui.af}"]`);
 if(!el||!/\|a$/.test(el.dataset.ai)||el.value.trim()!=="")el=[...document.querySelectorAll('[data-ai$="|a"]')].find(x=>x.value.trim()==="")||el;
 if(!el||!/\|a$/.test(el.dataset.ai))return;el.value=b.dataset.ab;axSet(R.ans[R.i],el.dataset.ai,el.value);R.ui.af=el.dataset.ai;refreshBtn()});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ac]");if(!b)return;const R=S.run;if(!R||R.checked)return;const q=curQ(),a=R.ans[R.i];if(!q||!a)return;const p=b.dataset.ac.split("|");
 if(p[0]==="bs"){const r=a.b[p[1]]=a.b[p[1]]||{v:"",s:""};r.s=r.s===""?"dr":r.s==="dr"?"cr":""}
 else if(p[0]==="fs")a.s=a.s===""?"d":a.s==="d"?"c":"";
 else if(p[0]==="ts"){a.s[p[1]]=a.s[p[1]]===p[2]?undefined:p[2];if(a.s[p[1]]===undefined)delete a.s[p[1]]}
 else if(p[0]==="pc")a.sel=a.sel===+p[1]?null:+p[1];
 else if(p[0]==="pt"){if(a.sel==null)return;a.p=a.p.filter(x=>!(x.t===a.sel&&x.side===p[2]));a.p.push({t:a.sel,acct:p[1],side:p[2]});const d=a.p.filter(x=>x.t===a.sel).length;if(d>=2)a.sel=null}
 else if(p[0]==="px"){a.p.splice(+p[1],1)}
 else return;axRedraw()});
/* ---------- lessons ---------- */
const _axFig=lgFlowFig,_axSnap=lgFlowSnap,_axApply=lgFlowApply,_axFCheck=lgFlowCheck;
lgFlowFig=function(f){return _axFig(f)+(f.ledger?axLedger(f.ledger,"fl"):"")};
lgFlowSnap=function(prev,b,f){const o=_axSnap(prev,b,f);const p=prev&&prev.ac!==undefined?prev.ac:(f.ledger&&f.ledger.reveal?0:999);o.ac=b.lshow!==undefined?(b.lshow==="all"?999:b.lshow):p;return o};
lgFlowApply=async function(s,animate,wait){await _axApply(s,animate,wait);const a=s.lfig&&s.lfig.ac;const w=document.querySelector('[data-acf="fl"]');if(!w||a===undefined)return;w.querySelectorAll("[data-li]").forEach(e=>{const i=+e.dataset.li;e.classList.toggle("acx",i>=a);e.classList.toggle("acg",i===a-1&&a<999)})};
lgFlowCheck=function(f){const e=_axFCheck(f);if(e)return e;if(f.ledger){const x=axCheckLedger(f.ledger);if(x)return"flow.ledger: "+x}return null};
