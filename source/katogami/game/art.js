// Every picture in Katogami that isn't one of Matt's, folded from washi paper. The look comes from Matt's reference pictures: shingled roofs at night, red lanterns, gold prints.
// makeArt(scale) returns a canvas for each name, 180 units square, with 0,0 in the middle. makeArt.roof paints a stretch of rooftops.
(() => {
'use strict';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(clamp(v+(B[i]-v)*t,0,255)).toString(16).padStart(2,'0')).join('')};
const sh=(c,k)=>k>1?mix(c,'#FFFFFF',k-1):mix(c,'#120A3C',1-k); // 1 is the plain colour, above is towards white, below towards night
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
let g,Q=2;
const line=(p,close=true)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath()};
function f(p,col,k=1,crease=.22){ // one facet, with a slight fade so it looks like paper catching light, and a thin bright crease
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),G=g.createLinearGradient(x0,y0,x1,y1),c=sh(col,k);
  G.addColorStop(0,mix(c,'#FFFFFF',.09));G.addColorStop(1,mix(c,'#120A3C',.1));line(p);g.fillStyle=G;g.fill();g.lineJoin='round';g.lineWidth=.5;g.strokeStyle=c;g.stroke();if(crease){g.lineWidth=.8;g.strokeStyle=`rgba(255,255,255,${crease})`;g.stroke()}}
function piece(x,y,s,rot,draw,shadow=1){ // a folded thing standing on the page: drawn apart, then laid down with one shadow
  const R=190,c=document.createElement('canvas');c.width=c.height=R*2*s*Q;const m=g;g=c.getContext('2d');g.setTransform(s*Q,0,0,s*Q,R*s*Q,R*s*Q);g.rotate(rot);draw();g=m;
  g.save();if(shadow){g.shadowColor='rgba(8,4,36,.5)';g.shadowBlur=7*Q*shadow;g.shadowOffsetX=4*Q*shadow;g.shadowOffsetY=6*Q*shadow}g.drawImage(c,x-R*s,y-R*s,R*2*s,R*2*s);g.restore()}
const glow=(x,y,r,a=.75,c='255,190,70')=>{const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,`rgba(${c},${a})`);G.addColorStop(.45,`rgba(${c},${a*.38})`);G.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)};

const spin=(n,fn)=>{for(let i=0;i<n;i++){const a=i*TAU/n,c=Math.cos(a),s=Math.sin(a);fn(i,p=>p.map(([x,y])=>[x*c-y*s,x*s+y*c]),.82+.36*(.5-.5*Math.sin(a-.8)))}};
const STAR={
  classic(){const A='#2BA9DD',B='#FFC526';spin(4,(i,r,k)=>{const c=i%2?B:A;f(r([[0,-60],[-17,-17],[0,-17]]),c,k*1.12,.4);f(r([[0,-60],[0,-17],[17,-17]]),c,k*.8,.4)});spin(4,(i,r,k)=>{const c=i%2?B:A;f(r([[-17,-17],[17,-17],[0,0]]),c,k*1.05,.4);f(r([[17,-17],[17,-2],[0,0]]),i%2?A:B,k*.86,.4)})},
  boomer(){const C=['#F2557A','#46C7A4','#F7A8BC'];spin(3,(i,r,k)=>{f(r([[0,-62],[-20,-12],[0,-8]]),C[i],k*1.15,.4);f(r([[0,-62],[0,-8],[20,-12]]),C[i],k*.78,.4)});spin(3,(i,r,k)=>{f(r([[-20,-12],[20,-12],[0,0]]),C[(i+1)%3],k*1.1,.4);f(r([[20,-12],[21,11],[0,0]]),C[(i+2)%3],k*.8,.4)})},
  pin(){const A='#6A4BD1',B='#FFC526';spin(8,(i,r,k)=>{const c=i%2?B:A;f(r([[0,-60],[-13,-31],[0,-24]]),c,k*1.16,.4);f(r([[0,-60],[0,-24],[13,-31]]),c,k*.78,.4)});spin(8,(i,r,k)=>{f(r([[-13,-31],[13,-31],[7,-15],[-7,-15]]),i%2?A:B,k*1.02,.4);f(r([[13,-31],[7,-15],[-7,-15]]),i%2?A:B,k*.82,.4)})},
  lucky(){const C='#4DBE68';spin(5,(i,r,k)=>{const a=TAU/10,q=[Math.sin(a)*31,-Math.cos(a)*31],p=[-q[0],q[1]];f(r([[0,0],p,[-5,-52]]),C,k*1.2,.35);f(r([[0,0],[-5,-52],[5,-52]]),C,k*1.36,.35);f(r([[0,0],[5,-52],q]),C,k*.84,.35)})},
  burst(){const C='#F56A2A',D='#FFE0B5';spin(6,(i,r,k)=>{const c=i%2?D:C;f(r([[0,-61],[-16,-27],[0,-15]]),c,k*1.14,.4);f(r([[0,-61],[0,-15],[16,-27]]),c,k*.8,.4)});spin(6,(i,r,k)=>{f(r([[-16,-27],[0,-15],[0,0]]),i%2?C:'#EE2D55',k*1.1,.4);f(r([[16,-27],[0,-15],[0,0]]),i%2?C:'#EE2D55',k*.82,.4)})}};

