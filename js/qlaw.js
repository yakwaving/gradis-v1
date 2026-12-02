/* Gradis law engine: type case (highlight parts of a passage) and type classify (sort cards into groups).
   Prefix lw*. Case text marks answer parts as [[id|words]]. Lessons: flow.case + beat chl. */
const LWT=new Map();
function lwTokS(s){s=String(s||"");if(LWT.has(s))return LWT.get(s);const t=[],re=/\[\[(\w+)\|([\s\S]+?)\]\]/g;let last=0,m;
 const plain=(str,e)=>{str.split(/(\n\n)/).forEach(p=>{if(p==="\n\n")t.push({br:1});else p.split(/\s+/).filter(Boolean).forEach(w=>t.push({t:w,e}))})};
 while((m=re.exec(s))){plain(s.slice(last,m.index),"");plain(m[2],m[1]);last=re.lastIndex}plain(s.slice(last),"");LWT.set(s,t);return t}
function lwTok(q){return lwTokS(q.text)}
function lwCatsS(tk,cats){if(Array.isArray(cats)&&cats.length)return cats.map(c=>typeof c==="string"?{id:c,label:c}:c);const ids=[];tk.forEach(o=>{if(o.e&&!ids.includes(o.e))ids.push(o.e)});return ids.map(i=>({id:i,label:i.charAt(0).toUpperCase()+i.slice(1)}))}
function lwCats(q){return lwCatsS(lwTok(q),q.cats)}
/* ---------- classify helpers ---------- */
function lwGroups(q){const g=(q.groups||[]).map(String);if(q.none||(q.items||[]).some(x=>x.g==null||x.g<0||x.g==="none"))g.push("None of these");return g}
function lwExp(q,i){const g=q.items[i].g,n=(q.groups||[]).length;if(typeof g==="number"&&g>=0)return g;if(typeof g==="string"&&g!=="none"){const k=q.groups.indexOf(g);if(k>=0)return k}return n}
/* ---------- engine hooks ---------- */
function lwInit(q){if(q.type==="classify")return{p:q.items.map(()=>null),s:null};const tk=lwTok(q),cs=lwCats(q);return{w:tk.map(()=>""),c:cs[0]?cs[0].id:"",s:null}}
function lwScore(q,a){if(a==null)return 0;
 if(q.type==="classify"){let c=0;q.items.forEach((_,i)=>{if(a.p[i]===lwExp(q,i))c++});return c/q.items.length}
 const tk=lwTok(q);let E=0,C=0,W=0;tk.forEach((o,i)=>{if(o.br)return;const v=a.w[i];if(o.e){E++;if(v===o.e)C++;else if(v)W++}else if(v)W++});return E?Math.max(0,(C-W)/E):0}
function lwAnswered(q,a){if(a==null)return false;return q.type==="classify"?a.p.every(v=>v!==null):a.w.some(v=>v)}
function lwRuns(q,w){const tk=lwTok(q),cs=lwCats(q),out=[];let cur=null;tk.forEach((o,i)=>{const v=w?w[i]:o.e;if(o.br||!v){cur=null;return}if(cur&&cur.id===v)cur.t+=" "+o.t;else{cur={id:v,t:o.t};out.push(cur)}});
 return out.map(r=>{const c=cs.find(x=>x.id===r.id);return(c?c.label:r.id)+": "+r.t})}
function lwShowC(q){if(q.type==="classify"){const g=lwGroups(q);return g.map((n,k)=>n+": "+q.items.filter((_,i)=>lwExp(q,i)===k).map(x=>x.t).join("; ")).filter((s,k)=>q.items.some((_,i)=>lwExp(q,i)===k)).join(" | ")}return lwRuns(q,null).join(" | ")}
function lwShowA(q,a){if(a==null)return"No answer";if(q.type==="classify"){const g=lwGroups(q);return q.items.map((x,i)=>x.t+" → "+(a.p[i]===null?"?":g[a.p[i]])).join("; ")}return lwRuns(q,a.w).join(" | ")||"Nothing highlighted"}
function lwCheck(q){
 if(q.type==="classify"){if(!Array.isArray(q.groups)||q.groups.length<2||q.groups.length>5)return"classify needs 2 to 5 groups";if(!Array.isArray(q.items)||q.items.length<2)return"classify needs at least 2 items";for(const x of q.items){if(!x||!x.t)return"every item needs t";const g=x.g;if(!(typeof g==="number"&&g<q.groups.length)&&!(typeof g==="string"&&(g==="none"||q.groups.includes(g)))&&!(g==null||g===-1))return"item g must be a group number or name: "+x.t}return null}
 if(!q.text||!/\[\[\w+\|[^\]]+\]\]/.test(q.text))return"case needs text with at least one [[id|words]] part";
 const tk=lwTok(q),cs=lwCats(q);if(cs.length>5)return"case allows at most 5 categories";const ids=cs.map(c=>c.id);for(const o of tk)if(o.e&&!ids.includes(o.e))return"part id "+o.e+" is not in cats";return null}
