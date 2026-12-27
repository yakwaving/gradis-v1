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
 {id:"circuits",title:"Circuit builder",desc:"Place cells, AC sources, resistors, bulbs, switches, capacitors and meters on a grid, draw wires, and read live voltages and currents.",ico:"⌁",custom:"circ"},
 {id:"mech",title:"Mechanics builder",desc:"Place balls, ramps, springs, strings and pins, set gravity and friction, press play, and read the graphs.",ico:"◔",custom:"sim"},
 {id:"optics",title:"Optics builder",desc:"Place rays, beams, an object, lenses, mirrors, glass blocks and prisms. See rays bend and where the image forms.",ico:"◐",custom:"optics"},
 {id:"waves",title:"Wave builder",desc:"Ripple tank with sources, plane waves and barriers with slits (interference and diffraction), and a wave graph for superposition, standing waves and beats.",ico:"≋",custom:"waves"},
 {id:"charts",title:"Chart builder",desc:"Type your data and get a bar, line, pie, histogram, scatter (with line of best fit), box plot, stem-and-leaf or cumulative frequency chart, with the statistics worked out.",ico:"▥",custom:"chart"},
 {id:"diagrams",title:"Diagram builder",desc:"Build flowcharts, ER diagrams, UML class diagrams and network diagrams: place shapes, link them, edit the text, and get your flowchart checked.",ico:"D",custom:"diag"},
 {id:"logic",title:"Logic builder",desc:"Wire AND, OR, NOT, NAND, NOR and XOR gates, flip the inputs, and see the truth table, Karnaugh map, simplified expression and timing diagram. Or type an expression and watch the circuit appear.",ico:"⊓",custom:"logic"},
 {id:"prob",title:"Probability tree builder",desc:"Grow a tree branch by branch, or build one from a bag of counters with or without replacement. Tap outcomes to find P(A), P(B), P(A and B) and P(A given B).",ico:"⑂",custom:"tree"},
 {id:"acct",title:"Accounting builder",desc:"Enter journal entries with debits and credits and watch the T-accounts, trial balance, income statement and balance sheet build themselves.",ico:"£",custom:"acct"},
 {id:"net",title:"Networking builder",desc:"Binary and hex converter with bit switches, a subnet calculator, and a network where you set the IP addresses and send a packet step by step.",ico:"⌘",custom:"net"},
 {id:"sql",title:"SQL lab",desc:"Write a query and watch it run clause by clause: joins draw lines between matching rows, WHERE ticks or crosses each row, GROUP BY makes cards. Ready-made school database, or start blank.",ico:"▤",custom:"sql"},
 {id:"pseudo",title:"Pseudocode lab",desc:"Write language-neutral algorithms, press RUN or WATCH step by step: live variable trace table, array cards with swap arcs, stacks, queues, 2D grids, Call Stack, and an Under-the-Hood / Guided toggle.",ico:"←",custom:"pseudo"},
 {id:"code",title:"Code lab (JavaScript)",desc:"Write real JavaScript, press RUN, or WATCH it line by line: values filled into every if and sum, array cards for sorting, and click any line to have each piece explained. A mini page lets you try click events.",ico:"{ }",custom:"code"},
 {id:"proof",title:"Proof & counterexample builder",desc:"Assemble visual proof chains with logical justifications, or test candidate numbers against a live Hypothesis → Conclusion truth gate to disprove false claims.",ico:"⊢",custom:"proof"},
 {id:"cptr",title:"C pointers & memory lab",desc:"Step through C code with live Stack frames, Heap malloc/free blocks, real hex addresses, curved pointer arrows, and dangling-pointer / leak detection.",ico:"*p",custom:"cptr"}];
function labDef(id){return LABS.find(l=>l.id===id)}
function labDefaults(L){const st={};for(let k=0;k<3;k++)L.ctl(st).forEach(c=>{if(st[c.k]==null)st[c.k]=c.t==="tgl"?!!c.def:c.def});return st}
function labStart(){const L=labDef(S.lab.id),q=L.build(S.lab.st);q.id="lab";S.quiz={title:L.title,qid:"lab:"+L.id,topic:"Lab",questions:[q]};S.mode="study";
 S.run={seed:1,inst:false,qz:S.quiz,mode:"study",i:0,ans:[initA(q)],res:[],conf:[],stu:{},checked:false,left:0,hint:false,ui:{},t:0,lab:true}}