let WASHI=null;
function washi(){if(WASHI)return WASHI;const c=document.createElement('canvas');c.width=c.height=700;const x=c.getContext('2d'),r=seeded(77);for(let i=0;i<420;i++){x.strokeStyle=r()<.72?`rgba(255,236,224,${.05+r()*.13})`:`rgba(20,6,30,${.05+r()*.1})`;x.lineWidth=.6+r()*1.1;const a=r()*700,b=r()*700,t=r()*TAU,l=18+r()*50;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(t)*l*.5+r()*22-11,b+Math.sin(t)*l*.5+r()*22-11,a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}
  for(let i=0;i<5200;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.045)':'rgba(0,0,0,.06)';x.fillRect(r()*700,r()*700,1.6,1.6)}return WASHI=c}
function grain(R,a=1){g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=g.createPattern(washi(),'repeat');g.scale(.62,.62);g.fillRect(-R*2,-R*2,R*4,R*4);g.restore()}
const paper=(x,y,s,rot,draw,sd=1,a=1)=>piece(x,y,s,rot,()=>{draw();grain(190,a)},sd);
const shape=(fn,fill)=>{g.beginPath();fn();g.closePath();g.fillStyle=fill;g.fill()};
function sakura(x,y,r,col,mid,rot=0){g.save();g.translate(x,y);g.rotate(rot);for(let i=0;i<5;i++){g.rotate(TAU/5);shape(()=>{g.moveTo(0,-r*.1);g.bezierCurveTo(-r*.56,-r*.36,-r*.48,-r*.92,-r*.17,-r);g.lineTo(0,-r*.82);g.lineTo(r*.17,-r);g.bezierCurveTo(r*.48,-r*.92,r*.56,-r*.36,0,-r*.1)},col)}for(let i=0;i<5;i++){g.rotate(TAU/5);g.strokeStyle=mid;g.lineWidth=r*.07;g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*.42);g.stroke()}g.restore()}
function waves(x,y,r,col,lw=1.6,n=3){g.strokeStyle=col;g.lineWidth=lw;for(let i=0;i<n;i++){g.beginPath();g.arc(x,y,r*(1-i*.31),Math.PI,TAU);g.stroke()}}
function crest(x,y,r,col){waves(x-r,y,r,col);waves(x+r,y,r,col);g.save();g.beginPath();g.rect(x-r*2,y-r*2.2,r*4,r*1.35);g.clip();waves(x,y-r*.55,r,col);g.restore()}
const fold=(p,c,k)=>f(p,c,k,.16);

function lantern2(on=1){const R=on?'#D8261C':'#5A4A62',y0=-26,y1=25;
  const grad=(p,a,b)=>{const G=g.createLinearGradient(0,y0,0,y1);G.addColorStop(0,a);G.addColorStop(1,b);line(p);g.fillStyle=G;g.fill();g.strokeStyle=on?'rgba(255,190,120,.55)':'rgba(220,205,235,.25)';g.lineWidth=.9;g.stroke()};
  const T=on?['#A9160F','#E2351C','#B81D12']:['#5D4D69','#74637F','#43364F'],B=on?['#F0641C','#FFA62B','#EE5A18']:['#4A3C56','#5E4F6A','#352A42'];
  grad([[-22,y0],[-30,-16],[-30,15],[-22,y1],[-15,y1],[-15,y0]],T[0],B[0]);grad([[15,y0],[22,y0],[30,-16],[30,15],[22,y1],[15,y1]],T[2],B[2]);grad([[-15,y0],[15,y0],[15,y1],[-15,y1]],T[1],B[1]);
  if(on)glow(0,8,34,.6,'255,214,110');sakura(0,1,14.5,on?'#FFE27A':'#8E7F9A',on?'#E8641C':'#54465F');
  const C=on?'#C4261A':'#4E4059';fold([[-22,y0],[22,y0],[17,y0-6],[-17,y0-6]],C,.72);fold([[-16,-32],[-16,-39],[-9,-42],[9,-42],[16,-39],[16,-32]],C,1.06);fold([[-11,-38],[-7,-40.5],[7,-40.5],[11,-38],[7,-36],[-7,-36]],'#2A0B12',.8);
  fold([[-22,y1],[22,y1],[17,y1+5],[-17,y1+5]],C,.66);fold([[-15,30],[15,30],[12,35],[-12,35]],C,1.08)}

