const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const storage={},context={window:{},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}};
const load=()=>{for(const f of ['records','rewards'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../'+f+'.js'),'utf8'),context);return [context.window.ClockRewards,context.window.ClockRecords]};
let [r,records]=load();const cleared=new Set(),d=new Date(2026,11,27,12),match={win:true,damage:0,combo:3,elapsed:30000,counters:9,blocked:0};
const first=r.daily(d);assert(!first.done);assert(!r.finish(first,{...match,win:false}).met);assert(r.finish(first,match).fresh);assert(!r.finish(first,match).fresh);
for(let i=1;i<=2;i++){const day=new Date(2026,11,27+i,12),daily=r.daily(day);assert.notEqual(daily.rival,first.rival);assert(r.finish(daily,match).fresh)}
assert.equal(r.stats(new Date(2026,11,29,12)).streak,3);assert.equal(r.stats(new Date(2026,11,31,12)).streak,0);
assert(r.wardrobe(cleared,records).find(o=>o.id==='violet').unlocked);assert(!r.equip('gold',cleared,records));assert(r.equip('violet',cleared,records));
for(let i=1;i<=5;i++)records.record(i,match);
assert(r.wardrobe(cleared,records).find(o=>o.id==='red').unlocked);assert(r.equip('gold',cleared,records));
[r,records]=load();assert.equal(r.stats().total,3);assert.equal(r.selected(cleared,records),'gold');assert(!r.wardrobe(cleared,records).find(o=>o.id==='silver').unlocked);cleared.add(10);assert(r.equip('silver',cleared,records));
assert(records.awards(cleared).find(a=>a.name==='FLAWLESS FIVE').earned);
console.log('PASS: rotating daily objectives, one reward per day, streak breaks, saved colors, perfect and CEO unlocks');
