const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),base=fs.existsSync(path.join(root,'dist'))?path.join(root,'dist'):root;
const css=fs.readFileSync(path.join(base,'style.css'),'utf8'),html=fs.readFileSync(path.join(base,'index.html'),'utf8');
for(let level=1;level<=20;level++){
 assert(css.includes(`.game[data-level="${level}"]{--rival-art:`),'missing rival art '+level);
 for(const pose of ['guard','jabwind','wind','strike','stun','watch']){
  const sel=`.game[data-level="${level}"] :is(#chef,#practiceRival)[data-pose="${pose}"]`;
  assert(css.includes(sel+'{--waist-x:'),'missing alignment '+level+' '+pose);
 }
}
for(const kind of ['charcoal','wine','workwear','kitchen','tan','athletic']){
 const name='legs-'+kind+'.webp',b=fs.readFileSync(path.join(base,'assets',name));
 assert.equal(b.toString('ascii',8,12),'WEBP');
 assert(css.includes('assets/'+name));
}
assert(fs.statSync(path.join(base,'assets','rookie-extra-poses.webp')).size>0);
assert(html.includes("'rookie-extra-poses.webp'"));
assert(css.includes('#chef[data-pose="guard"][data-stance="alt"]'));
assert(css.includes('#chef.parry::after'));
console.log('PASS: all 20 rivals and 120 pose alignments, six lower-body illustrations, dedicated alternate and parry art, preload');
for(let level=1;level<=20;level++){
 const blockRule=css.match(new RegExp('\\.game\\[data-level="'+level+'"\\]\\{--block-art:url\\("assets/([^"]+)"\\);--block-pos:([^;]+);--block-waist:([^;]+);--block-span:([^;]+);--block-top:([^;}]+)'));
 assert(blockRule,'missing dedicated block drawing '+level);
 assert(fs.existsSync(path.join(base,'assets',blockRule[1])),'missing block atlas '+level);
 assert(parseFloat(blockRule[4])>45,'narrow block waist '+level);
}
assert(css.includes('#chef[data-hand="left"]'));
const js=fs.readFileSync(path.join(base,'game.js'),'utf8');
assert(js.includes("chef.dataset.hand=dir?attack:(punchHand++%2?'left':'right')"));
assert(js.includes("phaseEnd-t-95"),'block pose should clear before attack');
console.log('PASS: all 20 dedicated defensive poses, both attack hands and short visual-only block windows');
assert(!css.includes('--block-stretch'),'block art must not use horizontal stretching');
assert(css.includes('width:var(--block-cell-width,100%)'));
assert(css.includes('height:100%;\n  aspect-ratio:1;'));
assert(css.includes('transform:translateX(calc(-1 * var(--block-waist)))'));
assert(css.includes('--block-cell-width:150%;--block-cell-factor:1.5'),'rectangular HR rig needs a square art box');
assert(css.includes('calc(var(--block-span) * var(--block-cell-factor,1))'));
assert(!js.includes('void b.offsetWidth')&&!js.includes('void chef.offsetWidth'));
assert(js.includes('prewarmBlock(level)'));
assert(!html.includes('rel="preload" as="image" href="assets/rival-blocks-'));
console.log('PASS: natural square block artwork, rectangular-rig correction, grounded waist, asynchronous current-rival preload and layout-free impact restart');
const vm=require('node:vm'),cinemaContext={window:{}};vm.runInNewContext(fs.readFileSync(path.join(base,'cinema.js'),'utf8'),cinemaContext);
const themes=cinemaContext.window.ClockKnockoutThemes;
assert.equal(Object.keys(themes).length,20);
const combinations=new Set();
for(let level=1;level<=20;level++){
 const [x,y,...icons]=themes[level];
 assert(x>=25&&x<=75&&y>=5&&y<=40,'dazed orbit anchor '+level);
 assert.equal(icons.length,3);
 assert.equal(new Set(icons).size,3);
 combinations.add(icons.join('|'));
}
assert.equal(combinations.size,20,'each rival has a distinct KO theme');
assert(html.includes('id="koOrbit" hidden'));
assert(css.includes('@keyframes knockout-orbit'));
assert(css.includes('@keyframes knockout-settle'));
assert(!css.includes('@keyframes cinema-stagger{'));
assert(js.includes('win?Infinity:1100'));
console.log('PASS: all twenty themed victory emblems and in-ring knockout tableau');

assert(css.includes('top:calc(var(--ko-head-y,15%) - 14%)'),'orbit must be above the face');
assert(css.includes('--orbit-x:clamp(62px,21cqw,108px)'),'orbit must clear the head horizontally');
assert(css.includes('opacity:.85;z-index:0'),'rear stars must sit behind the artwork');
console.log('PASS: clear-face KO halo with wide orbit and rear occlusion');

