/* Scientific calculator: a bottom sheet on any question. Own expression parser, no eval. Never part of marking. */
const CALC={open:false,expr:"",ans:0,deg:true,inv:false,mem:0,hist:[],err:""};
const calcOn=(q,qz)=>!(qz&&qz.calculator===false)&&!(q&&q.calculator===false);
function calcEval(src,deg,ans){
 /* tokens */
 const t=[],re=/\s*(?:(\d+\.?\d*|\.\d+)|(sin⁻¹|cos⁻¹|tan⁻¹|sin|cos|tan|log|ln|√|ANS|π|e)|([+\-−×÷*\/^()!%]))/y;let m,pos=0;src=src.replace(/\s+$/,"");
 while(pos<src.length){re.lastIndex=pos;m=re.exec(src);if(!m)throw new Error("Syntax error");pos=re.lastIndex;
  if(m[1]!==undefined)t.push({n:parseFloat(m[1])});else if(m[2])t.push({f:m[2]});else t.push({o:m[3]==="−"?"-":m[3]==="×"?"*":m[3]==="÷"?"/":m[3]})}
 /* implicit multiplication: 2π, 2(3), (1)(2), 3sin30 */
 const u=[];t.forEach((k,i)=>{const p=u[u.length-1];if(p&&((p.n!==undefined||p.o===")"||p.o==="!"||p.o==="%"||(p.f&&["π","e","ANS"].includes(p.f)))&&(k.n!==undefined||k.f||k.o==="(")))u.push({o:"*"});u.push(k)});
 let i=0;const peek=()=>u[i],next=()=>u[i++];
 const rad=x=>deg?x*Math.PI/180:x,fromRad=x=>deg?x*180/Math.PI:x;
 const fact=n=>{if(n<0||n!==Math.floor(n)||n>170)throw new Error("Math error");let r=1;for(let k=2;k<=n;k++)r*=k;return r};
 function expr(){let v=term();while(peek()&&(peek().o==="+"||peek().o==="-")){const o=next().o,r=term();v=o==="+"?v+r:v-r}return v}
 function term(){let v=unary();while(peek()&&(peek().o==="*"||peek().o==="/")){const o=next().o,r=unary();if(o==="/"&&r===0)throw new Error("Cannot divide by zero");v=o==="*"?v*r:v/r}return v}
 function unary(){if(peek()&&peek().o==="-"){next();return-unary()}if(peek()&&peek().o==="+"){next();return unary()}return power()}
 function power(){let b=post();if(peek()&&peek().o==="^"){next();const e=unary();return Math.pow(b,e)}return b}
 function post(){let v=prim();while(peek()&&(peek().o==="!"||peek().o==="%")){v=next().o==="!"?fact(v):v/100}return v}
 function prim(){const k=next();if(!k)throw new Error("Syntax error");
  if(k.n!==undefined)return k.n;
  if(k.o==="("){const v=expr();if(!peek()||peek().o!==")")throw new Error("Missing )");next();return v}
  if(k.f==="π")return Math.PI;if(k.f==="e")return Math.E;if(k.f==="ANS")return ans;
  if(k.f){const a=power2();switch(k.f){case"sin":return clean(Math.sin(rad(a)));case"cos":return clean(Math.cos(rad(a)));case"tan":{const c=Math.cos(rad(a));if(Math.abs(c)<1e-12)throw new Error("Math error");return clean(Math.tan(rad(a)))}
   case"sin⁻¹":if(Math.abs(a)>1)throw new Error("Math error");return fromRad(Math.asin(a));case"cos⁻¹":if(Math.abs(a)>1)throw new Error("Math error");return fromRad(Math.acos(a));case"tan⁻¹":return fromRad(Math.atan(a));
   case"log":if(a<=0)throw new Error("Math error");return Math.log10(a);case"ln":if(a<=0)throw new Error("Math error");return Math.log(a);case"√":if(a<0)throw new Error("Math error");return Math.sqrt(a)}}
  throw new Error("Syntax error")}
 function power2(){/* argument of a function: a bracket, or a tight power/number */const k=peek();if(k&&k.o==="("){return post()}return post()}
 const clean=x=>Math.abs(x)<1e-14?0:Math.round(x*1e12)/1e12;
 const v=expr();if(i<u.length)throw new Error("Syntax error");if(!isFinite(v))throw new Error("Math error");return v}
