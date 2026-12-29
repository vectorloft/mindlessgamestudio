(()=>{
'use strict';
const paths=['chef-sear-sprites.webp','player-worn-sprites.webp','player-critical-sprites.webp','player-left-punches.webp','player-motion-fresh.webp','player-motion-worn.webp','player-motion-critical.webp','player-target-punches.webp','uppercut-classic.webp'];
const fighterPaths={'female-a':'fighter-female-a.webp','female-b':'fighter-female-b.webp','male-b':'fighter-male-b.webp'};
const fighterUppercutPaths={'female-a':'uppercut-female-a.webp','female-b':'uppercut-female-b.webp','male-b':'uppercut-male-b.webp'};
const palette={gold:42,violet:266,red:351,silver:205,emerald:139,midnight:225};
function render(src,gear){
 return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{try{
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const frame=ctx.getImageData(0,0,c.width,c.height),d=frame.data;
  // Recolor only the cyan glove/trim range; preserve skin, hair, black fabric and injury marks.
  for(let i=0;i<d.length;i+=4){if(d[i+3]<10)continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;if(delta<.105||max<.13)continue;
    let h=max===r?60*((g-b)/delta%6):max===g?60*((b-r)/delta+2):60*((r-g)/delta+4);h=(h+360)%360;if(h<157||h>205||g-r<.055||b-r<.055)continue;
    const s=delta/max,nh=(palette[gear]+(h-181)*.42+360)%360,ns=gear==='silver'?s*.13:s,cc=max*ns,x=cc*(1-Math.abs(nh/60%2-1)),m=max-cc;
    const rgb=nh<60?[cc,x,0]:nh<120?[x,cc,0]:nh<180?[0,cc,x]:nh<240?[0,x,cc]:nh<300?[x,0,cc]:[cc,0,x];
    for(let j=0;j<3;j++)d[i+j]=Math.round((rgb[j]+m)*255);
  }
  ctx.putImageData(frame,0,0);c.toBlob(blob=>{c.width=c.height=0;blob?resolve(URL.createObjectURL(blob)):reject(Error('palette render failed'))},'image/png');
 }catch(e){reject(e)}};img.onerror=reject;img.src='assets/'+src});
}
const props=['--gear-fresh','--gear-worn','--gear-critical','--gear-left-punch','--gear-motion-fresh','--gear-motion-worn','--gear-motion-critical','--gear-target-punch','--gear-uppercut-sequence'];
let token=0,selected=null,selectedFighter=null,owner=null,activeUrls=[],job=Promise.resolve();
const release=urls=>urls.forEach(url=>URL.revokeObjectURL(url));
// Only hold the selected color's textures. Render one sheet at a time to
// avoid nine simultaneous full-size canvases, and discard superseded jobs.
function apply(game,gear,fighter='classic'){
 if(owner===game&&selected===gear&&selectedFighter===fighter)return job;
 const seq=++token;selected=gear;selectedFighter=fighter;owner=game;game.dataset.outfit=gear;
 for(const p of [...props,'--fighter-gear'])game.style.removeProperty(p);
 release(activeUrls);activeUrls=[];
 job=job.then(async()=>{
  if(seq!==token||!palette[gear])return;
  const urls=[];
  try{
   const list=fighterPaths[fighter]?[fighterPaths[fighter],fighterUppercutPaths[fighter]]:paths,keys=fighterPaths[fighter]?['--fighter-gear','--gear-uppercut-sequence']:props;
   for(const path of list){urls.push(await render(path,gear));if(seq!==token){release(urls);return}}
   activeUrls=urls;keys.forEach((p,i)=>game.style.setProperty(p,'url("'+urls[i]+'")'));
  }catch{release(urls);if(seq===token){activeUrls=[];selected=null}}
 });
 return job;
}
window.ClockGear={apply};
})();
