const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../overtime.js'),'utf8'),storage={};
function load(){let ctx={window:{},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}};vm.runInNewContext(source,ctx);return ctx.window.ClockOvertime}
let o=load();assert.equal(o.create(new Set([11,12])),null);const cleared=new Set([11,12,9,3]);const r=o.create(cleared);
assert.equal(o.current(r),11);assert.equal(o.speed(r),1);assert.equal(o.damage(r),1);
let first=o.win(r,63,30000,37);assert.equal(first.recovery,15);assert.equal(r.hp,78);assert.equal(first.earned,1300);assert.equal(o.current(r),12);
o.win(r,91,60000,0);assert.equal(r.hp,100);assert.equal(r.perfects,1);assert.equal(r.wins,2);
o.win(r,91,10000,0);o.win(r,50,0,50);assert.equal(o.current(r),11);assert.equal(o.lap(r),2);assert(o.speed(r)<1);assert(o.damage(r)>1);
const best=o.best();assert.equal(best.streak,4);assert(best.score>4000);o.end(r);assert.equal(o.win(r,100,60000,0),null);assert(o.isBest(r));
o=load();assert.equal(o.best().score,best.score);assert.equal(o.best().streak,best.streak);const next=o.create(cleared);assert.equal(next.hp,100);assert.equal(next.score,0);assert.equal(o.best().runs,2);assert.equal(o.isBest(next),false);
console.log('PASS: unlock, ordered cleared pool, health recovery, score, harder laps, end, persistence and fresh runs');