function labOpen(id){const L=labDef(id);if(!L)return;if(L.custom==="plot"){gpOpen();return}if(L.custom==="circ"){cbOpen();return}if(L.custom==="sim"){smOpen();return}if(L.custom==="optics"){obOpen();return}if(L.custom==="waves"){wvOpen();return}if(L.custom==="diag"){dgOpen();return}if(L.custom==="logic"){lgOpen();return}if(L.custom==="tree"){pbOpen();return}if(L.custom==="acct"){acOpen();return}if(L.custom==="net"){nxOpen();return}if(L.custom==="chart"){chtOpen();return}if(L.custom==="sql"){qyOpen();return}if(L.custom==="pseudo"){psOpen();return}if(L.custom==="code"){cdOpen();return}if(L.custom==="proof"){prfOpen();return}if(L.custom==="cptr"){cmLabOpen();return}if(L.custom){vbOpen();return}S.lab={id,st:labDefaults(L)};clearInterval(S.tm);labStart();scr("q")}
function labRebuild(){const L=labDef(S.lab.id),R=S.run;S.lab.st=Object.assign(labDefaults(L),S.lab.st);const q=L.build(S.lab.st);q.id="lab";R.qz.questions[0]=q;R.ans=[initA(q)];R.res=[];R.stu={};R.checked=false;R.hint=false;R.ui={};R.sx=null;renderQ()}
function labPanel(R){const L=labDef(S.lab.id),st=S.lab.st;if(!L)return"";const inf=L.info?L.info(st):"";
 return `<div class="card labp"><div class="labh"><span class="labi">${L.ico}</span><b>${esc(L.title)}</b><button class="btn labx" data-lx="1">‹ ALL LABS</button></div>${L.ctl(st).map(c=>c.t==="sel"?`<label class="labr"><span>${esc(c.label)}</span><select class="labs" data-lk="${c.k}">${c.opts.map(o=>`<option value="${esc(o[0])}"${String(st[c.k])===String(o[0])?" selected":""}>${esc(o[1])}</option>`).join("")}</select></label>`:c.t==="tgl"?`<label class="labr"><span>${esc(c.label)}</span><button class="btn labt${st[c.k]?" on":""}" data-lk="${c.k}" data-lt="1">${st[c.k]?"ON":"OFF"}</button></label>`:"").join("")}${inf?`<div class="labn">${inf}</div>`:""}<button class="btn w labrs" data-lr="1">RESET</button></div>`}
const LABG=[["Maths and statistics","#4f7cff",["venn","plot","charts","prob","proof"]],["Physics and electronics","#e94f37",["circuits","mech","optics","waves","logic"]],["Computing","#2fbfa5",["pseudo","cptr","code","sql","diagrams","net"]],["Business","#f6a623",["acct"]]];

