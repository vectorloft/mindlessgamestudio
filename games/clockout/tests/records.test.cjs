const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../records.js'),'utf8'),storage={};
function load(){const ctx={window:{},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}};vm.runInNewContext(source,ctx);return ctx.window.ClockRecords}
let r=load();const fight={win:true,elapsed:26000,damage:0,counters:9,blocked:0,combo:3};
assert.equal(r.record(1,fight).rank,'S');assert.equal(r.get(1).perfects,1);
assert.equal(r.record(1,{...fight,elapsed:31000,damage:50}).rank,'B');assert.equal(r.get(1).bestMs,26000);assert.equal(r.get(1).bestGrade,'S');
const better=r.record(1,{...fight,elapsed:20000,damage:20,combo:5});assert.equal(better.rank,'A');assert.equal(better.fastest,true);assert.equal(better.longest,true);assert.equal(better.perfect,false);
r.record(1,{...fight,win:false,damage:100,combo:2});assert.equal(r.get(1).wins,3);assert.equal(r.get(1).losses,1);assert.equal(r.get(1).bestGrade,'S');assert.equal(r.get(1).bestMs,20000);
r=load();assert.equal(r.get(1).wins,3);assert.equal(r.get(1).bestCombo,5);assert.equal(r.get(1).perfects,1);
assert.equal(r.time(65001),'1:05.0');assert.equal(r.time(null),'—');
assert.equal(r.grade({...fight,damage:0,blocked:4}), 'A'); assert.equal(r.grade({...fight,damage:70}), 'C');
assert(r.awards(new Set([1,2])).find(a=>a.name==='OVERACHIEVER').earned);
assert(!r.awards(new Set([1,2])).find(a=>a.name==='CLOCKED OUT').earned);
assert(r.awards(new Set(Array.from({length:20},(_,i)=>i+1))).find(a=>a.name==='CLOCKED OUT').earned);
console.log('PASS: career rank boundaries, loss handling, best time retention, reload, awards and time formatting');
