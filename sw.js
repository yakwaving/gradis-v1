/* Gradis service worker: fast install + background batched offline warm-up. */
const VERSION = "gradis-2.6.35";
const OFFLINE_CACHE = "gradis-offline-v1";
const CORE_SHELL=[
  "./", "index.html", "manifest.webmanifest", "css/fonts.css", "css/style.css", "css/act1.css",
  "vendor/katex/katex.min.css", "vendor/katex/katex.min.js",
  "vendor/katex/fonts/KaTeX_AMS-Regular.woff2", "vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2", "vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Regular.woff2", "vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Size1-Regular.woff2", "vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "fonts/DMSans-Medium.woff2", "fonts/DMSans-Bold.woff2", "fonts/DMSans-ExtraBold.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png",
  "js/icons-material.js", "js/icons.js", "js/util.js", "js/ads-config.js", "js/ads.js",
  "js/logo.js", "js/store.js", "js/sfx.js", "js/marking.js", "js/buddy.js", "js/screens.js", "js/book.js",
  "js/qcode.js", "js/qmath.js", "js/qplot.js", "js/qstat.js", "js/qlogic.js", "js/qkmap.js",
  "js/qacct.js", "js/qnet.js", "js/qacirc.js", "js/wide.js", "js/labs.js",
  "js/labvenn.js", "js/labplot.js", "js/labcirc.js", "js/labsim.js", "js/laboptic.js", "js/labwave.js",
  "js/labkit.js", "js/labdiag.js", "js/lablogic.js", "js/labtree.js", "js/labacct.js", "js/labnet.js",
  "js/labchart.js", "js/labsql.js", "js/labcode.js", "js/pseudo.js", "js/labpseudo.js", "js/stepper.js", "js/proof.js", "js/labproof.js", "js/cmem.js", "js/labc.js", "js/actions.js", "js/act1.js", "js/brilliant.js", "js/qsim.js", "js/qlaw.js",
  "js/qdiagram.js", "js/qdraw.js", "js/qtable.js", "js/qsql.js", "js/qgrowth.js",
  "js/qexec.js", "js/qflow.js", "js/qtrace.js", "js/qcalc.js",
  "js/summary.js", "js/quiz.js", "js/account.js", "js/community.js", "js/events.js", "js/main.js"
];
const EXTRA_SHELL=[
  "vendor/sqljs/sql-wasm.js", "vendor/sqljs/sql-wasm.wasm", "vendor/acorn/acorn.min.js",
  "sounds/correct.mp3", "sounds/wrong.mp3", "sounds/pass.mp3", "sounds/fail.mp3", "sounds/top.mp3", "sounds/low.mp3"
];
const ALL_SHELL=CORE_SHELL.concat(EXTRA_SHELL);
const MANIFEST="subjects-manifest.json";
let warming=false;

const imagePaths=(o,out)=>{
  if(Array.isArray(o))o.forEach(x=>imagePaths(x,out));
  else if(o&&typeof o==="object")for(const[k,v]of Object.entries(o)){
    if(k==="image"&&typeof v==="string")out.add(v);
    else imagePaths(v,out);
  }
  return out;
};

async function cacheInBatches(cache, urls, batchSize=6, onJson=null){
  for(let i=0;i<urls.length;i+=batchSize){
    const slice=urls.slice(i,i+batchSize);
    await Promise.all(slice.map(async u=>{
      try{
        const hit=await cache.match(u,{ignoreSearch:true});
        if(hit){
          if(onJson&&u.endsWith(".json"))try{onJson(await hit.clone().json())}catch(_){}
          return;
        }
        const r=await fetch(u);
        if(r&&r.ok){
          await cache.put(u,r.clone());
          if(onJson&&u.endsWith(".json"))try{onJson(await r.json())}catch(_){}
        }
      }catch(_){}
    }));
  }
}

async function warmCache(){
  if(warming)return;
  warming=true;
  try{
    const c=await caches.open(VERSION);
    await cacheInBatches(c, EXTRA_SHELL, 4);
    const mr=await fetch(MANIFEST,{cache:"reload"}).catch(()=>null);
    if(mr&&mr.ok)await c.put(MANIFEST,mr.clone());
    const mRes=mr&&mr.ok?mr:await c.match(MANIFEST);
    if(!mRes)return;
    const m=await mRes.json();
    const urls=[];
    const imgs=new Set();
    for(const[name,v]of Object.entries(m.subjects||{})){
      const list=Array.isArray(v)?v:(v.quizzes||[]);
      if(v&&typeof v.book==="string")urls.push(encodeURI(v.book));
      for(const q of list)urls.push(encodeURI("subjects/"+name+"/"+q+".json"));
    }
    await cacheInBatches(c, urls, 6, data=>imagePaths(data,imgs));
    const imgUrls=[...imgs].map(p=>encodeURI(p));
    if(imgUrls.length)await cacheInBatches(c, imgUrls, 6);
  }catch(_){}
  finally{warming=false}
}

self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  await c.addAll(CORE_SHELL.map(u=>new Request(u,{cache:"reload"})));
  try{
    const mr=await fetch(MANIFEST,{cache:"reload"});
    if(mr.ok)await c.put(MANIFEST,mr);
  }catch(_){}
  await self.skipWaiting();
})()));

self.addEventListener("activate",e=>e.waitUntil((async()=>{
  /* Keep current app-shell cache (VERSION) AND persistent downloaded subjects cache (OFFLINE_CACHE) */
  for(const k of await caches.keys())if(k!==VERSION&&k!==OFFLINE_CACHE)await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("message",e=>{
  if(e.data==="skip")self.skipWaiting();
  if(e.data==="warmCache")e.waitUntil(warmCache());
});

const isShell=url=>ALL_SHELL.some(s=>new URL(s,self.registration.scope).href===url.href);

self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==location.origin||url.pathname.includes("/.well-known/")||url.pathname.startsWith("/api/"))return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION);
    /* Network-first for subjects-manifest.json and navigations so updates show immediately when online */
    const isManifest=url.pathname.endsWith("/"+MANIFEST)||url.pathname===MANIFEST;
    if(isManifest||req.mode==="navigate"){
      try{
        const fresh=await fetch(req,{cache:"no-cache"});
        if(fresh&&fresh.ok){c.put(req,fresh.clone());return fresh}
      }catch(_){}
    }
    /* current app cache first, then the persistent offline cache (downloaded subjects) */
    const hit=(await c.match(req,{ignoreSearch:true}))||(await caches.match(req,{ignoreSearch:true}));
    if(hit&&(isShell(url)||req.mode==="navigate"))return hit;
    const net=fetch(req).then(r=>{
      if(r&&r.ok){
        const copyA=r.clone(),copyB=r.clone();
        c.put(req,copyA);
        /* keep a downloaded subject file fresh too, so the persistent copy never goes stale */
        caches.open(OFFLINE_CACHE).then(oc=>oc.match(req,{ignoreSearch:true}).then(h=>h?oc.put(req,copyB):null)).catch(()=>{});
      }
      return r;
    }).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const r=await net;
    if(r)return r;
    if(req.mode==="navigate"){const idx=await c.match("index.html");if(idx)return idx}
    return Response.error();
  })());
});