// Clears the saved copy of the game from its old address.
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sockbandits-')).map(n=>caches.delete(n)))).then(()=>registration.unregister())));
