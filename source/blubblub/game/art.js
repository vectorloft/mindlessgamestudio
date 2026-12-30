/* The paper sea. Every creature is cut from a few pieces, so tails can wag and arms can wave.
   makeArt(q) draws each piece once at sharpness q and hands back the pictures. Creatures face right. */
const INK='#2A1B4A',RED='#EE2D55',YEL='#FFC526',WHITE='#FFFFFF',ORANGE='#F56A2A',TAU=Math.PI*2;
const shadeCol=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function path(g,polys){g.beginPath();for(const p of polys){p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}}
const poly=(g,p,col)=>{path(g,[p]);g.fillStyle=col;g.fill()};
const round=(x,y,rx,ry=rx,n=26,o=.12)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*TAU/n+o)*rx,y+Math.sin(i*TAU/n+o)*ry]);
const starShape=(x,y,R,tilt=0)=>Array.from({length:10},(_,j)=>{const a=-Math.PI/2+j*TAU/10+tilt,r=j%2?R*.45:R;return[x+Math.cos(a)*r,y+Math.sin(a)*r]});
let paperQ=1; // how many pixels a unit is right now, so shadows come out the same size everywhere
// everybody is cut with round-nosed scissors: eases each sharp corner by up to `trim` units, in three little snips. The scenery keeps its crisp corners
let trim=0;
const soft=p=>{if(!trim||p.length>16)return p;const n=p.length,out=[];p.forEach(([x,y],i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],la=Math.hypot(a[0]-x,a[1]-y),lb=Math.hypot(b[0]-x,b[1]-y);if(!la||!lb)return out.push([x,y]);const ka=Math.min(trim,la*.36)/la,kb=Math.min(trim,lb*.36)/lb,A=[x+(a[0]-x)*ka,y+(a[1]-y)*ka],B=[x+(b[0]-x)*kb,y+(b[1]-y)*kb];for(const u of[0,.33,.67,1]){const v=1-u;out.push([v*v*A[0]+2*u*v*x+u*u*B[0],v*v*A[1]+2*u*v*y+u*u*B[1]])}});return out};
const lit=(g,p,col,t=5)=>{p=soft(p);g.save();g.shadowColor='rgba(11,31,46,.34)';g.shadowBlur=7*paperQ;g.shadowOffsetX=1.5*paperQ;g.shadowOffsetY=4*paperQ;g.translate(0,t);poly(g,p,shadeCol(col,.76));g.restore();poly(g,p,col)};
// an arm, a fin or a neck, cut in one piece: bends from the first point to the last by way of the middle one, with round ends. w: half how wide it is along the way
const limb=(x0,y0,x1,y1,x2,y2,w,n=7)=>{const L=[],R=[],end=[];let A=0,W=0;for(let i=0;i<=n;i++){const u=i/n,v=1-u,x=v*v*x0+2*u*v*x1+u*u*x2,y=v*v*y0+2*u*v*y1+u*u*y2,dx=v*(x1-x0)+u*(x2-x1),dy=v*(y1-y0)+u*(y2-y1),a=Math.atan2(dy,dx),k=u*(w.length-1),j=Math.min(k|0,w.length-2),q=w[j]+(w[j+1]-w[j])*(k-j);L.push([x+Math.sin(a)*q,y-Math.cos(a)*q]);R.unshift([x-Math.sin(a)*q,y+Math.cos(a)*q]);if(!i){A=a;W=q}if(i===n)for(let e=1;e<6;e++){const t=a-Math.PI/2+e*Math.PI/6;end.push([x+Math.cos(t)*q,y+Math.sin(t)*q])}}
  return[...L,...end,...R,...[1,2,3,4,5].map(e=>{const t=A+Math.PI/2+e*Math.PI/6;return[x0+Math.cos(t)*W,y0+Math.sin(t)*W]})]};
