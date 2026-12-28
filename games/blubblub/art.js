/* The paper sea. Every creature is cut from a few pieces, so tails can wag and arms can wave.
   makeArt(q) draws each piece once at sharpness q and hands back the pictures. Creatures face right. */
const INK='#2A1B4A',RED='#EE2D55',YEL='#FFC526',WHITE='#FFFFFF',ORANGE='#F56A2A',TAU=Math.PI*2;
const shadeCol=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function path(g,polys){g.beginPath();for(const p of polys){p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}}
const poly=(g,p,col)=>{path(g,[p]);g.fillStyle=col;g.fill()};
const round=(x,y,rx,ry=rx,n=26,o=.12)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*TAU/n+o)*rx,y+Math.sin(i*TAU/n+o)*ry]);
const starShape=(x,y,R,tilt=0)=>Array.from({length:10},(_,j)=>{const a=-Math.PI/2+j*TAU/10+tilt,r=j%2?R*.45:R;return[x+Math.cos(a)*r,y+Math.sin(a)*r]});
let paperQ=1; // how many pixels a unit is right now, so shadows come out the same size everywhere
const lit=(g,p,col,t=5)=>{g.save();g.shadowColor='rgba(11,31,46,.34)';g.shadowBlur=7*paperQ;g.shadowOffsetX=1.5*paperQ;g.shadowOffsetY=4*paperQ;g.translate(0,t);poly(g,p,shadeCol(col,.76));g.restore();poly(g,p,col)};
const curve=(g,x,y,w,h,col,t)=>{g.strokeStyle=col;g.lineWidth=t;g.lineCap='round';g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+h,x+w,y);g.stroke()};
const at=(g,x,y,s,r,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore()};

/* mood: open (looking about), blink, happy (laughing) */
function face(g,x,y,gap,r,mood,w=9,rosy=true){at(g,x,y,1,0,()=>{
  for(const d of[-1,1]){
    if(mood==='happy')curve(g,d*gap,r*.3,r*.95,-r*1.7,INK,r*.45);
    else if(mood==='blink')curve(g,d*gap,0,r*.95,r*.9,INK,r*.42);
    else{poly(g,round(d*gap,0,r,r*1.08),WHITE);poly(g,round(d*gap+r*.12,r*.04,r*.62,r*.66),INK);poly(g,round(d*gap+r*.34,-r*.24,r*.22),WHITE)}
    if(rosy)poly(g,round(d*(gap+r*1.5),r*1.1,r*.6,r*.45),'#F78FA7')}
  const y0=r*1.3;if(mood==='happy'){poly(g,[[-w,y0],[w,y0],[w*.72,y0+w*.72],[0,y0+w*1.02],[-w*.72,y0+w*.72]],INK);poly(g,round(0,y0+w*.66,w*.42,w*.27),'#F2607E')}else curve(g,0,y0,w*.7,w*.7,INK,4)})}

