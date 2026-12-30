const assert=require('node:assert/strict'),{run}=require('./fight-harness.cjs');
const first=run([],false,true,null,true);first.start(11);assert.deepEqual(first.musicRanks,[0]);first.win();assert(first.musicHealth.some(h=>h<=60&&h>25));assert(first.musicHealth.some(h=>h<=25&&h>0));assert(!first.musicHealth.includes(0));first.el('retry').onclick();assert.deepEqual(first.musicRanks,[0,0]);assert.equal(first.musicHealth.at(-1),100);
const all=Array.from({length:20},(_,i)=>i+1);
const boss=run(all,false,true,null,true);boss.start(10);assert.deepEqual(boss.musicRanks,[9]);boss.el('pause').onclick();boss.el('resume').onclick();assert.deepEqual(boss.musicRanks,[9],'resuming must not reset the soundtrack');
console.log('PASS: actual combat HUD feeds opponent health and circuit rank to soundtrack, retries reset and resume preserves stage');