/* ---------- case UI ---------- */
function lwWord(o,i,a,ch,cs){const v=a.w[i],ix=id=>Math.max(0,cs.findIndex(c=>c.id===id));let c="lww";
 if(v)c+=" on lw"+ix(v);if(a.s===i)c+=" anc";
 if(ch){if(v&&v===o.e)c+=" ok";else if(v)c+=" bad";else if(o.e)c+=" miss lw"+ix(o.e)}
 return `<span class="${c}" data-lwi="${i}">${esc(o.t)}</span>`}
function lwUI(q,a,ch,R){if(q.type==="classify")return lwClsUI(q,a,ch);
 const tk=lwTok(q),cs=lwCats(q);let h="";
 if(q.cite)h+=`<div class="lwcite">${esc(q.cite)}</div>`;
 if(cs.length>1)h+=`<div class="lwcats">${cs.map((c,i)=>`<button type="button" class="lwcat lw${i}${a.c===c.id?" on":""}" data-lwc="${esc(c.id)}"${ch?" disabled":""}>${esc(c.label)}</button>`).join("")}</div>`;
 h+=`<div class="card lwtext" data-lwtx>${tk.map((o,i)=>o.br?`<span class="lwbr"></span>`:lwWord(o,i,a,ch,cs)).join(" ")}</div>`;
 if(!ch)h+=`<div class="ecnote">${cs.length>1?"Pick a label, then tap ":"Tap "}a word and then another word to mark the phrase between them, or drag across the words. Tap a marked word to clear it.</div>`;
 else if(lwScore(q,a)<1)h+=`<div class="gro">${esc(lwShowC(q))}</div>`;
 return `<div data-lwq0>${h}</div>`}
/* ---------- classify UI ---------- */
function lwClsUI(q,a,ch){const g=lwGroups(q);let h=q.cite?`<div class="lwcite">${esc(q.cite)}</div>`:"";
 const card=i=>{const x=q.items[i],pl=a.p[i];let c="lwcd";if(a.s===i)c+=" sel";if(ch)c+=pl===lwExp(q,i)?" ok":" bad";return `<button type="button" class="${c}" data-lwk="${i}"${ch?" disabled":""}>${esc(x.t)}</button>`};
 const pool=q.items.map((_,i)=>i).filter(i=>a.p[i]===null);
 h+=`<div class="card lwpool">${pool.length?pool.map(card).join(""):`<div class="ecnote">${ch?"Every card was placed.":"All cards are placed."}</div>`}</div>`;
 h+=`<div class="lwgs">${g.map((n,k)=>{const its=q.items.map((_,i)=>i).filter(i=>a.p[i]===k);return `<div class="lwg lw${k%5}${a.s!==null&&!ch?" arm":""}" data-lwg="${k}"><div class="lwgn">${esc(n)}</div>${its.map(card).join("")}</div>`}).join("")}</div>`;
 if(!ch)h+=`<div class="ecnote">Tap a card, then tap the group it belongs to. Tap a placed card to take it back.</div>`;
 else if(lwScore(q,a)<1)h+=`<div class="gro">${esc(lwShowC(q))}</div>`;
 return `<div data-lwq0>${h}</div>`}