const MOODS=['open','blink','happy'];
const TINY=[RED,'#35B07A',YEL,'#8F6BF0',ORANGE];
const PIECES={ // name: [size of the picture, how to draw it]
  clownTail:[130,g=>lit(g,[[6,0],[-38,-34],[-30,0],[-38,34]],ORANGE,4)],
  clown:[190,(g,m)=>{lit(g,[[-20,-34],[4,-62],[26,-34]],'#E0531A',3);const b=round(0,0,58,42);lit(g,b,ORANGE);g.save();path(g,[b]);g.clip();poly(g,[[-34,-50],[-16,-50],[-12,0],[-16,50],[-34,50],[-30,0]],WHITE);g.restore();face(g,24,-8,13,10,m)},1],
  clownFin:[80,g=>lit(g,[[6,-8],[-20,14],[14,10]],'#E0531A',3)],
  blueTail:[130,g=>lit(g,[[8,0],[-34,-38],[-22,0],[-34,38]],YEL,4)],
  blue:[190,(g,m)=>{lit(g,[[-34,-34],[0,-66],[30,-32]],'#1F6FC0',3);lit(g,round(0,0,54,46),'#3F8FEA');poly(g,round(4,18,36,22),'#B9DCFB');face(g,20,-10,13,10,m)},1],
  blueFin:[80,g=>lit(g,[[6,-8],[-18,14],[14,10]],YEL,3)],
  puffer:[200,(g,m)=>{for(let i=0;i<16;i++){const a=i*TAU/16;lit(g,[[Math.cos(a-.12)*54,Math.sin(a-.12)*52],[Math.cos(a)*76,Math.sin(a)*74],[Math.cos(a+.12)*54,Math.sin(a+.12)*52]],'#E0A21A',2)}lit(g,round(0,0,60,57),YEL);poly(g,round(0,26,44,28),'#FFF1BE');face(g,0,-10,24,13,m,12)},1],
  pufferFin:[90,g=>lit(g,[[-4,0],[26,-17],[26,17]],ORANGE,3)],
  octoArm:[110,g=>lit(g,[[-9,-6],[9,-6],[11,24],[6,38],[-6,38],[-11,24]],'#8F6BF0',3)],
  octo:[170,(g,m)=>{lit(g,round(0,-8,54,52),'#A98BF7');for(const[x,y,r]of[[-28,-44,6],[-10,-50,4],[34,-38,5]])poly(g,round(x,y,r),'#C9B4F7');face(g,0,-8,20,11,m,11)},1],
  horse:[190,(g,m)=>{lit(g,[[-6,6],[18,10],[22,40],[8,66],[-16,72],[-28,58],[-18,46],[-10,54],[0,48],[-12,28]],'#F27FA8',4);poly(g,[[2,14],[15,15],[17,38],[6,44]],'#FBC3D6');lit(g,round(0,-18,34,32),'#F27FA8');lit(g,[[26,-18],[56,-14],[56,-2],[24,2]],'#F27FA8',3);for(const[x,y]of[[-20,-46],[-4,-54],[12,-48]])lit(g,round(x,y,8),YEL,2);face(g,2,-22,12,9,m,7)},1],
  horseFin:[80,g=>lit(g,[[6,-10],[-18,-2],[4,14]],YEL,3)],
  whaleTail:[260,g=>lit(g,[[20,-6],[-46,-66],[-18,-16],[-54,24],[10,30]],'#3E6FCB',6)],
  whale:[360,(g,m)=>{const b=round(0,0,150,98,34);lit(g,b,'#4F86E0',8);g.save();path(g,[b]);g.clip();poly(g,round(20,70,150,54),'#CFE6FA');for(let i=0;i<6;i++)curve(g,-60+i*34,74,1,46,'#A9CDEE',4);g.restore();face(g,66,-8,40,16,m,20)},1],
  whaleFin:[150,g=>lit(g,[[20,-26],[-26,30],[60,6]],'#3E6FCB',5)]};
TINY.forEach((c,i)=>{PIECES['tiny'+i]=[84,(g,m)=>at(g,2,0,.44,0,()=>{lit(g,[[-34,0],[-72,-32],[-62,0],[-72,32]],c,4);lit(g,round(0,0,52,42),c);face(g,16,-6,15,13,m,11,false)}),1]});