// Health artwork must stay in the same 4x2 layout and retain alpha so it can
// use every existing combat pose and every earned glove color without shifts.
for(const stage of ['worn','critical']){
 const name='player-'+stage+'-sprites.webp',b=fs.readFileSync(path.join(base,'assets',name));
 assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.equal(b.toString('ascii',12,16),'VP8X');
 assert.equal(1+b.readUIntLE(24,3),1774);
 assert.equal(1+b.readUIntLE(27,3),887);
 assert(b[20]&16,'health atlas requires alpha');
 assert(!html.includes('href="assets/'+name+'"'),'health art must not block cold boot');
 assert(css.includes('--gear-'+stage+',url(\'assets/'+name+'\')'));
}
assert(!fs.readFileSync(path.join(base,'assets','player-worn-sprites.webp')).equals(fs.readFileSync(path.join(base,'assets','player-critical-sprites.webp'))));
assert(css.includes('--breath-duration:.68s'));
assert(css.includes('--breath-top:1.055'));
console.log('PASS: registered transparent health pose atlases, distinct injury art, outfit compatibility and critical breathing');
const leftArt=fs.readFileSync(path.join(base,'assets','player-left-punches.webp'));
assert.equal(leftArt.toString('ascii',8,12),'WEBP');
assert.equal(leftArt.toString('ascii',12,16),'VP8X');assert(leftArt[20]&16);
assert.equal(leftArt.readUIntLE(24,3)+1,886);assert.equal(leftArt.readUIntLE(27,3)+1,886);
assert(!html.includes('href="assets/player-left-punches.webp"'));
assert(css.includes('--gear-left-punch,url(\'assets/player-left-punches.webp\')'));
assert(css.includes('data-health="worn"] #player[data-pose="punch"][data-hand="left"]'));
assert(css.includes('data-health="critical"] #player[data-pose="punch"][data-hand="left"]'));
console.log('PASS: registered dedicated left-hand artwork for all three health phases');
const emblemAtlas=fs.readFileSync(path.join(base,'assets','perk-insignias.webp'));
assert.equal(emblemAtlas.toString('ascii',8,12),'WEBP');
assert.equal(emblemAtlas.toString('ascii',12,16),'VP8X');
assert(emblemAtlas[20]&16);
assert.equal(emblemAtlas.readUIntLE(24,3)+1,640);
assert.equal(emblemAtlas.readUIntLE(27,3)+1,640);
for(let n=0;n<=20;n++){
 const pos=(n%5*25)+'% '+(Math.floor(n/5)*25)+'%';
 assert(css.includes('.game[data-equipped-perk="'+n+'"],.perk-card[data-perk="'+n+'"]'),'missing insignia '+n);
 assert(css.includes('--insignia-pos:'+pos+'}'),'missing position '+n);
}
assert(!html.includes('href="assets/perk-insignias.webp"'));
assert(css.includes('#player::after'));
assert(css.includes('.perk-card.selected .perk-art-emblem'));
assert(css.includes('data-perk-visual="active"'));
console.log('PASS: 21 distinct illustrated perk insignia cells, shared ability preview, pose anchoring and activation styling');
for(const [name,width,height] of [
 ['player-motion-fresh.webp',1329,886],['player-motion-worn.webp',1329,886],['player-motion-critical.webp',1329,886],['intern-motion.webp',1536,1024],['player-target-punches.webp',1024,1024],['player-power-uppercut.webp',512,512]]){
 const b=fs.readFileSync(path.join(base,'assets',name));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8X');assert(b[20]&16);
 assert.equal(b.readUIntLE(24,3)+1,width);assert.equal(b.readUIntLE(27,3)+1,height);
 assert(!html.includes('href="assets/'+name+'"'));assert(css.includes('assets/'+name));
}
for(const frame of ['right-mid','left-mid','side-mid','duck-mid','brace','hurt','idle-mid','jab-mid','hook-mid','strike-mid','recoil-mid','brace-mid'])assert(css.includes('data-art-frame="'+frame+'"'),frame);
console.log('PASS: 24 registered intermediate drawings, health/hand coverage, grounded Intern transitions and asset preloads');
assert(css.includes('width:var(--insignia-size,9.5%)'));
assert(css.includes('left:var(--insignia-x,56%)'));
assert(css.includes('top:var(--insignia-y,59%)'));
assert(css.includes('.perk-card.selected .perk-art-emblem{--insignia-size:12.5%;--insignia-x:56%;--insignia-y:59%'));
for(const frame of ['right-mid','left-mid','side-mid','duck-mid','brace','hurt']){
 const rule=css.match(new RegExp('#player\\[data-art-frame="'+frame+'"\\]\\{([^}]+)\\}'));
 assert(rule&&rule[1].includes('--insignia-x:')&&rule[1].includes('--insignia-y:'),'unregistered sleeve '+frame);
}
assert(js.includes('Its emblem appears on your sleeve.'));
console.log('PASS: small upper-sleeve insignia across base, equipped preview and six motion drawings');
const internKO=fs.readFileSync(path.join(base,'assets','intern-knockout.webp'));
assert.equal(internKO.toString('ascii',8,12),'WEBP');
assert.equal(internKO.toString('ascii',12,16),'VP8X');assert(internKO[20]&16);
assert.equal(internKO.readUIntLE(24,3)+1,768);assert.equal(internKO.readUIntLE(27,3)+1,768);
assert(css.includes('.game[data-level="11"][data-cinema="ko"] #chef::after{'));
assert(css.includes("background-image:url('assets/intern-knockout.webp');background-size:100% 100%"));
assert(!html.includes('href="assets/intern-knockout.webp"'));
assert.equal(themes[11][0],44);assert.equal(themes[11][1],20);
console.log('PASS: dedicated transparent Intern knockout art, independent of ordinary stun, registered halo and preloaded asset');