const curve=(g,x,y,w,h,col,t)=>{g.strokeStyle=col;g.lineWidth=t;g.lineCap='round';g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+h,x+w,y);g.stroke()};
const at=(g,x,y,s,r,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore()};

/* mood: open (looking about), blink, happy (laughing) */
function face(g,x,y,gap,r,mood,w=9,rosy=true){at(g,x,y,1,0,()=>{
  for(const d of[-1,1]){
    if(mood[0]==='h')curve(g,d*gap,r*.3,r*.95,-r*1.7,INK,r*.45);
    else if(mood==='blink')curve(g,d*gap,0,r*.95,r*.9,INK,r*.42);
    else{poly(g,round(d*gap,0,r,r*1.08),WHITE);poly(g,round(d*gap+r*.12,r*.04,r*.62,r*.66),INK);poly(g,round(d*gap+r*.34,-r*.24,r*.22),WHITE)}
    if(rosy)poly(g,round(d*(gap+r*1.5),r*1.1,r*.6,r*.45),'#F78FA7')}
  if(!w)return;const y0=r*1.3;if(mood==='happy'){poly(g,[[-w,y0],[w,y0],[w*.72,y0+w*.72],[0,y0+w*1.02],[-w*.72,y0+w*.72]],INK);poly(g,round(0,y0+w*.66,w*.42,w*.27),'#F2607E')}else curve(g,0,y0,w*.7,w*.7,INK,4)})}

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
  octoArm:[110,g=>{lit(g,limb(0,-4,-2,20,7,33,[9,11,7]),'#8F6BF0',3);for(const[x,y,r]of[[1,14,3.4],[3,23,3],[6,31,2.4]])poly(g,round(x,y,r,r,9),'#B79FF8')}],
  octo:[170,(g,m)=>{lit(g,round(0,-8,54,52),'#A98BF7');for(const[x,y,r]of[[-28,-44,6],[-10,-50,4],[34,-38,5]])poly(g,round(x,y,r),'#C9B4F7');face(g,0,-8,20,11,m,11)},1],
  horse:[190,(g,m)=>{lit(g,[[-6,6],[18,10],[22,40],[8,66],[-16,72],[-28,58],[-18,46],[-10,54],[0,48],[-12,28]],'#F27FA8',4);poly(g,[[2,14],[15,15],[17,38],[6,44]],'#FBC3D6');lit(g,round(0,-18,34,32),'#F27FA8');lit(g,[[26,-18],[56,-14],[56,-2],[24,2]],'#F27FA8',3);for(const[x,y]of[[-20,-46],[-4,-54],[12,-48]])lit(g,round(x,y,8),YEL,2);face(g,2,-22,12,9,m,7)},1],
  horseFin:[80,g=>lit(g,[[6,-10],[-18,-2],[4,14]],YEL,3)],
  whaleTail:[260,g=>lit(g,[[20,-6],[-46,-66],[-18,-16],[-54,24],[10,30]],'#3E6FCB',6)],
  whale:[360,(g,m)=>{const b=round(0,0,150,98,34);lit(g,b,'#4F86E0',8);g.save();path(g,[b]);g.clip();poly(g,round(20,70,150,54),'#CFE6FA');for(let i=0;i<6;i++)curve(g,-60+i*34,74,1,46,'#A9CDEE',4);g.restore();face(g,66,-8,40,16,m,20)},1],
  whaleFin:[150,g=>lit(g,[[20,-26],[-26,30],[60,6]],'#3E6FCB',5)]};
TINY.forEach((c,i)=>{PIECES['tiny'+i]=[84,(g,m)=>at(g,2,0,.44,0,()=>{lit(g,[[-34,0],[-72,-32],[-62,0],[-72,32]],c,4);lit(g,round(0,0,52,42),c);face(g,16,-6,15,13,m,11,false)}),1]});

