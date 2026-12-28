// Draws the icon: node icon-source.js, from this folder. The clownfish laughing in its bubble
const {chromium}=require('playwright'),fs=require('fs'),art=fs.readFileSync(__dirname+'/../game/art.js','utf8');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<body></body>');await p.addScriptTag({content:art});
const out=await p.evaluate(()=>{const o={};for(const[name,size,z]of[['icon-1024',1024,1],['icon-512',512,1],['icon-192',192,1],['apple-touch-icon',180,1],['icon-maskable-512',512,.82]]){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{alpha:false}),u=size/200,IM=makeArt(size/200*z*1.05);g.scale(u,u);
  g.fillStyle='#2FA9D9';g.fillRect(0,0,200,200);poly(g,[[0,0],[200,0],[200,62],[0,78]],'#49BDE6');paperQ=u;lit(g,[[-9,214],[-9,172],[60,163],[140,170],[209,160],[209,214]],'#F6D79A',4);
  const put=(n,x=0,y=0,r=0,sx=1)=>{const c=IM[n];g.save();g.translate(x,y);g.rotate(r);g.scale(sx,1);g.drawImage(c,-c.w/2,-c.h/2,c.w,c.h);g.restore()};
  g.translate(100,97);g.scale(z,z);g.save();g.rotate(-.12);g.scale(1.05,1.05);g.translate(8,4);put('clownTail',-46,0,0,.8);put('clown_happy');put('clownFin',-8,20,.1);g.restore();g.scale(.84,.84);g.drawImage(IM.bubble,-110,-110,220,220);o[name]=c.toDataURL()}return o});
for(const k in out)fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close()})()
