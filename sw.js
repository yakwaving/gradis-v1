/* Gradis service worker: makes the app work offline.
   To release an update: change VERSION below, then upload the files. Installed apps offer a "New version ready" prompt. */
const VERSION="gradis-1.91.1";
const SHELL=["./", "vendor/katex/katex.min.js", "vendor/sqljs/sql-wasm.js", "vendor/acorn/acorn.min.js", "js/qtrace.js", "js/qcalc.js", "js/qplot.js", "js/qstat.js", "js/qlogic.js", "js/qkmap.js", "js/qacct.js", "js/qnet.js", "js/qacirc.js", "js/wide.js", "js/labs.js", "js/labvenn.js", "js/labplot.js", "js/labcirc.js", "js/labsim.js", "js/laboptic.js", "js/labwave.js", "js/labkit.js", "js/labdiag.js", "js/lablogic.js", "js/labtree.js", "js/labacct.js", "js/labnet.js", "js/labchart.js", "js/labsql.js", "js/labcode.js", "js/qsim.js", "js/qlaw.js", "vendor/sqljs/sql-wasm.wasm", "vendor/katex/katex.min.css", "vendor/katex/fonts/KaTeX_AMS-Regular.woff2", "vendor/katex/fonts/KaTeX_Main-Bold.woff2", "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2", "vendor/katex/fonts/KaTeX_Main-Italic.woff2", "vendor/katex/fonts/KaTeX_Main-Regular.woff2", "vendor/katex/fonts/KaTeX_Math-Italic.woff2", "vendor/katex/fonts/KaTeX_Size1-Regular.woff2", "vendor/katex/fonts/KaTeX_Size2-Regular.woff2", "index.html", "manifest.webmanifest", "css/fonts.css", "css/style.css", "js/icons-material.js", "js/icons.js", "js/util.js", "js/ads-config.js", "js/ads.js", "js/logo.js", "js/store.js", "js/sfx.js", "sounds/correct.mp3", "sounds/wrong.mp3", "sounds/pass.mp3", "sounds/fail.mp3", "sounds/top.mp3", "sounds/low.mp3", "js/marking.js", "js/screens.js", "js/book.js", "js/qcode.js", "js/qmath.js", "js/qdiagram.js", "js/qdraw.js", "js/qtable.js", "js/qsql.js", "js/qgrowth.js", "js/qexec.js", "js/qflow.js", "js/summary.js", "js/quiz.js", "js/account.js", "js/events.js", "js/main.js", "fonts/DMSans-Medium.woff2", "fonts/DMSans-Bold.woff2", "fonts/DMSans-ExtraBold.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];
const MANIFEST="subjects-manifest.json";
const imagePaths=(o,out)=>{if(Array.isArray(o))o.forEach(x=>imagePaths(x,out));else if(o&&typeof o==="object")for(const[k,v]of Object.entries(o)){if(k==="image"&&typeof v==="string")out.add(v);else imagePaths(v,out)}return out};
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  await c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})));
  try{
    const mr=await fetch(MANIFEST,{cache:"reload"});await c.put(MANIFEST,mr.clone());const m=await mr.json();const imgs=new Set();
    for(const[name,v]of Object.entries(m.subjects||{})){const list=Array.isArray(v)?v:(v.quizzes||[]);
      if(v&&typeof v.book==="string"){const bu=encodeURI(v.book);try{const r=await fetch(bu,{cache:"reload"});if(r.ok)await c.put(bu,r)}catch(_){}}
      for(const q of list){const u=encodeURI("subjects/"+name+"/"+q+".json");
        try{const r=await fetch(u,{cache:"reload"});if(r.ok){await c.put(u,r.clone());imagePaths(await r.json(),imgs)}}catch(_){}}}
    for(const p of imgs){const u=encodeURI(p);try{const r=await fetch(u,{cache:"reload"});if(r.ok)await c.put(u,r)}catch(_){}}
  }catch(_){}
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==VERSION)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
const isShell=url=>SHELL.some(s=>new URL(s,self.registration.scope).href===url.href);
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;const url=new URL(req.url);if(url.origin!==location.origin||url.pathname.includes("/.well-known/")||url.pathname.startsWith("/api/"))return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION);
    const hit=await c.match(req,{ignoreSearch:true});
    if(hit&&(isShell(url)||req.mode==="navigate"))return hit;          /* app files: always from the installed version */
    const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}).catch(()=>null);   /* quizzes: show saved copy, refresh in background */
    if(hit){e.waitUntil(net);return hit}
    const r=await net;if(r)return r;
    if(req.mode==="navigate"){const idx=await c.match("index.html");if(idx)return idx}
    return Response.error();
  })())});