/* Kat, from behind, in pieces so the scarf can flap and the legs can run */
let FUR='#2E2A31',SCARF='#D9281F',LEG='#2E2A31';
const COAT={kat:['#2E2A31','#D9281F','#2E2A31'],sora:['#F1E0C4','#D9A04A','#D8B98C'],mochi:['#7DB33A','#7DB33A','#2F7F5B'],kiko:['#DF6423','#DF6423','#5B3326'],hoot:['#6B4A40','#6B4A40','#E0A030'],yuki:['#F4E8DA','#3E6CB0','#E9D8C6']}; // each friend's paper: coat, scarf or tail, legs
const limb=(s,p)=>{fold(p.slice(0,3),FUR,s);fold([p[0],p[2],p[3]],FUR,s*.68)};
const leg=(s,p)=>{const F=FUR;FUR=LEG;limb(s,p);FUR=F};
const rim=p=>{g.lineJoin='round';g.lineWidth=1.7;g.strokeStyle='rgba(255,196,130,.95)';line(p,false);g.stroke()};
function body(pose){ // 0 and 1: running. 2: in the air
  if(pose===2){leg(.95,[[-12,40],[-34,64],[-27,75],[-2,52]]);leg(1.1,[[10,40],[33,55],[29,67],[2,52]]);limb(1.2,[[-18,6],[-46,-4],[-46,8],[-16,20]]);limb(1.1,[[18,4],[46,-20],[51,-9],[18,20]])}
  else{const a=pose?-1:1,L=[[-18,36],[-21,a>0?62:84],[-7,a>0?68:87],[-1,46]],R=[[18,36],[21,a>0?84:62],[7,a>0?87:68],[1,46]];leg(1.05,L);leg(.8,R);limb(1.25,[[-17,4],[-38,a>0?-4:20],[-34,a>0?10:35],[-14,22]]);limb(.95,[[17,4],[38,a>0?20:-4],[34,a>0?35:10],[14,22]])}
  fold([[-19,0],[0,2],[0,28]],FUR,1.2);fold([[-19,0],[-20,38],[0,28]],FUR,1);fold([[-20,38],[0,52],[0,28]],FUR,.84);fold([[19,0],[0,2],[0,28]],FUR,.88);fold([[19,0],[20,38],[0,28]],FUR,.7);fold([[20,38],[0,52],[0,28]],FUR,.56)}
function scarf(){const R=SCARF;fold([[-8,2],[8,4],[-14,38]],R,1.12);fold([[-8,2],[-14,38],[-32,30]],R,.92);fold([[-14,38],[-32,30],[-52,58]],R,1.16);fold([[-14,38],[-52,58],[-30,62]],R,.74);fold([[-52,58],[-30,62],[-62,80]],R,1.02);fold([[-30,62],[-22,54],[-27,92]],R,.86)}
function head(ouch){const C=FUR,R=SCARF;fold([[-24,-8],[0,-2],[0,9],[-22,5]],R,1.08);fold([[24,-8],[0,-2],[0,9],[22,5]],R,.78);
  fold([[-46,-82],[-45,-40],[-12,-60]],C,1.22);fold([[-46,-82],[-20,-60],[-34,-62]],C,1.45);fold([[46,-82],[45,-40],[12,-60]],C,.92);fold([[46,-82],[20,-60],[34,-62]],C,1.16);
  fold([[-24,-60],[0,-62],[0,-34]],C,1.3);fold([[24,-60],[0,-62],[0,-34]],C,1.05);fold([[-24,-60],[-48,-36],[0,-34]],C,1.12);fold([[-48,-36],[-40,-14],[0,-34]],C,.94);fold([[-40,-14],[-20,-3],[0,-34]],C,.8);fold([[-20,-3],[0,-1],[0,-34]],C,.7);
  fold([[24,-60],[48,-36],[0,-34]],C,.84);fold([[48,-36],[40,-14],[0,-34]],C,.7);fold([[40,-14],[20,-3],[0,-34]],C,.56);fold([[20,-3],[0,-1],[0,-34]],C,.46);
  rim([[-45,-40],[-46,-82],[-22,-60],[22,-60],[46,-82],[45,-40]]);rim([[-48,-36],[-40,-14]]);rim([[48,-36],[40,-14]]);
  line([[-2.5,-62],[2.5,-62],[1,-46]]);g.fillStyle='rgba(255,196,130,.55)';g.fill();line([[0,-62],[0,-3]],false);g.lineWidth=1.8;g.strokeStyle='rgba(8,4,12,.75)';g.stroke();
  dizzy(ouch)}
