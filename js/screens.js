function scr(n){S.scr=n;render()}
const DEPTH={boot:-1,home:0,error:0,subjects:1,study:1,labs:1,hist:1,community:1,subres:2,list:2,decks:2,logbook:2,labv:2,labp:2,labc:2,labm:2,labo:2,labw:2,labdg:2,lablg:2,labpb:2,labac:2,labnw:2,labcht:2,labqy:2,labcd:2,labps:2,sheet:3,landing:3,q:4,flash:4,focus:4,done:5,result:5,review:6,acct:1},TABS=["home","subjects","study","hist","community"];
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
/* page transition: the old screen is copied, slides out and fades; the new one slides in. fwd=true goes deeper, false goes back. */
function slideIn(A,old,fwd){const nu=A.firstElementChild;if(!nu||!old||calm())return;
 const c=old.cloneNode(true);c.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));c.classList.remove("an");c.classList.add("out");c.setAttribute("aria-hidden","true");
 c.style.setProperty("--ox",fwd?"-26px":"26px");nu.style.setProperty("--dx",fwd?"38px":"-38px");nu.classList.add("an");A.insertBefore(c,nu);setTimeout(()=>c.remove(),340)}
function render(){document.querySelectorAll(".modal").forEach(m=>m.remove());const A=$("app"),old=A.firstElementChild,prev=S.shown;A.innerHTML=SCR[S.scr]();
 if(prev&&prev!==S.scr){const a=DEPTH[prev]==null?0:DEPTH[prev],b=DEPTH[S.scr]==null?0:DEPTH[S.scr];slideIn(A,old,b!==a?b>a:TABS.indexOf(S.scr)>=TABS.indexOf(prev))}
 S.shown=S.scr;bind();if(S.scr!=="q"&&typeof CALC!=="undefined"&&CALC.open){CALC.open=false;calcRender()}if(S.scr!=="q"&&S.scr!=="flash"&&typeof scratchClose==="function")scratchClose(true);if(S.scr!=="focus"&&typeof buddyFocusPause==="function")buddyFocusPause();if(S.scr!=="community"&&typeof commStopPoll==="function")commStopPoll();if(S.scr!=="q"&&typeof GradisAct1!=="undefined"&&typeof GradisAct1.stopEngines==="function")GradisAct1.stopEngines();if(S.scr==="acct")acPost();if(S.scr==="q"&&typeof tpAnimate==="function")tpAnimate();if(typeof sbarSync==="function"){sbarSync();if(S.scr==="q")wkFit()}if(typeof v26SbarUpgrade==="function")v26SbarUpgrade();}