/* the sea floor. Tap one and it wiggles. The picture's bottom middle is where it stands */
const blades=(g,h,c,p)=>{const L=[],R=[];for(let i=0;i<=10;i++){const q=i/10,x=Math.sin(q*6+p)*12,w=11*(1-q)+2;L.push([x-w,-h*q]);R.unshift([x+w,-h*q])}lit(g,[...L,...R],c,4)};
const PLANTS={
  tallWeed:[90,250,g=>blades(g,225,'#2F9E5B',1)],shortWeed:[90,170,g=>blades(g,145,'#4DB866',2)],
  coral:[190,150,g=>{for(const[r,h]of[[-.6,74],[.55,78],[0,100]])at(g,0,-6,1,r,()=>lit(g,[[-13,0],[-11,-h],[0,-h-10],[11,-h],[13,0]],'#F2607E',4))}],
  fan:[130,100,g=>{for(const[r,h]of[[-.6,42],[.55,45],[0,58]])at(g,0,-5,1,r,()=>lit(g,[[-9,0],[-7,-h],[0,-h-7],[7,-h],[9,0]],'#8F6BF0',3))}],
  star:[80,70,g=>{lit(g,starShape(0,-28,27,.12),ORANGE,4);for(const d of[-1,1])poly(g,round(d*6,-29,3,3.6,12),INK);curve(g,0,-22,4,4,INK,2.5)}],
  shell:[90,70,g=>{lit(g,[[-9,0],[-32,-24],[-26,-44],[-10,-54],[10,-54],[26,-44],[32,-24],[9,0]],'#FBC3D6',4);for(const x of[-17,0,17])curve(g,x*.5,-27,1,1,'#E58FB0',3);g.strokeStyle='#EE9FBC';g.lineWidth=3;for(const x of[-17,0,17]){g.beginPath();g.moveTo(x*.3,-6);g.lineTo(x,-44);g.stroke()}}]};

function makeArt(q){
  paperQ=q;const IM={};
  const cut=(w,h,x,y,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const g=c.getContext('2d');g.scale(q,q);g.translate(x,y);f(g);c.w=w;c.h=h;return c};
  for(const k in PIECES){const[z,f,moods]=PIECES[k];if(moods)for(const m of MOODS)IM[k+'_'+m]=cut(z,z,z/2,z/2,g=>f(g,m));else IM[k]=cut(z,z,z/2,z/2,f)}
  for(const k in PLANTS){const[w,h,f]=PLANTS[k];IM[k]=cut(w,h,w/2,h-12,f)}
  IM.bubble=cut(220,220,110,110,g=>{g.globalAlpha=.24;poly(g,round(0,0,100,100,40),'#DDF7FF');g.globalAlpha=.95;g.strokeStyle='#EFFCFF';g.lineWidth=4.5;path(g,[round(0,0,100,100,40)]);g.stroke();poly(g,round(-50,-56,20,11,16,0),WHITE);poly(g,round(-72,-26,7),WHITE)});
  return IM}

/* the water. Every whale leaves it a new colour */
const SEAS=[
  {water:'#2FA9D9',mid:'#49BDE6',top:'#74D2F0',back:'#2390C4',sand:'#F6D79A'},
  {water:'#24A79C',mid:'#3DBFAE',top:'#77DCC4',back:'#1B8D88',sand:'#F4DDA6'},
  {water:'#6C5AD0',mid:'#8472E0',top:'#AE9BF2',back:'#5A48BC',sand:'#E9C6E0'},
  {water:'#E5748F',mid:'#F08F9F',top:'#FBB9A8',back:'#CE5D83',sand:'#FBDFA9'}];
function drawSea(c,sea,W,H,q){
  c.width=Math.round(W*q);c.height=Math.round(H*q);const g=c.getContext('2d',{alpha:false});g.setTransform(q,0,0,q,0,0);paperQ=q;
  g.fillStyle=sea.water;g.fillRect(0,0,W,H);poly(g,[[0,0],[W,0],[W,H*.3],[0,H*.33]],sea.mid);poly(g,[[0,0],[W,0],[W,H*.11],[0,H*.14]],sea.top);
  g.save();g.globalAlpha=.15;for(let x=40;x<W+200;x+=132)poly(g,[[x,0],[x+50,0],[x-30,H*.83],[x-130,H*.83]],WHITE);g.restore();
  const hill=(y,h,col,p)=>{const z=[[-10,H+20]];for(let x=-10;x<=W+14;x+=14)z.push([x,y-Math.sin(x/120+p)*h]);z.push([W+14,H+20]);lit(g,z,col,5)};
  hill(H-150,16,sea.back,1.2);hill(H-66,9,sea.sand,.4)}
