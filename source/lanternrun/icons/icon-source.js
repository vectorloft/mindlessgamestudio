// Draws the icon: node icon-source.js, from this folder. The cat with its star and a lit lantern (no see-through pixels, because Apple refuses them)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync(__dirname+'/../game/art.js','utf8')});
const out=await p.evaluate(()=>{const IM=makeArt(7),o={},TAU=Math.PI*2;for(const[name,size,z]of[['icon-1024',1024,1],['icon-512',512,1],['icon-192',192,1],['apple-touch-icon',180,1],['icon-maskable-512',512,.8]]){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{alpha:false}),u=size/200;g.scale(u,u);g.imageSmoothingQuality='high';
  g.fillStyle='#7B52D9';g.fillRect(0,0,200,200);g.fillStyle='#6A45C2';for(let y=8,n=0;y<200;y+=27,n++)for(let x=-14+(n%2)*14;x<210;x+=28){g.beginPath();g.moveTo(x,y);g.lineTo(x+26,y);g.lineTo(x+22,y+7);g.lineTo(x+13,y+11);g.lineTo(x+4,y+7);g.fill()}
  g.translate(100,100);g.scale(z,z);const s=(k,x,y,q,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.drawImage(IM[k],-90*q,-90*q,180*q,180*q);g.restore()};
  s('glow',52,-48,1.7);s('on',52,-48,.62);s('classic',-50,-56,.6,.25);
  g.translate(0,40);g.rotate(-.06);for(let i=5;i>=0;i--)s('tail',Math.sin(i*.8)*8,44+i*11,1.05);s('paw',-26,46,1.1);s('paw',26,46,1.1);s('body',0,16,1.05);s('ribbon',-46,14,.95,1.1);s('ribbon',-42,26,.8,.6);s('head',0,-18,1.25);o[name]=c.toDataURL()}return o});
for(const k in out)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close()})()