const SCR={};
const stat=n=>{const so=typeof getSubject==="function"?getSubject(n):null,vf=so&&Array.isArray(so.files)&&so.files.length?new Set(so.files.map(f=>String(f).replace(/\.json$/i,""))):null;const h=HIST.filter(x=>x.s===n&&(!vf||!x.q||vf.has(String(x.q).split("/").pop().replace(/\.json$/i,""))));return{done:new Set(h.map(x=>x.q)).size,avg:h.length?Math.round(h.reduce((a,x)=>a+x.p,0)/h.length):null}};
const sh=(d,k)=>Array.from({length:k},(_,i)=>`${i+1}px ${i+1}px 0 ${d}`).join(",");
const subIcon=(x,sz)=>x.icon&&/\.svg(?:$|\?)/i.test(x.icon)?`<img src="${esc(encPath(x.icon))}" loading="lazy" alt="">`:x.ic?x.ic:`<span style="font:800 ${sz||26}px 'DM Sans';color:#fff">${esc(x.g)}</span>`;
const topBar=(t,r)=>`<div class="top"><div class="logo">${LOGO.badge(44)}${t==="gradis"?LOGO.word(38):`<div class="lw">${t}</div>`}</div>${r||""}</div>`;
let CUR=null;
async function openSubject(subOrName){
 const sub=getSubject(subOrName);
 if(!sub)return;
 const pre=typeof subjectPrereqStatus==="function"?subjectPrereqStatus(sub):{ok:true};
 if(!pre.ok&&typeof openPrereqModal==="function"){openPrereqModal(sub.n||sub.name,pre);return}
 CUR=sub;
 S.subj=sub.name||sub.n;
 if(sub.loaded){scr("list");return}
 scr("list");
 const listEl=document.getElementById("list-body")||document.querySelector("#s-list .bd, #s-list .body, #app .scr .body");
 if(listEl)listEl.innerHTML='<div class="empty" style="padding:32px 16px;text-align:center"><p style="font-weight:600;margin-bottom:6px">Loading '+esc(sub.name||sub.n)+'…</p><p style="opacity:.7;font-size:13px">Preparing chapters and quizzes</p></div>';
 try{
  await loadSubject(sub);
  if(CUR===sub)scr("list");
 }catch(e){
  console.warn("Could not open subject",sub.name||sub.n,e);
  if(CUR===sub&&listEl){
   listEl.innerHTML='<div class="empty" style="padding:32px 16px;text-align:center"><p style="font-weight:600;margin-bottom:8px">Could not load '+esc(sub.name||sub.n)+'</p><p style="opacity:.75;font-size:13px;margin-bottom:16px">Check your connection before opening this subject offline for the first time.</p><button class="btn pri" id="retry-sub-btn">Retry</button></div>';
   const btn=document.getElementById("retry-sub-btn");
   if(btn)btn.onclick=()=>openSubject(sub);
  }
 }
}
async function openQuizLazy(subOrName,fileOrNull,onReady){
 const sub=getSubject(subOrName);
 if(!sub)return;
 CUR=sub;
 S.subj=sub.name||sub.n;
 try{
  if(!sub.loaded)await loadSubject(sub);
  if(CUR!==sub)return;
  const file=typeof fileOrNull==="number"?(DATA[S.subj]||[])[fileOrNull]:fileOrNull;
  let quiz=file?sub.quizzes.find(q=>q.file===file||q.qid===file||(q.data&&q.data.id===file)||q.file===String(file).replace(/\.json$/i,"")):null;
  if(!quiz){
   const next=nextUpLazy();
   quiz=next&&next.sub===sub&&next.quiz?next.quiz:sub.quizzes[0];
  }
  if(quiz&&typeof onReady==="function")onReady(sub,quiz);
  else openSubject(sub);
 }catch(e){
  console.warn("Could not open quiz",sub.name||sub.n,e);
   if(CUR===sub)openSubject(sub);
 }
}
const streak=()=>streakInfo().cur;
const PER={day:{n:"LAST ATTEMPT",get sub(){const a=prevActiveAgo();return a==null?"Today":"Today vs "+(a===1?"yesterday":dayLbl(a,Date.now()-a*864e5).toLowerCase())},get cmp(){const a=prevActiveAgo();return a==null?"":a===1?"yesterday":dayLbl(a,Date.now()-a*864e5).toLowerCase()},cur:h=>h.ago===0,prev:h=>{const a=prevActiveAgo();return a!=null&&h.ago===a}},week:{n:"WEEK",sub:"This week vs last week",cmp:"last week",cur:h=>inWeek(h,0),prev:h=>inWeek(h,1)},all:{n:"OVERALL",sub:"Everything so far",cur:h=>true}};
const agg=a=>{const n=a.length,by={};a.forEach(h=>(by[h.s]=by[h.s]||[]).push(h.p));const subs=Object.entries(by).map(([s,v])=>({s,avg:Math.round(v.reduce((x,y)=>x+y,0)/v.length)})).sort((x,y)=>y.avg-x.avg);return{n,avg:n?Math.round(a.reduce((x,h)=>x+h.p,0)/n):null,marks:a.reduce((x,h)=>x+h.got,0),subs,best:subs[0]||null}};
const dl=(c,p,u)=>{if(p==null||c==null)return `<em class="dl n">NEW</em>`;const d=c-p;if(!d)return `<em class="dl n">＝ SAME</em>`;return `<em class="dl ${d>0?"up":"dn"}">${d>0?"▲ +":"▼ −"}${Math.abs(d)}${u||""}</em>`};
const dlab=ts=>new Date(ts).toLocaleDateString(undefined,{day:"numeric",month:"short"});
function seriesFor(k){const H=HIST.slice().reverse();
 if(k==="day"){const pa=prevActiveAgo(),f=a=>a==null?[]:H.filter(h=>h.ago===a);const m=v=>v.map((h,i)=>({x:v.length>1?i/(v.length-1):.5,y:h.p,t:h.t+" · "+h.p+"%"}));
  return{cur:m(f(0)),prev:m(f(pa)),l:["",""],empty:"No quiz yet today",hint:"Tap a dot to see the quiz",pl:"Earlier"}}
 if(k==="week"){const ti=(dayNum(Date.now())+3)%7;
  const slot=off=>{const base=(weekNum(Date.now())-off)*7-3,o=[];for(let d=0;d<7;d++){const v=H.filter(h=>dayNum(h.ts)===base+d);if(v.length){const av=Math.round(v.reduce((a,h)=>a+h.p,0)/v.length);o.push({x:d/6,i:d,y:av,t:new Date((base+d)*864e5).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"})+" · "+v.length+" quiz"+(v.length>1?"zes":"")+" · avg "+av+"%"})}}return o};
  return{cur:slot(0),prev:slot(1),xl:["M","T","W","T","F","S","S"],ti,l:["",""],empty:"No quizzes this week yet",hint:"Tap a dot to see the day",pl:"Last week"}}
 return{cur:H.map((h,i)=>({x:H.length>1?i/(H.length-1):.5,y:h.p,t:dlab(h.ts)+" · "+h.t+" · "+h.p+"%"})),prev:[],l:["FIRST","LATEST"],empty:"No results yet",hint:"Tap a dot to see the quiz"}}
let CH={},CHN=0;
function chartSvg(k,ser){ser=ser||seriesFor(k);const W=500,Ht=150,L=34,R=12,T=12,B=24,{cur,prev,l,xl,ti}=ser,id=++CHN;CH[id]=ser;
 const X=x=>L+x*(W-L-R),Y=y=>T+(100-y)/100*(Ht-T-B);
 const curve=P=>{let d=`M${P[0][0]},${P[0][1]}`;for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;const c=(a,b)=>Math.max(Y(100),Math.min(Y(0),b));d+=` C${p1[0]+(p2[0]-p0[0])/6},${c(0,p1[1]+(p2[1]-p0[1])/6)} ${p2[0]-(p3[0]-p1[0])/6},${c(0,p2[1]-(p3[1]-p1[1])/6)} ${p2[0]},${p2[1]}`}return d};
 const runs=pts=>{const o=[];let r=[];pts.forEach((q,i)=>{if(i&&q.i!=null&&pts[i-1].i!=null&&q.i-pts[i-1].i>1){o.push(r);r=[]}r.push(q)});if(r.length)o.push(r);return o};
 const path=pts=>runs(pts).map(r=>{const P=r.map(q=>[X(q.x),Y(q.y)]);return P.length>1?curve(P):(pts.length===1?`M${P[0][0]-6},${P[0][1]}h12`:"")}).join("");
 const slotW=(W-L-R)/6;
 const band=xl&&ti!=null?`<rect x="${X(ti/6)-slotW/2+3}" y="${T-4}" width="${slotW-6}" height="${Ht-T-B+8}" rx="9" fill="#fff3c4" opacity=".75"/>`:"";
 const guides=xl?xl.map((c,i)=>`<line x1="${X(i/6)}" x2="${X(i/6)}" y1="${T}" y2="${Y(0)}" stroke="#e6ecfb" stroke-width="2"/>`).join(""):"";
 const grid=[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d5def5" stroke-width="2" ${v?'stroke-dasharray="4 5"':''}/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end" style="font:800 10px 'DM Sans'" fill="#5b6a9a">${v}</text>`).join("");
 const dots=cur.map((q,i)=>`<circle id="dt-${id}-c-${i}" class="dtp" cx="${X(q.x)}" cy="${Y(q.y)}" r="${i===cur.length-1?7:5}" fill="${i===cur.length-1?"#ffcb3d":"#1c2a5e"}" stroke="#1c2a5e" stroke-width="3"/>`).join("");
 const pd=prev.map((q,i)=>`<circle id="dt-${id}-p-${i}" class="dtp" cx="${X(q.x)}" cy="${Y(q.y)}" r="3.5" fill="#fff" stroke="#97a5c9" stroke-width="2.5"/>`).join("");
 const hit=(arr,s)=>arr.map((q,i)=>`<circle class="hit" cx="${X(q.x)}" cy="${Y(q.y)}" r="17" fill="transparent" data-a="dot:${id}:${s}:${i}"/>`).join("");
 const xlab=xl?xl.map((c,i)=>`<text x="${X(i/6)}" y="${Ht-5}" text-anchor="middle" style="font:800 11px 'DM Sans'" fill="${i===ti?"#1c2a5e":"#5b6a9a"}" ${ti!=null&&i>ti?'opacity=".4"':""}>${c}</text>`).join(""):(l[0]?`<text x="${L}" y="${Ht-5}" style="font:800 10px 'DM Sans';letter-spacing:.12em" fill="#5b6a9a">${l[0]}</text><text x="${W-R}" y="${Ht-5}" text-anchor="end" style="font:800 10px 'DM Sans';letter-spacing:.12em" fill="#5b6a9a">${l[1]}</text>`:"");
 const emp=!cur.length?`<text x="${W/2}" y="${Y(50)+4}" text-anchor="middle" style="font:800 12px 'DM Sans'" fill="#8a97c0">${prev.length||!ser.empty?(ser.empty||""):ser.empty}</text>`:"";
 return `<svg viewBox="0 0 ${W} ${Ht}" class="chart">${band}${guides}${grid}${prev.length?`<path d="${path(prev)}" fill="none" stroke="#97a5c9" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`:""}${pd}<path d="${path(cur)}" fill="none" stroke="#1c2a5e" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>${dots}${emp}${xlab}${hit(prev,"p")}${hit(cur,"c")}</svg><div class="cdet" id="cd-${id}">${ser.hint||""}</div>`}
function rankCard(r,lb){if(!r)return `<div class="card rc e"><small>${lb}</small><b>—</b><span>Not enough data</span></div>`;const c=sub(r.s);return `<div class="card rc" style="border-left:9px solid ${c.c}" data-a="subjgo:${esc(r.s)}:home"><small>${lb}</small><b>${esc(r.s)}</b><div class="g">${grade(r.avg)[1]}<span>${r.avg}%</span></div><div class="bar"><i style="width:${r.avg}%;background:${c.c}"></i></div></div>`}
const FX={
 flame:(a,b,c)=>`<svg class="fx ${c||""}" viewBox="0 0 24 24"><path d="M12 2c.6 3.6 6 6 6 12a6 6 0 0 1-12 0c0-2.6 1.4-4.2 2.6-5.8.4 1.6 1.2 2.4 2.1 2.8C10.3 7.6 10.6 4.6 12 2z" fill="${a}" stroke="#1c2a5e" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 12c.5 1.6 2.7 2.4 2.7 4.7a2.7 2.7 0 0 1-5.4 0c0-1.3.7-2 1.2-2.7.3.6.8.9 1.1 1 0-1-.4-1.8.4-3z" fill="${b}"/></svg>`,
 ice:`<svg class="fx ic" viewBox="0 0 24 24" fill="none" stroke="#2fa8e0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.4 4.6L12 7l2.6-2.4M9.4 19.4L12 17l2.6 2.4"/></svg>`,
 snuff:`<svg class="fx" viewBox="0 0 24 24"><path d="M12 6c.6 3.2 5.4 5.2 5.4 10.4a5.4 5.4 0 0 1-10.8 0c0-2.3 1.2-3.7 2.3-5.1.4 1.4 1.1 2.1 1.9 2.5C10.6 11.6 10.8 8.6 12 6z" fill="#c3cde8" stroke="#8d9bc4" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.5 2.5c-1.6 1.2 1.2 2.2-.2 3.6M11 1.5c-1.2 1 .8 1.6 0 2.6" fill="none" stroke="#a9b5d6" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 bolt:(f,c)=>`<svg class="fx ${c||""}" viewBox="0 0 24 24"><path d="M13.5 2L5 13.6h5.6L9.6 22 19 9.8h-5.8z" fill="${f}" stroke="${f==="#c3cde8"?"#8d9bc4":"#1c2a5e"}" stroke-width="1.6" stroke-linejoin="round"/></svg>`};
const tkPage=(lb,icon,num,cap,cls)=>`<div class="tkp"><small>${lb}</small><div class="tkn">${icon}<b>${num}</b></div><em class="dl ${cls}">${cap}</em></div>`;
const tkTile=(pages,pl)=>pages.length===1?`<div class="card tl tk1${pl?" pl":""}">${pages[0]}</div>`:`<div class="card tl tks${pl?" pl":""}" data-a="tkflip"><div class="tk">${pages.join("")}</div><div class="tkd">${pages.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div></div>`;
function streakTile(){const s=streakInfo(),rec=s.cur===s.best&&s.cur>0;
 const ic=s.state==="lit"?FX.flame("#ff7a59","#ffcb3d","fl"):s.state==="ice"?FX.ice:FX.snuff;
 const cap=s.state==="lit"?[rec?"RECORD":"ACTIVE","up"]:s.state==="ice"?["STUDY TODAY","ice"]:s.state==="out"?["LOST","dn"]:["START TODAY","n"];
 const p=[tkPage("DAY STREAK",ic,s.cur,cap[0],cap[1])];
 if(s.cur!==s.best)p.push(tkPage("BEST STREAK",FX.flame("#ffcb3d","#fff3b0"),s.best,"DAYS","n"));
 return tkTile(p,S.tab==="home"&&(homeMsg()||{}).kind==="streak")}
function comboTile(){const c=comboInfo(),rec=c.cur===c.best&&c.cur>0;
 const ic=c.state==="live"||c.state==="fading"?FX.bolt("#ffcb3d",c.state==="fading"?"wn":"bz"):FX.bolt("#c3cde8");
 const cap=c.state==="live"?[rec?"RECORD":"IN A ROW","up"]:c.state==="fading"?[c.left===0?"LAST DAY":c.left+(c.left>1?" DAYS":" DAY")+" LEFT","warn"]:c.state==="out"?["ENDED","dn"]:["NO RUN YET","n"];
 const p=[tkPage("COMBO",ic,c.cur,cap[0],cap[1])];
 if(c.cur!==c.best)p.push(tkPage("BEST COMBO",FX.bolt("#ffcb3d"),c.best,c.bestTs?dlab(c.bestTs).toUpperCase():"ANSWERS","n"));
 return tkTile(p,S.tab==="home"&&(homeMsg()||{}).kind==="combo")}
function allProg(){const H=HIST.slice(0,5),r=HIST.slice(5);if(!r.length)return null;return Math.round(H.reduce((a,h)=>a+h.p,0)/H.length)-Math.round(r.reduce((a,h)=>a+h.p,0)/r.length)}
function tilesHtml(k){const P=PER[k],c=agg(HIST.filter(P.cur)),p=P.prev?agg(HIST.filter(P.prev)):null,all=k==="all";
 const pv=p&&p.n?p:null;const D=(cv,pvv,u)=>all?`<em class="dl x"></em>`:dl(cv,pvv,u);
 const prog=all?allProg():(pv&&c.avg!=null?c.avg-pv.avg:null);
 const progTile=`<div class="card tl ${prog==null?"":prog>0?"upb":prog<0?"dnb":""}"><small>PROGRESSION</small><b>${prog==null?"—":(prog>0?"▲":prog<0?"▼":"＝")}</b>${prog==null?'<em class="dl n">NEW</em>':`<em class="dl ${prog>0?"up":prog<0?"dn":"n"}">${prog>0?"+":prog<0?"−":""}${Math.abs(prog)} PTS</em>`}</div>`;
 return `<div class="tiles"><div class="card tl"><small>QUIZZES</small><b>${c.n}</b>${D(c.n,pv&&pv.n)}</div><div class="card tl"><small>AVERAGE</small><b>${c.avg==null?"—":c.avg+"%"}</b>${D(c.avg,pv&&pv.avg,"%")}</div>${progTile}
<div class="card tl"><small>BEST SUBJECT</small><b class="nm">${c.best?esc(c.best.s):"—"}</b><em class="dl x"></em></div>${streakTile()}${comboTile()}</div>`}
const chartCard=k=>`<div class="card chw"><div class="lbl">SCORE TREND</div>${chartSvg(k)}</div>`;
function ranksHtml(k){const sb=agg(HIST.filter(PER[k].cur)).subs;return `<div class="ranks">${rankCard(sb[0],"BEST")}${rankCard(sb.length>2?sb[1]:null,"2ND BEST")}${rankCard(sb.length>1?sb[sb.length-1]:null,"WORST")}</div>`}
function dashHtml(){const P=PER[S.dash],all=S.dash==="all";
 return `<div class="dt">${Object.keys(PER).map(k=>`<button class="${S.dash===k?"on":""}" data-a="dtab:${k}">${PER[k].n}</button>`).join("")}</div>
<div class="dcap">${P.sub}${all?"":'<span class="lg"><i></i>now<i class="p"></i>'+P.cmp+'</span>'}</div>${tilesHtml(S.dash)}${chartCard(S.dash)}${ranksHtml(S.dash)}`}
function homeDash(){const P=PER.day,a=prevActiveAgo();return `<div class="lbl rowl">THIS WEEK<span class="lg"><i></i>now<i class="p"></i>last week</span></div>${tilesHtml("week")}<div class="lbl rowl" style="margin-top:4px">${P.sub.toUpperCase()}<span class="lg"><i></i>now${a==null?"":'<i class="p"></i>'+P.cmp}</span></div>${chartCard("day")}${ranksHtml("all")}`}
const gi=p=>GRADES.findIndex(g=>p>=g[0]);
const gcol=p=>{const i=gi(p);return i<=1?"#2fb5a3":i<=3?"#ffcb3d":"#ff7a59"};
const pdl=d=>d==null?`<em class="dl n">FIRST</em>`:!d?`<em class="dl n">＝ SAME</em>`:`<em class="dl ${d>0?"up":"dn"}">${d>0?"▲ +":"▼ −"}${Math.abs(d)}</em>`;
function resSubjects(){return SUBJ.filter(x=>real(x.n)&&HIST.some(h=>h.s===x.n)).map(x=>{const H=HIST.filter(h=>h.s===x.n),st=stat(x.n),l=H[0],pr=H[1];
 return `<div class="card srow" data-a="rsub:${esc(x.n)}"><div class="sq" style="background:${x.c};box-shadow:${sh(x.d,3)}">${subIcon(x,24)}</div><div style="flex:1;min-width:0"><b>${esc(x.n)}</b><small>${H.length} result${H.length>1?"s":""} · latest ${l.p}%</small><div class="bar"><i style="width:${st.avg}%;background:${x.c}"></i></div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><div class="gr sm">${grade(st.avg)[1]}</div>${pdl(pr?l.p-pr.p:null)}</div></div>`}).join("")}
function heatmapCardHtml(subName, mode) {
  if (typeof subjectHeatmapData !== "function") return "";
  const hm = subjectHeatmapData(subName);
  if (!hm) return "";

  const tiles = hm.chapters.map(c => {
    const act = mode === "subres"
      ? `hm:fix:${encodeURIComponent(subName)}:${encodeURIComponent(c.key)}`
      : `hm:jump:${c.gi}`;
    const val = c.status === "unseen" ? "NEW" : (c.score + "%");
    const alert = c.due > 0 ? `<i class="hm-due" title="${c.due} due mistake${c.due > 1 ? "s" : ""}">${c.due}</i>` : "";
    const aria = `${c.key}: ${c.status}${c.score != null ? ", " + c.score + "%" : ""}${c.due > 0 ? ", " + c.due + " due" : ""}`;
    return `<button type="button" class="hm-tile st-${c.status}" data-a="${act}" aria-label="${esc(aria)}">` +
      `${alert}<b>${esc(c.short)}</b><span>${val}</span>` +
    `</button>`;
  }).join("");

  const weakCta = hm.weakest && hm.weakest.score < 75
    ? `<button type="button" class="hm-cta" data-a="hm:fix:${encodeURIComponent(subName)}:${encodeURIComponent(hm.weakest.key)}">FOCUS WEAKEST: ${esc(chLabel(subName, hm.weakest.key))} (${hm.weakest.score}%) ›</button>`
    : "";

  const collapsible = mode === "list";
  const isOpen = !collapsible || !!(S.hmOpen && S.hmOpen[subName]);
  const encSub = encodeURIComponent(subName);
  const headHtml = collapsible
    ? `<button type="button" class="hm-head hm-tog" data-a="hm:tog:${encSub}" aria-expanded="${isOpen}">` +
        `<div><span class="lbl">TOPIC MASTERY MAP</span><b>${hm.startedCount}/${hm.chapters.length} chapters · ${hm.readiness}% ready</b></div>` +
        `<span class="chip ${hm.readiness >= 75 ? "t" : hm.readiness >= 45 ? "y" : "b"}">${isOpen ? "HIDE ▴" : "MAP ▾"}</span>` +
      `</button>`
    : `<div class="hm-head">` +
        `<div><span class="lbl">TOPIC MASTERY MAP</span><b>${hm.startedCount}/${hm.chapters.length} chapters started</b></div>` +
        `<span class="chip ${hm.readiness >= 75 ? "t" : hm.readiness >= 45 ? "y" : "b"}">${hm.readiness}% READY</span>` +
      `</div>`;

  return `<div class="card hm-card${collapsible ? " is-col" : ""}${isOpen ? " open" : ""}">` +
    headHtml +
    (isOpen
      ? `<div class="hm-leg" aria-hidden="true">` +
          `<span><i class="st-unseen"></i>Unseen</span>` +
          `<span><i class="st-shaky"></i>Shaky</span>` +
          `<span><i class="st-solid"></i>Solid</span>` +
          `<span><i class="st-mastered"></i>Mastered</span>` +
        `</div>` +
        `<div class="hm-grid">${tiles}</div>` +
        weakCta
      : "") +
  `</div>`;
}

function todayPlanCardHtml() {
  if (typeof todayPlanInfo !== "function") return "";
  const plan = todayPlanInfo();
  if (!plan) return "";
  const pct = Math.round((plan.doneCount / plan.total) * 100);
  const g = typeof loadGoal === "function" ? loadGoal() : null;
  const gDays = g && typeof goalDaysLeft === "function" ? goalDaysLeft(g) : null;
  const gDone = typeof todaySessionsCount === "function" ? todaySessionsCount() : 0;
  const gBadge = g && gDays != null
    ? (gDays > 1 ? `${gDays}d left` : gDays === 1 ? "Tomorrow" : gDays === 0 ? "Exam day!" : "Done")
    : "";
  const goalStrip = g
    ? `<button type="button" class="plan-goal" data-a="goal" aria-label="Edit exam countdown">` +
        `<span class="pg-b">${esc(gBadge)}</span>` +
        `<span class="pg-n">${esc(g.name)}</span>` +
        `<span class="pg-r${gDone >= g.daily ? " ok" : ""}">${gDone >= g.daily ? "✓ " : ""}${gDone}/${g.daily} today</span>` +
      `</button>`
    : `<button type="button" class="plan-goal add" data-a="goal">+ Set exam countdown date ›</button>`;

  const rows = plan.steps.map((st, idx) =>
    `<button type="button" class="plan-row${st.done ? " dn" : ""}" data-a="${esc(st.act)}">` +
      `<span class="plan-ck" aria-hidden="true">${st.done ? "✓" : (idx + 1)}</span>` +
      `<span class="plan-tx"><b>${esc(st.title)}</b><small>${esc(st.sub)}</small></span>` +
      `<span class="chip ${st.done ? "t" : "y"}">${esc(st.cta)}</span>` +
    `</button>`
  ).join("");

  return `<div class="card plan-card${plan.allDone ? " all-done" : ""}">` +
    `<div class="plan-head">` +
      `<div><span class="lbl">TODAY'S PLAN</span><b>${plan.allDone ? "All daily goals complete!" : "3 calm steps for today"}</b></div>` +
      `<span class="chip ${plan.allDone ? "t" : "b"}">${plan.doneCount}/${plan.total} DONE</span>` +
    `</div>` +
    `<div class="plan-bar"><i style="width:${pct}%"></i></div>` +
    goalStrip +
    `<div class="plan-rows">${rows}</div>` +
  `</div>`;
}

SCR.subres=()=>{const x=sub(S.rsub),H=HIST.filter(h=>h.s===S.rsub).slice().reverse(),n=H.length,first=H[0],last=H[n-1];
 const ser={cur:H.map((h,i)=>({x:n>1?i/(n-1):.5,y:h.p,t:dlab(h.ts)+" · "+h.t+" · "+h.p+"%"})),prev:[],l:["FIRST","LATEST"],hint:"Tap a dot to see the quiz"};
 const best=Math.max(...H.map(h=>h.p)),avg=stat(S.rsub).avg,dd=n>1?last.p-H[n-2].p:null,steps=gi(first.p)-gi(last.p);
 const path=H.map((h,i)=>`${i?'<span class="ar">›</span>':""}<span class="gc" style="background:${gcol(h.p)}">${grade(h.p)[1]}</span>`).join("");
 const rows=H.map((h,i)=>({h,d:i?h.p-H[i-1].p:null})).reverse().map(({h,d})=>`<div class="card hist" style="border-left:10px solid ${x.c}"><div class="gr">${grade(h.p)[1]}</div><div><b>${esc(h.t)}</b><small>${h.d} · ${esc(h.m==="practice"?"EXAM · INSTANT":h.m.toUpperCase())} · ${fmt(h.got)}/${h.max} marks</small></div><div style="margin-left:auto;text-align:right"><div class="pc" style="margin:0 0 5px">${h.p}%</div>${pdl(d)}</div></div>`).join("");
 const subObj = typeof getSubject === "function" ? getSubject(S.rsub) : null;
 const hmMap = subObj && subObj.loaded
  ? heatmapCardHtml(S.rsub, "subres")
  : (subObj && subObj.files && subObj.files.length >= 2
      ? `<button type="button" class="card hm-load" data-a="hm:load:${encodeURIComponent(S.rsub)}"><div class="hm-ltx"><span class="lbl">TOPIC MASTERY MAP</span><b>Load chapter-by-chapter readiness</b></div><span class="chip y">VIEW ›</span></button>`
      : "");
 return `<div class="scr"><div class="ph"><button class="iconb" data-a="backres" aria-label="Back">${icoB}</button><h2>${esc(x.n)}</h2></div><div class="body">
<div class="card chw"><div class="lbl">ALL RESULTS · ${n} QUIZ${n>1?"ZES":""}</div>${chartSvg("all",ser)}</div>
<div class="tiles"><div class="card tl"><small>AVERAGE</small><b>${avg}%</b><em class="dl x"></em></div><div class="card tl"><small>LATEST</small><b>${last.p}%</b>${pdl(dd)}</div><div class="card tl"><small>BEST</small><b>${best}%</b><em class="dl x"></em></div></div>
${hmMap}
<div class="sec">GRADE PROGRESSION</div>
<div class="card gp"><div class="gpath">${path}</div><div class="gsum ${steps>0?"up":steps<0?"dn":"n"}">${n<2?"Take more quizzes to see progress":steps===0?"Same grade as your first result":(steps>0?"▲ Up ":"▼ Down ")+Math.abs(steps)+" grade"+(Math.abs(steps)>1?"s":"")+" since your first result ("+grade(first.p)[1]+" → "+grade(last.p)[1]+")"}</div></div>
<div class="sec" style="margin-top:20px">EACH RESULT</div>${rows}</div>${navHtml()}</div>`};
function subRows(){const q=S.q.trim().toLowerCase();
 let L=SUBJ.filter(x=>!x.hidden&&x.n.toLowerCase().includes(q));
 if(S.flt==="started")L=L.filter(x=>subjectStats(x).done);
 if(S.flt==="new")L=L.filter(x=>!subjectStats(x).done);
 L.sort((a,b)=>(a.archived-b.archived)||(a.sample-b.sample)||a.n.localeCompare(b.n));
 if(!L.length){
  const archN=typeof ARCHIVED_SUBS!=="undefined"?ARCHIVED_SUBS.length:0;
  if(!q&&S.flt==="all"&&archN>0){
   return `<div class="card room-empty"><b>New courses are being prepared</b><small>${archN} archived subject${archN>1?"s are":" is"} safely cached while we rework them one by one. Ready for C Programming and HTML &amp; CSS.</small><button type="button" class="btn w" style="height:48px;font-size:13px;margin-top:12px" data-a="arch:toggle">SHOW ARCHIVED SUBJECTS (${archN})</button></div>`;
  }
  return `<div class="empty"><b>No subjects found</b><small>Try a different word or filter.</small></div>`;
 }
 let cur="";return L.map(x=>{const smp=!!x.sample,arch=!!x.archived,r=!!x.files.length,st=subjectStats(x),avg=stat(x.n).avg,n=st.total,L1=x.n[0].toUpperCase();
  const hd=arch?(cur!=="#"?(cur="#",`<div class="az">ARCHIVED</div>`):""):smp?(cur!=="~"?(cur="~",`<div class="az">SAMPLES</div>`):""):L1!==cur?(cur=L1,`<div class="az">${L1}</div>`):"";
  const pr=n?Math.min(100,Math.round(st.done/n*100)):0;
  const off=typeof offlineSubInfo==="function"?offlineSubInfo(x):null;
  const offTag=off&&off.ready?` · <span class="off-ok">Offline ✓</span>`:"";
  const pre=typeof subjectPrereqStatus==="function"?subjectPrereqStatus(x):{ok:true,items:[]};
  const locked=!pre.ok;
  const reqOne=locked&&pre.items.find(it=>!it.ok);
  const subMeta=locked&&reqOne
   ? `Requires ${esc(reqOne.subject)} · ${esc(reqOne.chapterLabel)} (${reqOne.passed}/${reqOne.minQuizzes} exam${reqOne.minQuizzes>1?"s":""})`
   : `${n?n+" item"+(n>1?"s":"")+(st.done?" · "+st.done+" done":"")+(lastStudied(x.n)?" · studied "+lastStudied(x.n).toLowerCase():""):"Coming soon"}${offTag}`;
  const act=locked?`prereq:sub:${esc(x.n)}`:(r?`subjgo:${esc(x.n)}:subjects`:"toast:Content for this course is coming soon");
  const rightBadge=locked
   ? `<span class="chip c pre-pill">${icoLock}<span>LOCKED</span></span>`
   : (avg!=null?`<div class="gr sm">${grade(avg)[1]}</div>`:(arch?'<span class="chip">ARCHIVED</span>':(r?(smp?'<span class="chip">SAMPLE</span>':'<span class="chip">NEW</span>'):'<span class="chip">SOON</span>')));
  return hd+`<div class="card srow${locked?" locked":""}${arch?" is-arch":""}" data-a="${act}"><div class="sq" style="background:${x.c};box-shadow:${sh(x.d,3)}">${locked?icoLock:subIcon(x,24)}</div><div style="flex:1;min-width:0"><b>${esc(x.n)}</b><small>${subMeta}</small><div class="bar"><i style="width:${pr}%;background:${x.c}"></i></div></div>${rightBadge}</div>`}).join("")}
SCR.subjects=()=>{
 const sum = typeof offlineSummary === "function" ? offlineSummary() : { readyCount: 0, totalReal: 0 };
 const offBtn = sum.totalReal
  ? `<button type="button" class="off-hbtn" id="off-hdr-btn" data-a="offline:open" aria-label="Manage offline subjects">OFFLINE · ${sum.readyCount}/${sum.totalReal}</button>`
  : "";
 const hdrActs = offBtn ? `<div class="sub-hdr-acts">${offBtn}</div>` : "";
 return `<div class="scr">${topBar("subjects", hdrActs)}
<div class="srch">${gicon("search")}<input id="sq" placeholder="Search ${SUBJ.length} subject${SUBJ.length===1?"":"s"}" value="${esc(S.q)}" autocomplete="off"></div>
<div class="flt">${[["all","ALL"],["started","STARTED"],["new","NOT STARTED"]].map(([k,t])=>`<button class="${S.flt===k?"on":""}" data-a="flt:${k}">${t}</button>`).join("")}</div>
<div class="body" id="sl">${subRows()}</div>${navHtml()}</div>`;
};
function navHtml(){
 const dueN = typeof dueMistakes === "function" ? dueMistakes().length : 0;
 const T = [["home","TODAY",icoHome],["subjects","SUBJECTS",icoBook],["study","STUDY",icoStudy],["results","STATS",icoChart],["community","CHAT",icoComm]];
 return `<div class="nav nav4 nav5">${T.map(([k,t,i])=>{
  const dot = k==="study" && dueN>0 ? `<i class="nav-dot" aria-hidden="true"></i>` : "";
  return `<button type="button" class="${S.tab===k?"on":""}" data-a="tab:${k}" aria-current="${S.tab===k?"page":"false"}"><span class="nav-ic">${i}${dot}</span><span class="nav-lb">${t}</span></button>`;
 }).join("")}</div>`;
}
function consistencyCardHtml() {
  if (typeof consistencyMapData !== "function") return "";
  const cm = consistencyMapData();
  if (!cm || !cm.days || !cm.days.length) return "";
  window._CMAP = cm.days;

  const wds = ["M", "T", "W", "T", "F", "S", "S"]
    .map(w => `<span class="cm-wd">${w}</span>`).join("");

  const cells = cm.days.map(d => {
    if (d.fut) return `<span class="cm-cell fut" aria-hidden="true"></span>`;
    const cls = `cm-cell l${d.lvl}${d.isToday ? " today" : ""}`;
    const aria = `${d.label}: ${d.total === 0 ? "No activity" : d.total + " session" + (d.total > 1 ? "s" : "")}`;
    return `<button type="button" class="${cls}" data-a="cmap:${d.idx}" aria-label="${esc(aria)}" title="${esc(aria)}"></button>`;
  }).join("");

  return `<div class="card cm-card">` +
    `<div class="cm-head">` +
      `<div><span class="lbl">28-DAY CONSISTENCY</span><b>${cm.activeDays} active day${cm.activeDays === 1 ? "" : "s"} · ${cm.totalSessions} session${cm.totalSessions === 1 ? "" : "s"}</b></div>` +
      `<div class="cm-leg" aria-hidden="true"><span>Less</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><span>More</span></div>` +
    `</div>` +
    `<div class="cm-wds" aria-hidden="true">${wds}</div>` +
    `<div class="cm-grid">${cells}</div>` +
    `<div class="cm-det" id="cmap-det">Tap any day to see activity</div>` +
  `</div>`;
}
SCR.hist=()=>{
 const cardBtn = `<button type="button" class="iconb" data-a="sharecard" aria-label="Share progress card PNG" title="Share progress card">${icoCard}</button>`;
 const recent = HIST.length
  ? `<div class="sec" style="margin-top:22px">RECENT RESULTS</div>` + HIST.slice(0, 4).map(h => {
      const g = grade(h.p);
      return `<div class="card hist" style="border-left:10px solid ${sub(h.s).c}"><div class="gr">${g[1]}</div><div><b>${esc(h.t)}</b><small>${h.d} · ${esc(h.m==="practice"?"EXAM · INSTANT":h.m.toUpperCase())} · ${fmt(h.got)}/${h.max} marks</small></div><div class="pc">${h.p}%</div></div>`;
    }).join("")
  : "";
 return `<div class="scr"><div class="top"><div class="logo">${LOGO.badge(44)}<div class="lw">stats</div></div><div class="sub-hdr-acts">${cardBtn}<button class="iconb" data-a="export" aria-label="Backup">${gicon("ios_share")}</button></div></div>
<div class="body"><div id="dash">${dashHtml()}</div>${consistencyCardHtml()}${recent}<div class="sec" style="margin-top:22px">YOUR SUBJECTS</div>${resSubjects()||`<div class="empty"><b>No subject results yet</b><small>Complete a graded quiz or mock exam to track subject scores.</small></div>`}</div>${navHtml()}</div>`;
};

SCR.study = () => {
  const dueAll = typeof dueMistakes === "function" ? dueMistakes() : [];
  const decks = typeof loadDecks === "function" ? loadDecks() : [];
  const notes = typeof allNotes === "function" ? allNotes() : [];
  const b = typeof loadBuddy === "function" ? loadBuddy() : { focus: 0 };
  const mom = typeof momentumInfo === "function" ? momentumInfo() : { size: 4, label: "Warm-up" };
  const goal = typeof loadGoal === "function" ? loadGoal() : null;
  const gDays = goal && typeof goalDaysLeft === "function" ? goalDaysLeft(goal) : null;
  const hasLabs = typeof SCR.labs === "function" && window.WIDE;

  const dueSubTxt = dueAll.length
    ? `${dueAll.length} due across ${new Set(dueAll.map(m => m.sub)).size} subject${new Set(dueAll.map(m => m.sub)).size === 1 ? "" : "s"}`
    : "All caught up · zero due";

  const labsCard = hasLabs
    ? `<button type="button" class="card st-wide-card labs" data-a="tab:labs">` +
        `<span class="st-w-ic" aria-hidden="true">${icoLab}</span>` +
        `<span class="st-w-tx"><small>INTERACTIVE PC BENCHES</small><b>Explore ${typeof LABS !== "undefined" ? LABS.length : 14} Interactive Labs</b><small>Graphing, circuits, mechanics, optics, waves, SQL, JavaScript &amp; more</small></span>` +
        `<span class="chip y">OPEN ›</span>` +
      `</button>`
    : "";

  return `<div class="scr">` +
    `${topBar("study", `<button type="button" class="off-hbtn dk-hbtn" data-a="decks:import" aria-label="Import deck JSON">${icoImport}<span>IMPORT</span></button>`)}` +
    `<div class="body">` +
      `<button type="button" class="card st-hero" data-a="sprint">` +
        `<span class="st-h-ic" aria-hidden="true">${icoCram}</span>` +
        `<span class="st-h-tx"><small>ADAPTIVE FAST DRILL · ${esc(mom.label.toUpperCase())}</small><b>Start ${mom.size}-Question Drill</b><small>Smart mix of weak spots, new questions &amp; memory refreshers</small></span>` +
        `<span class="chip y">START ›</span>` +
      `</button>` +
      `<div class="study-grid">` +
        `<button type="button" class="card st-tile vault${dueAll.length ? " has-due" : ""}" data-a="mistakes">` +
          `<div class="st-top"><span class="st-ico" aria-hidden="true">${icoVault}</span>${dueAll.length ? `<span class="chip c">${dueAll.length} DUE</span>` : `<span class="chip t">CLEAR</span>`}</div>` +
          `<b>Mistake Vault</b>` +
          `<small>${esc(dueSubTxt)}</small>` +
        `</button>` +
        `<button type="button" class="card st-tile focus" data-a="buddy:focus">` +
          `<div class="st-top"><span class="st-ico" aria-hidden="true">${icoTimer}</span><span class="chip b">${b.focus ? b.focus + " DONE" : "POMODORO"}</span></div>` +
          `<b>Focus Timer</b>` +
          `<small>Study cycles, auto tea breaks &amp; cozy rain</small>` +
        `</button>` +
        `<button type="button" class="card st-tile decks" data-a="decks:open">` +
          `<div class="st-top"><span class="st-ico" aria-hidden="true">${icoDeck}</span><span class="chip">${decks.length} DECK${decks.length === 1 ? "" : "S"}</span></div>` +
          `<b>My Decks</b>` +
          `<small>Custom flashcards &amp; offline peer .json sharing</small>` +
        `</button>` +
        `<button type="button" class="card st-tile logbook" data-a="note:logbook">` +
          `<div class="st-top"><span class="st-ico" aria-hidden="true">${icoNote}</span><span class="chip">${notes.length} NOTE${notes.length === 1 ? "" : "S"}</span></div>` +
          `<b>Error Logbook</b>` +
          `<small>Review why you missed questions by cause</small>` +
        `</button>` +
      `</div>` +
      labsCard +
      `<button type="button" class="card st-goal-row" data-a="goal">` +
        `<span class="st-g-tx"><small>EXAM COUNTDOWN</small><b>${goal ? esc(goal.name) : "Set your target exam date"}</b></span>` +
        `<span class="chip ${goal ? "b" : "y"}">${goal && gDays != null ? (gDays >= 0 ? gDays + "D LEFT" : "EDIT") : "SET ›"}</span>` +
      `</button>` +
    `</div>` +
    `${navHtml()}` +
  `</div>`;
};

/* ---------- quiz list, grouped by chapter ---------- */
/* A quiz belongs to a chapter by its "chapter" field, or by its title ("Chapter 3 Quiz 5" -> "Chapter 3", "Tenses Quiz 2" -> "Tenses"). Short or unnamed lists stay flat. */
const chapOf=qz=>qz.chapter||(/\s+Quiz\s+\d+$/i.test(qz.title)?qz.title.replace(/\s+Quiz\s+\d+$/i,""):"");
function quizGroups(qs){const g=[],ix={};qs.forEach((qz,i)=>{const k=chapOf(qz);if(!(k in ix)){ix[k]=g.length;g.push({k,items:[]})}g[ix[k]].items.push({qz,i})});return g}
const bestOf=qz=>{const h=HIST.filter(x=>x.q===qz.qid);return h.length?Math.max(...h.map(x=>x.p)):null};
function qrowHtml(qz,i,n,s,tag){const b=bestOf(qz);return `<div class="card qrow" data-a="quiz:${i}"><div class="qn" style="background:${s.c}">${String(n).padStart(2,"0")}</div><div style="flex:1"><b>${esc(qz.title)}</b><div class="chips">${tag?`<span class="chip y">${tag}</span>`:""}<span class="chip">${esc(qz.difficulty.toUpperCase())}</span><span class="chip">${qz.questions.length} QUESTIONS</span><span class="chip">${gicon("schedule","width:13px;height:13px")}${qz.timerType==="wholeQuiz"?Math.round(qz.totalTime/60)+" MIN":qz.totalTime+" S EACH"}</span>${qz.confidence?'<span class="chip y">CONFIDENCE</span>':''}${qz.pre&&qz.pre.length?'<span class="chip b">SUMMARY</span>':''}</div></div>${b!=null?`<div class="gr">${grade(b)[1]}</div>`:'<div class="gr n">NEW</div>'}</div>`}
/* chapter-finished rewards are remembered so each plays once (chapters already finished before this version are seeded silently) */
const CHK="gradis.v1.chdone",chDone=g=>g.items.every(x=>bestOf(x.qz)!=null);
const isGrouped=(gs,qs,s)=>gs.length>=1&&gs.every(g=>g.k)&&((gs.length>=2&&qs.length>=8)||!!(s&&s.chn&&Object.keys(s.chn).length));
function chSeed(){try{if(localStorage.getItem(CHK)!=null)return;const a=[];Object.keys(DATA).forEach(n=>{const qs=DATA[n],gs=quizGroups(qs);if(isGrouped(gs,qs))gs.forEach(g=>{if(chDone(g))a.push(n+"|"+g.k)})});localStorage.setItem(CHK,JSON.stringify(a))}catch(e){}}
function chNew(n,g){try{const a=JSON.parse(localStorage.getItem(CHK)||"[]"),k=n+"|"+g.k;if(a.includes(k))return false;a.push(k);localStorage.setItem(CHK,JSON.stringify(a));return true}catch(e){return false}}
const diffC=d=>({easy:"#2fb5a3",medium:"#ffcb3d",hard:"#ff7a59",difficult:"#1c2a5e"})[(d||"").toLowerCase()]||"#97a5c9";
const ringHtml=(p,c,txt,sz,done,nw)=>`<div class="clr${done?" dn":""}${nw?" nw":""}" style="--p:${p};--sc:${done?"#ffcb3d":c};width:${sz}px;height:${sz}px"><i style="width:${sz-14}px;height:${sz-14}px">${done?kit("star",{size:Math.round(sz*.5),still:!nw}):txt}</i></div>`;
function lr2(qz,i,n,s,tag,k){
 const dn=typeof isLessonDone==="function"&&isLessonDone(qz.qid);
 const dur=qz.duration?esc(qz.duration):"Interactive";
 const meta=(qz.tags&&qz.tags.length?qz.tags.slice(0,2).map(esc).join(" · ")+" · ":"")+dur;
 return `<div class="card qr2 is-lesson${dn?" dn":""}" style="--n:${Math.min(k,8)}" data-a="lesson:${i}"><span class="qn2 lsn">${icoPlay}</span><div class="qr2t"><b>${esc(qz.title)}</b><small>${meta}</small>${tag?`<span class="chip y">${tag}</span>`:""}</div>${dn?'<div class="gr lsn-done" aria-label="Completed">✓</div>':'<div class="gr n lsn-go">START</div>'}</div>`;
}
function qr2(qz,i,n,s,tag,k){const b=bestOf(qz);return `<div class="card qr2${b!=null?" dn":""}" style="--n:${Math.min(k,8)}" data-a="quiz:${i}"><span class="qn2" style="background:${s.c}">${String(n).padStart(2,"0")}</span><div class="qr2t"><b>${esc(qz.title)}</b><small><i class="dfd" style="background:${diffC(qz.difficulty)}"></i><span class="dfn">${esc(qz.difficulty||"")}</span> · ${qz.questions.length} Q · ${qz.timerType==="wholeQuiz"?Math.round(qz.totalTime/60)+" min":qz.totalTime+" s each"}${qz.pre&&qz.pre.length?" · notes":""}</small>${tag?`<span class="chip y">${tag}</span>`:""}</div>${b!=null?`<div class="gr">${grade(b)[1]}</div>`:'<div class="gr n">NEW</div>'}</div>`}
function getChTab(subj,gi,lessons,exams){
 S.chTab=S.chTab||{};
 const key=subj+"|"+gi;
 if(S.chTab[key]==="lessons"||S.chTab[key]==="exams")return S.chTab[key];
 const lDone=lessons.filter(x=>typeof isLessonDone==="function"&&isLessonDone(x.qz.qid)).length;
 if(lessons.length&&lDone<lessons.length)return "lessons";
 if(exams.length)return "exams";
 return "lessons";
}
function chPrereqGateHtml(pre,chapLabel){
 const rows=pre.items.map(it=>`<div class="pre-row${it.ok?" ok":""}"><span class="pre-ck" aria-hidden="true">${it.ok?"✓":"!"}</span><div class="pre-tx"><b>${esc(it.subject)} · ${esc(it.chapterLabel)}</b><small>${it.passed}/${it.minQuizzes} exam quiz${it.minQuizzes>1?"zes":""} passed${it.minScore?` (${it.minScore}%+ required)`:""}</small></div>${!it.ok?`<button type="button" class="chip y" data-a="prereqgo:${esc(it.subject)}">GO ›</button>`:`<span class="chip t">DONE</span>`}</div>`).join("");
 return `<div class="card pre-card"><div class="pre-hd"><span class="pre-ic">${icoLock}</span><div><span class="lbl">PREREQUISITE REQUIRED</span><b>Unlock ${esc(chapLabel)}</b></div></div><p class="pre-sub">Pass the required exam quiz${pre.items.some(x=>x.minQuizzes>1)?"zes":""} below to unlock this chapter.</p><div class="pre-list">${rows}</div></div>`;
}
function chTrackContentHtml(g,gi,s,tagFor,pre){
 if(pre&&!pre.ok)return chPrereqGateHtml(pre,chName(S.subj,g.k)||g.k);
 const lessons=g.items.filter(x=>typeof isLesson==="function"&&isLesson(x.qz));
 const exams=g.items.filter(x=>!(typeof isLesson==="function"&&isLesson(x.qz)));
 const tab=getChTab(S.subj,gi,lessons,exams);
 const tabsHtml=`<div class="ch-tabs" role="tablist" aria-label="Chapter track">`
  +`<button type="button" role="tab" class="ch-tab${tab==="lessons"?" on":""}" aria-selected="${tab==="lessons"}" data-a="chtab:${gi}:lessons">${icoPlay}<span>Lessons</span><em>${lessons.length}</em></button>`
  +`<button type="button" role="tab" class="ch-tab${tab==="exams"?" on":""}" aria-selected="${tab==="exams"}" data-a="chtab:${gi}:exams">${icoMock}<span>Exam Quizzes</span><em>${exams.length}</em></button>`
  +`</div>`;
 const listHtml=tab==="lessons"
  ?(lessons.length
    ?`<div class="qg-i">${lessons.map((x,n)=>lr2(x.qz,x.i,n+1,s,tagFor(x.i),n)).join("")}</div>`
    :`<div class="ch-empty"><b>Interactive lessons coming soon</b><small>Guided visual explanations and micro-checks for this chapter will appear here.</small></div>`)
  :(exams.length
    ?`<div class="qg-i">${exams.map((x,n)=>qr2(x.qz,x.i,n+1,s,tagFor(x.i),n)).join("")}</div>`
    :`<div class="ch-empty"><b>Exam quizzes coming soon</b><small>Un-scaffolded exam-level drills for this chapter will appear here.</small></div>`);
 return tabsHtml+`<div class="ch-pane" data-chpane="${gi}">${listHtml}</div>`;
}
SCR.list=()=>{const s=sub(S.subj),subject=getSubject(S.subj),qs=DATA[S.subj]||[],bkHead=typeof bookHeaderBtn==="function"?bookHeaderBtn(s):"";
 if(!subject||!subject.loaded)return `<div class="scr"><div class="ph"><button class="iconb" data-a="backlist" aria-label="Back">${icoB}</button><h2>${esc(s.n)}</h2>${bkHead}</div><div class="body" id="list-body"><div class="empty" style="padding:32px 16px;text-align:center"><p style="font-weight:600;margin-bottom:6px">Preparing ${esc(s.n)}…</p><p style="opacity:.7;font-size:13px">Loading chapters, lessons and exam quizzes</p></div></div></div>`;
 S.open=S.open||{};chSeed();
 if(!qs.length)return `<div class="scr"><div class="ph"><button class="iconb" data-a="backlist" aria-label="Back">${icoB}</button><h2>${esc(s.n)}</h2>${bkHead}</div><div class="body" id="list-body"><div class="card room-empty"><b>This course is ready for lessons &amp; exams</b><small>Chapters will appear here as soon as they are added.</small></div></div></div>`;
 const gs=quizGroups(qs),grouped=isGrouped(gs,qs,s),any=qs.some(z=>bestOf(z)!=null||(typeof isLesson==="function"&&isLesson(z)&&isLessonDone(z.qid)));
 const nu=nextUp(),ci=nu&&nu.s===S.subj?nu.i:qs.findIndex(z=>(typeof isLesson==="function"&&isLesson(z))?!isLessonDone(z.qid):bestOf(z)==null);
 const tagFor=i=>i===ci?(any?"NEXT UP":"START HERE"):"";
 let body;
 if(!grouped){
  const g0={k:"Chapter 1",items:qs.map((qz,i)=>({qz,i}))};
  body=chTrackContentHtml(g0,0,s,tagFor,{ok:true,items:[]});
 }else{
  const ng=ci<0?0:gs.findIndex(g=>g.items.some(x=>x.i===ci));
  const isOpen=gi=>(S.subj+"|"+gi) in S.open?S.open[S.subj+"|"+gi]:gi===ng;
  const info=gs.map(g=>{
   const lessons=g.items.filter(x=>typeof isLesson==="function"&&isLesson(x.qz));
   const exams=g.items.filter(x=>!(typeof isLesson==="function"&&isLesson(x.qz)));
   const lDone=lessons.filter(x=>typeof isLessonDone==="function"&&isLessonDone(x.qz.qid)).length;
   const bests=exams.map(x=>bestOf(x.qz)).filter(v=>v!=null);
   const eDone=bests.length;
   const tot=g.items.length,dn=lDone+eDone;
   const pre=typeof chapterPrereqStatus==="function"?chapterPrereqStatus(S.subj,g.k):{ok:true,items:[]};
   const subTxt=lessons.length&&exams.length
    ?`${lDone}/${lessons.length} lessons · ${eDone}/${exams.length} exams`
    :lessons.length
     ?`${lDone} of ${lessons.length} lesson${lessons.length>1?"s":""}`
     :`${eDone} of ${exams.length} exam${exams.length>1?"s":""}`;
   return{done:dn,tot,lDone,lTot:lessons.length,eDone,eTot:exams.length,subTxt,pct:tot?Math.round(dn/tot*100):0,avg:bests.length?Math.round(bests.reduce((a,v)=>a+v,0)/bests.length):null,all:tot>0&&dn>=tot,nw:false,pre,m:/^Chapter\s+(\d+)$/i.exec(g.k)};
  });
  info.forEach((f,gi)=>{if(f.all)f.nw=chNew(S.subj,gs[gi])&&!calm()});
  let cont="";
  if(ci>=0){
   const gi=gs.findIndex(g=>g.items.some(x=>x.i===ci)),f=info[gi],q0=qs[ci],isL=typeof isLesson==="function"&&isLesson(q0);
   const act=f.pre&&!f.pre.ok?`prereq:ch:${gi}`:(isL?`lesson:${ci}`:`quiz:${ci}`);
   cont=`<div class="card clc" style="border-left:9px solid ${s.c}" data-a="${act}"><div style="flex:1;min-width:0"><small>${any?"CONTINUE":"START HERE"}${isL?" · INTERACTIVE LESSON":" · EXAM QUIZ"}</small><b>${esc(q0.title)}</b><small>${esc(chLabel(S.subj,gs[gi].k))} · ${esc(f.subTxt)}</small></div><span class="chip y">${f.pre&&!f.pre.ok?"LOCKED":"GO ›"}</span></div>`;
  }
  const rail=gs.length>=3?`<div class="crail">${gs.map((g,gi)=>{const f=info[gi];return `<button class="cpl${isOpen(gi)?" on":""}" data-gi="${gi}" data-a="chj:${gi}">${ringHtml(f.pct,s.c,f.m?f.m[1]:gi+1,32,f.all,false)}<span>${esc(f.m?"Ch "+f.m[1]:g.k.length>16?g.k.slice(0,15)+"…":g.k)}</span></button>`}).join("")}</div>`:"";
  body=cont+rail+gs.map((g,gi)=>{const f=info[gi],open=isOpen(gi),locked=f.pre&&!f.pre.ok,topics=f.m?`<em class="qg-tp">${esc(g.items.map(x=>x.qz.topic).filter(Boolean).join(" · "))}</em>`:"";
   return `<div class="qg${open?" open":""}${locked?" locked":""}" data-gi="${gi}" style="--sc:${s.c}"><button class="qg-h" data-a="grp:${gi}" aria-expanded="${open}">${ringHtml(f.pct,s.c,f.m?f.m[1]:gi+1,54,f.all,f.nw)}<div class="qg-t"><b>${esc(g.k)}</b>${chName(S.subj,g.k)?`<em class="qg-nm">${esc(chName(S.subj,g.k))}</em>`:""}<small>${locked?"Prerequisite required":(f.all?"Chapter complete":f.subTxt)}</small>${topics}</div>${locked?`<span class="ch-lk">${icoLock}</span>`:(f.avg!=null?`<div class="gr">${grade(f.avg)[1]}</div>`:"")}<span class="qg-v">${gicon("keyboard_arrow_down")}</span></button><div class="qg-b"><div class="qg-c" data-chwrap="${gi}">${chTrackContentHtml(g,gi,s,tagFor,f.pre)}</div></div></div>`}).join("");
  if(window.WIDE){const _oi=gs.findIndex((g,gi)=>isOpen(gi)),oi=_oi>=0?_oi:0;
   body=cont+`<div class="mdl"><div class="mdl-l">${gs.map((g,gi)=>{const f=info[gi],open=gi===oi,locked=f.pre&&!f.pre.ok,topics=f.m?`<em class="qg-tp">${esc(g.items.map(x=>x.qz.topic).filter(Boolean).join(" · "))}</em>`:"";
    return `<div class="qg${open?" open":""}${locked?" locked":""}" data-gi="${gi}" style="--sc:${s.c}"><button class="qg-h" data-a="grp:${gi}" aria-expanded="${open}">${ringHtml(f.pct,s.c,f.m?f.m[1]:gi+1,50,f.all,f.nw)}<div class="qg-t"><b>${esc(g.k)}</b>${chName(S.subj,g.k)?`<em class="qg-nm">${esc(chName(S.subj,g.k))}</em>`:""}<small>${locked?"Prerequisite required":(f.all?"Chapter complete":f.subTxt)}</small>${topics}</div>${locked?`<span class="ch-lk">${icoLock}</span>`:(f.avg!=null?`<div class="gr">${grade(f.avg)[1]}</div>`:"")}<span class="qg-v mdl-arr">›</span></button></div>`}).join("")}</div><div class="mdl-r" id="mdl-r" style="--sc:${s.c}">${gs.map((g,gi)=>{const f=info[gi];return `<div class="mdl-p${gi===oi?" open":""}" data-gi="${gi}"><div class="mdl-phd"><div><span class="lbl">${esc(g.k.toUpperCase())}</span><b>${esc(chName(S.subj,g.k)||g.k)}</b></div><span class="chip">${esc(f.subTxt.toUpperCase())}</span></div><div data-chwrap="${gi}">${chTrackContentHtml(g,gi,s,tagFor,f.pre)}</div></div>`}).join("")}</div></div>`}
 }
 const subDue = typeof dueMistakes === "function" ? dueMistakes(s.n).length : 0;
 const mvkBanner = subDue > 0
  ? `<div class="card mvk-bar" data-a="mistakes:${esc(s.n)}"><span class="mvk-ic" aria-hidden="true">✓</span><div class="mvk-txt"><small>MISTAKE VAULT · ${esc(s.n.toUpperCase())}</small><b>Fix ${subDue} due mistake${subDue > 1 ? "s" : ""}</b></div><span class="chip y">FIX ›</span></div>`
  : "";
 const bmkCount = typeof allBookmarks === "function" ? allBookmarks(s.n).length : 0;
 const shInfo = typeof subjectCheatSheetData === "function" ? subjectCheatSheetData(s.n) : { counts: { all: 0 } };
 const toolsHtml = `<div class="stool-rail" role="region" aria-label="Subject study tools">` +
  `<button type="button" class="stool-chip mock" data-a="mock:open:${esc(s.n)}">${icoMock}<span>Mock Exam</span></button>` +
  `<button type="button" class="stool-chip flc" data-a="flash:${esc(s.n)}">${icoDeck}<span>Flashcards</span></button>` +
  `<button type="button" class="stool-chip cram" data-a="cram:${esc(s.n)}">${icoCram}<span>Cram${bmkCount ? " · " + bmkCount : ""}</span></button>` +
  (shInfo.counts.all > 0
    ? `<button type="button" class="stool-chip sht" data-a="sheet:open:${esc(s.n)}">${icoSheet}<span>Key Sheet</span></button>`
    : "") +
  (qs.length >= 2
    ? `<button type="button" class="stool-chip mix" data-a="mixed:${esc(s.n)}">${icoShuffle}<span>Mixed (8)</span></button>`
    : "") +
 `</div>`;
 const hmCard = grouped ? heatmapCardHtml(s.n, "list") : "";
 return `<div class="scr"><div class="ph"><button class="iconb" data-a="backlist" aria-label="Back">${icoB}</button><h2>${esc(s.n)}</h2>${bkHead}</div>
<div class="body bleed" id="list-body"><div class="hero" style="background:${s.c};box-shadow:1px 1px 0 ${s.d},2px 2px 0 ${s.d},3px 3px 0 ${s.d},4px 4px 0 ${s.d}"><h1>${(()=>{const lc=qs.filter(z=>typeof isLesson==="function"&&isLesson(z)).length,ec=qs.length-lc;return lc?(ec?`${lc} lesson${lc===1?"":"s"} · ${ec} exam${ec===1?"":"s"}`:`${lc} lesson${lc===1?"":"s"}`):`${qs.length} quiz${qs.length>1?"zes":""}`})()}</h1><p>${esc(s.desc||[qs[0].topic,qs[0].level].filter(Boolean).join(" · "))}</p></div><div class="list-pad">${mvkBanner}${toolsHtml}${hmCard}${body}</div></div></div>`};
SCR.landing=()=>{const qz=S.quiz;S.mode="exam";if(S.mark!=="instant"&&S.mark!=="overall")S.mark="overall";const nq=qz.questions.filter(q=>!q.studyOnly).length,s=sub(S.subj),tp=[...new Set(qz.questions.map(q=>q.type))],tm=qz.questions.reduce((a,q)=>a+q.marks,0);return `<div class="scr"><div class="ph"><button class="iconb" data-a="back-list" aria-label="Back">${icoB}</button><h2>${esc(s.n)}</h2></div>
<div class="body bleed"><div class="hero" style="background:${s.c};box-shadow:1px 1px 0 ${s.d},2px 2px 0 ${s.d},3px 3px 0 ${s.d},4px 4px 0 ${s.d}"><h1>${esc(qz.title)}</h1><p>${esc(qz.description)}</p><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${qz.level?`<span class="chip n">${esc(qz.level)}</span>`:""}${qz.difficulty?`<span class="chip n">${esc(qz.difficulty.toUpperCase())}</span>`:""}${qz.confidence?'<span class="chip y">CONFIDENCE ON</span>':''}</div></div>
<div class="stats"><div class="card stat"><b>${nq}</b><small>QUESTIONS</small></div><div class="card stat"><b>${tm}</b><small>MARKS</small></div><div class="card stat"><b>${qz.timerType==="wholeQuiz"?Math.round(qz.totalTime/60)+"m":qz.totalTime+"s"}</b><small>${qz.timerType==="wholeQuiz"?"TOTAL":"PER QUESTION"}</small></div></div>
<div style="padding:0 20px"><div class="lbl" style="margin-bottom:8px">QUESTION TYPES</div><div style="display:flex;gap:7px;flex-wrap:wrap">${tp.map(t=>`<span class="chip">${TYPES[t]}</span>`).join("")}</div></div>
<div class="lbl" style="margin:20px 20px 0">MARKING</div><div class="seg3 mk"><button class="${S.mark!=="instant"?"on":""}" data-a="mark:overall">AT THE END<small>Answers and marks after the last question</small></button><button class="${S.mark==="instant"?"on":""}" data-a="mark:instant">INSTANT<small>Right or wrong right after each question, no going back</small></button></div>
${qz.instructions&&qz.instructions.length?`<div class="card inst"><div class="lbl">BEFORE YOU START</div><ul>${qz.instructions.map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>`:""}<div style="height:16px"></div></div>
<div class="foot"><button class="btn" id="go" data-a="start">START EXAM</button></div></div>`};
/* ---------- result / review / done ---------- */
function _mockDiagHtml() {
 const R = S.run;
 if (!R || !R.mock) return "";
 const chapters = new Map();
 R.qz.questions.forEach((q, i) => {
  const key = q._mChap || q.chapter || "All Topics";
  const row = chapters.get(key) || { key, got: 0, max: 0, count: 0 };
  const result = R.res[i];
  if (result) { row.got += result.got; row.max += result.max; row.count++; }
  chapters.set(key, row);
 });
 const rows = [...chapters.values()].map(row => Object.assign(row, {
  pct: row.max ? Math.round(row.got / row.max * 100) : 0
 })).sort((a, b) => a.pct - b.pct || a.key.localeCompare(b.key));
 if (!rows.length) return "";
 const weakest = rows[0];
 const listHtml = rows.map(row => {
  const tone = row.pct >= 75 ? "ok" : row.pct >= 50 ? "part" : "bad";
  return `<div class="mock-diag-item">` +
    `<div class="mock-diag-row"><b>${esc(chLabel(S.subj, row.key))}</b><em class="mkd-p ${tone}">${fmt(row.got)} / ${fmt(row.max)} · ${row.pct}%</em></div>` +
    `<div class="mkd-bar"><i class="${tone}" style="width:${row.pct}%"></i></div>` +
  `</div>`;
 }).join("");
 const cta = weakest.pct < 100
  ? `<button type="button" class="mock-fix" data-a="mock:fixchap:${encodeURIComponent(weakest.key)}">PRACTISE WEAKEST: ${esc(chLabel(S.subj, weakest.key))} ›</button>`
  : "";
 return `<div class="card mock-diagnostic"><div class="mock-diag-head"><div><span class="lbl">CHAPTER DIAGNOSTIC</span><b>Results by chapter</b></div><span class="chip">${rows.length} CHAPTER${rows.length === 1 ? "" : "S"}</span></div><div class="mock-diag-rows">${listHtml}</div>${cta}</div>`;
}
function _examPacingHtml() {
  const R = S.run;
  if (!R || R.mode !== "exam" || !Array.isArray(R.qTime) || !R.qTime.length) return "";
  const qs = R.qz.questions || [];
  const rows = [];
  qs.forEach((q, i) => {
    if (isPage(q)) return;
    const sec = Number(R.qTime[i]) || 0;
    const res = R.res[i];
    const ok = !!(res && res.got >= res.max);
    rows.push({ i, sec, ok });
  });
  const timed = rows.filter(r => r.sec > 0);
  if (!timed.length) return "";

  const totalSec = timed.reduce((a, r) => a + r.sec, 0);
  const avgSec = Math.round(totalSec / rows.length);
  const fastest = timed.slice().sort((a, b) => a.sec - b.sec)[0];
  const slowest = timed.slice().sort((a, b) => b.sec - a.sec)[0];

  const targetSec = R.qz.timerType === "perQuestion"
    ? Number(R.qz.totalTime) || 0
    : (R.qz.totalTime && rows.length ? Math.round(R.qz.totalTime / rows.length) : 0);
  const paceChip = !targetSec
    ? `<span class="chip b">${fmtSec(avgSec).trim()} / Q</span>`
    : avgSec <= Math.round(targetSec * 0.85)
      ? `<span class="chip t">AHEAD OF PACE</span>`
      : avgSec <= targetSec
        ? `<span class="chip b">ON PACE</span>`
        : `<span class="chip c">OVER PACE</span>`;

  const sinkCut = Math.max(20, Math.round(avgSec * 1.4));
  const sinks = rows
    .filter(r => !r.ok && r.sec >= sinkCut)
    .sort((a, b) => b.sec - a.sec)
    .slice(0, 3);

  const sinkHtml = sinks.length
    ? `<div class="pc-sinks"><span class="lbl">TIME SINKS (SLOW + MISSED)</span><div class="pc-srow">${sinks.map(s => `<button type="button" class="pc-sink" data-a="rev:${s.i}"><b>Q${s.i + 1}</b><span>${fmtSec(s.sec).trim()}</span></button>`).join("")}</div></div>`
    : "";

  return `<div class="card pc-card">` +
    `<div class="pc-head">` +
      `<div class="pc-ht">${icoTimer}<div><span class="lbl">EXAM PACING</span><b>${targetSec ? `Target ${fmtSec(targetSec).trim()}/Q · Actual ${fmtSec(avgSec).trim()}/Q` : `Average ${fmtSec(avgSec).trim()} per question`}</b></div></div>` +
      paceChip +
    `</div>` +
    `<div class="pc-grid">` +
      `<div class="pc-stat"><small>AVG / Q</small><b>${fmtSec(avgSec).trim()}</b></div>` +
      `<button type="button" class="pc-stat tap" data-a="rev:${fastest.i}" aria-label="Jump to fastest question Q${fastest.i + 1}"><small>FASTEST · Q${fastest.i + 1}</small><b>${fmtSec(fastest.sec).trim()}</b></button>` +
      `<button type="button" class="pc-stat tap" data-a="rev:${slowest.i}" aria-label="Jump to slowest question Q${slowest.i + 1}"><small>SLOWEST · Q${slowest.i + 1}</small><b>${fmtSec(slowest.sec).trim()}</b></button>` +
    `</div>` +
    sinkHtml +
  `</div>`;
}
SCR.result=()=>{const R=S.run,g=grade(R.pct);const qs=R.qz.questions;const cal=R.cal,calMax=qs.length*2,pos=cal==null?0:Math.max(0,Math.min(100,(cal+calMax)/(2*calMax)*100));
 const first=!R.rs;R.rs=1;const tone=R.pct>=75?"hi":R.pct>=50?"mid":"lo";
 const missed=R.res.filter(r=>r.got<r.max).length,cw=qs.filter((q,i)=>R.conf[i]===2&&R.res[i].got<R.res[i].max).length;
 const msg=tone==="hi"?(missed?missed+(missed>1?" questions":" question")+" to double-check below.":"Not a single slip. Flawless."):tone==="mid"?missed+(missed>1?" questions":" question")+" to review. "+(cw?"Start with the "+(cw>1?cw+" you were certain about.":"one you were certain about."):"Tap Review to see why."):"Review what you missed, then try again.";
 const pr=HIST.slice(1).find(h=>h.q===R.qz.qid),dd=pr?R.pct-pr.p:null;
 const prg=`<div class="prg${first?" first":""}">${pr?`<em class="dl ${dd>0?"up":dd<0?"dn":"n"}">${dd>0?"▲ +"+dd+"%":dd<0?"▼ −"+Math.abs(dd)+"%":"＝ SAME"} vs last attempt</em>`:'<em class="dl n">FIRST ATTEMPT</em>'}</div>`;
 const spots=[[8,0],[22,.25],[36,.1],[64,.35],[78,.05],[90,.3],[15,.5],[84,.55]];
 const cel=tone==="hi"&&first&&!calm()?`<div class="cel">${spots.map(([x,d],i)=>`<span style="left:${x}%;animation-delay:${d+.3}s">${kit(i%2?"star":"spark",{size:i%3?14:20})}</span>`).join("")}</div>`:"";
 const calMsg=cal==null?"":cal>=calMax*.5?"Your confidence matched your answers. Great calibration.":cal>=0?"Mostly well calibrated. Watch the few you were certain about.":"You were often certain and wrong. Those are the ones to review first.";
 return `<div class="scr"><div class="body bleed"><div class="rt">${cel}<div class="lbl">${esc(R.qz.title.toUpperCase())}</div><div class="stamp${tone==="hi"?" hi":""}">${g[1]}</div><h1>${g[2]}</h1><p>${R.mock?"MOCK EXAM":R.mode.toUpperCase()} · ${fmtT(R.t)} taken</p><p class="rm">${msg}</p>${prg}</div>
${typeof buddyResultCard==="function"?buddyResultCard({kind:"exam",pct:R.pct}):""}
${_mockDiagHtml()}
${_examPacingHtml()}
<div class="sc2"><div class="card"><b><span${first?` data-cu="${R.got}" data-d="${String(R.got).includes(".")?String(R.got).split(".")[1].length:0}"`:""}>${fmt(R.got)}</span><span style="font-size:20px;opacity:.5">/${R.max}</span></b><small>MARKS</small></div><div class="card"><b><span${first?` data-cu="${R.pct}"`:""}>${R.pct}</span>%</b><small>SCORE</small></div></div>
${R.cbq>=2?`<div class="card cbres">${FX.bolt("#ffcb3d")}<div style="flex:1"><b>Best run: ${R.cbq} in a row</b><small>Combo now: ${comboInfo().cur}</small></div>${R.cbRec?'<span class="chip y">NEW RECORD</span>':""}</div>`:""}${cal!=null?`<div class="card cal"><h4>Calibration score<em>${cal>0?"+":""}${fmt(cal)}</em></h4><div class="gauge"><i style="left:50%" id="gi"></i></div><p>${calMsg}</p><p style="margin-top:6px;opacity:.8">Marks are never changed by confidence. This is a separate score.</p></div>`:""}
<div class="lbl" style="margin:0 20px 8px">YOUR ANSWERS</div><div class="strip">${R.res.map((r,i)=>`<button class="${stateOf(r)}" data-a="rev:${i}">${i+1}</button>`).join("")}</div><div style="height:14px"></div><div id="adbox"></div><div style="height:12px"></div></div>
<div class="foot"><button class="btn w" data-a="finback" style="flex:.6">BACK</button><button class="btn${tone==="lo"?" calm":""}" data-a="review">${tone==="lo"?"REVIEW WHAT YOU MISSED":"REVIEW"}</button></div></div>`};
SCR.review=()=>{const R=S.run,qs=R.qz.questions;const items=qs.map((q,i)=>({q,i,r:R.res[i],a:R.ans[i],c:R.conf[i],qt:(R.qTime&&Number(R.qTime[i]))||0}));const cbw=items.filter(x=>x.c===2&&x.r.got<x.r.max);const rest=items.filter(x=>!cbw.includes(x));const _qtSum=items.reduce((a,x)=>a+x.qt,0),_qtAvg=items.length?Math.round(_qtSum/items.length):0;
 const card=(x,flag)=>{const qid=x.q._mQid||(R.qz&&R.qz.qid),subN=x.q._mSub||S.subj,fileN=x.q._mFile||(R.qz&&R.qz.file)||"",bk=!!(qid&&x.q.id&&typeof isBookmarked==="function"&&isBookmarked(qid,x.q.id));
  const rvBmk=qid&&x.q.id?`<button type="button" class="q-act-btn sm${bk?" on":""}" data-a="bmk:rv:${encodeURIComponent(subN)}:${encodeURIComponent(qid)}:${encodeURIComponent(fileN)}:${encodeURIComponent(x.q.id)}" aria-pressed="${bk}" aria-label="${bk?"Remove bookmark":"Bookmark question"}">${icoStar(bk)}</button>`:"";
  const st=stateOf(x.r),col={ok:"var(--ok)",part:"var(--part)",bad:"var(--bad)"}[st];return `<div class="card rv" id="rv${x.i}" style="border-left:10px solid ${col}">${flag?`<div class="flag"><svg class="lsvg" style="display:inline-block;vertical-align:-2px;margin-right:4px" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2L14.2 13H1.8L8 2.2z"/><path d="M8 6.4v3.2M8 11.4h.01"/></svg>CERTAIN BUT WRONG</div>`:""}<div class="h"><span class="n" style="background:${col};${st==="part"?"color:#1c2a5e":""}">${x.i+1}</span><span class="chip">${TYPES[x.q.type]}</span>${x.c!=null?`<span class="chip">${["GUESS","FAIRLY SURE","CERTAIN"][x.c]}</span>`:""}${x.qt?`<span class="chip rv-time${x.r.got<x.r.max&&x.qt>=Math.max(20,Math.round(_qtAvg*1.4))?" c":""}">${fmtSec(x.qt).trim()}</span>`:""}<em>${fmt(x.r.got)}/${x.r.max}</em>${rvBmk}</div><div class="q">${md(x.q.type==="assertion"?x.q.assertion:x.q.question.split("\n")[0])}</div><div class="a ${st==="ok"?"c":"y"}"><b>YOURS</b><span>${md(showA(x.q,x.a))}</span></div><div class="a c"><b>CORRECT</b><span>${md(showC(x.q))}</span></div><div class="ex">${md(x.q.explanation)}</div>${qid&&x.q.id&&typeof _qNoteHtml==="function"?_qNoteHtml(qid,x.q.id,"note:rv:"+x.i):""}</div>`};
 return `<div class="scr"><div class="ph"><button class="iconb" data-a="result" aria-label="Back">${icoB}</button><h2>Review</h2></div><div class="body">${cbw.length?`<div class="sec">REVIEW THESE FIRST</div>${cbw.map(x=>card(x,1)).join("")}<div class="sec">ALL OTHER QUESTIONS</div>`:""}${rest.map(x=>card(x)).join("")}</div></div>`};
function sheetBodyHtml(subName) {
  const data = typeof subjectCheatSheetData === "function" ? subjectCheatSheetData(subName) : { items: [], counts: { all: 0 } };
  const flt = S.shFlt || "all";
  const q = String(S.shQ || "").trim().toLowerCase();
  const blur = !!S.shBlur;
  const rev = S.shRev || {};

  const filtered = data.items.filter(it => {
    if (flt !== "all" && it.kind !== flt) return false;
    if (q && !it.search.includes(q)) return false;
    return true;
  });

  if (!filtered.length) {
    return `<div class="card dk-empty">` +
      `<div class="dk-eic" aria-hidden="true">${icoSheet}</div>` +
      `<b>No matching key points</b>` +
      `<small>Try a different keyword or switch the filter back to ALL.</small>` +
    `</div>`;
  }

  const kindLbl = { formula: "FORMULA", remember: "REMEMBER", dont: "COMMON TRAP", hint: "EXAM TIP", note: "MY NOTE" };
  let curChap = null;
  return filtered.map(it => {
    const hd = it.chap !== curChap
      ? (curChap = it.chap, `<div class="az cs-ch">${esc(chLabel(subName, it.chap))}</div>`)
      : "";
    const isRev = !blur || !!rev[it.id];
    const blurCls = blur ? (isRev ? " is-blur rev" : " is-blur") : "";
    const tapAttr = blur ? ` data-a="sheet:rev:${it.id}" role="button" tabindex="0"` : "";
    return hd +
      `<div class="card cs-card k-${it.kind}${blurCls}" id="cs-${it.id}"${tapAttr}>` +
        `<div class="cs-hd">` +
          `<span class="cs-k">${kindLbl[it.kind] || "KEY POINT"}</span>` +
          `<b>${esc(it.title)}</b>` +
        `</div>` +
        `<div class="cs-body">${md(it.body)}</div>` +
        `${blur ? `<div class="cs-cue">${isRev ? "TAP TO HIDE" : "TAP TO REVEAL"}</div>` : ""}` +
      `</div>`;
  }).join("");
}

SCR.sheet = () => {
  const s = sub(S.subj);
  const data = typeof subjectCheatSheetData === "function" ? subjectCheatSheetData(s.n) : { items: [], counts: { all: 0 } };
  const flt = S.shFlt || "all";
  const blur = !!S.shBlur;

  const pills = [["all", "ALL"]].concat(typeof SHEET_KINDS !== "undefined" ? SHEET_KINDS : [])
    .filter(([k]) => k === "all" || (data.counts[k] || 0) > 0)
    .map(([k, lbl]) => {
      const c = data.counts[k] || 0;
      return `<button type="button" class="lb-flt${flt === k ? " on" : ""}" data-a="sheet:flt:${k}">${lbl}${c ? " · " + c : ""}</button>`;
    }).join("");

  return `<div class="scr">` +
    `<div class="ph">` +
      `<button class="iconb" data-a="back-list" aria-label="Back to ${esc(s.n)}">${icoB}</button>` +
      `<h2>${esc(s.n)} Sheet</h2>` +
      `<button type="button" class="off-hbtn dk-hbtn sh-blur-btn${blur ? " on" : ""}" data-a="sheet:blur" aria-pressed="${blur}" aria-label="Toggle active recall blur">${icoEye(blur)}<span>${blur ? "TESTING" : "SELF-TEST"}</span></button>` +
    `</div>` +
    `<div class="srch">${gicon("search")}<input id="sh-q" placeholder="Search formulas, rules, traps…" value="${esc(S.shQ || "")}" autocomplete="off"></div>` +
    `<div class="lb-flts" role="group" aria-label="Filter cheat sheet">${pills}</div>` +
    `<div class="body" id="sh-body">${sheetBodyHtml(s.n)}</div>` +
  `</div>`;
};
SCR.logbook = () => {
  const flt = S.logFlt || "all";
  const counts = typeof noteTagCounts === "function" ? noteTagCounts() : { all: 0, concept: 0, formula: 0, misread: 0, careless: 0 };
  const notes = typeof allNotes === "function" ? allNotes({ tag: flt }) : [];

  const tagBtns = [["all", "ALL"]].concat(typeof NOTE_TAGS !== "undefined" ? NOTE_TAGS : []).map(([k, lbl]) => {
    const c = counts[k] || 0;
    return `<button type="button" class="lb-flt${flt === k ? " on" : ""}${k !== "all" ? " t-" + k : ""}" data-a="note:flt:${k}">${lbl}${c ? " · " + c : ""}</button>`;
  }).join("");

  const listHtml = notes.length
    ? notes.map(n => {
        const tagLbl = n.tag ? (((typeof NOTE_TAGS !== "undefined" ? NOTE_TAGS : []).find(x => x[0] === n.tag) || [])[1] || n.tag.toUpperCase()) : "";
        const encK = encodeURIComponent(n.key);
        const sObj = typeof sub === "function" ? sub(n.sub) : { c: "var(--blu)" };
        const dueSub = typeof dueMistakes === "function" ? dueMistakes(n.sub).length : 0;
        return `<div class="card lb-card" style="border-left:8px solid ${sObj.c}">` +
          `<div class="lb-top">` +
            `<span class="chip b">${esc(n.sub.toUpperCase())}</span>` +
            `${tagLbl ? `<span class="chip nt-tag t-${esc(n.tag)}">${esc(tagLbl)}</span>` : ""}` +
            `<span class="lb-date">${dlab(n.t)}</span>` +
          `</div>` +
          `${n.qs ? `<div class="lb-q">${esc(n.qs)}</div>` : ""}` +
          `${n.text ? `<div class="lb-txt">${md(n.text)}</div>` : ""}` +
          `<div class="lb-acts">` +
            `${dueSub > 0 ? `<button type="button" class="dk-act pri" data-a="mistakes:${esc(n.sub)}">FIX ${dueSub} DUE ›</button>` : ""}` +
            `<button type="button" class="dk-act" data-a="note:edit:${encK}">${icoEdit}<span>EDIT</span></button>` +
            `<button type="button" class="dk-act lb-del" data-a="note:delkey:${encK}" aria-label="Delete note">${icoTrash}<span>DELETE</span></button>` +
          `</div>` +
        `</div>`;
      }).join("")
    : `<div class="card dk-empty">` +
        `<div class="dk-eic" aria-hidden="true">${icoNote}</div>` +
        `<b>${flt === "all" ? "Your Error Logbook is empty" : "No notes with this tag"}</b>` +
        `<small>${flt === "all" ? "After checking any question or reviewing a quiz, tap <b>Add Note</b> to record why you missed it (Concept, Formula, Misread, or Careless)." : "Try switching back to ALL or log a note during your next review."}</small>` +
      `</div>`;

  return `<div class="scr">` +
    `<div class="ph">` +
      `<button class="iconb" data-a="tab:study" aria-label="Back to Study">${icoB}</button>` +
      `<h2>Error Logbook</h2>` +
    `</div>` +
    `<div class="lb-flts" role="group" aria-label="Filter by mistake cause">${tagBtns}</div>` +
    `<div class="body">${listHtml}</div>` +
    `${navHtml()}` +
  `</div>`;
};
SCR.decks = () => {
  const decks = typeof loadDecks === "function" ? loadDecks() : [];
  const cardsHtml = decks.length
    ? decks.map(d => {
        const ms = typeof deckMasterySummary === "function"
          ? deckMasterySummary(d)
          : { total: d.cards.length, seen: 0, mastered: 0, weak: 0, pct: 0 };
        const encId = encodeURIComponent(d.id);
        return `<div class="card dk-card">` +
          `<div class="dk-top">` +
            `<div class="dk-meta">` +
              `${d.subject ? `<span class="chip b">${esc(d.subject.toUpperCase())}</span>` : `<span class="chip">CUSTOM DECK</span>`}` +
              `<span class="dk-cnt">${ms.total} card${ms.total === 1 ? "" : "s"}${ms.seen ? ` · ${ms.pct}% mastery` : ""}</span>` +
            `</div>` +
            `<b class="dk-title">${esc(d.title)}</b>` +
            `<div class="bar"><i style="width:${ms.pct}%;background:var(--teal)"></i></div>` +
          `</div>` +
          `<div class="dk-acts">` +
            `<button type="button" class="dk-act pri" data-a="decks:play:${encId}">STUDY ›</button>` +
            `<button type="button" class="dk-act" data-a="decks:edit:${encId}" aria-label="Edit ${esc(d.title)}">${icoEdit}<span>EDIT</span></button>` +
            `<button type="button" class="dk-act" data-a="decks:share:${encId}" aria-label="Export and share ${esc(d.title)}">${icoShare}<span>SHARE</span></button>` +
          `</div>` +
        `</div>`;
      }).join("")
    : `<div class="card dk-empty">` +
        `<div class="dk-eic" aria-hidden="true">${icoDeck}</div>` +
        `<b>No custom decks yet</b>` +
        `<small>Build your own offline flashcard decks or import a classmate's <code>.json</code> deck. Supports <code>$LaTeX$</code> and <b>**bold**</b>.</small>` +
        `<div class="dk-ebtns">` +
          `<button type="button" class="btn" data-a="decks:new">${icoPlus} CREATE FIRST DECK</button>` +
          `<button type="button" class="btn w" data-a="decks:import">${icoImport} IMPORT .JSON DECK</button>` +
        `</div>` +
      `</div>`;

  return `<div class="scr">` +
    `<div class="ph">` +
      `<button class="iconb" data-a="tab:study" aria-label="Back to Study">${icoB}</button>` +
      `<h2>My Decks</h2>` +
      `<button type="button" class="off-hbtn dk-hbtn" data-a="decks:import" aria-label="Import deck from JSON">${icoImport}<span>IMPORT</span></button>` +
    `</div>` +
    `<div class="body">` +
      `${decks.length ? `<button type="button" class="btn dk-new-btn" data-a="decks:new">${icoPlus} NEW CUSTOM DECK</button>` : ""}` +
      `${cardsHtml}` +
      `<input type="file" id="dk-file-in" accept=".json,application/json" style="display:none">` +
    `</div>` +
    `${navHtml()}` +
  `</div>`;
};
SCR.flash = () => {
  const R = S.run;
  if (!R || !R.flash || !R.cards || !R.cards.length) return SCR.home();
  const c = R.cards[R.i];
  const N = R.cards.length;
  const segs = R.cards.map((_, i) => {
    const r = R.ratings[i];
    const cls = r === "ok" ? "ok" : r === "bad" ? "bad" : i === R.i ? "cur" : "";
    return `<i class="${cls}"></i>`;
  }).join("");

  const bBar = typeof buddyFlashBar === "function" ? buddyFlashBar(R.msg, R.mood) : "";
  const canBmk = !!(c.qid && c.id && !R.customDeck && !String(c.qid).startsWith("sum/"));
  const isBmk = canBmk && typeof isBookmarked === "function" && isBookmarked(c.qid, c.id);
  const fcHasPad = typeof scratchHasInk === "function" && scratchHasInk();
  const fcPadBtn = `<button type="button" class="q-act-btn pad${fcHasPad ? " has" : ""}" id="fc-pad-btn" data-a="pad:open" aria-label="Open rough-work scratchpad" title="Rough-work scratchpad">${icoPen}</button>`;
  const fcBmkBtn = canBmk
    ? `<button type="button" class="q-act-btn${isBmk ? " on" : ""}" id="fc-bmk-btn" data-a="bmk:fc" aria-pressed="${isBmk}" aria-label="${isBmk ? "Remove bookmark" : "Bookmark card"}">${icoStar(isBmk)}</button>`
    : "";

  return `<div class="scr">` +
    `<div class="qtop"><button class="iconb" data-a="fc:quit" aria-label="Close">${icoX}</button><div class="segs">${segs}</div><div class="tmr flc">${R.cram ? "CRAM · " : R.customDeck ? "DECK · " : ""}${R.i + 1}/${N}</div></div>` +
    bBar +
    `<div class="body">` +
      `<div class="fc-wrap">` +
        `<div class="card fc-card${R.flipped ? " flipped" : ""}" data-a="fc:flip" role="button" tabindex="0" aria-label="${R.flipped ? "Showing answer, tap to show question" : "Showing question, tap to reveal answer"}">` +
          `<div class="fc-top">` +
            `<span class="chip fc-tag ${c.kindCls || (c.isDue ? "c" : "b")}">${esc(String(c.tag || "RECALL").toUpperCase())}</span>` +
            `<span class="fc-side">${R.flipped ? "ANSWER" : "QUESTION"}</span>` + fcPadBtn + fcBmkBtn +
          `</div>` +
          `<div class="fc-body">${R.flipped ? `<div class="fc-ans">${md(c.back)}</div>${c.explain ? `<div class="fc-exp">${md(c.explain)}</div>` : ""}${c.mastery > 0 ? `<div class="fc-mast">Current mastery: ${c.mastery}%${c.misses > 0 ? ` · missed ${c.misses}×` : ""}</div>` : ""}` : `<div class="fc-q">${md(c.front)}</div>`}</div>` +
          `<div class="fc-hint">${R.flipped ? "Tap card to see question ↻" : "Tap card to flip & check ↻"}</div>` +
        `</div>` +
      `</div>` +
    `</div>` +
    `<div class="qfoot">` +
      (R.flipped
        ? `<div class="frow fc-rate"><button class="btn fc-no" data-a="fc:rate:0">STILL LEARNING</button><button class="btn fc-yes" data-a="fc:rate:1">GOT IT ✓</button></div>`
        : `<div class="frow"><button class="btn" data-a="fc:flip">SHOW ANSWER ↻</button></div>`) +
    `</div>` +
  `</div>`;
};
SCR.focus = () => typeof buddyFocusScreen === "function" ? buddyFocusScreen() : SCR.home();
SCR.done=()=>{const R=S.run,r=R.sres||{n:0,ok:0,miss:[]},m=r.miss;
 if(R.sprint){
  const momNext = R.momAfter || (typeof momentumInfo === "function" ? momentumInfo() : { size: 4, label: "Warm-up" });
  return `<div class="scr"><div class="body bleed"><div class="rt" style="padding-top:44px"><div class="stamp" style="background:var(--y);color:#141d3d"><svg viewBox="0 0 24 24" width="52" height="52" fill="currentColor" aria-hidden="true"><path d="M13.5 2.5L5.5 13h6l-1 8.5 8-10.5h-6z"/></svg></div><h1>${esc(R.momLabel || "Fast")} drill done!</h1><p>${r.ok} of ${r.n} right first time · ${fmtT(R.t)} · ${esc(S.subj)}</p><p class="rm">Momentum: <b>${esc(momNext.label)}</b> · next drill is ${momNext.size} questions</p></div>${typeof buddyResultCard==="function"?buddyResultCard({kind:"sprint",ok:r.ok,n:r.n}):""}${m.length?`<div class="pad"><div class="lbl">SAVED TO MISTAKE VAULT</div>${m.map(i=>`<div class="card miss"><span class="mx">!</span><div>${md(R.qz.questions[i].question.replace(/\s+/g," "))}</div></div>`).join("")}</div>`:""}</div><div class="foot"><button class="btn w" data-a="home" style="flex:.6">HOME</button><button class="btn" data-a="sprint">NEXT ${momNext.size}-Q DRILL ›</button></div></div>`;
 }
 if (R.chapfix) {
  return `<div class="scr"><div class="body bleed"><div class="rt" style="padding-top:44px"><div class="stamp" style="background:var(--blud);color:#fff">✓</div><h1>Chapter drill complete!</h1><p>${r.ok} of ${r.n} right first time · ${esc(R.mChap || S.subj)}</p></div>${typeof buddyResultCard==="function"?buddyResultCard({kind:"mistakes",ok:r.ok,n:r.n}):""}${m.length?`<div class="pad"><div class="lbl">KEEP PRACTISING</div>${m.map(i=>`<div class="card miss"><span class="mx">!</span><div>${md(R.qz.questions[i].question.replace(/\s+/g," "))}</div></div>`).join("")}</div>`:""}</div><div class="foot"><button class="btn w" data-a="back-list" style="flex:.6">SUBJECT</button><button class="btn" data-a="mock:fixchap:${encodeURIComponent(R.mChap)}">PRACTISE AGAIN ›</button></div></div>`;
 }
 if (R.mistakes) {
  const fixed = Number(R.mFixed) || r.ok;
  const mastered = Number(R.mMastered) || 0;
  const moreDue = typeof dueMistakes === "function" ? dueMistakes(R.mSub || null).length : 0;
  const backAct = R.mSub ? "back-list" : "home";
  const backLbl = R.mSub ? "SUBJECT" : "HOME";
  const nextAct = moreDue > 0 ? (R.mSub ? `mistakes:${esc(R.mSub)}` : "mistakes") : backAct;
  const nextLbl = moreDue > 0 ? `FIX ${Math.min(6, moreDue)} MORE ›` : "ALL CAUGHT UP ✓";
  return `<div class="scr"><div class="body bleed"><div class="rt" style="padding-top:44px"><div class="stamp" style="background:var(--teald);color:#fff;box-shadow:1px 1px 0 #115e53,2px 2px 0 #115e53,3px 3px 0 #115e53,4px 4px 0 #115e53">✓</div><h1>Mistakes tackled!</h1><p>${fixed} of ${r.n} upgraded${mastered ? ` · ${mastered} mastered` : ""}${R.mSub ? ` · ${esc(R.mSub)}` : ""}</p></div>${typeof buddyResultCard==="function"?buddyResultCard({kind:"mistakes",ok:fixed,n:r.n,mastered}):""}${m.length?`<div class="pad"><div class="lbl">STILL IN VAULT</div>${m.map(i=>`<div class="card miss"><span class="mx">!</span><div>${md(R.qz.questions[i].question.replace(/\s+/g," "))}</div></div>`).join("")}</div>`:""}</div><div class="foot"><button class="btn w" data-a="${backAct}" style="flex:.6">${backLbl}</button><button class="btn" data-a="${nextAct}">${nextLbl}</button></div></div>`;
 }
 if (R.mixed) {
  return `<div class="scr"><div class="body bleed"><div class="rt" style="padding-top:44px"><div class="stamp" style="background:var(--blud);color:#fff;box-shadow:1px 1px 0 #1c2a5e,2px 2px 0 #1c2a5e,3px 3px 0 #1c2a5e,4px 4px 0 #1c2a5e"><svg viewBox="0 0 24 24" width="52" height="52" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3.1 1.1-6.4-4.6-4.5 6.4-.9z"/></svg></div><h1>Mixed drill done!</h1><p>${r.ok} of ${r.n} right first time · ${esc(R.mSub || S.subj)}</p></div>${typeof buddyResultCard==="function"?buddyResultCard({kind:"mixed",ok:r.ok,n:r.n}):""}${m.length?`<div class="pad"><div class="lbl">ADDED TO MISTAKE VAULT</div>${m.map(i=>`<div class="card miss"><span class="mx">!</span><div>${md(R.qz.questions[i].question.replace(/\s+/g," "))}</div></div>`).join("")}</div>`:""}</div><div class="foot"><button class="btn w" data-a="back-list" style="flex:.6">SUBJECT</button><button class="btn" data-a="mixed:${esc(R.mSub || S.subj)}">ANOTHER MIX ›</button></div></div>`;
 }
 if (R.flash) {
  const dkBackAct = R.customDeck ? "decks:open" : "back-list";
  const dkBackLbl = R.customDeck ? "MY DECKS" : "SUBJECT";
  const dkNextAct = R.customDeck
    ? `decks:play:${encodeURIComponent(R.deckId || "")}`
    : (R.cram ? "cram:" + esc(R.mSub || S.subj) : "flash:" + esc(R.mSub || S.subj));
  const dkNextLbl = R.customDeck ? "STUDY AGAIN ↻" : (R.cram ? "CRAM AGAIN ↻" : "ANOTHER DECK ↻");
  return `<div class="scr"><div class="body bleed"><div class="rt" style="padding-top:44px"><div class="stamp" style="background:var(--navy);color:var(--y);box-shadow:1px 1px 0 #0d1636,2px 2px 0 #0d1636,3px 3px 0 #0d1636,4px 4px 0 #0d1636">↻</div><h1>${R.cram ? "Cram session done!" : "Deck complete!"}</h1><p>${r.ok} of ${r.n} recalled cleanly · ${esc(R.mSub || S.subj)}</p></div>${typeof buddyResultCard==="function"?buddyResultCard({kind:"flashcards",ok:r.ok,n:r.n}):""}${m.length?`<div class="pad"><div class="lbl">TO REVIEW AGAIN</div>${m.map(i=>`<div class="card miss"><span class="mx">!</span><div>${md(R.cards[i].front.replace(/\s+/g," "))}</div></div>`).join("")}</div>`:""}</div><div class="foot"><button class="btn w" data-a="${dkBackAct}" style="flex:.6">${dkBackLbl}</button><button class="btn" data-a="${dkNextAct}">${dkNextLbl}</button></div></div>`;
 }
 return `<div class="scr"><div class="body bleed"><div class="rt" style="padding-top:52px"><div class="stamp" style="background:var(--blu);color:#fff;box-shadow:1px 1px 0 var(--blud),2px 2px 0 var(--blud),3px 3px 0 var(--blud),4px 4px 0 var(--blud),5px 5px 0 var(--blud)">✓</div><h1>${R.redo?"Round done":"Lesson done"}</h1><p>${r.n>0?`${r.ok} of ${r.n} right first time · not a result`:"Interactive lesson complete · progress saved"}</p></div>${typeof buddyResultCard==="function"?buddyResultCard({kind:(typeof isLesson==="function"&&isLesson(R.qz))?"lesson":"study",ok:r.ok,n:r.n,sub:S.subj}):""}${m.length?`<div class="pad"><div class="lbl">TO REVISIT</div>${m.map(i=>`<div class="card miss"><span class="mx">!</span><div>${md(R.qz.questions[i].question.replace(/\s+/g," "))}</div></div>`).join("")}</div>`:""}</div><div class="foot"><button class="btn w" data-a="finback" style="flex:.6">BACK</button>${m.length?`<button class="btn" data-a="redo">REDO THE MISSED ONES</button>`:(()=>{if(typeof isLesson==="function"&&isLesson(R.qz)){const L=DATA[S.subj]||[],curI=L.findIndex(z=>z.qid===R.qz.qid),ch=R.qz.chapter||"";const nxtL=L.findIndex((z,idx)=>idx>curI&&(z.chapter||"")===ch&&isLesson(z));if(nxtL>=0)return `<button class="btn" data-a="lesson:${nxtL}">NEXT LESSON ›</button>`;const fstQ=L.findIndex(z=>(z.chapter||"")===ch&&!isLesson(z));if(fstQ>=0)return `<button class="btn" data-a="quiz:${fstQ}">START CHAPTER EXAM ›</button>`;return `<button class="btn" data-a="finback">BACK TO CHAPTER</button>`;}return `<button class="btn" data-a="landing">TEST YOURSELF</button>`;})()}</div></div>`};
const iconSm=x=>x.icon&&/\.svg(?:$|\?)/i.test(x.icon)?`<img src="${esc(encPath(x.icon))}" loading="lazy" alt="">`:x.ic?x.ic.replace(/<svg /,'<svg style="width:30px;height:30px;display:block" '):`<span style="font:800 24px 'DM Sans';color:#fff">${esc(x.g)}</span>`;
/* Where to continue: the next quiz you have not done in the chapter you were last working in; when that chapter is finished, the next chapter with one left. */
function nextUp(){
 const done=z=>HIST.some(h=>h.q===z.qid);
 let h0=null,qs=null,li=-1;
 for(const h of HIST){const L=DATA[h.s]||[],i=L.findIndex(z=>z.qid===h.q);if(i>=0){h0=h;qs=L;li=i;break}}
 if(!h0)return null;
 const gs=quizGroups(qs),named=gs.length>=2&&qs.length>=8&&gs.every(g=>g.k);
 const info=i=>{if(!named)return{chap:"",done:0,total:0};const g=gs.find(g=>g.items.some(x=>x.i===i));return{chap:g.k,done:g.items.filter(x=>done(x.qz)).length,total:g.items.length}};
 const pick=(i,again)=>({s:h0.s,i,qz:qs[i],again:!!again,...info(i)});
 const cur=named?gs.findIndex(g=>g.items.some(x=>x.i===li)):0,order=named?gs:[{items:qs.map((qz,i)=>({qz,i}))}];
 const inG=order[cur];
 let f=inG.items.find(x=>x.i>li&&!done(x.qz))||inG.items.find(x=>!done(x.qz));
 if(f)return pick(f.i);
 for(let k=1;k<order.length;k++){const g=order[(cur+k)%order.length];f=g.items.find(x=>!done(x.qz));if(f)return pick(f.i)}
 return pick((li+1)%qs.length,true)}
/* Home message: shows either the day streak or the combo, never both. Chosen once per app open; combo is favoured when both qualify, but it stays random. */
const HMK="gradis.v1.hm";let HMC=null;
function homeMsg(){const s=streakInfo(),c=comboInfo();
 const sOk=s.cur>=3||(s.cur>=2&&(s.cur>=.7*s.best||s.state==="ice")),cOk=c.cur>=5||(c.cur>=3&&(c.cur>=.7*c.best||c.state==="fading"));
 if(!HMC){let h=[];try{h=JSON.parse(localStorage.getItem(HMK)||"[]")}catch(e){}HMC={u:Math.random(),base:h.slice(),h,logged:false}}
 const rep=k=>HMC.base.length>=3&&HMC.base.slice(-3).every(x=>x===k);
 let kind=null;
 if(sOk&&cOk){kind=HMC.u<.65?"combo":"streak";if(rep(kind))kind=kind==="combo"?"streak":"combo"}else kind=cOk?"combo":sOk?"streak":null;
 if(kind&&!HMC.logged){HMC.logged=true;HMC.h.push(kind);try{localStorage.setItem(HMK,JSON.stringify(HMC.h.slice(-6)))}catch(e){}}
 return kind?{kind,s,c}:null}
function hmHtml(m){const nx=nextUpLazy(),go=nx?"continue":"tab:subjects",s=m.s,c=m.c;let cls,ic,head,sub,cta;
 if(m.kind==="streak"){
  if(s.state==="ice"){cls="hw";ic=FX.ice;head=`Keep your ${s.cur}-day streak`;sub="You haven't studied yet today. One quiz keeps the fire lit.";cta="START A QUIZ"}
  else{cls="hs";ic=FX.flame("#ff7a59","#ffcb3d","fl");head=`${s.cur} days in a row`;sub=`Study again tomorrow to make it ${s.cur+1}.`;cta="ONE MORE"}
 }else{
  if(c.state==="fading"){cls="hw";ic=FX.bolt("#ffcb3d","wn");head=`Your ${c.cur}-combo is fading`;sub=c.left===0?"Last day. Answer a few questions to keep it alive.":`${c.left} day${c.left>1?"s":""} left to keep it alive.`;cta="SAVE IT"}
  else{cls="hc";ic=FX.bolt("#ffcb3d","bz");head=`${c.cur} in a row`;sub=c.cur>=c.best?"That's your record. Don't break it.":`Don't break it. Your best is ${c.best}.`;cta="KEEP GOING"}}
 return `<div class="card hm ${cls}"><div class="hmi">${ic}</div><div class="hmt"><b>${head}</b><small>${sub}</small></div><span class="chip y" data-a="${go}">${cta} ›</span></div>`}
SCR.home=()=>{
 const sk=streak(),sv=savedRun(),has=HIST.length>0;
 const bdCard=typeof buddyHomeCard==="function"?buddyHomeCard():"";
 const planCard=todayPlanCardHtml();
 const ring=(x,bg)=>`<div class="ring" style="background:${bg||"rgba(255,255,255,.25)"}"><i style="background:none;width:auto;height:auto">${x}</i></div>`;

 let resumeCard="";
 if(sv){
  const n=sv.qz?sv.qz.questions.length:0;
  resumeCard=`<div class="card cont td-card" data-a="resume"><div class="ring" style="background:${n?`conic-gradient(var(--y) ${Math.round(sv.i/n*100)}%,rgba(255,255,255,.25) 0)`:"rgba(255,255,255,.25)"}"><i>${n?sv.i+"/"+n:"↻"}</i></div><div style="flex:1;min-width:0"><small>RESUME QUIZ</small><b>${esc(sv.qz?sv.qz.title:"Saved quiz")}</b><small>${n?"Question "+(sv.i+1)+" · "+sv.mode.charAt(0).toUpperCase()+sv.mode.slice(1)+" mode":"Load your saved progress"}</small></div><span class="chip y">GO ›</span></div>`;
 }

 let nextCard="";
 if(has){
  const nx=nextUpLazy();
  if(nx){
   const ls=nx.sub;
   nextCard=`<div class="card cont td-card" style="background:${ls.c};box-shadow:${sh(ls.d,4)}" data-a="continue">${ring(iconSm(ls))}<div style="flex:1;min-width:0"><small>CONTINUE · ${esc(ls.n)}</small><b>${esc(nx.quiz?nx.quiz.title:"Continue learning")}</b><small>${nx.quiz?"Next up":"Next quiz"}${lastStudied(ls.n)?" · studied "+lastStudied(ls.n).toLowerCase():""}</small></div><span class="chip y">GO ›</span></div>`;
  }
 } else {
  nextCard=`<div class="card cont td-card" style="background:var(--blu);box-shadow:${sh("#3a5fc4",4)}" data-a="tab:subjects">${ring(gicon("arrow_forward","width:30px;height:30px;color:#fff"))}<div style="flex:1;min-width:0"><small>GET STARTED</small><b>Take your first quiz</b><small>Pick a subject to begin</small></div><span class="chip y">GO ›</span></div>`;
 }

 const skPill = sk > 0
  ? `<button type="button" class="td-sk" data-a="tab:results" aria-label="${sk}-day study streak">${icoFlame}<span>${sk}d</span></button>`
  : "";

 const rightCol = planCard
  ? planCard
  : `<div class="card td-onboard"><b>Ready for a calm session?</b><small>Pick a subject, or jump straight into Study tools for flashcards, custom decks, and Focus Timer.</small><div class="td-ob-acts"><button type="button" class="btn" data-a="tab:subjects">BROWSE SUBJECTS</button><button type="button" class="btn w" data-a="tab:study" style="margin-bottom:0">OPEN STUDY TOOLS</button></div></div>`;

 const acctCard = !AC.ses && AC.cfg && HIST.length >= 3
  ? `<div class="card cont td-card" style="background:var(--teal);box-shadow:${sh("#1d8174",4)}" data-a="account">${ring(gicon("person","width:30px;height:30px;color:#fff"))}<div style="flex:1;min-width:0"><small>KEEP YOUR RESULTS SAFE</small><b>Create a free account</b><small>Sync across devices, never lose your scores</small></div><span class="chip y">GO ›</span></div>`
  : "";

 return `<div class="scr">${topBar("gradis",`<div class="tr">${skPill}${AC.cfg?`<button class="iconb${AC.ses?" on":""}" data-a="account" aria-label="Account">${gicon("person")}</button>`:""}<button class="iconb" data-a="settings" aria-label="Settings">${gicon("settings")}</button></div>`)}
<div class="body bleed td-body"><div class="td-wrap"><div class="hi td-hi"><h1>${has?"Welcome back":"Welcome"}</h1><p>${has?(sk?sk+"-day streak. One calm step at a time.":"Pick up right where you left off."):"Pick a subject and take your first quiz."}</p></div>${resumeCard}<div class="today-grid"><div class="today-col">${bdCard}${nextCard}${acctCard}</div><div class="today-col">${rightCol}</div></div></div></div>${navHtml()}</div>`;
};
SCR.error=()=>`<div class="scr"><div class="boot">${LOGO.badge(84)}<div>Couldn't load the quizzes</div><div style="font:600 14px 'DM Sans';letter-spacing:0;padding:0 30px">${(S.err&&S.err.message)||"Check your connection and try again."}</div><button class="btn" data-a="retry">TRY AGAIN</button></div></div>`;

SCR.community=()=>typeof commScreen==="function"?commScreen():SCR.home();