function dizzy(ouch){if(ouch)for(const[x,y]of[[-24,-74],[26,-70],[2,-84]]){g.save();g.translate(x,y);g.scale(.2,.2);star2();g.restore()}}
/* the friends, from behind. Same body as Kat, their own heads, wings and tails */
const eight=(w,h,y,C)=>{const p=[[-w*.5,-h],[w*.5,-h],[w,-h*.35],[w*.86,h*.45],[w*.4,h],[-w*.4,h],[-w*.86,h*.45],[-w,-h*.35]].map(([a,b])=>[a,b+y]),k=[1.25,.98,.82,.66,.58,.72,.92,1.12];p.forEach((a,i)=>fold([[0,y-h*.15],a,p[(i+1)%8]],C,k[i]))};
const collar=()=>{fold([[-24,-8],[0,-2],[0,9],[-22,5]],SCARF,1.08);fold([[24,-8],[0,-2],[0,9],[22,5]],SCARF,.78)};
const HEAD={kat:head,
  sora(o){fold([[-9,10],[-6,-46],[6,-46],[9,10]],FUR,.9);fold([[0,10],[1,-46],[6,-46],[9,10]],FUR,.74);for(const[x,k]of[[-14,1.15],[0,1.3],[14,.95]])fold([[-6,-76],[x,-100],[6,-76]],'#D9281F',k);eight(19,17,-60,FUR);fold([[-12,4],[12,4],[0,24]],'#D9A04A',1.05);dizzy(o)},
  mochi(o){for(const d of[-1,1]){g.save();g.translate(d*25,-66);eight(13,13,0,FUR);g.restore()}eight(48,30,-36,FUR);rim([[-48,-46],[-24,-66],[24,-66],[48,-46]]);dizzy(o)},
  kiko(o){for(const d of[-1,1]){fold([[d*46,-92],[d*46,-42],[d*8,-58]],FUR,d<0?1.2:.92);fold([[d*46,-92],[d*38,-66],[d*30,-72]],'#5B3326',1.1)}eight(47,30,-34,FUR);fold([[-40,-20],[-18,-4],[-26,-22]],'#F3DDBC',1.05);fold([[40,-20],[18,-4],[26,-22]],'#F3DDBC',.85);rim([[-46,-42],[-46,-92],[-24,-64],[24,-64],[46,-92],[46,-42]]);dizzy(o)},
  hoot(o){fold([[-48,-78],[-6,-62],[-42,-40]],FUR,1.35);fold([[48,-78],[6,-62],[42,-40]],FUR,1.05);eight(44,34,-34,FUR);for(const[x,y]of[[-20,-34],[0,-26],[20,-34],[-10,-14],[10,-14]])fold([[x-10,y],[x,y-5],[x+10,y],[x,y+12]],'#8A6452',1.1);rim([[-42,-44],[-48,-78],[-22,-66],[22,-66],[48,-78],[42,-44]]);dizzy(o)},
  yuki(o){for(const d of[-1,1]){fold([[d*8,-50],[d*10,-92],[d*26,-118],[d*28,-88],[d*22,-50]],FUR,d<0?1.02:.84);fold([[d*8,-50],[d*10,-92],[d*26,-118]],FUR,d<0?.9:.72)}eight(34,27,-34,FUR);collar();dizzy(o)}};
const TAIL={kat:scarf,yuki:scarf,mochi(){},
  sora(){for(const[a,b,k]of[[-34,60,.92],[-14,84,1.06],[12,86,.84],[32,62,.7]])fold([[-8,24],[8,24],[a+9,b-8],[a,b]],FUR,k);for(const d of[-1,1]){fold([[d*12,2],[d*58,16],[d*48,44]],FUR,d<0?1.05:.8);fold([[d*12,2],[d*48,44],[d*22,34]],FUR,d<0?.86:.66)}},
  kiko(){fold([[0,34],[-30,48],[-46,78]],FUR,1.1);fold([[0,34],[-46,78],[-14,72]],FUR,.8);fold([[-46,78],[-14,72],[-34,98]],'#F3DDBC',1);fold([[-46,78],[-36,66],[-26,75]],'#F3DDBC',.85)},
  hoot(){for(const d of[-1,1]){fold([[d*12,0],[d*44,18],[d*30,58]],FUR,d<0?1.2:.86);fold([[d*12,0],[d*30,58],[d*12,46]],FUR,d<0?.95:.68)}fold([[-9,44],[9,44],[0,74]],'#8A6452',.9)}};
