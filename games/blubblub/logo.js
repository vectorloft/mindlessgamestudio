/* The logo: a whale blowing a big paper bubble with the game's name in it. The app icon is the same bubble with a face, Blub.
   The logo sits in a box 360 wide and 380 tall. icons/icon-source.js draws the icon with blubBody and blubFace. */
// each letter: its width, its core (the soft edge adds 14 all round, 100 tall in all), and the holes in it
const FAT={B:[78,[[0,0],[33,0],[46,10],[46,24],[41,34],[50,45],[50,60],[38,72],[0,72]],[[25,17,8,6.5],[26,54,9,7.5]]],L:[76,[[0,0],[9,0],[9,66],[48,66],[48,72],[0,72]],[]],U:[86,[[0,0],[5,0],[5,56],[12,62],[46,62],[53,56],[53,0],[58,0],[58,54],[45,72],[13,72],[0,54]],[]]};
function fatBlub(g,x,y,s,col,tilt,hop){ // BLUB in chunky letters that squash up against each other
  const tight=7,L=[...'BLUB'],ink=(p,c,w,dy=0)=>{g.save();g.translate(0,dy);path(g,[p]);g.fillStyle=g.strokeStyle=c;g.fill();g.lineWidth=w;g.stroke();g.restore()},line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()},dark=shadeCol(col,.74);
  let left=-(L.reduce((n,c)=>n+FAT[c][0]-tight,tight))/2;
  L.forEach((c,i)=>{const[w,p,holes]=FAT[c];at(g,x+(left+w/2)*s,y+hop[i]*s,s,tilt[i],()=>{g.translate(14-w/2,-36);g.lineJoin=g.lineCap='round';
    g.save();g.shadowColor='rgba(11,31,46,.45)';g.shadowBlur=6*paperQ;g.shadowOffsetY=3*paperQ;ink(p,dark,28,8);g.restore();ink(p,shadeCol(col,.82),32);ink(p,dark,28,8);ink(p,col,28);
    for(const[a,b,rx,ry]of holes){const h=dy=>round(a,b+dy,rx,ry,16);poly(g,h(0),dark);g.save();path(g,[h(0)]);g.clip();poly(g,h(5),'#BDEBFB');g.restore()}
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=6.5;line(-5,20,-5,8);line(-3.5,-3,-3,-3.5)});left+=w-tight})}
function blubBody(g,x,y,r){at(g,x,y,r/100,0,()=>{lit(g,round(0,0,100,100,40),'#A6E6FB',5);g.save();path(g,[round(0,0,100,100,40)]);g.clip();poly(g,round(-12,-13,104,102,40),'#C9F3FF');g.restore();g.strokeStyle=WHITE;g.lineWidth=4.5;path(g,[round(0,0,98,98,40)]);g.stroke();poly(g,round(-58,-60,18,10,16,0),WHITE);poly(g,round(-79,-34,6),WHITE)})}
function blubFace(g,x,y,s,mood){at(g,x,y,s,0,()=>{face(g,0,0,35,19,mood,0);poly(g,[[-21,25],[21,25],[15,42],[0,50],[-15,42]],INK);poly(g,round(0,40,10,6),'#F2607E')})}
function drawLogoBubble(g){blubBody(g,180,142,140);fatBlub(g,180,104,.79,'#1F4FA8',[-.06,.04,-.03,.06],[3,-3,3,-3]);fatBlub(g,180,184,.79,'#4BA3EE',[.05,-.05,.04,-.05],[-2,4,-2,3]);g.lineWidth=2.5;g.strokeStyle='#F4FDFF';for(const[x,y,r]of[[324,262,9],[340,236,5]]){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}}
function drawLogoWhale(g,art){g.translate(168,326);g.rotate(-.1);g.scale(.46,.46);for(const[n,x,y,r]of[['whaleTail',-140,2,.1],['whale_happy',0,0,0],['whaleFin',-42,56,.1]]){const c=art[n];g.save();g.translate(x,y);g.rotate(r);g.drawImage(c,-c.w/2,-c.h/2,c.w,c.h);g.restore()}}
function makeLogo(k){ // two sheets, so the bubble can bob while the whale sways
  const q=k*Math.min(3,devicePixelRatio||1),pad=16,box=document.createElement('div'),sheet=(cls,f)=>{const c=document.createElement('canvas');c.className=cls;c.width=Math.ceil((360+pad*2)*q);c.height=Math.ceil((380+pad*2)*q);c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.setTransform(q,0,0,q,pad*q,pad*q);paperQ=q;f(g);return c};
  box.className='blub';box.style.cssText=`width:${(360+pad*2)*k}px;height:${(380+pad*2)*k}px;margin:${-pad*k}px`;const art=makeArt(q);
  box.append(sheet('bob',drawLogoBubble),sheet('sway',g=>drawLogoWhale(g,art)));return box}