// A single branded intro: the genuine title is revealed through a growing
// aperture matching the illustrated punch blast, never a second title scene.
assert(html.includes('id="arcadeTitle" inert'));
assert(!html.includes('class="title-reveal"'));
assert(!css.includes('@keyframes pov-logo')&&!css.includes('@keyframes intro-logo')&&!css.includes('@keyframes press-start'));
assert(html.includes('#load.mask-ready.done{opacity:1;clip-path:var(--whack-end)}'));
assert(html.includes('prefers-reduced-motion:reduce'));
const whackPoints=html.match(/<polygon id="ld-comic-pop"[^>]+points="([^"]+)"/)[1];
assert.equal((html.match(/class="ld-ko-star"/g)||[]).length,3);
assert(html.includes('[data-beat="8"] #ld-ko-orbit{opacity:1}'));
assert(html.includes('animation:ld-star-orbit 1.35s linear infinite'));
const loaderScript=html.match(/<script>\s*\(\(\)=>\{\s*const el=document.getElementById\('load'\)[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
function testLoader({loaded=true,reduced=false,mask=true,width=390,height=844,raf=true,engineReady=true,imageDelay=null,savedFighter='classic',badAsset=null,stalledAsset=null}={}){
 let now=0,seq=0,timers=new Map(),events={},docEvents={},removed=false,readyEvents=0,classes=new Set(['loading']),reveal=false,maskReady=false,styles={},barProgress=0,images=[],decoding=0,peakDecoding=0;
 const face={setAttribute(k,v){if(k==='stroke-dasharray')barProgress=parseFloat(v)},getAttribute:()=>whackPoints};const title={inert:true};
 const svg={dataset:{},querySelectorAll:()=>[],querySelector:()=>face,getBoundingClientRect:()=>({left:(width-300)/2,top:(height-300)/2,width:300,height:300})};
 const el={querySelector:()=>svg,getBoundingClientRect:()=>({left:0,top:0,width,height}),offsetHeight:height,offsetWidth:width,isConnected:true,style:{setProperty:(k,v)=>styles[k]=v},classList:{add:k=>{if(k==='done')reveal=true;if(k==='mask-ready')maskReady=true}},addEventListener:(k,v)=>events[k]=v,remove(){removed=true;this.isConnected=false}};
 const document={readyState:loaded?'complete':'loading',documentElement:{classList:{remove:k=>classes.delete(k)}},getElementById:id=>id==='load'?el:title,addEventListener:(k,fn)=>docEvents[k]=fn,removeEventListener(){},dispatchEvent:()=>readyEvents++};
 const ctx={document,window:{ClockOutEngineReady:engineReady,CSS:{supports:()=>mask},addEventListener:(k,fn)=>events[k]=fn,removeEventListener(){}},matchMedia:()=>({matches:reduced}),innerHeight:height,Event:function(){},requestAnimationFrame:fn=>{if(raf)fn()},setTimeout:(fn,d)=>{const id=++seq;timers.set(id,{fn,end:now+d});return id},clearTimeout:id=>timers.delete(id)};
 ctx.window.ClockStorage={getItem:()=>savedFighter};
 if(imageDelay!==null)ctx.Image=class {
  set src(path){
   images.push(path);decoding++;peakDecoding=Math.max(peakDecoding,decoding);
   if(path===stalledAsset)return;
   ctx.setTimeout(()=>{decoding--;path===badAsset?this.onerror?.():this.onload?.()},imageDelay);
  }
  decode(){return {then:resolve=>resolve()}}
 };
 vm.runInNewContext(loaderScript,ctx);
 const advance=ms=>{const end=now+ms;while(true){const next=[...timers.entries()].sort((a,b)=>a[1].end-b[1].end)[0];if(!next||next[1].end>end)break;timers.delete(next[0]);now=next[1].end;next[1].fn()}now=end};
 return {advance,svg,el,title,events,docEvents,styles,images,status:()=>({removed,readyEvents,reveal,maskReady,barProgress,peakDecoding,loading:classes.has('loading')})};
}
const boot=testLoader();
boot.advance(700);assert.equal(boot.svg.dataset.punch,'left');
boot.advance(480);assert.equal(boot.svg.dataset.punch,'right');
boot.advance(480);assert.equal(boot.svg.dataset.punch,'finish');
boot.advance(560);assert.equal(boot.svg.dataset.punch,'dazed');assert.equal(boot.svg.dataset.beat,8);
boot.advance(1049);assert(!boot.status().reveal,'KO stars should get a full pause');
boot.advance(1);assert(boot.status().reveal);assert(boot.status().maskReady);assert(boot.title.inert);
assert(boot.styles['--whack-start'].startsWith('polygon(evenodd,'));
assert(boot.styles['--whack-end'].startsWith('polygon(evenodd,'));
boot.events.transitionend({target:null,propertyName:'clip-path'});assert(!boot.status().removed);
boot.events.transitionend({target:boot.el,propertyName:'clip-path'});assert(boot.status().removed);
boot.advance(800);assert(!boot.title.inert);assert.equal(boot.status().readyEvents,1);
const slowBoot=testLoader({loaded:false});slowBoot.advance(5000);assert(!slowBoot.status().reveal);slowBoot.events.load();assert(slowBoot.status().reveal);slowBoot.advance(800);assert(slowBoot.status().removed);
const slowImages=testLoader({loaded:false});slowImages.advance(5000);slowImages.docEvents.DOMContentLoaded();assert(slowImages.status().reveal,'core scripts ready even if image loading is delayed');slowImages.advance(800);assert(slowImages.status().removed);
const skipBoot=testLoader();skipBoot.events.pointerup();assert(skipBoot.status().reveal);skipBoot.advance(800);assert(skipBoot.status().removed);
const fadeBoot=testLoader({mask:false});fadeBoot.events.pointerup();assert(fadeBoot.status().reveal);assert(!fadeBoot.status().maskReady);fadeBoot.events.transitionend({target:fadeBoot.el,propertyName:'opacity'});assert(fadeBoot.status().removed);
const stalledPaint=testLoader({raf:false});stalledPaint.advance(4070);assert(stalledPaint.status().removed,'loader cannot depend on an animation frame');assert(!stalledPaint.title.inert);
const stalledEvents=testLoader({loaded:false});stalledEvents.advance(7500);assert(stalledEvents.status().removed,'engine ready watchdog');
const assetBoot=testLoader({imageDelay:200});
assert.equal(assetBoot.status().barProgress,0);assert.equal(assetBoot.images.length,2);
assetBoot.events.pointerup();assert(!assetBoot.status().reveal,'skip does not bypass essential assets');
assetBoot.advance(200);assert(assetBoot.status().barProgress>0&&assetBoot.status().barProgress<100);
assetBoot.advance(2800);assert(assetBoot.status().reveal);assert.equal(assetBoot.status().barProgress,100);assert.equal(assetBoot.status().peakDecoding,2);
assert(assetBoot.images.includes('assets/intern-motion-critical.webp'));assert(assetBoot.images.includes('assets/uppercut-classic.webp'));assert(!assetBoot.images.includes('assets/uppercut-female-a.webp'));assert(!assetBoot.images.includes('assets/boss-sprites.webp'));
const femaleBoot=testLoader({imageDelay:10,savedFighter:'female-b'});femaleBoot.advance(400);assert(femaleBoot.images.includes('assets/fighter-female-b.webp'));assert(femaleBoot.images.includes('assets/uppercut-female-b.webp'));assert(!femaleBoot.images.includes('assets/uppercut-classic.webp'));
const errBoot=testLoader({imageDelay:10,badAsset:'assets/intern-sprites.webp'});errBoot.events.pointerup();errBoot.advance(500);assert(errBoot.status().reveal);assert(errBoot.status().barProgress<100);
const hangBoot=testLoader({imageDelay:50,stalledAsset:'assets/clock-out-logo.webp'});hangBoot.advance(5999);assert(!hangBoot.status().reveal);assert(hangBoot.status().barProgress<100);hangBoot.advance(1);assert(hangBoot.status().reveal);hangBoot.advance(800);assert(hangBoot.status().removed);
const slowAssetBoot=testLoader({imageDelay:2000});slowAssetBoot.advance(5999);assert(!slowAssetBoot.status().reveal);slowAssetBoot.advance(801);assert(slowAssetBoot.status().removed);const started=slowAssetBoot.images.length;slowAssetBoot.advance(20000);assert.equal(slowAssetBoot.images.length,started,'no launch of new decodes after deadline');
console.log('PASS: real startup progress, two concurrent asset loads, selected fighter and Intern, failed asset and bounded slow-load recovery');
const accessibleBoot=testLoader({reduced:true});accessibleBoot.advance(450);assert(accessibleBoot.status().removed);assert(!accessibleBoot.status().reveal);assert(!accessibleBoot.title.inert);
// Every point of the viewport must be covered by the final aperture at
// narrow iPhone, tall iPhone and wide desktop sizes.
function inside(points,x,y){let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
for(const [width,height] of [[320,568],[390,844],[430,932],[1440,900]]){
 const test=testLoader({width,height});test.events.pointerup();
 const points=[...test.styles['--whack-end'].matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(m=>[+m[1],+m[2]]);
 assert.equal(points.length,whackPoints.split(' ').length+1);
 for(const [x,y] of [[0,0],[width,0],[0,height],[width,height],[width/2,height/2]])assert(inside(points,x,y),'Incomplete mask at '+width+'×'+height);
}
console.log('PASS: three-punch studio loader, orbiting KO stars, short hold, matching jagged aperture, readiness, skip, fade fallback, reduced motion and static arcade title');

assert(css.includes('#player[data-pose="punch"][data-punch-visual="active"]'));
assert(css.includes('transform:var(--punch-transform,none)'));
assert(css.includes('#player[data-pose="punch"][data-art-frame="punch-guard"]'));
assert(js.includes("art='punch-guard'"));
assert(css.includes(':is(#chef,#practiceRival)::before{display:none}'));
console.log('PASS: render-clock punch motion, early guard artwork for all injury/outfit variants, and generic leg extensions hidden');

const koAssets=cinemaContext.window.ClockKnockoutArt;
assert.equal(Object.keys(koAssets).length,20);
const koHashes=new Set();
for(let id=1;id<=20;id++){
 const file=koAssets[id],bytes=fs.readFileSync(path.join(base,file));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(bytes.toString('ascii',12,16),'VP8X');assert(bytes[20]&16,'alpha knockout asset '+id);
 assert.equal(bytes.readUIntLE(24,3),bytes.readUIntLE(27,3),'square knockout art '+id);
 assert(css.includes(file),'missing KO CSS asset '+id);
 koHashes.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
 if(id!==11)assert(css.includes('.game[data-level="'+id+'"] #koOrbit{--orbit-duration:'),'missing unique orbit timing '+id);
}
assert.equal(koHashes.size,20,'unique knockout drawings');
assert(css.includes('.game[data-level="9"][data-cinema="ko"] #chef{width:94%;left:6%;aspect-ratio:1}'));
assert(js.includes('prewarmKnockout(level)'));
console.log('PASS: twenty distinct transparent KO portraits, theme anchors and current-rival preload; undistorted HR knockout rig');

for(const stage of ['worn','critical'])for(const kind of ['sprites','motion']){
 const name='intern-'+kind+'-'+stage+'.webp',b=fs.readFileSync(path.join(base,'assets',name));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8X');assert(b[20]&16);
 assert.equal(b.readUIntLE(24,3)+1,1536);assert.equal(b.readUIntLE(27,3)+1,1024);
 assert(css.includes('assets/'+name));assert(!html.includes('href="assets/'+name+'"'));
}
assert(css.includes('--rival-art:url(\'assets/intern-sprites-worn.webp\')'));
assert(css.includes('--intern-motion-art:url(\'assets/intern-motion-critical.webp\')'));
assert(css.includes('background-image:var(--intern-motion-art'));
assert(css.includes(']:not([data-level="11"]):not(.menu-mode)') || css.includes('):not([data-level="11"]):not(.menu-mode)'));
assert(js.includes('prewarmRivalDamage(level)'));
console.log('PASS: Intern pilot has four transparent illustrated damage atlases, base and motion routing, no face overlay or cold-boot preloads');
