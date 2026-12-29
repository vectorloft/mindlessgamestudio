const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const storage={},context={window:{},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}};
const load=()=>{for(const f of ['records','rewards'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../'+f+'.js'),'utf8'),context);return [context.window.ClockRewards,context.window.ClockRecords]};
let [r,records]=load();const cleared=new Set(),d=new Date(2026,11,27,12),match={win:true,damage:0,combo:3,elapsed:30000,counters:9,blocked:0};
const first=r.daily(d);assert(!first.done);assert(!r.finish(first,{...match,win:false}).met);assert(r.finish(first,match).fresh);assert(!r.finish(first,match).fresh);assert(r.finish(first,{...match,elapsed:25000}).improved);assert(!r.finish(first,{...match,elapsed:26000}).improved);assert(!r.finish(first,{...match,win:false,elapsed:15000}).improved);assert.equal(r.daily(d).bestMs,25000);
for(let i=1;i<=2;i++){const day=new Date(2026,11,27+i,12),daily=r.daily(day);assert.notEqual(daily.rival,first.rival);assert(r.finish(daily,match).fresh)}
assert.equal(r.stats(new Date(2026,11,29,12)).streak,3);assert.equal(r.stats(new Date(2026,11,31,12)).streak,0);assert.equal(r.stats().bestStreak,3);
assert(r.wardrobe(cleared,records).find(o=>o.id==='violet').unlocked);assert(!r.equip('gold',cleared,records));assert(r.equip('violet',cleared,records));
for(let i=1;i<=5;i++)records.record(i,match);
assert(r.wardrobe(cleared,records).find(o=>o.id==='red').unlocked);assert(r.equip('gold',cleared,records));
[r,records]=load();assert.equal(r.stats().total,3);assert.equal(r.daily(d).bestMs,25000);assert.equal(r.selected(cleared,records),'gold');assert(!r.wardrobe(cleared,records).find(o=>o.id==='silver').unlocked);cleared.add(10);assert(r.equip('silver',cleared,records));
assert(records.awards(cleared).find(a=>a.name==='FLAWLESS FIVE').earned);
console.log('PASS: rotating daily objectives, one reward per day, streak breaks, saved colors, perfect and CEO unlocks');

const rotation=Array.from({length:20},(_,i)=>r.daily(new Date(2026,11,1+i,12)));assert.equal(new Set(rotation.map(x=>x.rival)).size,20);assert.notEqual(rotation[0].goal,r.daily(new Date(2026,11,21,12)).goal);
context.window.ClockOvertime={best:()=>({streak:4})};assert(!r.wardrobe(cleared,records).find(o=>o.id==='emerald').unlocked);
context.window.ClockOvertime={best:()=>({streak:5})};assert(r.equip('emerald',cleared,records));[r,records]=load();assert.equal(r.selected(cleared,records),'emerald');
storage['clock-out-rewards-v1']=JSON.stringify({days:{'2026-12-27':true},outfit:'original'});[r,records]=load();assert(r.daily(d).done);assert.equal(r.daily(d).bestMs,null);
console.log('PASS: 20-rival rotation, replay times, best streak, Overtime outfit and legacy saves');
