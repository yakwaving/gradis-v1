/* Sound effects. Quiz: correct / wrong after each checked answer (Practice mode).
   Result sound: four bands (top / pass / fail / low) whose lines move with the player's own history in THAT subject.
   With fewer than MIN_N earlier results the default lines apply: top 75, pass 50, low 35.
   With history, m = average of the last WINDOW results in the subject:
     top line  = m - 3, never below 75 and never above 90
     low line  = m - 40, never below 35 and never above 50
     pass line = low line + 15   (so the trombone band is always 15 points wide)
   Example: usual 88 gives top 85, pass 63, low 48. Usual 65 gives the defaults.
   Browsers only allow audio after a tap, so the sounds load on the first touch. Setting saved on this device. */
const Sfx=(()=>{
 const K="gradis_sfx";
 const MIN_N=3,WINDOW=8;
 function bands(prev){let top=75,low=35;
  if(prev&&prev.length>=MIN_N){const a=prev.slice(0,WINDOW),m=a.reduce((x,y)=>x+y,0)/a.length;top=Math.max(75,Math.min(90,Math.round(m-3)));low=Math.max(35,Math.min(50,Math.round(m-40)))}
  return{top,pass:low+15,low}}
 const F={ok:"sounds/correct.mp3",bad:"sounds/wrong.mp3",top:"sounds/top.mp3",pass:"sounds/pass.mp3",fail:"sounds/fail.mp3",low:"sounds/low.mp3"};
 let on=true,ctx=null,loading=null;const buf={};
 try{on=localStorage.getItem(K)!=="off"}catch(e){}
 function ensure(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ctx=new C()}catch(e){return null}}
  if(ctx.state==="suspended")ctx.resume().catch(()=>{});return ctx}
 function load(){if(loading)return loading;if(!ensure())return Promise.resolve();
  loading=Promise.all(Object.keys(F).map(async k=>{try{const r=await fetch(F[k]);buf[k]=await ctx.decodeAudioData(await r.arrayBuffer())}catch(e){}}));return loading}
 function fallback(k){try{const a=new Audio(F[k]);a.play().catch(()=>{})}catch(e){}}
 function play(k){if(!on)return;
  const go=()=>{const b=buf[k];if(!b||!ctx)return fallback(k);const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start()};
  if(buf[k]&&ctx){ensure();go()}else if(ensure())load().then(go);else fallback(k)}
 document.addEventListener("pointerdown",()=>{ensure();load()},{once:true,passive:true});
 return{
  isOn:()=>on,
  set(v){on=!!v;try{localStorage.setItem(K,on?"on":"off")}catch(e){}if(on)play("ok")},
  /* res = result of mark(): full marks is right, anything less is wrong. Self-marked questions stay silent. */
  answer(q,res){if(!res||q.type==="structured")return;play(res.got>=res.max?"ok":"bad")},
  bands,
  /* prev = earlier percentages in this subject, newest first (this attempt not included) */
  result(pct,prev){const b=bands(prev);play(pct>=b.top?"top":pct>=b.pass?"pass":pct>=b.low?"fail":"low")}
 }})();
