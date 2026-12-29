// Turns game/ into the version that installs on a phone and works offline.
// It goes to games/bubzoo/, for the website. Run "node build.mjs" after changing anything in game/.
import {readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync as copy, rmSync, cpSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const site = '../../games/bubzoo';
rmSync(site, {recursive: true, force: true}); mkdirSync(site + '/icons', {recursive: true});
let html = read('game/index.html', 'utf8');
const swap = (a, b) => { if (!html.includes(a)) throw new Error('build.mjs: could not find ' + a); html = html.replace(a, () => b); };
swap('user-scalable=no">', `user-scalable=no,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="theme-color" content="#2390C4">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Bubzoo">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`);
swap('</body>', `<script>if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});</script>
</body>`);
const hash = s => createHash('sha1').update(s).digest('hex'), files = ['./', 'index.html'];
for (const f of ['letters.js', 'art.js', 'farm.js', 'jungle.js', 'space.js', 'snow.js', 'logo.js']) { // so an update never mixes new code with old art
  const src = read('game/' + f), name = `${f}?v=${hash(src).slice(0, 8)}`;
  swap(`src="${f}"`, `src="${name}"`); files.push(name); copy('game/' + f, `${site}/${f}`);
}
for (const f of ['more-crumbbums.webp', 'more-frenchiebandits.webp', 'more-tapwrap.webp', 'more-hugthegrumps.webp']) { files.push(f); copy('game/' + f, `${site}/${f}`); } // the icons of our other games
files.push('manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png');
write(site + '/index.html', html);
for (const f of ['apple-touch-icon', 'icon-192', 'icon-512', 'icon-maskable-512']) copy(`icons/${f}.png`, `${site}/icons/${f}.png`);
write(site + '/manifest.webmanifest', JSON.stringify({
  name: 'Bubzoo', short_name: 'Bubzoo', description: 'Tap a fish to put it in a bubble. Tap the bubble to pop it.', id: './', start_url: './', scope: './',
  display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#2FA9D9', theme_color: '#2390C4',
  icons: [{src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png'}, {src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png'}, {src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}]
}, null, 1));
const version = hash(html).slice(0, 10);
write(site + '/sw.js', `// Keeps the game playable with no internet. Newest version wins when online.
const CACHE='bubzoo-${version}',FILES=${JSON.stringify(files)};
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bubzoo-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)c.put('index.html',r.clone());return r}catch(_){return(await c.match('index.html'))||Response.error()}}
    return(await c.match(e.request))||fetch(e.request)})())});
`);
console.log('games/bubzoo/ is ready, version', version);

// The app: the same files, plus Apple's side of the purchase, without the parts only a website needs
rmSync('www', {recursive: true, force: true});
if (existsSync('node_modules/@capgo/native-purchases')) {
  cpSync(site, 'www', {recursive: true}); rmSync('www/sw.js'); rmSync('www/manifest.webmanifest');
  copy('node_modules/@capacitor/core/dist/capacitor.js', 'www/capacitor.js');
  copy('node_modules/@capgo/native-purchases/dist/plugin.js', 'www/purchases.js');
  swap('<script src="letters.js', '<script src="capacitor.js"></script>\n<script src="purchases.js"></script>\n<script src="letters.js');
  swap('<link rel="manifest" href="manifest.webmanifest">\n', '');
  write('www/index.html', html);
  console.log('www/ is ready for the iPhone and iPad app');
} else console.log('Skipped the app. Run "npm install" first to build it');
