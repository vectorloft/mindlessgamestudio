// Keeps the game playable with no internet. Newest version wins when online.
const CACHE='lanternrun-15b015a95c',FILES=["./","index.html","letters.js?v=e2b28de8","art.js?v=c78ca9e2","crew/all.webp","crew/hoot.webp","crew/kat.webp","crew/kiko.webp","crew/meet-mochi.webp","crew/meet-sora.webp","crew/mochi.webp","crew/sora.webp","crew/yuki.webp","manifest.webmanifest","icons/icon-192.png","icons/apple-touch-icon.png"];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('lanternrun-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)c.put('index.html',r.clone());return r}catch(_){return(await c.match('index.html'))||Response.error()}}
    return(await c.match(e.request))||fetch(e.request)})())});
