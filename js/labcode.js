/* Code lab (JavaScript): write, run, watch it run line by line, sorting bars, click a line to have it explained, mini page for click events. Prefix cd. */
const CDEX=[
["Maths and variables",`let price = 12;
let count = 3;
let total = price * count;
let discount = total / 4;
let pay = total - discount;
console.log("You pay", pay);`],
["If and else",`let score = 64;
let grade;
if (score >= 70) {
  grade = "A";
} else if (score >= 50) {
  grade = "B";
} else {
  grade = "F";
}
console.log("Grade", grade);`],
["Loops",`let sum = 0;
for (let i = 1; i <= 5; i++) {
  sum = sum + i;
}
let n = 10;
while (n > 3) {
  n = n - 3;
}
console.log(sum, n);`],
["Bubble sort (cards)",`let arr = [5, 2, 9, 1, 7, 3];
for (let i = 0; i < arr.length - 1; i++) {
  for (let j = 0; j < arr.length - 1 - i; j++) {
    if (arr[j] > arr[j + 1]) {
      let t = arr[j];
      arr[j] = arr[j + 1];
      arr[j + 1] = t;
    }
  }
}
console.log(arr);`],
["Selection sort (cards)",`let arr = [6, 3, 8, 2, 7, 1];
for (let i = 0; i < arr.length - 1; i++) {
  let m = i;
  for (let j = i + 1; j < arr.length; j++) {
    if (arr[j] < arr[m]) {
      m = j;
    }
  }
  if (m !== i) {
    let t = arr[i];
    arr[i] = arr[m];
    arr[m] = t;
  }
}
console.log(arr);`],
["Insertion sort (cards)",`let arr = [4, 7, 2, 8, 1, 5];
for (let i = 1; i < arr.length; i++) {
  let j = i;
  while (j > 0 && arr[j - 1] > arr[j]) {
    [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
    j = j - 1;
  }
}
console.log(arr);`],
["Find the biggest",`let nums = [4, 9, 2, 7];
let big = nums[0];
for (let i = 1; i < nums.length; i++) {
  if (nums[i] > big) {
    big = nums[i];
  }
}
console.log("Biggest:", big);`],
["Click a button (mini page)",`let clicks = 0;
const btn = document.getElementById("btn");
const out = document.getElementById("out");
btn.addEventListener("click", () => {
  clicks = clicks + 1;
  out.textContent = "Clicked " + clicks + " times";
});`]];
const CDHELP={
let:"Makes a new variable. A variable is a box with a name that holds a value. let means the value can change later.",const:"Makes a variable that cannot be given a new value later.",var:"An older way to make a variable. Prefer let or const.",
if:"Asks a yes or no question. The block after it runs only when the answer is true.",else:"Runs when the if question above was false.",for:"A loop with three parts in its brackets: where to start; keep going while this is true; what to do after each round.",while:"Repeats its block again and again while the question in the brackets is true.",
function:"Starts a function: a named set of steps you can run whenever you want.",return:"Sends a value back out of the function and stops it there.",true:"The yes value.",false:"The no value.",null:"A value that means nothing is here.",undefined:"A box that has no value yet.",break:"Leaves the loop straight away.",continue:"Skips to the next round of the loop.",new:"Makes a new object.",of:"Goes through the items of a list one by one.",in:"Goes through the keys of an object.",
console:"The browser's message board.",log:"Prints what is inside the brackets to the output.",document:"The whole web page.",getElementById:"Finds the one element on the page whose id is the text in the brackets.",querySelector:"Finds the first element that matches a CSS selector.",addEventListener:"Says: when this event happens, run this function. It waits, it does not run now.",click:"The event that happens when someone clicks.",textContent:"The text shown inside an element. You can read it or give it a new value.",innerHTML:"The HTML inside an element.",style:"The look (colour, size) of an element.",value:"What is typed in an input box.",
Math:"A toolbox of maths helpers.",floor:"Rounds down to a whole number.",ceil:"Rounds up to a whole number.",round:"Rounds to the nearest whole number.",random:"Gives a random number from 0 up to (not including) 1.",max:"Gives the biggest of its numbers.",min:"Gives the smallest of its numbers.",abs:"Removes a minus sign.",sqrt:"Square root.",pow:"A number to a power.",
length:"How many items are in the list (or letters in the text).",push:"Adds an item to the end of a list.",pop:"Removes the last item of a list.",shift:"Removes the first item of a list.",slice:"Copies a part of a list or text.",join:"Glues the items of a list into one text.",map:"Makes a new list by changing every item.",filter:"Makes a new list with only the items that pass a test.",forEach:"Runs a function once for every item.",includes:"Asks whether a list or text contains something.",indexOf:"Finds the position of an item.",toString:"Turns a value into text.",parseInt:"Turns text into a whole number.",Number:"Turns text into a number.",String:"Turns a value into text.",alert:"Shows a pop-up message.",setTimeout:"Runs a function once after a delay.",setInterval:"Runs a function again and again."};
const CDOP={"=":"Stores the value on the right into the box on the left. It is not 'equals' as in maths.","==":"Is it equal? (loose)","===":"Is it exactly equal? Gives true or false.","!=":"Is it different? (loose)","!==":"Is it different? Gives true or false.","<":"Is the left smaller? true or false.",">":"Is the left bigger? true or false.","<=":"Is the left smaller or equal?",">=":"Is the left bigger or equal?","+":"Add (or join texts together).","-":"Subtract.","*":"Multiply.","/":"Divide.","%":"Remainder after dividing.","**":"To the power of.","&&":"AND: true only if both sides are true.","||":"OR: true if at least one side is true.","!":"NOT: flips true and false.","++":"Add 1 to the variable.","--":"Subtract 1 from the variable.","+=":"Add the right side to the variable.","-=":"Subtract the right side from the variable.","*=":"Multiply the variable by the right side.","/=":"Divide the variable by the right side.","=>":"Arrow: 'the function that does this'. The brackets before it hold what goes in, the block after it is what it does.","?":"Question mark in a short if: condition ? value if true : value if false.",":":"Separates the two answers in a short if (or a key from its value in an object).",";":"The end of the instruction.",",":"Separates items.",".":"Reach inside something: the name on the left, the part you want on the right."};
const CDCOL=["#e94f37","#4f7cff","#f6a623","#2fbfa5","#8a5cf6"];
const CDRE=/\s+|\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\d+(?:\.\d+)?|[A-Za-z_$][\w$]*|=>|===|!==|\*\*|[=!<>]=|&&|\|\||\+\+|--|[+\-*\/%]=|[+\-*\/%<>=!?:&|]|[()\[\]{};,.]|[\s\S]/y;
let cd=null;
function cdNew(){return{code:CDEX[3][1],mode:"view",viewMode:"hood",guidedSteps:[],prevStep:null,rec:null,steps:[],err:"",step:-1,play:null,speed:800,sel:0,dom:false,busy:false,ex:3,srcdoc:"",ev:0,live:false,notice:""}}
/* ---------- tokens ---------- */
function cdTok(code){const toks=[];let line=1,pos=0;CDRE.lastIndex=0;const kw=/^(let|const|var|if|else|for|while|do|function|return|new|break|continue|of|in|true|false|null|undefined|typeof|switch|case|default|try|catch|throw|class|this)$/;
 while(pos<code.length){CDRE.lastIndex=pos;const m=CDRE.exec(code);if(!m){break}const s=m[0];let ty="p";
  if(/^\s/.test(s))ty="w";else if(/^\/[\/*]/.test(s))ty="c";else if(/^["'`]/.test(s))ty="s";else if(/^\d/.test(s))ty="n";else if(/^[A-Za-z_$]/.test(s))ty=kw.test(s)?"k":"i";else if(/^[()\[\]{}]$/.test(s))ty="b";else if(/^[;,.]$/.test(s))ty="p";else ty="o";
  const parts=s.split("\n");parts.forEach((pt,i)=>{if(i)line++;if(pt!==""||parts.length===1)toks.push({s:pt,t:ty,l:line,pos})});pos+=s.length}
 const st=[];toks.forEach((t,i)=>{if(t.t!=="b")return;if("([{".includes(t.s)){t.d=st.length;st.push(i)}else{const o=st.pop();if(o!==undefined){toks[o].m=i;t.m=o;t.d=toks[o].d}}});return toks}
function cdLines(code){const T=cdTok(code),n=code.split("\n").length,L=[];for(let i=0;i<n;i++)L.push([]);T.forEach(t=>{if(L[t.l-1])L[t.l-1].push(t)});return{T,L}}
function cdTokHtml(t,hi){const c=t.t==="b"&&t.m!==undefined?` style="color:${CDCOL[t.d%5]}"`:"";return`<span class="cd-${t.t}${hi?" hi":""}"${c}>${esc(t.s)}</span>`}
/* ---------- substitution and working ---------- */
function cdAstOf(code){try{return acorn.parse(code,{ecmaVersion:"latest",locations:true,allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true})}catch(e){return null}}
function cdWalk(n,f,par){if(!n||typeof n.type!=="string")return;f(n,par);for(const k in n){if(k==="loc")continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>cdWalk(x,f,n));else if(v&&typeof v.type==="string")cdWalk(v,f,n)}}
function cdVals(v){const o={};for(const k in v){if(v[k]==="undefined"||v[k]===null)continue;try{o[k]=JSON.parse(v[k])}catch(_){}}return o}
function cdSafe(s){const t=s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,"0").replace(/\b(true|false|null|Infinity|NaN|undefined)\b/g,"0");if(/[A-Za-z_$]/.test(t)||/\w\s*\(\s*\)/.test(t)&&false)return false;return true}
function cdEval(s){if(!cdSafe(s))return{ok:false};try{const v=Function('"use strict";return ('+s+')')();return{ok:true,v}}catch(_){return{ok:false}}}
function cdShow(v){return typeof v==="string"?JSON.stringify(v):Array.isArray(v)||typeof v==="object"&&v!==null?JSON.stringify(v):String(v)}
/* replace names (and computed members like arr[j]) in an expression text by the values they have */
function cdSub(text,vars){let ast;try{ast=acorn.parseExpressionAt(text,0,{ecmaVersion:"latest"})}catch(e){return text}
 const V=cdVals(vars),rep=[];const covered=[];
 cdWalk(ast,(n,p)=>{if(covered.some(c=>n.start>=c[0]&&n.end<=c[1]))return;
  if(n.type==="MemberExpression"&&n.computed&&n.object.type==="Identifier"&&n.object.name in V){const inner=cdSub(text.slice(n.property.start,n.property.end),vars),r=cdEval((JSON.stringify(V[n.object.name]))+"["+inner+"]");if(r.ok&&r.v!==undefined){rep.push([n.start,n.end,cdShow(r.v)]);covered.push([n.start,n.end])}return}
  if(n.type==="MemberExpression"&&!n.computed&&n.property.name==="length"&&n.object.type==="Identifier"&&n.object.name in V&&V[n.object.name]!=null&&V[n.object.name].length!==undefined){rep.push([n.start,n.end,String(V[n.object.name].length)]);covered.push([n.start,n.end]);return}
  if(n.type==="Identifier"&&n.name in V&&!(p&&p.type==="MemberExpression"&&p.property===n&&!p.computed)&&!(p&&p.type==="Property"&&p.key===n&&!p.shorthand)&&!(p&&p.type==="CallExpression"&&p.callee===n)){const v=V[n.name];if(typeof v==="object"&&v!==null&&p&&p.type==="MemberExpression"&&p.object===n)return;rep.push([n.start,n.end,cdShow(v)])}});
 rep.sort((a,b)=>b[0]-a[0]);let o=text;rep.forEach(r=>{o=o.slice(0,r[0])+r[2]+o.slice(r[1])});return o}
function cdIdx(text,vars,name){let ast;try{ast=acorn.parseExpressionAt(text,0,{ecmaVersion:"latest"})}catch(e){return[]}const out=[];
 cdWalk(ast,n=>{if(n.type==="MemberExpression"&&n.computed&&n.object.type==="Identifier"&&n.object.name===name){const r=cdEval(cdSub(text.slice(n.property.start,n.property.end),vars));if(r.ok&&Number.isInteger(r.v))out.push(r.v)}});return out}
function cdIndex(code){const ast=cdAstOf(code),stm={},upd={};if(!ast)return{stm,upd};
 const simple=["ExpressionStatement","VariableDeclaration","ReturnStatement"];
 cdWalk(ast,n=>{if(simple.includes(n.type)){const l=n.loc.start.line;if(!stm[l])stm[l]=n}if(n.type==="ForStatement"&&n.update){const l=n.update.loc.start.line;if(!upd[l])upd[l]=n.update}});return{stm,upd,ast}}
function cdWork(code,ix,s,prev){const txt=(a,b)=>code.slice(a.start,a.end),vars=Object.assign({},s.all,s.cum);
 if(s.c!==undefined){const sub=cdSub(s.t,s.all);return{k:"cond",text:(sub!==s.t?sub:s.t),ok:s.c}}
 const n=ix.stm[s.l]||ix.upd[s.l];if(!n)return null;
 const res=nm=>s.v[nm]!==undefined&&!/^(\{|\[object)/.test(s.v[nm])?s.v[nm]:null;
 const asg=(left,rightText,op,node)=>{if(left.type==="Identifier"){const rs=cdSub(rightText,vars);const r=res(left.name);
   if(op&&op!=="="){const b=s.cum[left.name]!==undefined?s.cum[left.name]:left.name;return{k:"math",text:left.name+" = "+b+" "+op[0]+" "+rs+(r!==null?" = "+r:"")}}
   const lit=/^\s*(?:-?\d+(?:\.\d+)?|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|true|false|null)\s*$/.test(rightText);
   return{k:"math",text:left.name+" = "+(lit||r===null||rs.replace(/\s/g,"")===String(r).replace(/\s/g,"")?rs:rs+" = "+r)}}
  if(left.type==="MemberExpression"){const l=left.computed&&left.object.type==="Identifier"?left.object.name+"["+cdSub(txt(left.property),vars)+"]":txt(left),rs=cdSub(rightText,vars);return{k:"math",text:l+" = "+rs}}return null};
 if(n.type==="VariableDeclaration"){const d=n.declarations[0];if(d&&d.init&&d.id.type==="Identifier"){const a=asg(d.id,txt(d.init));return a}return null}
 if(n.type==="ReturnStatement"&&n.argument){const sub=cdSub(txt(n.argument),vars),e=cdEval(sub);return{k:"math",text:"return "+sub+(e.ok&&cdShow(e.v)!==sub?" = "+cdShow(e.v):"")}}
 const e=n.type==="ExpressionStatement"?n.expression:n;
 if(e.type==="AssignmentExpression"){if(e.left.type==="ArrayPattern"&&e.right.type==="ArrayExpression"){const a=e.right.elements.map(x=>cdSub(txt(x),vars));return{k:"swap",text:"swap: "+a.slice().reverse().join(" and ")}}return asg(e.left,txt(e.right),e.operator,e)}
 if(e.type==="UpdateExpression"&&e.argument.type==="Identifier"){const nm=e.argument.name,b=s.cum[nm]!==undefined?s.cum[nm]:nm;return{k:"math",text:nm+" = "+b+(e.operator==="++"?" + 1":" - 1")+(res(nm)!==null?" = "+res(nm):"")}}
 if(e.type==="CallExpression"&&/^console\.log$/.test(txt(e.callee))){return{k:"print",text:"prints "+e.arguments.map(a=>cdSub(txt(a),vars)).join(" ")}}
 return null}
/* ---------- from recorded steps to everything the screen shows ---------- */
function cdPrep(){const code=cd.code,ix=cdIndex(code),st=cd.steps,out=[];let ar=null;
 const cum={};st.forEach((s,i)=>{const prev=i?st[i-1]:null;s.cum=Object.assign({},cum);Object.assign(cum,s.v);s.all=Object.assign({},cum);s.w=cdWork(code,ix,s,prev);s.i=i});
 /* the array shown as bars */
 const cand={};st.forEach(s=>{for(const k in s.v){let a;try{a=JSON.parse(s.v[k])}catch(_){continue}if(Array.isArray(a)&&a.length>=3&&a.length<=24&&a.every(x=>typeof x==="number")){(cand[k]=cand[k]||[]).push(JSON.stringify(a))}}});
 let best=null;for(const k in cand){const ch=new Set(cand[k]).size;if(!best||ch>best[1])best=[k,ch]}ar=best?best[0]:null;cd.arr=ar;
 let cmps=0,swaps=0,writes=0,stable=null,last=null;
 st.forEach((s,i)=>{const prev=i?st[i-1]:null;let a=null;if(ar){try{const v=JSON.parse(s.v[ar]);if(Array.isArray(v))a=v}catch(_){}}if(!a&&last)a=last;s.a=a;s.hi=[];s.chg=[];
  if(a){if(stable===null){stable=a.slice()}
   if(last&&JSON.stringify(last)!==JSON.stringify(a)){writes++;a.forEach((x,k)=>{if(x!==last[k])s.chg.push(k)})}
   const dif=[];a.forEach((x,k)=>{if(x!==stable[k])dif.push(k)});
   if(dif.length===2&&a[dif[0]]===stable[dif[1]]&&a[dif[1]]===stable[dif[0]]){swaps++;s.swap=true;stable=a.slice()}else if(dif.length===0){}
   const txt=s.c!==undefined?s.t:(s.w&&s.w.k!=="math"?"":"")+((ix.stm[s.l]||ix.upd[s.l])?code.slice((ix.stm[s.l]||ix.upd[s.l]).start,(ix.stm[s.l]||ix.upd[s.l]).end):"");
   if(s.c!==undefined&&txt.indexOf(ar+"[")>=0){cmps++;s.cmp=true;const vars=Object.assign({},s.v);cdIdx(txt,vars,ar).forEach(k=>{if(k>=0&&k<a.length)s.hi.push(k)})}
   last=a}
  s.cmps=cmps;s.swaps=swaps;s.writes=writes;
  (s.p||[]).forEach(p=>out.push(p));s.out=out.length});
 cd.outAll=out;cd.tot={cmps,swaps,writes};
 if(typeof Pseudo!=="undefined"&&typeof Pseudo.buildGuidedSteps==="function"){
  const norm=st.map(s=>{
   const V=s.all||s.v||{},ptrs={},vars={};
   Object.keys(V).forEach(k=>{if(k===ar)return;const raw=V[k],num=Number(raw);if(raw!==""&&!isNaN(num)&&Number.isInteger(num)&&s.a&&num>=0&&num<s.a.length&&CD_PTRS.has(k.toLowerCase()))ptrs[k]=num;else vars[k]=raw});
   return{l:s.l,kind:s.swap?"swap":(s.c!==undefined?"cond":(s.p&&s.p.length?"print":"assign")),note:(s.w&&s.w.text)||s.t||("Line "+s.l),arr:s.a?s.a.slice():null,arrName:ar,hi:s.hi||[],chg:s.chg||[],found:[],ptrs,vars,ok:s.c,cmps:s.cmps,swaps:s.swaps,writes:s.writes,out:s.out,all:s.all,v:s.v,w:s.w,p:s.p,t:s.t,c:s.c,a:s.a};
  });
  cd.guidedSteps=Pseudo.buildGuidedSteps(norm);
 }else cd.guidedSteps=[]}
/* ---------- recording ---------- */
function cdIsDom(code){return/\b(document|window)\b/.test(code)}
async function cdGo(watch){cd.err="";cd.notice="";clearInterval(cd.play);cd.play=null;cd.busy=true;cd.steps=[];cd.step=-1;cd.live=false;cd.dom=false;cd.ev=0;
 if(!cd.code.trim()){cd.err="Write some code first.";cd.busy=false;return}
 try{await trAcorn();
  if(cdIsDom(cd.code)){const src=trInstrument(cd.code,true);cd.dom=true;cd.live=true;cd.srcdoc=cdPageDoc(src);cd.busy=false;cd.notice="The code ran on the mini page. Click the button there and watch the lines light up.";return}
  const rec=await trRecord(cd.code,"undefined",400,2000,true);cd.rec=rec;cd.steps=rec.steps.map(s=>Object.assign({},s));
  if(rec.left&&rec.left.length){const l=cd.steps[cd.steps.length-1];if(l)l.p=(l.p||[]).concat(rec.left);else cd.steps.push({l:1,v:{},p:rec.left})}
  if(rec.err)cd.err=rec.err;if(rec.trunc)cd.notice="Stopped after "+cd.steps.length+" steps. This code runs for a long time, so only the beginning is shown.";
  cdPrep();const _L=cdActiveSteps();cd.step=_L.length?(watch?0:_L.length-1):-1;cd.prevStep=cdCurStep();cd.sel=cd.step>=0?_L[cd.step].l:0;cd.srcdoc=""}
 catch(e){cd.err=String(e&&e.message||e)}
 cd.busy=false}
function cdPageDoc(src){const pre=`(function(){var n=0,pend=[];function ser(v){if(typeof v==="function")return undefined;if(v===undefined)return"undefined";if(typeof v==="string")return JSON.stringify(v);if(typeof v==="object"&&v!==null){try{return JSON.stringify(v)}catch(e){return String(v)}}return String(v)}
 function snap(vars){var o={};for(var k in vars){try{var s=ser(vars[k]());if(s!==undefined)o[k]=s}catch(e){}}return o}
 function send(l,vars,c,t){if(++n>3000)throw new Error("Too many steps. Is there a loop that never ends?");var s={l:l,v:snap(vars),p:pend};pend=[];if(c!==undefined){s.c=c;s.t=t}parent.postMessage({cd:1,s:s},"*")}
 window.__t=function(l,vars){send(l,vars)};window.__c=function(l,vars,t,v){send(l,vars,!!v,t);return v};
 console.log=function(){pend.push([].slice.call(arguments).map(function(x){return typeof x==="string"?x:JSON.stringify(x)}).join(" "))};
 window.onerror=function(m){parent.postMessage({cd:1,err:String(m)},"*")};
 document.addEventListener("click",function(e){parent.postMessage({cd:1,ev:"click on "+(e.target.id?"#"+e.target.id:e.target.tagName.toLowerCase())},"*")},true)})();`;
 return `<!doctype html><meta charset="utf-8"><body style="font-family:'DM Sans',system-ui,sans-serif;padding:14px;color:#1b2a5c;margin:0"><h3 id="title" style="margin:0 0 10px">My page</h3><button id="btn" style="font:700 15px inherit;padding:8px 16px;border-radius:10px;border:2px solid #1b2a5c;background:#ffd23f;cursor:pointer">Click me</button><p id="out" style="font-size:16px;font-weight:600">Nothing yet</p><script>${pre.replace(/<\/script/gi,"<\\/script")}<\/script><script>${src.replace(/<\/script/gi,"<\\/script")}<\/script>`}
function cdPlainDoc(){return cdPageDoc("").replace(/<script>[\s\S]*$/,"")}
window.addEventListener("message",e=>{const d=e.data;if(!d||!d.cd||!cd)return;const f=$("cdpf");if(!f||e.source!==f.contentWindow)return;
 if(d.err){cd.err=d.err;cdPaint();return}
 if(d.ev){cd.pendEv=d.ev;return}
 if(d.s){if(cd.steps.length>=1500)return;const s=d.s;if(cd.pendEv){s.ev=cd.pendEv;cd.pendEv=null}cd.steps.push(s);cdPrep();cd.step=cd.steps.length-1;cd.sel=s.l;cdPaint(true)}});
/* ---------- explaining a line ---------- */
function cdExplain(line){const{T,L}=cdLines(cd.code),ts=(L[line-1]||[]).filter(t=>t.t!=="w"&&t.t!=="c");if(!ts.length)return`<div class="lb-hint">Click a line of code to see what each piece does.</div>`;
 const src=(cd.code.split("\n")[line-1]||"").trim(),user=new Set();const ast=cdAstOf(cd.code);const vars=new Set(),fns=new Set();
 if(ast)cdWalk(ast,n=>{if(n.type==="VariableDeclarator"&&n.id.type==="Identifier")vars.add(n.id.name);if(n.type==="FunctionDeclaration"&&n.id)fns.add(n.id.name)});
 let sum="";let m;
 if(m=/^(\S+?)\.addEventListener\(\s*["'](\w+)["']/.exec(src))sum=`When <b>${esc(m[1])}</b> gets a <b>${esc(m[2])}</b>, the function in the brackets runs. It does <u>not</u> run now: the page remembers it and waits. Every ${esc(m[2])} runs it once more.`;
 else if(m=/^(let|const|var)\s+(\w+)\s*=\s*(.+?);?$/.exec(src))sum=`Makes a variable called <b>${esc(m[2])}</b> and stores the value of <code>${esc(m[3])}</code> in it.`+(m[1]==="const"?" const means it can never be replaced.":"");
 else if(m=/^\}?\s*else\s+if\s*\((.+)\)\s*\{?$/.exec(src))sum=`Only checked if the question above was false. Asks: is <code>${esc(m[1])}</code> true?`;
 else if(m=/^if\s*\((.+)\)\s*\{?$/.exec(src))sum=`Asks the yes or no question <code>${esc(m[1])}</code>. If true, the lines inside the curly brackets run. If false, they are skipped.`;
 else if(/^\}?\s*else\s*\{?$/.test(src))sum="Runs only when every question above it was false.";
 else if(m=/^while\s*\((.+)\)\s*\{?$/.exec(src))sum=`Checks <code>${esc(m[1])}</code>. While it is true, the block repeats. When it turns false, the loop ends.`;
 else if(m=/^for\s*\((.*);(.*);(.*)\)\s*\{?$/.exec(src))sum=`A loop in three parts: <b>start</b> <code>${esc(m[1].trim())}</code> (once), <b>keep going while</b> <code>${esc(m[2].trim())}</code>, and <b>after each round</b> <code>${esc(m[3].trim())}</code>.`;
 else if(m=/^function\s+(\w+)\s*\((.*)\)/.exec(src))sum=`Defines a function called <b>${esc(m[1])}</b>${m[2].trim()?" that receives "+esc(m[2]):""}. Nothing runs until something calls it.`;
 else if(m=/^return\b\s*(.*?);?$/.exec(src))sum=`Sends ${m[1]?"<code>"+esc(m[1])+"</code>":"nothing"} back to whoever called the function, and ends the function.`;
 else if(m=/^console\.log\((.*)\);?$/.exec(src))sum=`Prints <code>${esc(m[1])}</code> to the output.`;
 else if(m=/^(.+)\.textContent\s*=\s*(.+?);?$/.exec(src))sum=`Changes the text shown inside <b>${esc(m[1])}</b> to <code>${esc(m[2])}</code>.`;
 else if(m=/^(\w+)\s*(\+\+|--)\s*;?$/.exec(src))sum=`${m[2]==="++"?"Adds":"Subtracts"} 1 ${m[2]==="++"?"to":"from"} <b>${esc(m[1])}</b>.`;
 else if(m=/^(\w+)\s*([+\-*\/]?=)\s*(.+?);?$/.exec(src)&&!/^[=]/.test(src))sum=`Changes the variable <b>${esc(m[1])}</b>${m[2]==="="?` to the value of <code>${esc(m[3])}</code>`:": "+esc(CDOP[m[2]]||"")}.`;
 else if(/^\}\)?;?$/.test(src)){const t=ts[0],o=T[t.m];sum=o?`Closes the bracket opened on line ${o.l}.`:"Closes a bracket."}
 const row=t=>{const c=t.t==="b"&&t.m!==undefined?CDCOL[t.d%5]:"";let d="";
  if(t.t==="b"){const o=T[t.m];const op="([{".includes(t.s);d=({"(":"Opens round brackets: they hold what goes into something, or the question of an if or loop.",")":"Closes round brackets.","{":"Opens a block of code that belongs together.","}":"Ends a block.","[":"Opens a list, or picks one item from a list.","]":"Closes square brackets."})[t.s]+(o?` ${op?"Its partner closes":"Its partner opened"} on line ${o.l}, in the same colour.`:" It has no partner. Check your brackets!")}
  else if(t.t==="k"||t.t==="i"){d=CDHELP[t.s]||(fns.has(t.s)?"Your own function. Not explained here.":vars.has(t.s)?"Your variable.":"A name. It is either a variable or something that belongs to the thing on its left.")}
  else if(t.t==="o"||t.t==="p")d=CDOP[t.s]||"";
  else if(t.t==="s")d="Text. Anything between the quote marks is kept exactly as written.";else if(t.t==="n")d="A number.";
  return`<div class="cd-xr"><span class="cd-xt cd-${t.t}"${c?` style="color:${c};border-color:${c}"`:""}>${esc(t.s)}</span><span>${d}</span></div>`};
 return`<div class="cd-xl"><b>Line ${line}</b> <code class="cd-src">${(L[line-1]||[]).map(t=>cdTokHtml(t)).join("")}</code></div>`+(sum?`<div class="qy-help cd-sum">${sum}</div>`:"")+ts.map(row).join("")}
/* ---------- html pieces ---------- */
function cdCodeHtml(){
 const s=cdCurStep(),cur=s?s.l:0,raw=cd.code.split("\n");
 const badge=cur?`<span class="lcp-badge is-live">Line ${cur}</span>`:`<span class="lcp-meta">${raw.length} lines</span>`;
 const hlJs=txt=>cdTok(txt).map(t=>cdTokHtml(t)).join("");
 const h=`<div class="blk-panel lcp-panel">`+
  `<div class="blk-pbar lcp-bar"><span class="lcp-lbl">${LSVG.code}<span>Algorithm · JavaScript</span></span><div class="lcp-r">${badge}<button type="button" class="lcp-tbtn" data-cd="edit">${LSVG.edit}<span>Edit</span></button></div></div>`+
  lkCodeBlocksHtml(cd.code,{lang:"js",curLine:cur,selLine:cd.sel,clickAttr:'data-cd="line"',hl:hlJs,noteFn:()=>s?cdNoteHtml(s):""})+
 `</div>`;
 return h+(cd.err?`<div class="qy-err" style="margin-top:10px">${esc(cd.err)}</div>`:"")+(cd.notice?`<div class="lb-hint" style="margin-top:8px">${esc(cd.notice)}</div>`:"")
}
function cdNoteHtml(s){const w=s.w;let h='<div class="cd-note">';
 if(s.ev)h+=`<span class="cd-ev">${LSVG.bolt}<span>${esc(s.ev)}</span></span> `;
 if(w&&w.k==="cond")h+=`<code>${esc(w.text)}</code> <b class="${w.ok?"cd-t":"cd-f"}">${w.ok?LSVG.check+"<span>true</span>":LSVG.x+"<span>false</span>"}</b>`;
 else if(w)h+=`<code>${esc(w.text)}</code>`;
 else if(s.c!==undefined)h+=`<code>${esc(s.t)}</code> <b class="${s.c?"cd-t":"cd-f"}">${s.c?LSVG.check+"<span>true</span>":LSVG.x+"<span>false</span>"}</b>`;
 else h+=`<span class="cd-dm">Line ${s.l} runs.</span>`;
 if(s.p&&s.p.length)h+=` <span class="cd-pr">prints ${esc(s.p.join(" "))}</span>`;
 return h+"</div>"}
function cdEditHtml(){const n=cd.code.split("\n").length;
 return `<div class="lcp-panel">`+
  `<div class="lcp-bar"><span class="lcp-lbl">${LSVG.code}<span>JavaScript</span></span><div class="lcp-r"><span class="lcp-meta">Ctrl+Enter to run</span><button type="button" class="lcp-tbtn on" data-cd="edit">${LSVG.check}<span>Done</span></button></div></div>`+
  `<div class="cd-edit lcp-edit"><div class="cd-gut">${Array.from({length:Math.max(n,12)},(_,i)=>i+1).join("\n")}</div><textarea id="cded" spellcheck="false" autocomplete="off" autocapitalize="off" data-cdin>${esc(cd.code)}</textarea></div>`+
 `</div><div class="lb-hint" style="margin-top:8px">Write JavaScript. Press Run for the answer, or Watch to step through line by line.</div>`}
function cdPaper(){return cd.mode==="edit"?cdEditHtml():cdCodeHtml()}
const CD_PTRS=new Set(["i","j","k","l","r","lo","hi","low","mid","high","left","right","start","end","minidx","maxidx","pivot","pos","idx"]);
function _cdAllowGuided(){if(!cd||cd.live)return false;const t=CDEX[cd.ex]?CDEX[cd.ex][0]:"";const blob=t+"\n"+(cd.code||"");if(typeof Pseudo!=="undefined"&&typeof Pseudo.isSearchSort==="function")return Pseudo.isSearchSort(blob);return /\b(sort|search)\b/i.test(blob)}
function cdActiveSteps(){return cd&&cd.viewMode==="guided"&&!cd.live?(cd.guidedSteps||[]):((cd&&cd.steps)||[])}
function cdCurStep(){const L=cdActiveSteps();return cd&&cd.step>=0&&L[cd.step]?L[cd.step]:null}
function cdArrayStageHtml(){
 if(cd.mode==="edit")return"";
 const s=cdCurStep();
 const arr=s&&(s.arr||s.a);
 if(!s||!cd.arr||!arr||!arr.length||typeof Pseudo==="undefined"||typeof Pseudo.structureStageHtml!=="function")return"";
 if(cd.viewMode==="guided"&&s.guided)return Pseudo.structureStageHtml({step:s,mode:"guided",showScalars:true});
 const V=s.all||s.v||{},ptrs={},vars={};
 Object.keys(V).forEach(k=>{
  if(k===cd.arr)return;
  const raw=V[k],num=Number(raw);
  if(raw!==""&&!isNaN(num)&&Number.isInteger(num)&&num>=0&&num<arr.length&&CD_PTRS.has(k.toLowerCase()))ptrs[k]=num;
  else vars[k]=raw;
 });
 return Pseudo.structureStageHtml({step:{arr,arrName:cd.arr,hi:s.hi||[],chg:s.chg||[],found:[],kind:(s.swap||(s.chg&&s.chg.length>=2))?"swap":(s.chg&&s.chg.length)?"assign":"cond",ptrs,vars},mode:"hood",showScalars:true});
}
function cdDock(){const canG=_cdAllowGuided();if(!canG&&cd.viewMode==="guided")cd.viewMode="hood";const L=cdActiveSteps(),t=L.length,s=cd.step,isG=canG&&cd.viewMode==="guided";
 const mt=canG?`<span class="ab-tog" role="group" aria-label="View detail level"><button type="button" class="ab-btn${!isG?" on":""}" data-cd="vmode" data-m="hood">Under the Hood</button><button type="button" class="ab-btn${isG?" on":""}" data-cd="vmode" data-m="guided">Guided</button></span>`:"";
 const sc=t>1&&!cd.live?`<div class="ab-scrub-row"><input type="range" class="ab-scrub" min="0" max="${t-1}" value="${Math.max(0,s)}" data-cd-scrub="1" aria-label="Step scrubber"></div>`:"";
 return`<div class="cd-bt">`+
  `<button type="button" class="lb-add cd-go pri" data-cd="watch">${LSVG.eye}<span>Watch</span></button>`+
  `<button type="button" class="lb-dk cd-run-sec" data-cd="run">${LSVG.play}<span>Run</span></button>`+
  `<button type="button" class="lb-dk${cd.mode==="edit"?" on":""}" data-cd="edit">${cd.mode==="edit"?LSVG.check+"<span>Done</span>":LSVG.edit+"<span>Edit</span>"}</button>`+
  mt+
  (t&&!cd.live?`<button type="button" class="lb-dk icon-only" data-cd="prev" aria-label="Previous step">${LSVG.prev}</button>`+
   `<span class="qy-sn">${s+1} / ${t}</span>`+
   `<button type="button" class="lb-dk icon-only" data-cd="next" aria-label="Next step">${LSVG.next}</button>`+
   `<button type="button" class="lb-dk${cd.play?" on":""}" data-cd="play">${cd.play?LSVG.pause+"<span>Pause</span>":LSVG.play+"<span>Play</span>"}</button>`+
   `<span class="lb-seg" style="margin:0">${[["Slow",1500],["Normal",800],["Fast",250]].map(([l,v])=>`<button type="button" class="lb-sg${cd.speed===v?" on":""}" data-cd="spd" data-v="${v}">${l}</button>`).join("")}</span>`:"")+
 `</div>`+sc}
function cdWatchHtml(){const L=cdActiveSteps(),s=cdCurStep();if(!s)return`<div class="lb-hint">Press <b>WATCH</b> to see each line run. The variables and a picture of any list appear here.</div>`;
 const prev=cd.step>0?L[cd.step-1]:null,V=s.all||s.v||{},names=Object.keys(V).filter(k=>k!==cd.arr);
 let h="";
 if(cd.arr&&s.a){h+=`<div class="cd-cn"><span><b>${s.cmps}</b> comparisons</span><span><b>${s.swaps}</b> swaps</span><span><b>${s.writes}</b> writes</span></div>`}
 if(names.length)h+=`<table class="qy-t cd-vt"><thead><tr><th>Variable</th><th>Value</th></tr></thead><tbody>${names.map(k=>{const ch=!prev||(prev.all||prev.v)[k]!==V[k];return`<tr class="${ch&&prev?"chg":""}"><td><b>${esc(k)}</b></td><td>${esc(V[k])}</td></tr>`}).join("")}</tbody></table>`;
 else if(!cd.arr)h+=`<div class="lb-hint">No variables yet.</div>`;
 return h}
function cdOutHtml(){const s=cdCurStep(),n=s?s.out||0:0,o=(cd.outAll||[]).slice(0,n);if(!o.length)return`<div class="lb-hint">Whatever <code>console.log</code> prints shows here.</div>`;return`<div class="cd-out">${o.map(x=>`<div>${esc(x)}</div>`).join("")}</div>`}
function cdSecs(){const ex=`<div class="lb-seg" style="margin:0">${CDEX.map((e,i)=>`<button class="lb-sg${cd.ex===i?" on":""}" data-cd="ex" data-i="${i}">${esc(e[0])}</button>`).join("")}</div><div class="lb-hint" style="margin-top:8px">Loading an example puts it in the editor. You can change it.</div>`;
 const pg=`<div class="cd-page"><iframe id="cdpf" sandbox="allow-scripts" title="Mini page"></iframe></div><div class="lb-hint">A tiny web page with a button <code>#btn</code> and a text <code>#out</code>. Code that uses <code>document</code> runs here for real. Click the button and the handler lines light up.</div>`;
 return[["wt","WATCH","◉","#4f7cff",`<div id="cdw">${cdWatchHtml()}</div>`],["xp","EXPLAIN A LINE","?","#e94f37",`<div id="cdx">${cdExplain(cd.sel)}</div>`],["ou","OUTPUT","▤","#2fbfa5",`<div id="cdo">${cdOutHtml()}</div>`],["pg","MINI PAGE","▭","#f6a623",pg],["ex","EXAMPLES","⌂","#8a5cf6",ex]]}
function cdRead(){const t=cdActiveSteps().length;if(cd.busy)return`<span class="lb-chip x">running…</span>`;let h="";if(t)h+=`<span class="lb-chip x">${cd.live?t+" lines run":(cd.viewMode==="guided"?"beat ":"step ")+(cd.step+1)+" of "+t}</span>`;if(cd.tot&&cd.arr)h+=`<span class="lb-chip" style="--c:#f6a623"><i></i>${cd.tot.cmps} compares · ${cd.tot.swaps} swaps</span>`;h+=`<span class="lb-chip" style="--c:#4f7cff"><i></i>JavaScript</span>`;return h}
SCR.labcd=()=>{if(!cd)cd=cdNew();lkAfter(cdMount);
 return lkFrame({id:"cd",name:"Code lab",paper:cdPaper(),docks:[`<div id="cd-arr" class="ac-stage">${cdArrayStageHtml()}</div>`,`<div id="cdbt">${cdDock()}</div>`],read:"cdr",open:{wt:true,xp:true,ou:true,ex:true},secs:cdSecs()})};
function cdPaint(keep){const p=$("lkpaper");if(!p)return;if(cd.mode==="view"){const y=p.scrollTop;p.innerHTML=cdPaper();p.scrollTop=y;const on=p.querySelector(".cd-ln.on");if(on&&keep!==2){const r=on.getBoundingClientRect(),q=p.getBoundingClientRect();if(r.top<q.top+10||r.bottom>q.bottom-60)p.scrollTop+=r.top-q.top-q.height/3}}
 const ar=$("cd-arr");if(ar){ar.innerHTML=cdArrayStageHtml();if(keep==="anim"&&typeof Pseudo!=="undefined"&&typeof Pseudo.animateStage==="function"){const cur=cdCurStep();Pseudo.animateStage(ar,cd.prevStep,cur);}}const w=$("cdw");if(w)w.innerHTML=cdWatchHtml();const o=$("cdo");if(o)o.innerHTML=cdOutHtml();const x=$("cdx");if(x)x.innerHTML=cdExplain(cd.sel);const b=$("cdbt");if(b)b.innerHTML=cdDock();const r=$("cdr");if(r)r.innerHTML=cdRead()}
function cdMount(){const f=$("cdpf");if(f){const want=cd.dom&&cd.srcdoc?cd.srcdoc:cdPlainDoc();if(f._lkSrc!==want){f._lkSrc=want;f.srcdoc=want}}const r=$("cdr");if(r)r.innerHTML=cdRead();const t=$("cded");if(t&&!t._lkBound){t._lkBound=true;t.addEventListener("input",()=>{cd.code=t.value;const g=document.querySelector(".cd-gut");if(g)g.textContent=Array.from({length:Math.max(t.value.split("\n").length,12)},(_,i)=>i+1).join("\n")});
  t.addEventListener("scroll",()=>{const g=document.querySelector(".cd-gut");if(g)g.scrollTop=t.scrollTop});
  t.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Tab"){e.preventDefault();const s=t.selectionStart;t.setRangeText("  ",s,t.selectionEnd,"end");t.dispatchEvent(new Event("input"))}
   if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();cd.code=t.value;cdRunBtn(false)}})}}
async function cdRunBtn(watch){const t=$("cded");if(t)cd.code=t.value;cd.mode="view";cd.sel=0;cd.arr=null;cd.outAll=[];cd.tot=null;await cdGo(watch);if(cd.dom&&LK.open.cd)LK.open.cd.pg=true;lkRefresh("labcd");if(watch&&!cd.live&&cd.steps.length)cdPlay(true)}
function cdPlay(on){clearInterval(cd.play);cd.play=null;if(!on)return;cd.play=setInterval(()=>{const L=cdActiveSteps();if(!cd||S.scr!=="labcd"||!L.length||cd.step>=L.length-1){clearInterval(cd&&cd.play);if(cd)cd.play=null;cdPaint();return}cd.prevStep=L[cd.step]||null;cd.step++;cd.sel=L[cd.step].l;cdPaint("anim")},cd.speed)}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-cd]");if(!t||!cd||!$("lkpaper")||!SCR.labcd)return;const a=t.dataset.cd;
 if(a==="line"){cd.sel=+t.dataset.l;const x=$("cdx");if(x)x.innerHTML=cdExplain(cd.sel);const p=$("lkpaper");p.querySelectorAll(".cd-ln.sel").forEach(n=>n.classList.remove("sel"));if(+t.dataset.l!==(cd.step>=0&&cd.steps[cd.step]?cd.steps[cd.step].l:0))t.classList.add("sel");const g=document.querySelector('.gsec [data-s="xp"]');if(g&&!g.parentNode.classList.contains("open"))g.click();return}
 if(a==="edit"){const el=$("cded");if(el)cd.code=el.value;cdPlay(false);cd.mode=cd.mode==="edit"?"view":"edit";if(cd.mode==="edit"){cd.steps=[];cd.step=-1;cd.live=false;cd.dom=false;cd.err="";cd.notice=""}lkRefresh("labcd");return}
 if(a==="run"){cdRunBtn(false);return}if(a==="watch"){cdRunBtn(true);return}
 if(a==="vmode"){const nm=t.dataset.m==="guided"?"guided":"hood";if(nm===cd.viewMode)return;cdPlay(false);if(cd.steps.length&&cd.step>=0&&typeof Pseudo!=="undefined"){cd.step=nm==="guided"?Pseudo.mapRawToGuided(cd.guidedSteps,cd.step):Pseudo.mapGuidedToRaw(cd.guidedSteps,cd.step)}cd.viewMode=nm;cd.prevStep=cdCurStep();if(cd.prevStep)cd.sel=cd.prevStep.l;cdPaint();return}
 if(a==="prev"||a==="next"){const L=cdActiveSteps();if(!L.length)return;cdPlay(false);cd.prevStep=L[cd.step]||null;cd.step=Math.max(0,Math.min(L.length-1,cd.step+(a==="next"?1:-1)));cd.sel=L[cd.step].l;cdPaint(a==="next"?"anim":undefined);return}
 if(a==="play"){const L=cdActiveSteps();if(cd.play){cdPlay(false);cdPaint();return}if(L.length&&cd.step>=L.length-1)cd.step=0;cdPlay(true);cdPaint();return}
 if(a==="spd"){cd.speed=+t.dataset.v;if(cd.play)cdPlay(true);cdPaint();return}
 if(a==="ex"){const el=$("cded");cdPlay(false);cd.ex=+t.dataset.i;cd.code=CDEX[cd.ex][1];if(!_cdAllowGuided())cd.viewMode="hood";cd.mode="view";cd.steps=[];cd.guidedSteps=[];cd.prevStep=null;cd.step=-1;cd.live=false;cd.dom=false;cd.srcdoc="";cd.err="";cd.notice="";cd.sel=0;cd.arr=null;cd.outAll=[];cd.tot=null;lkRefresh("labcd");return}});
function cdOpen(){if(cd&&cd.play)clearInterval(cd.play);cd=cdNew();S.tab="labs";scr("labcd")}

document.addEventListener("input",e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.cdScrub||!cd)return;const L=cdActiveSteps();if(!L.length)return;cdPlay(false);cd.step=Math.max(0,Math.min(L.length-1,+el.value));cd.prevStep=L[cd.step]||null;if(cd.prevStep)cd.sel=cd.prevStep.l;cdPaint()});
