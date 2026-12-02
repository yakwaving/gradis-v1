/* v1.72 Labs (laptops only): configurable test benches for the drawing, plotting, circuit and simulation engines.
   A lab builds one question from its controls and runs it as a throw-away Study run (R.lab): nothing is saved or counted. */
const LAB_SEL=(k,label,opts,def)=>({t:"sel",k,label,opts,def});
const LAB_RNG=(k,label,min,max,step,def,unit)=>({t:"rng",k,label,min,max,step,def,unit});
const LAB_TGL=(k,label,def)=>({t:"tgl",k,label,def});
function labSamples(types){const out=[],seen={};(DATA["Quiz Types"]||[]).forEach(z=>z.questions.forEach(q=>{if(!types.includes(q.type))return;const key=q.type+"|"+(q.mode||"")+"|"+((q.build&&q.build.kind)||(q.circuit&&"c")||(q.chart&&q.chart.kind)||"");if(seen[key])return;seen[key]=1;out.push({v:String(out.length),label:(TYPES[q.type]||q.type)+(q.mode?" · "+q.mode:"")+((q.build&&q.build.kind)?" · "+q.build.kind:""),q})}));return out}
function labBank(id,title,desc,ico,types){return{id,title,desc,ico,
 ctl:st=>[LAB_SEL("pick","Example",labSamples(types).map(o=>[o.v,o.label]),"0")],
 build:st=>{const l=labSamples(types),o=l.find(x=>x.v===String(st.pick))||l[0];const q=JSON.parse(JSON.stringify(o.q));q.marks=q.marks||1;return q},info:()=>""}}
const LAB_FAM={linear:{fn:"a*x+b",label:"y = ax + b",x:[-6,6],y:[-8,8],p:[["a",-3,3,.5,1],["b",-4,4,.5,0]]},
 quadratic:{fn:"a*x^2+b*x+c",label:"y = ax² + bx + c",x:[-6,6],y:[-8,8],p:[["a",-2,2,.25,1],["b",-4,4,.5,0],["c",-4,4,.5,-1]]},
 sine:{fn:"a*sin(b*x)",label:"y = a sin(bx)",x:[-7,7],y:[-5,5],p:[["a",.5,4,.5,2],["b",.5,4,.5,1]]},
 exponential:{fn:"a*e^(b*x)",label:"y = a·e^(bx)",x:[-4,4],y:[-4,8],p:[["a",.5,3,.5,1],["b",-1,1,.25,.5]]},
 reciprocal:{fn:"a/x",label:"y = a / x",x:[-6,6],y:[-6,6],p:[["a",-4,4,.5,2]]}};
const LAB_SIM={projectile:{params:{v:15,angle:45,g:9.8,h:0},controls:[["v",5,40,.5],["angle",0,90,1],["h",0,40,1]]},
 motion:{params:{},segments:[{t:4,a:2},{t:5,a:0},{t:3,a:-2}],graphs:["vt"],ticks:true,controls:[]},
 slope:{params:{m:10,angle:20,mu:.5,F:0,g:9.8},controls:[["angle",0,60,1],["mu",0,1,.05],["F",0,60,1]]},
 pendulum:{params:{L:.64,g:9.8,amp:8},controls:[["L",.2,2,.02],["amp",2,30,1]]},
 spring:{params:{k:50,m:.5,amp:.1},controls:[["k",10,100,1],["m",.1,2,.1],["amp",.02,.2,.01]]},
 wave:{params:{f:4,lambda:.75,A:.4},controls:[["f",1,8,.5],["lambda",.2,2,.05],["A",.1,1,.05]]},
 refract:{params:{n1:1.5,n2:1,angle:30},controls:[["n1",1,2.5,.05],["n2",1,2.5,.05],["angle",0,80,1]]},
 reflect:{params:{angle:35},controls:[["angle",5,80,1]]},
 lens:{params:{f:10,d:25,h:4},controls:[["f",5,20,1],["d",5,40,1],["h",2,8,1]]}};
const LAB_CH={bar:{x:["Apple","Banana","Cherry","Date"],y:[6,9,4,7],yLabel:"Sold",ymax:10},line:{x:["Mon","Tue","Wed","Thu","Fri"],y:[4,7,5,9,8],yLabel:"Visitors"},
 pie:{x:["Walk","Bus","Car","Cycle"],y:[18,12,6,4]},hist:{bins:[0,10,20,40],freq:[5,12,18],xLabel:"Minutes",ymax:1.5},
 scatter:{points:[{x:1,y:2},{x:2,y:3.5},{x:3,y:3},{x:4,y:5.5},{x:5,y:6},{x:6,y:7.5}],fit:true,xr:[0,7],yr:[0,9]},
 box:{data:[2,4,5,7,8,9,11,12,15],xr:[0,16],xLabel:"Score"},freq:{bins:[0,10,20,30,40],freq:[4,9,14,6]},stem:{data:[12,15,21,23,23,27,31,34,38,42,45]}};
