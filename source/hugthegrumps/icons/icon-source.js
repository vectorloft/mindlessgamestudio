// Draws every size of the icon's picture: node icon-source.js. One grump, big shiny eyes. `icon` is the one in use; resize it for the other files here
const {chromium}=require('playwright'),fs=require('fs');
const looks={
 icon:{bg:'#F4558A',c:'#1F9BCB',z:11.6,y:612,mouth:'pout'},
 maskable:{bg:'#F4558A',c:'#1F9BCB',z:9.6,y:600,mouth:'pout'}, // smaller, because Android can trim it to a circle
 yellow:{bg:'#F4558A',c:'#FFC526',z:11.6,y:612,mouth:'pout'},purple:{bg:'#FFC526',c:'#7B5CE0',z:11.6,y:612,mouth:'pout'},happy:{bg:'#F4558A',c:'#1F9BCB',z:11.6,y:612,mouth:'smile'}};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const url=await p.evaluate(looks=>{const T=Math.PI*2,INK='#2A1B4A',out={};
 for(const k in looks){const L=looks[k],c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d',{alpha:false}),z=L.z;g.fillStyle=L.bg;g.fillRect(0,0,1024,1024);
  g.translate(512,L.y);g.scale(z,z);
  const dark=(h,k=.74)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
  const tr=q=>{g.beginPath();q.forEach(p=>g.lineTo(...p));g.closePath()},flat=(q,f)=>{tr(q);g.fillStyle=f;g.fill()};
  const card=(q,f,t=3,sh=1)=>{g.save();if(sh){g.shadowColor='rgba(42,16,60,.34)';g.shadowBlur=5*z;g.shadowOffsetY=3*z}g.translate(0,t);flat(q,dark(f));g.restore();flat(q,f)};
  const round=(x,y,a,b=a,n=22)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*T+.1)*a,y+Math.sin(i/n*T+.1)*b]);
  const line=(q,w)=>{g.beginPath();q.forEach(p=>g.lineTo(...p));g.lineWidth=w;g.strokeStyle=INK;g.lineCap=g.lineJoin='round';g.stroke()};
  for(const x of[-22,8])card([[x,32],[x+14,32],[x+14,46],[x,46]],dark(L.c,.6));
  for(const q of[-1,1])card([[q*34,-20],[q*41,-49],[q*14,-37]],dark(L.c,.85));
  card([[-36,-16],[-24,-38],[0,-44],[24,-38],[36,-16],[42,18],[34,38],[-34,38],[-42,18]],L.c);
  // eyes: almost all pupil, with two glints, looking up at you
  for(const q of[-1,1]){const x=q*15.5,y=-9;card(round(x,y,13.6,14.4),'#FFFFFF',0);flat(round(x-q*1.1,y+1,10.4,11.4),INK);flat(round(x-q*1.1-3.4,y-4,4,4.3,14),'#FFFFFF');flat(round(x-q*1.1+4.2,y+5.4,1.9,2,10),'#FFFFFF')}
  for(const q of[-1,1])flat(round(q*27.5,8.5,6,4.2,14),'#FF8FB0');
  if(L.mouth==='pout')line([[-5.5,14],[-2.5,11.2],[2.5,11.2],[5.5,14]],3.2);else line([[-6,10.5],[-2.5,13.6],[2.5,13.6],[6,10.5]],3.2);
  out[k]=c.toDataURL()}return out},looks);
for(const k in url)fs.writeFileSync(k+'.png',Buffer.from(url[k].split(',')[1],'base64'));await b.close()})()