/* the giant pinwheel */
function blades(){const P=['#6B2A5E','#D99A2B','#5E2458','#E0A436','#743066'],pr=['sakura','waves','stars','flower','swirl'];
  for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5-.35);const c=P[i],G=g.createLinearGradient(-60,-150,40,0);
    G.addColorStop(0,sh(c,.95));G.addColorStop(1,sh(c,.5));shape(()=>{g.moveTo(0,0);g.quadraticCurveTo(-4,-100,46,-160);g.quadraticCurveTo(56,-110,34,-52)},G); // the under fold
    const G2=g.createLinearGradient(-70,-140,30,-20);G2.addColorStop(0,sh(c,1.18));G2.addColorStop(1,sh(c,.8));const face=()=>{g.moveTo(0,0);g.lineTo(-62,-66);g.quadraticCurveTo(-34,-138,46,-160);g.quadraticCurveTo(-2,-96,0,0)};
    g.save();g.shadowColor='rgba(12,2,24,.55)';g.shadowBlur=6*Q;g.shadowOffsetX=3*Q;shape(face,G2);g.restore();g.save();g.beginPath();face();g.closePath();g.clip();const gold=i%2;
    if(pr[i]==='sakura'){sakura(-22,-98,17,'#F2B7B5','#7A2E57',.2);sakura(6,-134,13,'#F2B7B5','#7A2E57',.7);sakura(-40,-64,11,'#EBA5A8','#7A2E57');sakura(-8,-56,9,'#EBA5A8','#7A2E57',.4)}
    if(pr[i]==='waves')for(let y=-170,n=0;y<0;y+=9,n++)for(let x=-80+(n%2)*12;x<60;x+=24){shape(()=>g.arc(x,y+18,12.5,Math.PI,TAU),sh(c,.98));waves(x,y+18,12,'#FFE09A',1.2)}
    if(pr[i]==='stars'){g.strokeStyle='#E3A75B';g.lineWidth=1;for(let y=-170,n=0;y<0;y+=20,n++)for(let x=-90+(n%2)*11.5;x<60;x+=23)for(let a=0;a<6;a++){const q=a*TAU/6+TAU/12;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(q)*13,y+Math.sin(q)*13);const z=q+TAU/12;g.lineTo(x+Math.cos(z)*7,y+Math.sin(z)*7);g.lineTo(x,y);g.stroke()}}
    if(pr[i]==='flower'){sakura(-14,-92,21,'#7A3A42','#E0A436',.3);waves(-40,-40,20,'#B9781E',1.4);waves(20,-140,16,'#B9781E',1.4)}
    if(pr[i]==='swirl'){g.strokeStyle='#EFB3B0';g.lineCap='round';for(const[x,y,r]of[[-30,-74,17],[2,-116,15],[-6,-50,10],[-34,-112,9]]){g.lineWidth=r*.26;g.beginPath();for(let t=0;t<9;t+=.2){const q=r*(1-t/10);g.lineTo(x+Math.cos(t+x)*q,y+Math.sin(t+x)*q)}g.stroke()}}
    g.restore();g.lineWidth=1.3;g.strokeStyle=gold?'rgba(255,240,190,.9)':'rgba(255,196,160,.75)';g.beginPath();g.moveTo(-62,-66);g.quadraticCurveTo(-34,-138,46,-160);g.quadraticCurveTo(-2,-96,0,0);g.stroke();g.restore()}
}

function face(mood){const p=[[0,-42],[-28,-32],[-41,-4],[-32,24],[0,42],[32,24],[41,-4],[28,-32]];p.forEach((a,i)=>fold([[0,-2],a,p[(i+1)%8]],'#2E2A31',[1.25,1.1,.92,.72,.52,.66,.86,1.05][i]));const Y='#FFD257';
  for(const s of[-1,1]){if(mood==='cross'){shape(()=>{g.moveTo(s*6,6);g.quadraticCurveTo(s*13,-9,s*30,-10);g.quadraticCurveTo(s*24,8,s*6,6)},Y);shape(()=>g.ellipse(s*17,-2,2.2,6.5,s*.3,0,TAU),'#2A1206')}
    else{g.strokeStyle=Y;g.lineWidth=3.6;g.lineCap='round';g.beginPath();if(mood==='happy')g.arc(s*17,3,8,Math.PI*1.12,Math.PI*1.88);else for(let t=0;t<11;t+=.3){const r=9*(1-t/11);g.lineTo(s*17+Math.cos(t)*r,-1+Math.sin(t)*r)}g.stroke()}}}