function calcFmt(v){if(Number.isInteger(v)&&Math.abs(v)<1e15)return String(v);let s=Number(v.toPrecision(10)).toString();return s}
const CKEYS=[["INV","DEG","M+","M−","MR"],["sin","cos","tan","log","ln"],["(",")","x²","xʸ","√"],["7","8","9","DEL","AC"],["4","5","6","×","÷"],["1","2","3","+","−"],["0",".","π","ANS","="]];
function calcHtml(){const C=CALC,lab=k=>k==="INV"?"2nd":k==="DEG"?(C.deg?"DEG":"RAD"):C.inv&&["sin","cos","tan"].includes(k)?k+"⁻¹":k;
 return `<div class="kcback" data-a="calcx"></div><div class="kcsheet" role="dialog" aria-label="Calculator"><div class="kchd"><b>Calculator</b><button class="chip" data-a="calcx">CLOSE</button></div>
 <div class="kcdis"><div class="kchist">${C.hist.slice(-3).map(h=>`<div>${esc(h)}</div>`).join("")}</div><div class="kcex">${esc(C.expr)||"&nbsp;"}</div><div class="kcres${C.err?" er":""}">${esc(C.err||C.res||"")}</div></div>
 <div class="kckeys">${CKEYS.map(r=>r.map(k=>`<button class="kck${["=" ].includes(k)?" eq":/^[0-9.]$/.test(k)?" nm":"DEL AC".includes(k)&&k.length===2?" ac":""}${k==="INV"&&C.inv?" on":""}" data-a="calc:${k}">${lab(k)}</button>`).join("")).join("")}</div></div>`}
function calcRender(){let el=document.getElementById("calc");if(!CALC.open){if(el)el.remove();return}
 if(!el){el=document.createElement("div");el.id="calc";el.className="new";document.body.appendChild(el);setTimeout(()=>el.classList.remove("new"),350)}el.innerHTML=calcHtml();if(typeof bind==="function"){try{bind(el)}catch(e){}}}
function calcOpen(){CALC.open=true;calcRender()}
function calcClose(){CALC.open=false;calcRender()}
function calcKey(k){const C=CALC;C.err="";
 const add=s=>{if(C.done&&/^[0-9.π]|^\(|^sin|^cos|^tan|^log|^ln|^√/.test(s))C.expr="";C.done=false;C.expr+=s};
 switch(k){
  case"AC":C.expr="";C.res="";C.done=false;break;
  case"DEL":C.expr=C.expr.replace(/(sin⁻¹|cos⁻¹|tan⁻¹|sin|cos|tan|log|ln|ANS|.)$/,"");C.done=false;break;
  case"INV":C.inv=!C.inv;break;
  case"DEG":C.deg=!C.deg;break;
  case"x²":C.done=false;C.expr+="^2";break;
  case"xʸ":C.done=false;C.expr+="^";break;
  case"√":add("√(");break;
  case"sin":case"cos":case"tan":add((C.inv?k+"⁻¹":k)+"(");C.inv=false;break;
  case"log":case"ln":add(k+"(");break;
  case"M+":case"M−":try{const v=C.expr?calcEval(C.expr,C.deg,C.ans):C.ans;C.mem+=k==="M+"?v:-v;C.res="M = "+calcFmt(C.mem)}catch(e){C.err=e.message}break;
  case"MR":add(calcFmt(C.mem));break;
  case"=":if(!C.expr)break;try{const v=calcEval(C.expr,C.deg,C.ans);C.hist.push(C.expr+" = "+calcFmt(v));if(C.hist.length>10)C.hist.shift();C.ans=v;C.res=calcFmt(v);C.done=true}catch(e){C.err=e.message}break;
  case"×":case"÷":case"+":case"−":C.done=false;if(!C.expr&&k!=="−"&&k!=="+")C.expr="ANS";C.expr+=k;break;
  default:add(k)}
 calcRender()}

/* Maths questions get a calculator button beside the main button, so it stays in reach while the page scrolls (v1.68.1). */
const CALC_MATHY=["math","stepline","stepfix","plot","chartfill","tree","venn","numeric","structured","sim","bits","subnet","journal","taccount","tb","statement","acirc"];
function calcBtn(q,qz){if(!calcOn(q,qz))return"";const sub=(typeof S!=="undefined"&&S.subj)||"";
 const m=q.calcbtn===true||CALC_MATHY.includes(q.type)||!!q.graph||!!q.chart||(qz&&qz.chapter==="Maths")||/ANALYSIS|MATH|STATISTIC|PHYSIC/i.test(sub);
 return m&&q.calcbtn!==false?`<button class="btn w cb" data-a="calco" aria-label="Open calculator"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1c2a5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="3"/><rect x="8" y="5.5" width="8" height="4" rx="1" fill="#1c2a5e" stroke="none"/><path d="M8.5 13.5h.01M12 13.5h.01M15.5 13.5h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01" stroke-width="2.6"/></svg></button>`:""}
