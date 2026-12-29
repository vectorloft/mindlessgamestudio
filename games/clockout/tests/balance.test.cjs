// Seeded timing audit: these input policies are synthetic, not real player
// telemetry. No perks are equipped/used in the baseline; lessons are mastered
// except the Intern's opening coaching rounds. Use 16+ trials for a deeper run.
const assert=require('node:assert/strict'),{run}=require('./fight-harness.cjs');
const corporate=[11,12,9,13,8,14,15,16,17,10],side=[1,2,3,4,5,6,7,18,19,20],all=[...corporate,...side];
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const policies={learning:[.22,.18,140,370,350],casual:[.12,.12,110,310,320],skilled:[.035,.04,85,220,290]};
function simulate(id,seed,profile,perk=null){
 const random=rng(seed),[miss,wrong,lo,hi,tap]=policies[profile];const a=run(all,false,true,null,true);a.start(id,perk??undefined);
 let serial=-1,when=0,move='',nextPunch=0,roundOpen=-1,attempts=0,loop=0;
 while(a.probe().state==='play'&&loop++<3700){
  let p=a.probe(),now=a.now();
  if(p.phase==='wind'){
   if(p.attackSerial!==serial){serial=p.attackSerial;when=now+(p.teaching?0:Math.max(0,p.phaseEnd-now-p.timing.evade))+lo+random()*(hi-lo);move=p.attack==='hook'?'duck':p.attack==='right'?'right':p.attack==='left'?'left':random()<.5?'left':'right';if(random()<miss&&!p.teaching)move=''}
   if(move&&now>=when){let d=move==='duck'?[0,80]:move==='left'?[-80,0]:[80,0];a.gesture(...d);if(p.teaching&&a.probe().phase==='wind')when=now+350;else move=''}
  }
  if(p.phase==='open'){
   if(roundOpen!==p.round){roundOpen=p.round;nextPunch=now+90+random()*120;attempts=0}
   if(now>=nextPunch&&p.combo<3&&(attempts<5||p.teaching)){let zone=p.hitZone==='body'?'body':'head',hand=p.requiredHand==='left'?'left':p.requiredHand==='right'?'right':random()<.5?'left':'right';if(random()<wrong){if(p.hitZone!=='any'&&random()<.5)zone=zone==='head'?'body':'head';else if(p.requiredHand!=='any')hand=hand==='left'?'right':'left';else{nextPunch=now+tap;attempts++;a.step(25);continue}}const x=p.hitZone==='any'?(hand==='left'?110:280):(hand==='left'?183:227),y=zone==='body'?305:170;a.pointerEvent('pointerdown',x,y);a.pointerEvent('pointerup',x,y);nextPunch=now+tap+random()*65;attempts++}
  }
  if(perk!==null&&p.rage>=100&&(p.phase==='open'||p.phase==='idle')&&!a.el('special').disabled)a.key('w');
  a.step(32)
 }
 const p=a.probe();return {win:p.enemy===0,hp:p.hp,time:p.elapsed/1000,enemy:p.enemy,evades:p.evades,damage:p.damage,blocked:p.blocked,state:p.state};
}

const trials=Math.max(8,Number(process.env.CLOCKOUT_BALANCE_TRIALS)||8),results={};
const summarize=xs=>({wins:xs.filter(x=>x.win).length,hp:Math.round(xs.reduce((s,x)=>s+x.hp,0)/xs.length),seconds:Math.round(xs.reduce((s,x)=>s+x.time,0)/xs.length),enemy:Math.round(xs.reduce((s,x)=>s+x.enemy,0)/xs.length)});
for(const id of all){
 const row={};
 for(const profile of Object.keys(policies)){
  const runs=Array.from({length:trials},(_,i)=>simulate(id,12345+i*7027,profile));
  assert(runs.every(x=>x.state!=='play'),'benchmark must resolve fight '+id+' '+profile);
  row[profile]=summarize(runs);
 }
 results[id]=row;
 console.log('BALANCE',id,JSON.stringify(row));
 assert(row.skilled.wins>=Math.ceil(trials*.75),'skilled policy should reliably beat '+id);
}
for(const track of [corporate,side]){
 for(const id of track.slice(0,4))assert(results[id].learning.wins>=Math.ceil(trials*.65),'early fight should be approachable '+id);
 const first=results[track[0]].casual,last=results[track.at(-1)].casual;
 assert(first.hp-last.hp>=20,'final rival must be measurably harder than opener');
}
// Check the middle stretch as a cohort, not an artificial monotonic rule
// for every opponent. Chain specialists and solo-strike fighters can differ.
const averageHP=(ids,skill)=>ids.reduce((sum,id)=>sum+results[id][skill].hp,0)/ids.length;
for(const track of [corporate,side]){
 const early=track.slice(0,3),middle=track.slice(3,7);
 assert(averageHP(early,'learning')-averageHP(middle,'learning')>=20,'mid-career should challenge new players');
 assert(averageHP(early,'casual')-averageHP(middle,'casual')>=8,'mid-career should build pressure');
 assert(averageHP(middle,'skilled')-averageHP(middle,'casual')>=8,'readable counter windows reward skill');
 assert(results[track.at(-1)].casual.wins>=Math.ceil(trials*.5),'final should remain beatable without perks');
}
assert(results[14].learning.wins>=Math.ceil(trials*.5),'Scrum Master should not gate most learning players');
assert(results[18].casual.wins>=Math.ceil(trials*.65),'Double Shot should not gate casual players');
assert(results[15].casual.hp-results[14].casual.hp<=25,'Director must not be a major difficulty drop');
assert(results[19].casual.hp-results[18].casual.hp<=25,'Night Shift must not be a major difficulty drop');
for(const id of [10,20]){
 const withPower=Array.from({length:trials},(_,i)=>simulate(id,12345+i*7027,'casual',0));
 assert(withPower.every(x=>x.state!=='play'));
 console.log('BALANCE starter power',id,JSON.stringify(summarize(withPower)));
 // This is a safety floor, not an assertion that any single perk always helps.
 assert(withPower.filter(x=>x.win).length>=Math.ceil(trials*.5),'boss must be beatable with a starter perk');
}
console.log('PASS: seeded imperfect touch-input balance across all 20 rivals, skill gradient, late difficulty and starter-power boss viability');