/* hazards */
function chimney2(){const S='#6E6872',N='#3B3A66';fold([[-26,8],[0,16],[0,52],[-26,40]],S,1.02);fold([[26,8],[0,16],[0,52],[26,40]],S,.66);g.strokeStyle='rgba(20,14,34,.5)';g.lineWidth=1.2;for(const y of[20,32]){g.beginPath();g.moveTo(-26,y-1);g.lineTo(0,y+8);g.lineTo(26,y-1);g.stroke()}
  fold([[-23,-22],[0,-15],[0,14],[-23,6]],'#3A2C2A',1);fold([[23,-22],[0,-15],[0,14],[23,6]],'#3A2C2A',.7);glow(-11,-3,22,.6,'255,190,80');for(const[s,k]of[[-1,1.1],[1,.86]])for(const x of[5,13])f([[s*x,-10+(13-x)*.25],[s*(x+6),-12+(13-x)*.25],[s*(x+6),4-(x-5)*.25],[s*x,6-(x-5)*.25]],'#FFC24A',k,.2);
  fold([[-42,-14],[0,0],[-12,-42]],N,1.22);fold([[0,0],[-12,-42],[12,-42]],N,1);fold([[42,-14],[0,0],[12,-42]],N,.72);fold([[-13,-42],[0,-37],[0,-49],[-13,-54]],N,1.3);fold([[13,-42],[0,-37],[0,-49],[13,-54]],N,.84);fold([[-13,-54],[0,-49],[13,-54],[0,-59]],'#1E1A33',.9)}
function bamboo(){const B='#8DB23A';for(let i=0;i<5;i++){const y=88-i*36,w=8.5-i*.5;f([[-w,y],[0,y+1],[0,y-34],[-w+.4,y-34]],B,1.22,.15);f([[0,y+1],[w,y],[w-.4,y-34],[0,y-34]],B,.78,.15);f([[-w-1.6,y-34],[w+1.6,y-34],[w+1,y-38],[-w-1,y-38]],B,1.32,.2)}
  const leaf=(x,y,l,a,k)=>{g.save();g.translate(x,y);g.rotate(a);f([[0,0],[-l*.13,-l*.4],[0,-l]],'#A8C24A',k*1.12,.3);f([[0,0],[l*.13,-l*.4],[0,-l]],'#A8C24A',k*.76,.3);g.restore()};
  leaf(0,-92,58,.15,1);leaf(0,-90,54,.95,1.05);leaf(0,-88,50,-.8,.95);leaf(2,-86,40,1.8,.85);leaf(-6,-16,48,-1.1,1);leaf(-6,-14,42,-1.8,.88);leaf(7,20,46,1.0,1);leaf(7,22,40,1.8,.86);leaf(-7,50,36,-1.4,.95)}
function maple(col){spin(7,(i,r,k)=>{const l=[48,42,34,20,20,34,42][i],w=l*.24;f(r([[0,0],[-w,-l*.42],[0,-l]]),col,k*1.12,.35);f(r([[0,0],[w,-l*.42],[0,-l]]),col,k*.8,.35)});f([[-2,0],[2,0],[1.5,38],[-1.5,38]],col,.7,0)}
function ice(){const C='#BFD8F2',p=[[-66,34],[-44,-4],[-30,-34],[14,-42],[34,-58],[66,-62],[46,-28],[52,12],[26,46],[-14,40]];p.forEach((a,i)=>f([[2,0],a,p[(i+1)%p.length]],C,[1.5,1.3,1.6,1.4,1.62,1.2,1.05,.94,1.12,1.34][i],.6));g.strokeStyle='#FFFFFF';g.lineWidth=2.6;g.lineCap='round';for(let i=0;i<6;i++){const a=i*TAU/6;g.save();g.translate(4,2);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(0,-22);g.moveTo(0,-13);g.lineTo(-5,-19);g.moveTo(0,-13);g.lineTo(5,-19);g.stroke();g.restore()}}
function star2(){const A='#F2B632',B='#FFF1D6';spin(4,(i,r,k)=>{const c=i%2?B:A;f(r([[0,-60],[-18,-18],[0,-16]]),c,k*1.1,.5);f(r([[0,-60],[0,-16],[18,-18]]),c,k*.76,.5)});spin(4,(i,r,k)=>{f(r([[-18,-18],[18,-18],[0,0]]),i%2?A:B,k*.98,.5)})}


