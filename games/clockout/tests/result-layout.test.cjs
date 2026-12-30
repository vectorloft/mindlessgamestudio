const assert=require('node:assert/strict');
const {run}=require('./fight-harness.cjs');

function sections(a){
  const html=a.el('overlay').innerHTML;
  const match=html.match(/^<div class="result-summary"><div class="result-summary-body">([\s\S]*)<\/div><\/div><div class="result-actions">([\s\S]*)<\/div>$/);
  assert(match,'results must separate summary and bottom actions');
  assert(match[1].includes('result-stats'));
  assert(!match[1].includes('id="retry"'));
  assert(!match[2].includes('result-stats'));
  assert(match[2].includes('id="resultMenu"'));
  return {summary:match[1],actions:match[2]};
}

const loss=run([11,12,9,13,8,14,15,16,17,10]);
loss.start(10);loss.step(65000);
const lost=sections(loss);
assert(lost.summary.includes('BACK TO WORK!'));
assert(lost.actions.includes('TRY AGAIN'));
loss.el('retry').onclick();
assert(!loss.el('overlay').classList.contains('result-screen'));
loss.step(65000);sections(loss);
loss.el('resultMenu').onclick();
assert(loss.el('overlay').classList.contains('fight-select'));
assert(!loss.el('overlay').classList.contains('result-screen'));

const victory=run([],false,true);
victory.start(11);victory.win();
const won=sections(victory);
assert(won.summary.includes('NEW ABILITY UNLOCKED'));
assert(won.summary.includes('GEAR UNLOCKED'));
assert(won.actions.includes('NEXT FLOOR'));
assert(won.actions.includes('REPLAY FIGHT'));
victory.el('resultEquip').onclick();
victory.el('loadBack').onclick();
sections(victory);
victory.el('next').onclick();
assert(!victory.el('overlay').classList.contains('result-screen'));
console.log('PASS: win/loss action grouping, reward navigation, retry, fight select and next fight');
