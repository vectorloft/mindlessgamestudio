// Turns game/ into the version that installs on a phone and works offline.
// It goes to www/ (for the iPhone app) and to games/crumbbums/ (for the website).
// Run "npm run build" after changing anything in game/.
import {readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync as copy, rmSync, cpSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {forSearch} from '../site/search.mjs';
rmSync('www', {recursive: true, force: true}); mkdirSync('www/icons', {recursive: true});
let html = read('game/index.html', 'utf8');
const swap = (a, b) => { if (!html.includes(a)) throw new Error('build.mjs: could not find ' + a); html = html.replace(a, () => b); };
swap('user-scalable=no">', `user-scalable=no,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="theme-color" content="#58B368">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Crumb Bums">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`);
swap('<script src="assets.js"></script>', `<script src="capacitor.js"></script>
<script src="haptics.js"></script>
<script src="assets.js"></script>`);
swap('</body>', `<script>if('serviceWorker'in navigator&&location.protocol==='https:'&&!(window.Capacitor&&Capacitor.isNativePlatform()))navigator.serviceWorker.register('sw.js').catch(()=>{});</script>
</body>`);
const v = createHash('sha1').update(read('game/assets.js')).digest('hex').slice(0, 8); // so an update never mixes new code with old art
swap('src="assets.js"', `src="assets.js?v=${v}"`);
write('www/index.html', html);
copy('game/assets.js', 'www/assets.js');
copy('node_modules/@capacitor/core/dist/capacitor.js', 'www/capacitor.js');
copy('node_modules/@capacitor/haptics/dist/plugin.js', 'www/haptics.js');
for (const f of ['apple-touch-icon', 'icon-192', 'icon-512', 'icon-maskable-512']) copy(`icons/${f}.png`, `www/icons/${f}.png`);
write('www/manifest.webmanifest', JSON.stringify({
  name: 'Crumb Bums', short_name: 'Crumb Bums', description: 'Squish the bugs. Save the snack.', id: './', start_url: './', scope: './',
  display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'portrait', background_color: '#F5F1E7', theme_color: '#58B368',
  icons: [{src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png'}, {src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png'}, {src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}]
}, null, 1));
const files = ['./', 'index.html', `assets.js?v=${v}`, 'capacitor.js', 'haptics.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
const version = createHash('sha1').update(html + read('game/assets.js')).digest('hex').slice(0, 10);
write('www/sw.js', `// Keeps the game playable with no internet. Newest version wins when online.
const CACHE='crumbbums-${version}',FILES=${JSON.stringify(files)};
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('crumbbums-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)c.put('index.html',r.clone());return r}catch(_){return(await c.match('index.html'))||Response.error()}}
    return(await c.match(e.request))||fetch(e.request)})())});
`);
const site = '../../games/crumbbums';
rmSync(site, {recursive: true, force: true}); cpSync('www', site, {recursive: true});
write(site + '/index.html', forSearch(html, 'crumbbums'));
console.log('www/ and games/crumbbums/ are ready, version', version);
