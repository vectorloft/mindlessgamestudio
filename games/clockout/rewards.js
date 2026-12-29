/* Daily challenges and wardrobe. Separate from career progression. */
(()=>{
'use strict';
const KEY='clock-out-rewards-v1',DAY=86400000;
const RIVALS=[11,1,12,2,9,3,13,4,8,5,14,6,15,7,18,16,19,17,20,10];
const GOALS=[
 {name:'CLOCK IN',desc:'Knock out the rival before the bell.',test:m=>m.win},
 {name:'CLEAN SHIFT',desc:'Win while taking 25 damage or less.',test:m=>m.win&&m.damage<=25},
 {name:'THREE STRIKES',desc:'Win and land a 3-hit counter combo.',test:m=>m.win&&m.combo>=3},
 {name:'FLAWLESS WORK',desc:'Win without taking any damage.',test:m=>m.win&&m.damage===0}
];
const OUTFITS=[
 {id:'original',name:'OFF THE CLOCK',color:'#42e6ef',desc:'Original cyan gear',goal:0,progress:()=>1},
 {id:'gold',name:'GOLD STANDARD',color:'#ffc454',desc:'Earn a perfect career fight',goal:1,progress:x=>x.perfects},
 {id:'violet',name:'NIGHT OWL',color:'#b38aff',desc:'Complete 3 daily challenges',goal:3,progress:x=>x.daily},
 {id:'red',name:'RED LINE',color:'#f65c6e',desc:'Perfect 5 different career rivals',goal:5,progress:x=>x.distinct},
 {id:'silver',name:'EXECUTIVE EDITION',color:'#e4e9ef',desc:'Defeat the CEO',goal:1,progress:x=>x.ceo?1:0},
 {id:'midnight',name:'OFFICE LEGEND',color:'#6d8eff',desc:'Defeat all 20 career and Side Hustle rivals',goal:20,progress:x=>x.clears},
 {id:'emerald',name:'OVERTIME GREEN',color:'#75ed8e',desc:'Win 5 consecutive Overtime bouts',goal:5,progress:x=>x.overtime}
];
let state={days:{},dailyBests:{},outfit:'original'};
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');if(raw?.days&&typeof raw.days==='object')for(const [k,v] of Object.entries(raw.days)){if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&v===true)state.days[k]=true}if(raw?.dailyBests&&typeof raw.dailyBests==='object')for(const [k,v] of Object.entries(raw.dailyBests)){if(state.days[k]&&Number.isFinite(v)&&v>0)state.dailyBests[k]=Math.min(86400000,Math.floor(v))}if(OUTFITS.some(o=>o.id===raw?.outfit))state.outfit=raw.outfit}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const key=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNumber=k=>Math.floor(Date.parse(k+'T00:00:00Z')/DAY);
const mod=(n,b)=>((n%b)+b)%b;
function daily(d=new Date()){const date=key(d),n=dayNumber(date),index=mod(n+Math.floor(n/RIVALS.length),GOALS.length),goal=GOALS[index],rival=RIVALS[mod(n,RIVALS.length)];return {date,rival,name:goal.name,desc:goal.desc,goal:index,done:!!state.days[date],bestMs:state.dailyBests[date]||null}}
function finish(challenge,m){const met=!!GOALS[challenge.goal]?.test(m),fresh=met&&!state.days[challenge.date],elapsed=Number.isFinite(m.elapsed)&&m.elapsed>0?Math.floor(m.elapsed):null,prior=state.dailyBests[challenge.date],improved=met&&elapsed!==null&&(!prior||elapsed<prior);if(fresh)state.days[challenge.date]=true;if(improved)state.dailyBests[challenge.date]=elapsed;if(fresh||improved)persist();return {met,fresh,improved,bestMs:state.dailyBests[challenge.date]||null}}
function stats(d=new Date()){const today=dayNumber(key(d)),dates=Object.keys(state.days),set=new Set(dates.map(dayNumber));let cursor=set.has(today)?today:today-1,streak=0;while(set.has(cursor--))streak++;let bestStreak=0,run=0,last=-Infinity;for(const day of [...set].sort((a,b)=>a-b)){run=day===last+1?run+1:1;bestStreak=Math.max(bestStreak,run);last=day}return {total:dates.length,streak,bestStreak}}
function wardrobe(cleared,records){const t=records.totals(),x={perfects:t.perfects,distinct:Array.from({length:20},(_,i)=>records.get(i+1)).filter(r=>r.perfects>0).length,daily:stats().total,ceo:cleared.has(10),clears:RIVALS.filter(id=>cleared.has(id)).length,overtime:window.ClockOvertime?.best?.().streak||0};return OUTFITS.map(o=>({...o,count:o.progress(x),unlocked:o.progress(x)>=o.goal,selected:o.id===state.outfit}))}
function equip(id,cleared,records){if(!wardrobe(cleared,records).some(o=>o.id===id&&o.unlocked))return false;state.outfit=id;persist();return true}
function selected(cleared,records){return wardrobe(cleared,records).find(o=>o.selected&&o.unlocked)?.id||'original'}
window.ClockRewards={daily,finish,stats,wardrobe,equip,selected,OUTFITS};
})();
