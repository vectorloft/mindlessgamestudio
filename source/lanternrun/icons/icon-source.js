// Draws the icon: node icon-source.js, from this folder. Kat on the red roofs, with a star and a lit lantern (no see-through pixels, because Apple refuses them)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync(__dirname+'/../game/art.js','utf8')});
const out=await p.evaluate(()=>{const IM=makeArt(7),o={},TAU=Math.PI*2;for(const[name,size,z]of[['icon-1024',1024,1],['icon-512',512,1],['icon-192',192,1],['apple-touch-icon',180,1],['icon-maskable-512',512,.8]]){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{alpha:false}),u=size/200;g.scale(u,u);g.imageSmoothingQuality='high';
  const R=makeArt.roof(4,390,310,'#A02F38',5);g.drawImage(R,16*4,0,250*4,250*4,-8,-8,216,216);const V=g.createRadialGradient(100,90,50,100,100,150);V.addColorStop(0,'rgba(18,4,26,0)');V.addColorStop(1,'rgba(18,4,26,.75)');g.fillStyle=V;g.fillRect(0,0,200,200);
  g.translate(100,100);g.scale(z,z);const s=(k,x,y,q,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.drawImage(IM[k],-90*q,-90*q,180*q,180*q);g.restore()};
  s('glow',64,-58,1.6);s('on',66,-58,.5,.08);s('classic',-62,48,.52,.3);
  g.translate(-10,52);g.rotate(-.05);s('bodyA',0,0,1.4);s('scarf',0,0,1.4);s('head',0,0,1.4);for(const e of[-1,1]){const X=e*27,Y=-46;g.fillStyle='#FFD257';g.beginPath();g.moveTo(X-e*17,Y+9);g.quadraticCurveTo(X-e*4,Y-9,X+e*18,Y-10);g.quadraticCurveTo(X+e*11,Y+12,X-e*17,Y+9);g.fill();g.fillStyle='#2A1206';g.beginPath();g.ellipse(X+e*1,Y,3.4,7.5,e*.25,0,TAU);g.fill()}o[name]=c.toDataURL()}return o});
for(const k in out)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close()})()