/* the visitors. They drop in one at a time, and each has a trick */
const JELLY=['#FF8FC7','#6FE3E8','#FFD65C'];
Object.assign(PIECES,{
  crabLeg:[70,g=>lit(g,[[-5,-4],[5,-4],[9,14],[3,30],[-3,16]],'#C9341F',2)],
  crabJaw:[80,g=>lit(g,[[-8,4],[-14,-14],[-6,-34],[4,-40],[1,-20],[8,2]],'#F0563A',3)],
  crab:[180,(g,m)=>{for(const d of[-1,1])lit(g,[[d*14-4,-22],[d*17-4,-46],[d*17+4,-46],[d*14+4,-22]],'#D9432B',2);lit(g,round(0,0,56,36),'#F0563A');poly(g,round(0,16,36,14),'#FF8A6B');face(g,0,-46,17,12,m==='happy'?'happy0':m,0);const w=13;if(m==='happy'){poly(g,[[-w,2],[w,2],[9,13],[0,17],[-9,13]],INK);poly(g,round(0,12,5,3),'#F2607E')}else curve(g,0,2,9,9,INK,4);for(const d of[-1,1])poly(g,round(d*34,0,8,6),'#FF9C8A')},1],
  turtleFin:[110,g=>lit(g,limb(6,-6,2,18,-18,30,[12,14,7]),'#5DBE7A',4)],
  turtle:[230,(g,m)=>{lit(g,[[-66,10],[-92,20],[-62,24]],'#5DBE7A',3);lit(g,round(74,-6,33,29),'#7FD694');const b=[[-72,20],[-62,-16],[-34,-42],[4,-48],[40,-34],[58,-4],[62,20]];lit(g,b,'#B5733C',6);for(const[x,y,q]of[[-34,-14,15],[0,-24,17],[32,-10,14]])poly(g,round(x,y,q,q*.86,6,.3),'#D99A58');lit(g,[[-78,14],[66,14],[58,30],[-68,30]],'#F1D08E',3);face(g,80,-12,11,9,m,7)},1],
  goldTail:[130,g=>lit(g,[[8,0],[-30,-44],[-22,-6],[-40,0],[-22,6],[-30,44]],'#FFE58A',4)],
  gold:[190,(g,m)=>{lit(g,[[-34,-32],[-6,-62],[32,-30]],'#F2A81D',3);lit(g,round(0,0,56,46),'#FFC526');for(const[x,y]of[[-30,-12],[-34,10],[-16,0],[-18,22]])curve(g,x,y,7,8,'#E59A12',3);poly(g,round(8,20,34,20),'#FFEFB0');lit(g,[[2,-40],[-2,-66],[12,-54],[22,-72],[30,-54],[45,-62],[40,-36]],'#FF6FA0',3);face(g,22,-8,13,10,m)},1],
  prop:[80,g=>{lit(g,[[-5,0],[-9,-28],[7,-30],[5,0]],'#B9C4DA',2);lit(g,[[5,0],[9,28],[-7,30],[-5,0]],'#B9C4DA',2)}],
  sub:[280,(g,m)=>{lit(g,[[2,-50],[2,-92],[24,-92],[24,-82],[13,-82],[13,-50]],'#8F6BF0',3);lit(g,[[-34,-44],[-26,-66],[36,-66],[44,-44]],'#C9B4F7',4);lit(g,[[-86,-22],[-112,-48],[-116,42],[-86,18]],'#8F6BF0',4);lit(g,round(0,0,104,56,30),'#19B5A5',8);g.save();path(g,[round(0,0,104,56,30)]);g.clip();poly(g,[[-110,26],[110,26],[110,60],[-110,60]],'#0F8F86');g.restore();for(const x of[-74,-54])lit(g,round(x,-4,8),YEL,2);
    lit(g,round(26,-4,45,45,26),WHITE,4);poly(g,round(26,-4,37,37,26),'#BFEAF7');g.save();path(g,[round(26,-4,37,37,26)]);g.clip();at(g,26,4,.62,0,()=>{for(const d of[-1,1]){lit(g,[[d*14,-34],[d*26,-66],[d*42,-62],[d*46,-24]],'#4A4358',3);poly(g,[[d*22,-34],[d*29,-56],[d*37,-54],[d*39,-28]],'#F2A3B5')}lit(g,round(0,0,48,42),'#4A4358',3);poly(g,[[-6,-42],[6,-42],[11,-8],[-11,-8]],WHITE);poly(g,round(0,18,29,20),WHITE);face(g,0,-8,23,12,m==='happy'?'happy0':m,0,false);poly(g,round(0,8,9,6),INK);if(m==='happy'){poly(g,[[-13,20],[13,20],[9,30],[-9,30]],INK);poly(g,[[-7,24],[7,24],[7,38],[0,42],[-7,38]],'#F2607E')}else{curve(g,-7,18,7,7,INK,3.5);curve(g,7,18,7,7,INK,3.5)}});g.restore()},1],
  starBit:[60,g=>lit(g,starShape(0,0,22),YEL,3)],
  // what's in the treasure chest: little hellos from the other games
  duck:[150,g=>{lit(g,[[-52,-6],[-30,2],[10,-4],[40,8],[34,36],[-26,38],[-46,18]],YEL,4);lit(g,round(18,-22,27,26),YEL);lit(g,[[40,-26],[64,-18],[42,-10]],ORANGE,3);lit(g,[[-24,10],[8,8],[-4,26],[-20,24]],'#F2A81D',2);face(g,22,-26,10,7,'happy0',0,false)}],
  cookie:[140,g=>{lit(g,[...round(0,0,48,46,24).filter(([x,y])=>Math.hypot(x-38,y+36)>27),],'#D9A05B',6);for(const[x,y,q]of[[-26,-22,7],[4,-32,6],[-34,8,6],[30,20,7],[-12,34,6]])poly(g,round(x,y,q,q*.9,8),'#6B3A22');face(g,-2,-2,14,8,'happy',9)}],
  sock:[140,g=>{lit(g,[[-22,-50],[20,-52],[20,2],[48,18],[46,40],[24,46],[-22,18]],'#38ADDA',5);poly(g,[[-22,-50],[20,-52],[20,-38],[-22,-36]],WHITE);poly(g,[[-22,-24],[20,-26],[20,-14],[-22,-12]],RED);poly(g,[[30,8],[48,18],[46,40],[34,43]],RED);face(g,2,4,10,7,'happy',7,false)}],
  grump:[140,g=>{for(const q of[-1,1])lit(g,[[q*34,-20],[q*41,-49],[q*14,-37]],'#1A84AD',3);lit(g,[[-36,-16],[-24,-38],[0,-44],[24,-38],[36,-16],[42,18],[34,38],[-34,38],[-42,18]],'#1F9BCB',5);face(g,0,-8,15,10,'happy',9);lit(g,[[0,44],[-17,28],[-15,16],[-6,14],[0,20],[6,14],[15,16],[17,28]],RED,2)}]});
