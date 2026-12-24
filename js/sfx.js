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
 /* ---------- v2.3.4 Gentle Companion & Study Chimes (synthesised, no files) ---------- */
 function _tone(c,freq,startOffset,dur,gainPeak,type){
  const t=c.currentTime+startOffset,osc=c.createOscillator(),g=c.createGain();
  osc.type=type||"triangle";osc.frequency.setValueAtTime(freq,t);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(gainPeak,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  osc.connect(g);g.connect(c.destination);osc.start(t);osc.stop(t+dur+0.02)}
 function _playChime(fn){try{if(!on)return;const c=ensure();if(!c)return;fn(c)}catch(e){}}

 /* ---------- v2.4.4 Procedural Cozy Focus Rain (100% offline Web Audio) ---------- */
 let rainNode=null,rainGain=null,rainBuf=null;
 function _makeRainBuffer(c){
  if(rainBuf&&rainBuf.sampleRate===c.sampleRate)return rainBuf;
  const len=c.sampleRate*3,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
  let last=0;
  for(let i=0;i<len;i++){
   const w=Math.random()*2-1;
   last=(last+0.035*w)/1.035;
   d[i]=last*2.8;
  }
  /* crossfade ends so the 3s loop is completely seamless */
  const fade=Math.min(2048,len>>3);
  for(let i=0;i<fade;i++){
   const k=i/fade;
   d[i]=d[i]*k+d[len-fade+i]*(1-k);
  }
  rainBuf=b;return b;
 }
 function rainStart(){
  if(!on||rainNode)return;
  try{
   const c=ensure();if(!c)return;
   const src=c.createBufferSource();
   src.buffer=_makeRainBuffer(c);
   src.loop=true;
   const lp=c.createBiquadFilter();
   lp.type="lowpass";lp.frequency.value=920;lp.Q.value=0.6;
   const hp=c.createBiquadFilter();
   hp.type="highpass";hp.frequency.value=160;
   const g=c.createGain();
   const t=c.currentTime;
   g.gain.setValueAtTime(0.0001,t);
   g.gain.linearRampToValueAtTime(0.095,t+0.45);
   src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(c.destination);
   src.start(t);
   rainNode=src;rainGain=g;
  }catch(e){}
 }
 function rainStop(){
  if(!rainNode)return;
  const src=rainNode,g=rainGain;
  rainNode=null;rainGain=null;
  try{
   if(ctx&&g){
    const t=ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001,g.gain.value),t);
    g.gain.linearRampToValueAtTime(0.0001,t+0.25);
    src.stop(t+0.28);
   }else src.stop();
  }catch(e){}
 }
 document.addEventListener("pointerdown",()=>{ensure();load()},{once:true,passive:true});
 return{
  isOn:()=>on,
  set(v){on=!!v;try{localStorage.setItem(K,on?"on":"off")}catch(e){}if(on)play("ok");else rainStop()},
  /* res = result of mark(): full marks is right, anything less is wrong. Self-marked questions stay silent. */
  answer(q,res){if(!res||q.type==="structured")return;play(res.got>=res.max?"ok":"bad")},
  bands,
  /* prev = earlier percentages in this subject, newest first (this attempt not included) */
  result(pct,prev){const b=bands(prev);play(pct>=b.top?"top":pct>=b.pass?"pass":pct>=b.low?"fail":"low")},
  /* v2.3.4 chimes: all respect the SOUND EFFECTS switch */
  flip:()=>_playChime(c=>{_tone(c,520,0,0.045,0.05,"triangle");_tone(c,680,0.02,0.04,0.035,"sine")}),
  focusDone:()=>_playChime(c=>{_tone(c,523.25,0,0.28,0.08,"sine");_tone(c,659.25,0.14,0.30,0.08,"sine");_tone(c,783.99,0.28,0.48,0.09,"sine")}),
  trophy:()=>_playChime(c=>{_tone(c,523.25,0,0.18,0.07,"triangle");_tone(c,659.25,0.09,0.18,0.07,"triangle");_tone(c,783.99,0.18,0.22,0.08,"triangle");_tone(c,1046.5,0.28,0.42,0.09,"sine")}),
  purr:()=>_playChime(c=>{_tone(c,392.0,0,0.09,0.05,"sine");_tone(c,523.25,0.07,0.14,0.06,"sine")}),
  rainStart,
  rainStop,
  isRainOn:()=>!!rainNode
 }})();