const LAB_SVG = {
  venn:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9.2" cy="12" r="5.5"/><circle cx="14.8" cy="12" r="5.5"/></svg>`,
  plot:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 19h18M5 21V3"/><path d="M5 16c2.5-6 4.5-6 7 0s4.5 6 7-8"/></svg>`,
  circuits: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l1.6-3.8 2.8 7.6 2.8-7.6L16 15.8 17.6 12H22"/></svg>`,
  mech:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16L6 9v10"/><circle cx="14.5" cy="9.5" r="2.8"/></svg>`,
  optics:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5c2.6 2.8 2.6 14.2 0 17-2.6-2.8-2.6-14.2 0-17z"/><path d="M3 8.5h18M3 15.5h18"/></svg>`,
  waves:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2.5 9c2.2-4 4.5-4 6.3 0s4.1 4 6.4 0 4.1-4 6.3 0"/><path d="M2.5 15.5c2.2-4 4.5-4 6.3 0s4.1 4 6.4 0 4.1-4 6.3 0"/></svg>`,
  charts:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="9" rx=".8"/><rect x="10.5" y="6" width="3" height="14" rx=".8"/><rect x="15.5" y="13.5" width="3" height="6.5" rx=".8"/></svg>`,
  diagrams: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="7" height="5.5" rx="1.4"/><rect x="14" y="15" width="7" height="5.5" rx="1.4"/><path d="M10 6.2h5a2 2 0 0 1 2 2V15"/></svg>`,
  logic:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5h4M3 15.5h4M17 12h4"/><path d="M7 6h5a6 6 0 0 1 0 12H7V6z"/></svg>`,
  prob:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 11l10-4.2M7 13l10 4.2"/></svg>`,
  acct:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M12 9v11"/></svg>`,
  net:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><circle cx="5.5" cy="18" r="2.2"/><circle cx="18.5" cy="18" r="2.2"/><path d="M10.8 7L6.7 16M13.2 7l4.1 9M7.8 18h8.4"/></svg>`,
  sql:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8V6"/><path d="M4.5 12v6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-6"/></svg>`,
  pseudo:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M5 12h9M5 17h12"/><path d="M16 10l2.5 2-2.5 2"/></svg>`,
  code:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 6.5L3 12l5.5 5.5M15.5 6.5L21 12l-5.5 5.5M13.5 5l-3 14"/></svg>`,
  proof:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5v15M5 12h11"/><path d="M14 9l3.5 3-3.5 3"/></svg>`,
  cptr:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="6.5" height="8" rx="1.6"/><rect x="14.5" y="8" width="6.5" height="8" rx="1.6"/><path d="M9.5 12h5M12.5 9.8L14.8 12l-2.3 2.2"/></svg>`
};

SCR.labs=()=>{const by=Object.fromEntries(LABS.map(l=>[l.id,l])),used=new Set();const grp=LABG.map(([t,c,ids])=>{const ls=ids.map(i=>by[i]).filter(Boolean);ls.forEach(l=>used.add(l.id));return[t,c,ls]});const rest=LABS.filter(l=>!used.has(l.id));if(rest.length)grp.push(["More","#8a5cf6",rest]);
 const LABT={"Maths and statistics":"Shapes, graphs and numbers you can move","Physics and electronics":"Build it, switch it on, measure it","Computing":"Real code, real queries, every step visible","Business":"Money in, money out"},LABNEW=["proof","cptr","pseudo"];
 const icoOf=l=>LAB_SVG[l.id]||LAB_SVG.code;
 return`<div class="scr"><div class="ph"><h2>Labs</h2></div><div class="body labland"><div class="lbl-hero br-lbl-hero"><div class="lbl-hcopy"><b>Build it. Run it. Watch it work.</b><span>Interactive benches for drawing, plotting, circuits, algorithms, pointers, SQL, and simulations. Nothing here is counted in your results.</span></div><em class="lbl-pill">${LABS.length} interactive labs</em></div>${grp.map(([t,c,ls],gi)=>`<div class="lbl-h" style="--c:${c}"><i></i><span>${t}<small>${LABT[t]||""}</small></span><em>${ls.length}</em></div><div class="labg">${ls.map((l,li)=>`<button class="card labc" style="--c:${c};--d:${(gi*3+li)*35}ms" data-lo="${l.id}">${LABNEW.includes(l.id)?'<s class="lbl-new">NEW</s>':""}<i class="lab-svg">${icoOf(l)}</i><b>${esc(l.title)}</b><small>${esc(l.desc)}</small><span class="lbl-go">Open <q>›</q></span></button>`).join("")}</div>`).join("")}</div></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lo],[data-lx],[data-lt],[data-lr]");if(!t)return;
 if(t.dataset.lo){labOpen(t.dataset.lo);return}const R=S.run;if(!R||!R.lab)return;
 if(t.dataset.lx){S.run=null;scr("labs");return}
 if(t.dataset.lt){S.lab.st[t.dataset.lk]=!S.lab.st[t.dataset.lk];labRebuild();return}
 if(t.dataset.lr){labRebuild();return}});
document.addEventListener("change",e=>{const el=e.target;if(!el.dataset||el.dataset.lk==null||el.dataset.lt)return;const R=S.run;if(!R||!R.lab)return;S.lab.st[el.dataset.lk]=el.value;labRebuild()});
