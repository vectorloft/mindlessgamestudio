// Keeps the game playable with no internet. Newest version wins when online.
const CACHE='bubbit-84237ba3f0',FILES=["./","index.html","letters.js?v=e2b28de8","art.js?v=a1082f51","farm.js?v=85e8967d","jungle.js?v=90d649c8","space.js?v=5192100a","snow.js?v=921d5ae4","logo.js?v=3b8ff5b2","more-crumbbums.webp","more-frenchiebandits.webp","more-tapwrap.webp","more-hugthegrumps.webp","manifest.webmanifest","icons/icon-192.png","icons/apple-touch-icon.png"];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bubbit-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)c.put('index.html',r.clone());return r}catch(_){return(await c.match('index.html'))||Response.error()}}
    return(await c.match(e.request))||fetch(e.request)})())});