function labNet(st){const V=ec=>({t:"voltmeter",id:"V1"}),R=(i,r)=>({t:"resistor",id:"R"+i,r:+r}),A={t:"ammeter",id:"A1"},S1={t:"switch",id:"S1",closed:true},m=!!st.meters;
 const r1=R(1,st.r1),r2=R(2,st.r2),r3=R(3,st.r3);
 if(st.preset==="series")return[S1,r1,m?["parallel",r2,{t:"voltmeter",id:"V1"}]:r2,...(m?[A]:[])];
 if(st.preset==="parallel")return[S1,...(m?[A]:[]),["parallel",r1,r2,r3,...(m?[{t:"voltmeter",id:"V1"}]:[])]];
 return[S1,m?["parallel",r1,{t:"voltmeter",id:"V1"}]:r1,["parallel",r2,r3],...(m?[A]:[])]}
const LABS=[
 {id:"venn",title:"Venn builder",desc:"Add circles, drag and link them, shade regions to get the expression, or type an expression and watch it drawn.",ico:"◎",custom:"venn"},
 {id:"plot",title:"Graph builder",desc:"Type functions, move sliders, plot points, trace values and find where curves meet.",ico:"∿",custom:"plot"},
 {id:"circuits",title:"Circuits",desc:"Touch a switch, resistor or cell. Live meters. Or build a circuit from parts.",ico:"⌁",
  ctl:st=>[LAB_SEL("preset","Circuit",[["series","Series"],["parallel","Parallel"],["mixed","Series and parallel"],["free","Build your own"]],"series"),...(st.preset==="free"?[]:[LAB_SEL("V","Supply voltage",[["3","3 V"],["6","6 V"],["9","9 V"],["12","12 V"],["24","24 V"]],"12"),LAB_SEL("r1","R1",[["5","5 Ω"],["10","10 Ω"],["20","20 Ω"],["47","47 Ω"]],"10"),LAB_SEL("r2","R2",[["5","5 Ω"],["10","10 Ω"],["20","20 Ω"],["47","47 Ω"]],"20"),...(st.preset==="series"?[]:[LAB_SEL("r3","R3",[["5","5 Ω"],["10","10 Ω"],["20","20 Ω"],["47","47 Ω"]],"20")]),LAB_TGL("meters","Ammeter A1 and voltmeter V1",true)])],
  build:st=>{if(st.preset==="free")return{type:"acirc",mode:"build",marks:1,question:"Build any circuit. Choose IN SERIES or IN PARALLEL, select a part, then tap a part to add it. Ammeters go in series and voltmeters across a part.",ec:{src:{v:12},net:[]},bank:[{t:"resistor",r:10},{t:"resistor",r:20},{t:"resistor",r:47},{t:"bulb",r:6},{t:"switch"},{t:"ammeter"},{t:"voltmeter"},{t:"capacitor",c:1e-4}],goals:[{k:"none"}],solution:[]};
   return{type:"single",labview:true,marks:1,question:"Touch the switch to open or close it. Touch a resistor or the cell to change its value. Meters cannot be edited.",options:["-"],correct:0,ec:{src:{v:+st.V},net:labNet(st),interactive:true,adjust:true,live:true}}},info:()=>""},
 {id:"sims",title:"Simulations",desc:"Projectile, motion graphs, slope, pendulum, spring, waves, refraction, reflection, lens.",ico:"◔",
  ctl:()=>[LAB_SEL("kind","Simulation",Object.keys(LAB_SIM).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),"projectile")],
  build:st=>{const d=LAB_SIM[st.kind]||LAB_SIM.projectile,sim=JSON.parse(JSON.stringify({kind:st.kind,params:d.params,segments:d.segments,graphs:d.graphs,ticks:d.ticks}));if(!sim.segments){delete sim.segments;delete sim.graphs;delete sim.ticks}
   if(d.controls.length)sim.controls=d.controls.map(([p,min,max,step])=>({p,min,max,step}));return{type:"single",labview:true,marks:1,question:"Play it, drag the sliders, and use the v and F buttons to see how every quantity varies and which forces act.",options:["-"],correct:0,sim}},info:()=>""},
 {id:"charts",title:"Charts",desc:"Bar, line, pie, histogram, scatter, box plot, frequency table, stem and leaf.",ico:"▥",
  ctl:st=>[LAB_SEL("kind","Chart",Object.keys(LAB_CH).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),"bar"),...(["bar","hist","pie","box"].includes(st.kind)?[LAB_SEL("mode","What to do",[["look","Just look"],["draw","Draw it yourself"]],"look")]:[])],
  build:st=>{const c=Object.assign({kind:st.kind},JSON.parse(JSON.stringify(LAB_CH[st.kind])));if(st.mode==="draw"&&["bar","hist","pie","box"].includes(st.kind)){return{type:"chartfill",mode:st.kind,marks:2,question:"Draw this "+st.kind+" chart. Drag the bars or points.",chart:c,tol:st.kind==="pie"?1:.05,snap:st.kind==="box"?.5:undefined,showData:st.kind==="box"}}
   return{type:"single",labview:true,marks:1,question:"Touch the chart to read it.",options:["-"],correct:0,chart:c}},info:()=>""},
 labBank("diagrams","Drawing and diagrams","Draw a flowchart, ER, UML or network diagram, or fill and tap existing ones.","✎",["draw","flowchart","er","uml","net","graph"]),
 labBank("logic","Logic circuits, K-maps and timing","Gate circuits, truth tables, Karnaugh maps and timing diagrams.","⊓",["circuit","kmap","timing"]),
 labBank("prob","Probability trees","Complete a probability tree.","⑂",["tree"]),
 labBank("acct","Accounting","Journals, T-accounts, trial balance and statements.","£",["journal","taccount","tb","statement"]),
 labBank("net","Networking","Binary and bits, subnetting and packet paths.","⌘",["bits","subnet","packet"])];
