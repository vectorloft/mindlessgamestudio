/* Overtime: survival progression and a separate local high-score ledger. */
(()=>{
'use strict';
const KEY='clock-out-overtime-v1',REQUIRED=[11,12,9],ORDER=[11,1,12,2,9,3,13,4,8,5,14,6,15,7,18,16,19,17,20,10],RECOVERY=15;
const whole=v=>Number.isFinite(v)?Math.max(0,Math.min(1e9,Math.floor(v))):0;
let best={streak:0,score:0,runs:0};
try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');best={streak:whole(x?.streak),score:whole(x?.score),runs:whole(x?.runs)}}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}};
const unlocked=cleared=>REQUIRED.every(n=>cleared.has(n));
const pool=cleared=>ORDER.filter(n=>cleared.has(n));
function create(cleared){
 if(!unlocked(cleared))return null;
 const run={pool:pool(cleared),wins:0,score:0,hp:100,perfects:0,ended:false,startBest:{...best}};
 best.runs++;persist();return run;
}
const current=r=>r.pool[r.wins%r.pool.length];
const lap=r=>Math.floor(r.wins/r.pool.length)+1;
const speed=r=>Math.max(.68,1-(lap(r)-1)*.08);
const damage=r=>Math.min(1.6,1+(lap(r)-1)*.12);
function win(r,hp,remaining,damageTaken){
 if(!r||r.ended)return null;
 const recovery=Math.min(RECOVERY,Math.max(0,100-whole(hp))),perfect=damageTaken===0;
 const earned=1000+(perfect?250:0)+Math.min(600,whole(remaining/1000)*10);
 r.wins++;r.hp=Math.min(100,whole(hp)+recovery);r.score+=earned;if(perfect)r.perfects++;
 best.streak=Math.max(best.streak,r.wins);best.score=Math.max(best.score,r.score);persist();
 return {earned,recovery,perfect,next:current(r),lap:lap(r)};
}
function end(r){if(r)r.ended=true}
function isBest(r){return r.score>r.startBest.score||r.wins>r.startBest.streak}
window.ClockOvertime={unlocked,pool,create,current,lap,speed,damage,win,end,isBest,best:()=>({...best}),required:REQUIRED,recovery:RECOVERY};
})();
