// Draws the icon: node icon-source.js, from this folder. Blub, the smiling bubble (no see-through pixels, because Apple refuses them)
const {chromium}=require('playwright'),fs=require('fs'),read=f=>fs.readFileSync(__dirname+'/../game/'+f,'utf8');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<body></body>');await p.addScriptTag({content:read('art.js')+read('logo.js')});
const out=await p.evaluate(()=>{const o={};for(const[name,size,z]of[['icon-1024',1024,1],['icon-512',512,1],['icon-192',192,1],['apple-touch-icon',180,1],['icon-maskable-512',512,.8]]){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{alpha:false}),u=size/200;g.scale(u,u);paperQ=u;
  g.fillStyle='#2FA9D9';g.fillRect(0,0,200,200);poly(g,[[0,0],[200,0],[200,66],[0,84]],'#4CC1EA');
  g.translate(100,100);g.scale(z,z);g.translate(-100,-100);at(g,100,101,1,-.06,()=>{blubBody(g,0,0,80);blubFace(g,2,-2,.8,'open')});
  g.strokeStyle='#F4FDFF';for(const[x,y,r]of[[178,31,9],[22,172,7]]){g.lineWidth=r*.3;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}o[name]=c.toDataURL()}
  for(const n of[1,2,3]){const c=document.createElement('canvas');c.width=c.height=220*n;const g=c.getContext('2d');g.scale(n,n);paperQ=n;at(g,110,108,1,-.06,()=>{blubBody(g,0,0,92);blubFace(g,2,-2,.92,'open')});o['splash-'+n]=c.toDataURL()}return o}); // Blub on the app's launch screen
for(const k in out)fs.writeFileSync(__dirname+(k[0]==='s'?'/../ios/App/App/Assets.xcassets/Splash.imageset/':'/')+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close()})()