function labDef(id){return LABS.find(l=>l.id===id)}
function labDefaults(L){const st={};for(let k=0;k<3;k++)L.ctl(st).forEach(c=>{if(st[c.k]==null)st[c.k]=c.t==="tgl"?!!c.def:c.def});return st}
function labStart(){const L=labDef(S.lab.id),q=L.build(S.lab.st);q.id="lab";S.quiz={title:L.title,qid:"lab:"+L.id,topic:"Lab",questions:[q]};S.mode="study";
 S.run={seed:1,inst:false,qz:S.quiz,mode:"study",i:0,ans:[initA(q)],res:[],conf:[],stu:{},checked:false,left:0,hint:false,ui:{},t:0,lab:true}}
function labOpen(id){const L=labDef(id);if(!L)return;if(L.custom==="plot"){gpOpen();return}if(L.custom){vbOpen();return}S.lab={id,st:labDefaults(L)};clearInterval(S.tm);labStart();scr("q")}
function labRebuild(){const L=labDef(S.lab.id),R=S.run;S.lab.st=Object.assign(labDefaults(L),S.lab.st);const q=L.build(S.lab.st);q.id="lab";R.qz.questions[0]=q;R.ans=[initA(q)];R.res=[];R.stu={};R.checked=false;R.hint=false;R.ui={};R.sx=null;renderQ()}
function labPanel(R){const L=labDef(S.lab.id),st=S.lab.st;if(!L)return"";const inf=L.info?L.info(st):"";
 return `<div class="card labp"><div class="labh"><span class="labi">${L.ico}</span><b>${esc(L.title)}</b><button class="btn labx" data-lx="1">‹ ALL LABS</button></div>${L.ctl(st).map(c=>c.t==="sel"?`<label class="labr"><span>${esc(c.label)}</span><select class="labs" data-lk="${c.k}">${c.opts.map(o=>`<option value="${esc(o[0])}"${String(st[c.k])===String(o[0])?" selected":""}>${esc(o[1])}</option>`).join("")}</select></label>`:c.t==="tgl"?`<label class="labr"><span>${esc(c.label)}</span><button class="btn labt${st[c.k]?" on":""}" data-lk="${c.k}" data-lt="1">${st[c.k]?"ON":"OFF"}</button></label>`:"").join("")}${inf?`<div class="labn">${inf}</div>`:""}<button class="btn w labrs" data-lr="1">RESET</button></div>`}
SCR.labs=()=>`<div class="scr"><div class="ph"><h2>Labs</h2></div><div class="body"><div class="note" style="margin:6px 0 16px">Test benches for every drawing, plotting, circuit and simulation tool. Nothing here is saved or counted in your results.</div><div class="labg">${LABS.map(l=>`<button class="card labc" data-lo="${l.id}"><i>${l.ico}</i><b>${esc(l.title)}</b><small>${esc(l.desc)}</small></button>`).join("")}</div></div></div>`;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lo],[data-lx],[data-lt],[data-lr]");if(!t)return;
 if(t.dataset.lo){labOpen(t.dataset.lo);return}const R=S.run;if(!R||!R.lab)return;
 if(t.dataset.lx){S.run=null;scr("labs");return}
 if(t.dataset.lt){S.lab.st[t.dataset.lk]=!S.lab.st[t.dataset.lk];labRebuild();return}
 if(t.dataset.lr){labRebuild();return}});
document.addEventListener("change",e=>{const el=e.target;if(!el.dataset||el.dataset.lk==null||el.dataset.lt)return;const R=S.run;if(!R||!R.lab)return;S.lab.st[el.dataset.lk]=el.value;labRebuild()});
