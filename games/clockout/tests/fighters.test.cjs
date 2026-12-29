const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{run}=require('./fight-harness.cjs');
const all=Array.from({length:20},(_,i)=>i+1);
for(const id of ['classic','female-a','female-b','male-b']){
 const a=run(all,false,true,null,true,false,id);
 assert.equal(a.el('game').dataset.playerType,id);
 a.el('pressStart').onclick();a.el('fighterHome').onclick();
 for(const name of ['THE ORIGINAL','THE STRIKER','THE CHALLENGER','THE CONTENDER'])assert(a.el('overlay').innerHTML.includes(name));
 a.el('fighter-'+id).onclick();assert.equal(a.storage['clock-out-player-v1'],id);
 a.el('fighterDone').onclick();a.el('wardrobeHome').onclick();assert(a.el('overlay').innerHTML.includes('CHOOSE FIGHTER'));a.el('wardrobeFighter').onclick();assert(a.el('overlay').innerHTML.includes('CHOOSE <span>FIGHTER'));
 a.el('fighterDone').onclick();a.el('rewardBack').onclick();a.start(13);a.win();assert.equal(a.probe().hp,100);assert.equal(a.el('game').dataset.playerType,id);
 if(id!=='classic'){const data=fs.readFileSync(path.join(__dirname,'../assets/fighter-'+id+'.webp'));assert.equal(data.toString('ascii',8,12),'WEBP');assert.equal(data.toString('ascii',12,16),'VP8X');assert(data[20]&16);assert.equal(data.readUIntLE(24,3)+1,1260);assert.equal(data.readUIntLE(27,3)+1,1260);}
}
const invalid=run([],false,true,null,true,false,'invalid');assert.equal(invalid.el('game').dataset.playerType,'classic');
console.log('PASS: four playable fighter selections, saved avatar, locker navigation and same fight balance');
for(const id of all){
 const a=run(all,false,true,null,true);a.start(id);assert.equal(a.el('game').dataset.rivalHealth,'fresh');
 let worn=false,critical=false;
 for(let i=0;i<25&&a.probe().enemy>0;i++){a.react();a.hits();a.step(180);const s=a.el('game').dataset.rivalHealth;worn ||= s==='worn';critical ||= s==='critical';}
 assert(worn,'no beaten stage on '+id);assert(critical,'no critical stage on '+id);
 a.start(id);assert.equal(a.el('game').dataset.rivalHealth,'fresh');
}
console.log('PASS: all 20 rivals progress through fresh, beaten and critical, then reset on replay');