function hole(w,h){ // a stretch of missing roof: beams, the dark below, and the paper peeled back
  const e=[[0,5],[w*.3,0],[w*.62,8],[w,2],[w,h-4],[w*.7,h-9],[w*.35,h],[0,h-6]],G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#07020F');G.addColorStop(1,'#1D0C26');line(e);g.fillStyle=G;g.fill();g.save();line(e);g.clip();
  for(const x of[.24,.76])f([[w*x-5,0],[w*x+5,0],[w*x+5,h],[w*x-5,h]],'#8A5230',x>.5?.6:.8,.2);const S=g.createLinearGradient(0,0,0,34);S.addColorStop(0,'rgba(0,0,0,.8)');S.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=S;g.fillRect(0,0,w,34);g.restore();
  g.save();g.translate(w*.5,h-4);g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=9*Q;g.shadowOffsetY=5*Q;f([[-w*.46,6],[w*.1,-34],[w*.42,-h*.6],[w*.46,8]],'#D9A85C',.8,0);g.restore();f([[-w*.46,6],[w*.1,-34],[-w*.05,14]],'#D9A85C',.8,.3);f([[w*.1,-34],[w*.42,-h*.6],[w*.2,4],[-w*.05,14]],'#EBC07A',1.1,.4);f([[w*.42,-h*.6],[w*.46,8],[w*.2,4]],'#C98F45',.86,.3);g.restore()}

function roof(q,W,h,col,seed){ // `h` tall, with room under it for the last row's edge and shadow
  Q=q;const c=document.createElement('canvas');c.width=W*q;c.height=(h+24)*q;g=c.getContext('2d');g.scale(q,q);const r=seeded(seed*97+13),rh=62,n=h/rh,print=(r()*n)|0,side=r()<.5?0:1;
  for(const x of[2,W-13]){const G=g.createLinearGradient(x,0,x+11,0);G.addColorStop(0,'#4A2A2E');G.addColorStop(.35,'#A06650');G.addColorStop(1,'#3B1E28');g.fillStyle=G;g.fillRect(x,0,11,h);for(const y of[58,213]){g.fillStyle='rgba(20,6,16,.6)';g.fillRect(x,y,11,2.5);g.fillStyle='rgba(255,205,170,.45)';g.fillRect(x,y-2,11,2)}}
  for(let j=n-1;j>=0;j--)for(let s=0;s<2;s++){const x0=s?W/2+14:16,x1=s?W-16:W/2-14,y=j*rh,ws=Array.from({length:5},()=>.7+r()*.6),t=ws.reduce((a,b)=>a+b);let x=x0;const T=ws.map(v=>{const w=v/t*(x1-x0),o={x,w,a:r()*7,b:r()*7,v:.86+r()*.24};x+=w;return o});
    g.save();g.shadowColor='rgba(6,0,18,.8)';g.shadowBlur=9*q;g.shadowOffsetY=6*q;line([[x0,y],[x1,y],...T.slice().reverse().flatMap(o=>[[o.x+o.w,y+rh+o.b],[o.x,y+rh+o.a]])]);g.fillStyle=sh(col,.6);g.fill();g.restore();
    for(const o of T){const G=g.createLinearGradient(0,y,0,y+rh);G.addColorStop(0,sh(col,o.v*.62));G.addColorStop(.55,sh(col,o.v*.92));G.addColorStop(1,sh(col,o.v*1.1));line([[o.x,y],[o.x+o.w,y],[o.x+o.w,y+rh+o.b],[o.x,y+rh+o.a]]);g.fillStyle=G;g.fill();g.strokeStyle='rgba(12,4,26,.42)';g.lineWidth=1.3;g.stroke();
      g.strokeStyle=mix(col,'#FFD9C0',.5);g.globalAlpha=.65;g.beginPath();g.moveTo(o.x+.5,y+rh+o.a-.8);g.lineTo(o.x+o.w-.5,y+rh+o.b-.8);g.stroke();g.globalAlpha=1}
    if(j===print&&s===side&&seed%2)  {g.globalAlpha=.8;crest(s?x1-40:x0+40,y+rh-3,17,'#D9A04A');g.globalAlpha=1}}
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle=g.createPattern(washi(),'repeat');g.scale(.8,.8);g.translate(-seed*90,-seed*50);g.fillRect(0,0,1200,900);g.restore();return c}

