/* The logo: a whale blowing a big paper bubble with BUB over BIT popping out of it. The white line around the letters runs into the bubble's edge.
   The logo sits in a box 360 wide and 380 tall. The app icon is drawName on its own, in icons/icon-source.js. Blub, the smiling bubble in the menu, is blubBody and blubFace. */
// each letter: its width, its core (the soft edge adds 14 all round, 100 tall in all), and the holes in it. The bars on the I make BIT as wide as BUB
const FAT={B:[78,[[0,0],[33,0],[46,10],[46,24],[41,34],[50,45],[50,60],[38,72],[0,72]],[[25,17,8,6.5],[26,54,9,7.5]]],U:[86,[[0,0],[5,0],[5,56],[12,62],[46,62],[53,56],[53,0],[58,0],[58,54],[45,72],[13,72],[0,54]],[]],
  I:[80,[[0,0],[52,0],[52,4],[32,4],[32,68],[52,68],[52,72],[0,72],[0,68],[20,68],[20,4],[0,4]],[]],T:[84,[[0,0],[56,0],[56,6],[33,6],[33,72],[23,72],[23,6],[0,6]],[]]};
const NAME=[['BUB','#1F4FA8',-52,[-.04,.03,.04],[2,-2,2]],['BIT','#4BA3EE',52,[.03,-.03,-.03],[-1,2,-1]]]; // each row: letters, colour, height, tilts, hops
function blubBody(g,x,y,r){at(g,x,y,r/100,0,()=>{lit(g,round(0,0,100,100,40),'#A6E6FB',5);g.save();path(g,[round(0,0,100,100,40)]);g.clip();poly(g,round(-12,-13,104,102,40),'#C9F3FF');g.restore();g.strokeStyle=WHITE;g.lineWidth=4.5;path(g,[round(0,0,98,98,40)]);g.stroke();poly(g,round(-58,-60,18,10,16,0),WHITE);poly(g,round(-79,-34,6),WHITE)})}
function blubFace(g,x,y,s,mood){at(g,x,y,s,0,()=>{face(g,0,0,35,19,mood,0);poly(g,[[-21,25],[21,25],[15,42],[0,50],[-15,42]],INK);poly(g,round(0,40,10,6),'#F2607E')})}
function drawName(g,x,y,k){ // the bubble and the name, drawn as one sticker about 300 wide
  const s=1.1,R=148,rim=10,edge=28*s+18,D=7*s,tight=6,L=[],grey='#9CCBDD';
  for(const[word,col,row,tilt,hop]of NAME){let left=-([...word].reduce((n,c)=>n+FAT[c][0]-tight,tight))/2;[...word].forEach((c,i)=>{const[w,p,holes]=FAT[c],X=(left+w/2)*s,Y=(row+hop[i])*s,cos=Math.cos(tilt[i])*s,sin=Math.sin(tilt[i])*s,map=(a,b)=>{a+=14-w/2;b-=36;return[X+a*cos-b*sin,Y+a*sin+b*cos]};left+=w-tight;L.push({c,col,map,p:p.map(q=>map(...q)),holes:holes.map(([a,b,rx,ry])=>[...map(a,b),rx*s,ry*s])})})}
  const ink=(l,c,w,dy=0)=>{g.save();g.translate(0,dy);path(g,[l.p]);g.fillStyle=g.strokeStyle=c;g.fill();g.lineWidth=w;g.stroke();g.restore()},line=(l,a,b)=>{g.beginPath();g.moveTo(...l.map(...a));g.lineTo(...l.map(...b));g.stroke()},
    sticker=(c,dy)=>{poly(g,round(0,dy,R+1,R+1,64),c);for(const l of L){ink(l,c,edge,dy);ink(l,c,edge,dy+D)}};
  at(g,x,y,k,0,()=>{g.lineJoin=g.lineCap='round';g.save();g.shadowColor='rgba(11,31,46,.4)';g.shadowBlur=8*paperQ;g.shadowOffsetY=4*paperQ;sticker(grey,5);g.restore();sticker(grey,5);sticker(WHITE,0);
    g.save();path(g,[round(0,0,R-rim,R-rim,64)]);g.clip();poly(g,round(0,0,R,R,64),'#A6E6FB');poly(g,round(-R*.12,-R*.13,R*1.04,R*1.02,64),'#C9F3FF');g.restore();for(const l of L){ink(l,WHITE,edge);ink(l,WHITE,edge,D)}
    for(const l of L){const dark=shadeCol(l.col,.74);ink(l,dark,28*s,D);ink(l,shadeCol(l.col,.86),28*s+2.5);ink(l,dark,28*s,D);ink(l,l.col,28*s);
      for(const[a,b,rx,ry]of l.holes){const h=round(a,b,rx,ry,16);poly(g,h,dark);g.save();path(g,[h]);g.clip();poly(g,round(a,b+4.5*s,rx,ry,16),'#E4F8FF');g.restore()}
      g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=6.2*s;if(l.c==='B'||l.c==='U')line(l,[-5,20],[-5,8]);line(l,[-3.5,-3],[-3,-3.5])}})}
function drawLogoBubble(g){drawName(g,180,154,1);g.lineWidth=2.5;g.strokeStyle='#F4FDFF';for(const[x,y,r]of[[324,288,9],[340,262,5]]){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}}
function drawLogoWhale(g,art){g.translate(168,338);g.rotate(-.1);g.scale(.46,.46);for(const[n,x,y,r]of[['whaleTail',-140,2,.1],['whale_happy',0,0,0],['whaleFin',-42,56,.1]]){const c=art[n];g.save();g.translate(x,y);g.rotate(r);g.drawImage(c,-c.w/2,-c.h/2,c.w,c.h);g.restore()}}
function makeLogo(k){ // two sheets, so the bubble can bob while the whale sways
  const q=k*Math.min(3,devicePixelRatio||1),pad=16,box=document.createElement('div'),sheet=(cls,f)=>{const c=document.createElement('canvas');c.className=cls;c.width=Math.ceil((360+pad*2)*q);c.height=Math.ceil((380+pad*2)*q);c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.setTransform(q,0,0,q,pad*q,pad*q);paperQ=q;f(g);return c};
  box.className='blub';box.style.cssText=`width:${(360+pad*2)*k}px;height:${(380+pad*2)*k}px;margin:${-pad*k}px`;const art=makeArt(q);
  box.append(sheet('bob',drawLogoBubble),sheet('sway',g=>drawLogoWhale(g,art)));return box}
