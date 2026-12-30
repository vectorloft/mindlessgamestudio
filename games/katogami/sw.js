// Keeps the game playable with no internet. Newest version wins when online.
const CACHE='katogami-bb2039fd9a',FILES=["./","index.html","fonts.js?v=48fae487","art.js?v=1ed4d744","fold.js?v=171b0cc5","pics/all.webp","pics/calm.webp","pics/hoot.webp","pics/kat.webp","pics/katogami.webp","pics/kiko.webp","pics/mochi.webp","pics/night.webp","pics/sora.webp","pics/yuki.webp","manifest.webmanifest","icons/icon-192.png","icons/apple-touch-icon.png"];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('katogami-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)c.put('index.html',r.clone());return r}catch(_){return(await c.match('index.html'))||Response.error()}}
    return(await c.match(e.request))||fetch(e.request)})())});
