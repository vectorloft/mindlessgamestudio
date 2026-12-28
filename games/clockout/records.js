/* Local, versioned career records. Progression saves remain independent. */
(()=>{
'use strict';
const KEY='clock-out-records-v1',order=['C','B','A','S'];
const num=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const blank=()=>({wins:0,losses:0,perfects:0,bestMs:null,bestGrade:null,bestCombo:0});
let rows={};
try{
 const raw=JSON.parse(localStorage.getItem(KEY)||'{}');
 for(let i=1;i<=20;i++){
  const x=raw?.[i];if(!x||typeof x!=='object')continue;
  const wins=num(x.wins),losses=num(x.losses);
  rows[i]={wins,losses,perfects:Math.min(wins,num(x.perfects)),bestMs:wins&&Number.isFinite(x.bestMs)&&x.bestMs>0?num(x.bestMs):null,bestGrade:wins&&order.includes(x.bestGrade)?x.bestGrade:null,bestCombo:num(x.bestCombo,5)};
 }
}catch{}
function get(id){return {...(rows[id]||blank())}}
function grade(m){
 if(!m.win)return null;
 const accuracy=m.counters+m.blocked?m.counters/(m.counters+m.blocked):1;
 if(m.damage===0&&accuracy>=.8)return 'S';
 if(m.damage<=25&&accuracy>=.65)return 'A';
 if(m.damage<=60)return 'B';
 return 'C';
}
function record(id,match){
 if(!Number.isInteger(id)||id<1||id>20)return null;
 const m={win:!!match.win,elapsed:Math.max(1,num(match.elapsed)),damage:num(match.damage),counters:num(match.counters),blocked:num(match.blocked),combo:num(match.combo,5)};
 const before=get(id),x={...before},rank=grade(m),perfect=m.win&&m.damage===0;
 const fastest=m.win&&(x.bestMs===null||m.elapsed<x.bestMs),improved=m.win&&order.indexOf(rank)>order.indexOf(x.bestGrade),longest=m.combo>x.bestCombo;
 m.win?x.wins++:x.losses++;if(perfect)x.perfects++;if(fastest)x.bestMs=m.elapsed;if(improved)x.bestGrade=rank;if(longest)x.bestCombo=m.combo;rows[id]=x;
 try{localStorage.setItem(KEY,JSON.stringify(rows))}catch{}
 return {...m,rank,perfect,fastest,improved,longest};
}
function totals(){
 const all=Object.values(rows);
 return {wins:all.reduce((a,r)=>a+r.wins,0),losses:all.reduce((a,r)=>a+r.losses,0),perfects:all.reduce((a,r)=>a+r.perfects,0),sRanks:all.filter(r=>r.bestGrade==='S').length,combo:Math.max(0,...all.map(r=>r.bestCombo)),bestMs:Math.min(Infinity,...all.map(r=>r.bestMs??Infinity))};
}
function awards(cleared){
 const t=totals();return [
  {name:'PROBATION PASSED',desc:'Clear your first rival',count:cleared.size,goal:1},
  {name:'EMPLOYEE OF THE MONTH',desc:'Win 10 recorded fights',count:t.wins,goal:10},
  {name:'PERFECT SHIFT',desc:'Win without taking a hit',count:t.perfects,goal:1},
  {name:'FLAWLESS FIVE',desc:'Perfect 5 different career rivals',count:Object.values(rows).filter(r=>r.perfects>0).length,goal:5},
  {name:'NO SWEAT',desc:'Win 10 perfect career fights',count:t.perfects,goal:10},
  {name:'TOP PERFORMER',desc:'Earn S rank against 5 different rivals',count:t.sRanks,goal:5},
  {name:'OVERACHIEVER',desc:'Land a 5-hit counter combo',count:t.combo,goal:5},
  {name:'CLOCKED OUT',desc:'Defeat all 20 rivals',count:cleared.size,goal:20}
 ].map(a=>({...a,earned:a.count>=a.goal}));
}
function time(ms){if(!Number.isFinite(ms)||ms<=0)return '—';const seconds=Math.floor(ms/1000),tenths=Math.floor(ms%1000/100);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+'.'+tenths}
window.ClockRecords={get,record,totals,awards,time,grade};
})();