JELLY.forEach((c,i)=>{
  PIECES['jellyArm'+i]=[120,g=>lit(g,[[-7,-14],[7,-14],[4,8],[9,26],[2,48],[-5,28],[-2,8]],shadeCol(c,.88),2)];
  PIECES['jelly'+i]=[170,(g,m)=>{lit(g,[[-52,14],[-50,-14],[-32,-42],[0,-52],[32,-42],[50,-14],[52,14],[36,8],[24,18],[12,8],[0,18],[-12,8],[-24,18],[-36,8]],c);poly(g,round(-22,-28,9,6),WHITE);face(g,0,-14,17,10,m,9)},1]});

/* the sea floor. Tap one and it wiggles. The picture's bottom middle is where it stands */
const blades=(g,h,c,p)=>{const L=[],R=[];for(let i=0;i<=10;i++){const q=i/10,x=Math.sin(q*6+p)*12,w=11*(1-q)+2;L.push([x-w,-h*q]);R.unshift([x+w,-h*q])}lit(g,[...L,...R],c,4)};
const PLANTS={
  tallWeed:[90,250,g=>blades(g,225,'#2F9E5B',1)],shortWeed:[90,170,g=>blades(g,145,'#4DB866',2)],
  coral:[190,150,g=>{for(const[r,h]of[[-.6,74],[.55,78],[0,100]])at(g,0,-6,1,r,()=>lit(g,[[-13,0],[-11,-h],[0,-h-10],[11,-h],[13,0]],'#F2607E',4))}],
  fan:[130,100,g=>{for(const[r,h]of[[-.6,42],[.55,45],[0,58]])at(g,0,-5,1,r,()=>lit(g,[[-9,0],[-7,-h],[0,-h-7],[7,-h],[9,0]],'#8F6BF0',3))}],
  star:[80,70,g=>{lit(g,starShape(0,-28,27,.12),ORANGE,4);for(const d of[-1,1])poly(g,round(d*6,-29,3,3.6,12),INK);curve(g,0,-22,4,4,INK,2.5)}],
  chest:[130,110,g=>{lit(g,[[-44,-46],[44,-46],[40,0],[-40,0]],'#A8632F',5);poly(g,[[-41,-28],[41,-28],[40.5,-20],[-40.5,-20]],'#7E4620');for(const x of[-30,30])poly(g,[[x-6,-46],[x+6,-46],[x+5,0],[x-5,0]],YEL);lit(g,[[-9,-50],[9,-50],[8,-30],[0,-25],[-8,-30]],YEL,2)}],
  lid:[130,70,g=>{lit(g,[[-46,0],[-42,-22],[-24,-34],[24,-34],[42,-22],[46,0]],'#C27A3E',4);for(const x of[-30,30])poly(g,[[x-6,0],[x-5,-30],[x+5,-30],[x+6,0]],YEL)}],
  shell:[90,70,g=>{lit(g,[[-9,0],[-32,-24],[-26,-44],[-10,-54],[10,-54],[26,-44],[32,-24],[9,0]],'#FBC3D6',4);for(const x of[-17,0,17])curve(g,x*.5,-27,1,1,'#E58FB0',3);g.strokeStyle='#EE9FBC';g.lineWidth=3;for(const x of[-17,0,17]){g.beginPath();g.moveTo(x*.3,-6);g.lineTo(x,-44);g.stroke()}}]};

