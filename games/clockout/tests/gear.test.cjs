const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
(async()=>{
 const live=new Set(),styles=new Map();let serial=0,canvases=0,peak=0,draws=0,fail=false;
 class Image{constructor(){this.naturalWidth=this.naturalHeight=1}set src(v){setImmediate(()=>{if(fail){fail=false;this.onerror(Error('test'));}else this.onload()})}}
 const document={createElement(){canvases++;peak=Math.max(peak,canvases);return {getContext(){return {drawImage(){draws++},getImageData(){return {data:new Uint8ClampedArray([0,200,210,255])}},putImageData(){}}},toBlob(fn){setImmediate(()=>{canvases--;fn({})})}}}};
 const URL={createObjectURL(){const u='blob:'+(++serial);live.add(u);return u},revokeObjectURL(u){assert(live.delete(u),'duplicate revoke '+u)}};
 const window={},game={dataset:{},style:{setProperty(k,v){styles.set(k,v)},removeProperty(k){styles.delete(k)}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../gear.js'),'utf8'),{window,document,Image,URL});
 const gear=window.ClockGear;
 await gear.apply(game,'gold');assert.equal(live.size,9);assert.equal(styles.size,9);assert.equal(peak,1);
 const before=draws;await gear.apply(game,'gold');assert.equal(draws,before,'same selection should not regenerate');
 const pending=gear.apply(game,'red');await new Promise(r=>setImmediate(r));const final=gear.apply(game,'emerald');await pending;await final;
 assert.equal(game.dataset.outfit,'emerald');assert.equal(live.size,9);assert.equal(styles.size,9);assert.equal(peak,1);
 await gear.apply(game,'original');assert.equal(live.size,0);assert.equal(styles.size,0);
 fail=true;await gear.apply(game,'violet');assert.equal(live.size,0);await gear.apply(game,'violet');assert.equal(live.size,9);
 await gear.apply(game,'original');assert.equal(live.size,0);
 await gear.apply(game,'gold','female-a');assert.equal(live.size,2);assert(styles.has('--fighter-gear'));assert(styles.has('--gear-uppercut-sequence'));await gear.apply(game,'gold','female-b');assert.equal(live.size,2);await gear.apply(game,'gold','classic');assert.equal(live.size,9);assert(!styles.has('--fighter-gear'));await gear.apply(game,'original','classic');assert.equal(live.size,0);
 console.log('PASS: sequential gear rendering, repeated selection, stale-job cancellation, failure retry and object URL cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