function lwRedraw(){const R=S.run,q=curQ(),w=document.querySelector("[data-lwq0]");if(!R||!q||!w)return;w.outerHTML=lwUI(q,R.ans[R.i],R.checked,R);refreshBtn()}
/* ---------- events ---------- */
let LWD=null;
function lwIdx(el){const w=el&&el.closest&&el.closest("[data-lwi]");return w?+w.dataset.lwi:-1}
function lwCase(){const R=S.run,q=R&&curQ();return q&&q.type==="case"&&!R.checked?q:null}
function lwRange(a,b){return[Math.min(a,b),Math.max(a,b)]}
function lwApply(q,a,s,e){const tk=lwTok(q),idx=[];for(let i=s;i<=e;i++)if(!tk[i].br)idx.push(i);if(!idx.length)return;const same=idx.every(i=>a.w[i]===a.c);idx.forEach(i=>{a.w[i]=same?"":a.c})}
function lwPaint(s,e){document.querySelectorAll("[data-lwi]").forEach(el=>el.classList.toggle("pv",+el.dataset.lwi>=s&&+el.dataset.lwi<=e))}
document.addEventListener("pointerdown",e=>{const q=lwCase();if(!q)return;const i=lwIdx(e.target);if(i<0)return;LWD={s:i,e:i,drag:false}});
document.addEventListener("pointermove",e=>{if(!LWD)return;const i=lwIdx(document.elementFromPoint(e.clientX,e.clientY));if(i<0||i===LWD.e)return;LWD.e=i;if(i!==LWD.s){LWD.drag=true;const[x,y]=lwRange(LWD.s,LWD.e);lwPaint(x,y)}});
document.addEventListener("pointercancel",()=>{if(LWD){LWD=null;lwPaint(1,0)}});
document.addEventListener("pointerup",()=>{const d=LWD;LWD=null;const q=lwCase();if(!d||!q)return;const R=S.run,a=R.ans[R.i],tk=lwTok(q);
 if(d.drag){const[x,y]=lwRange(d.s,d.e);lwApply(q,a,x,y);a.s=null}
 else{const i=d.s;if(a.s===null){if(a.w[i]){let x=i,y=i;while(x>0&&a.w[x-1]===a.w[i])x--;while(y<tk.length-1&&a.w[y+1]===a.w[i])y++;for(let k=x;k<=y;k++)a.w[k]=""}else a.s=i}
  else{const[x,y]=lwRange(a.s,i);a.s=null;lwApply(q,a,x,y)}}
 lwRedraw()});
document.addEventListener("click",e=>{const R=S.run,q=R&&curQ();if(!q||R.checked)return;
 if(q.type==="case"){const b=e.target.closest&&e.target.closest("[data-lwc]");if(b){R.ans[R.i].c=b.dataset.lwc;R.ans[R.i].s=null;lwRedraw()}return}
 if(q.type!=="classify")return;const a=R.ans[R.i],k=e.target.closest&&e.target.closest("[data-lwk]");
 if(k){const i=+k.dataset.lwk;if(a.p[i]!==null){a.p[i]=null;a.s=i}else a.s=a.s===i?null:i;lwRedraw();return}
 const g=e.target.closest&&e.target.closest("[data-lwg]");if(g&&a.s!==null){a.p[a.s]=+g.dataset.lwg;a.s=null;lwRedraw()}});
/* ---------- lessons ---------- */
function lwFlowCard(c){const tk=lwTokS(c.text),cs=lwCatsS(tk,c.cats),ix=id=>Math.max(0,cs.findIndex(x=>x.id===id));
 return `<div class="card lwtext lwfl" data-lwfl>${c.cite?`<div class="lwcite">${esc(c.cite)}</div>`:""}${tk.map(o=>o.br?`<span class="lwbr"></span>`:`<span class="lww${o.e?" lwp lw"+ix(o.e):""}" data-lwe="${o.e}">${esc(o.t)}</span>`).join(" ")}${cs.length>1?`<div class="lwcats lwleg">${cs.map((x,i)=>`<span class="lwcat lw${i}">${esc(x.label)}</span>`).join("")}</div>`:""}</div>`}
const _lwFig=lgFlowFig,_lwSnap=lgFlowSnap,_lwApply=lgFlowApply,_lwFCheck=lgFlowCheck;
lgFlowFig=function(f){let h=_lwFig(f);if(f.case)h+=lwFlowCard(f.case);return h};
lgFlowSnap=function(prev,b,f){const o=_lwSnap(prev,b,f),p=prev&&prev.lw?prev.lw.hl:[];o.lw={hl:b.chl===undefined?p:b.chl==="all"?["*"]:Array.isArray(b.chl)?b.chl:[]};return o};
lgFlowApply=async function(s,animate,wait){await _lwApply(s,animate,wait);const e=s.lfig&&s.lfig.lw,w=document.querySelector("[data-lwfl]");if(!e||!w)return;
 w.querySelectorAll("[data-lwe]").forEach(el=>{const id=el.dataset.lwe;el.classList.toggle("lwon",!!id&&(e.hl.includes("*")||e.hl.includes(id)))})};
lgFlowCheck=function(f){const e=_lwFCheck(f);if(e)return e;if(f.case){if(!f.case.text||!/\[\[\w+\|[^\]]+\]\]/.test(f.case.text))return"flow.case needs text with [[id|words]] parts";const ids=lwTokS(f.case.text).map(o=>o.e).filter(Boolean);for(const b of f.beats||[])if(Array.isArray(b.chl))for(const id of b.chl)if(!ids.includes(id))return"beat chl id "+id+" is not in the text"}return null};