function makeArt(q){ // each picture is cut the first time it's needed, so a place that nobody visits costs nothing
  const IM={};
  const cut=(name,w,h,x,y,f)=>Object.defineProperty(IM,name,{configurable:true,get(){paperQ=q;trim=name in PLANTS||name==='bubble'?0:7;const c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const g=c.getContext('2d');g.scale(q,q);g.translate(x,y);f(g);trim=0;c.w=w;c.h=h;Object.defineProperty(IM,name,{value:c});return c}});
  for(const k in PIECES){const[z,f,moods]=PIECES[k];if(moods)for(const m of MOODS)cut(k+'_'+m,z,z,z/2,z/2,g=>f(g,m));else cut(k,z,z,z/2,z/2,f)}
  for(const k in PLANTS){const[w,h,f]=PLANTS[k];cut(k,w,h,w/2,h-12,f)}
  cut('bubble',220,220,110,110,g=>{g.globalAlpha=.24;poly(g,round(0,0,100,100,40),'#DDF7FF');g.globalAlpha=.95;g.strokeStyle='#EFFCFF';g.lineWidth=4.5;path(g,[round(0,0,100,100,40)]);g.stroke();poly(g,round(-50,-56,20,11,16,0),WHITE);poly(g,round(-72,-26,7),WHITE)});
  IM.q=q;return IM}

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
