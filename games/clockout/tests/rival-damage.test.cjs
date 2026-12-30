const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {run}=require('./fight-harness.cjs');
const root=path.join(__dirname,'..');
const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
const states=['worn','critical'];
for(const status of states){
  for(const [kind,width,height] of [['office-manager-sprites',1536,1024],['office-manager-extra',1024,512],['hr-sprites',1254,1254],['product-manager-sprites',1536,1024],['scrum-master-sprites',1536,1024],['rival-blocks-2',1536,1024]]){
    const name=kind+'-'+status+'.webp';
    const art=fs.readFileSync(path.join(root,'assets',name));
    assert.equal(art.toString('ascii',0,4),'RIFF');
    assert.equal(art.toString('ascii',8,16),'WEBPVP8X');
    assert.equal(art[20]&0x10,0x10,'transparent sprite atlas');
    assert.equal(art.readUIntLE(24,3)+1,width);
    assert.equal(art.readUIntLE(27,3)+1,height);
    assert(css.includes("url('assets/"+name+"')"));
  }
}
assert(css.includes('--block-art:var(--manager-extra-art)'));
assert(css.includes('background-image:var(--manager-extra-art);background-size:200% 100%;background-position:100% 0%'));
assert(css.includes(':not(:is([data-level="9"],[data-level="11"],[data-level="12"],[data-level="13"],[data-level="14"]))'),'illustrated rivals must bypass the generic overlay');
// All illustrated opponents select the same gameplay health thresholds.
for(const id of [11,12,9,13,14]){
  const a=run([11,12,9,13,8],false,true,null,true,true);
  a.start(id);assert.equal(a.el('game').dataset.rivalHealth,'fresh');
  const seen=new Set();
  for(let n=0;n<20&&a.probe().enemy>0;n++){
    a.react();a.hits();a.step(300);
    const enemy=a.probe().enemy;
    if(enemy>0){const expected=enemy<=25?'critical':enemy<=60?'worn':'fresh';assert.equal(a.el('game').dataset.rivalHealth,expected);seen.add(expected)}
  }
  assert(seen.has('worn')&&seen.has('critical'),'both illustrated states appeared for '+id);
  a.step(1200);a.el('retry').onclick();
  assert.equal(a.el('game').dataset.rivalHealth,'fresh','retry must reset art');
}
console.log('PASS: illustrated damage atlas dimensions, transparent sprites, block/guard routing and fresh/worn/critical fight transitions');