window.makeArt=scale=>{const SIZE=180,out={SIZE};
  const draw=(name,s,fn,{k=1,sd=1,a=.7,x=0,y=0}={})=>{Q=scale*k;const c=document.createElement('canvas');c.width=c.height=SIZE*Q;g=c.getContext('2d');g.setTransform(Q,0,0,Q,SIZE/2*Q,SIZE/2*Q);piece(x*s,y*s,s,0,()=>{fn();if(a)grain(190,a)},sd);out[name]=c};
  for(const k of['boomer','pin','lucky','burst'])draw(k,1.3,STAR[k]);draw('classic',1.3,star2);draw('shard',1,()=>{f([[0,-44],[0,20],[-16,4]],'#F56A2A',1.15);f([[0,-44],[16,4],[0,20]],'#FFB070',.95)});
  draw('on',2.05,()=>lantern2(1),{y:3});draw('off',2.05,()=>lantern2(0),{y:3});
  const gold=(on)=>()=>{const c=on?['#C98312','#F6C542','#B8740E','#FFE9A0','#F2A81E']:['#6B5632','#857044','#594626','#6E5A38','#4F3F24'],F=(p,a,b)=>{const G=g.createLinearGradient(0,-26,0,25);G.addColorStop(0,a);G.addColorStop(1,b);line(p);g.fillStyle=G;g.fill();g.strokeStyle='rgba(255,240,190,.6)';g.lineWidth=.9;g.stroke()};
    F([[-22,-26],[-30,-16],[-30,15],[-22,25],[-15,25],[-15,-26]],c[0],c[4]);F([[15,-26],[22,-26],[30,-16],[30,15],[22,25],[15,25]],c[2],c[4]);F([[-15,-26],[15,-26],[15,25],[-15,25]],c[1],c[3]);if(on)glow(0,4,30,.6,'255,250,200');sakura(0,1,14.5,on?'#FFFDF0':'#A5925F',c[2]);
    const C=on?'#B8740E':'#5A4728';fold([[-22,-26],[22,-26],[15,-34],[-15,-34]],C,1.1);fold([[-22,25],[22,25],[15,32],[-15,32]],C,.8);g.strokeStyle=sh(C,.9);g.lineWidth=4;g.lineJoin='miter';line([[-10,-34],[-8,-43],[8,-43],[10,-34]],false);g.stroke()};
  draw('goldOn',2.05,gold(1),{y:4});draw('goldOff',2.05,gold(0),{y:4});
  draw('glow',1,()=>glow(0,0,88,.62,'255,126,44'),{sd:0,a:0});
  for(const k in COAT){[FUR,SCARF,LEG]=COAT[k];draw(k+'_A',.95,()=>body(0));draw(k+'_B',.95,()=>body(1));draw(k+'_J',.95,()=>body(2));draw(k+'_tail',.92,TAIL[k]);const z=k==='yuki'||k==='sora'?.76:.95;draw(k+'_head',z,()=>HEAD[k](false),{a:.5});draw(k+'_ouch',z,()=>HEAD[k](true),{a:.5})}[FUR,SCARF,LEG]=COAT.kat;
  draw('life',1.3,()=>sakura(0,2,58,'#F48FB1','#8E2A4E'));draw('lifeGone',1.3,()=>sakura(0,2,58,'#4A2F55','#2B1A38'),{a:.3});draw('petal',1,()=>{shape(()=>{g.moveTo(-34,10);g.quadraticCurveTo(-16,-24,36,-14);g.quadraticCurveTo(24,18,-34,10)},'#F6A9C0');shape(()=>{g.moveTo(-34,10);g.quadraticCurveTo(0,0,36,-14);g.quadraticCurveTo(24,18,-34,10)},'#EC86A8')},{a:.4});
  draw('chimney',1.5,chimney2,{y:3});draw('bamboo',.72,()=>{g.scale(.5,.5);g.translate(0,-88);bamboo()},{k:1.75});draw('bamboo0',.62,()=>{g.rotate(.7);g.translate(0,30);bamboo()});
  draw('leaf',1.6,()=>maple('#E2541F'));draw('leaf2',1.6,()=>maple('#F0A02C'));draw('ice',1.28,ice,{a:.35,sd:.6});
  draw('bossBlades',.52,blades,{k:1.8,a:.8});for(const m of['cross','dizzy','happy'])draw('boss_'+m,1.9,()=>face(m));
  Q=scale;const c=out.hole=document.createElement('canvas');c.width=193*Q;c.height=174*Q;g=c.getContext('2d');g.scale(Q,Q);g.translate(12,12);hole(169,150);
  return out};
makeArt.roof=roof;makeArt.washi=washi;makeArt.crest=(q,x,y,r,col)=>{const o=g,z=Q;g=q;crest(x,y,r,col);g=o;Q=z};
})();
