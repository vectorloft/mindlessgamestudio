/* The logo: a whale blowing a big paper bubble with the game's name in it. The app icon is the same bubble with a face, Blub.
   The logo sits in a box 360 wide and 380 tall. icons/icon-source.js draws the icon with blubBody and blubFace. */
const PUFFY={B:[62,[[12,50],[12,12],[34,12],[46,22],[46,38],[34,50],[12,50],[12,88],[37,88],[50,78],[50,61],[37,50]]],L:[54,[[12,12],[12,88],[42,88]]],U:[68,[[12,12],[12,68],[24,86],[44,86],[56,68],[56,12]]]};
function puffy(g,x,y,s,col,tilt,hop){ // BLUB in fat balloon letters
  const run=(p,dy=0)=>{g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b+dy):g.moveTo(a,b+dy));g.stroke()};let w=-5;for(const c of'BLUB')w+=PUFFY[c][0]+5;let left=-w/2;
  [...'BLUB'].forEach((c,i)=>{const[ww,p]=PUFFY[c];at(g,x+(left+ww/2)*s,y+hop[i]*s,s,tilt[i],()=>{g.translate(-ww/2,-50);g.lineJoin=g.lineCap='round';g.lineWidth=25;
    g.save();g.shadowColor='rgba(11,31,46,.4)';g.shadowBlur=6*paperQ;g.shadowOffsetY=4*paperQ;g.strokeStyle=shadeCol(col,.74);run(p,6);g.restore();g.strokeStyle=col;run(p);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=5;run([[7,30],[7,20]]);run([[7,10.5],[7.2,10]])});left+=ww+5})}
function blubBody(g,x,y,r){at(g,x,y,r/100,0,()=>{lit(g,round(0,0,100,100,40),'#A6E6FB',5);g.save();path(g,[round(0,0,100,100,40)]);g.clip();poly(g,round(-12,-13,104,102,40),'#C9F3FF');g.restore();g.strokeStyle=WHITE;g.lineWidth=4.5;path(g,[round(0,0,98,98,40)]);g.stroke();poly(g,round(-58,-60,18,10,16,0),WHITE);poly(g,round(-79,-34,6),WHITE)})}
function blubFace(g,x,y,s,mood){at(g,x,y,s,0,()=>{face(g,0,0,35,19,mood,0);poly(g,[[-21,25],[21,25],[15,42],[0,50],[-15,42]],INK);poly(g,round(0,40,10,6),'#F2607E')})}
function drawLogoBubble(g){blubBody(g,180,142,140);puffy(g,180,104,.88,RED,[-.07,.04,-.03,.07],[4,-3,3,-4]);puffy(g,180,184,.88,YEL,[.05,-.06,.05,-.05],[-3,4,-3,3]);g.lineWidth=2.5;g.strokeStyle='#F4FDFF';for(const[x,y,r]of[[324,262,9],[340,236,5]]){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}}
function drawLogoWhale(g,art){g.translate(168,326);g.rotate(-.1);g.scale(.46,.46);for(const[n,x,y,r]of[['whaleTail',-140,2,.1],['whale_happy',0,0,0],['whaleFin',-42,56,.1]]){const c=art[n];g.save();g.translate(x,y);g.rotate(r);g.drawImage(c,-c.w/2,-c.h/2,c.w,c.h);g.restore()}}
function makeLogo(k){ // two sheets, so the bubble can bob while the whale sways
  const q=k*Math.min(3,devicePixelRatio||1),pad=16,box=document.createElement('div'),sheet=(cls,f)=>{const c=document.createElement('canvas');c.className=cls;c.width=Math.ceil((360+pad*2)*q);c.height=Math.ceil((380+pad*2)*q);c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.setTransform(q,0,0,q,pad*q,pad*q);paperQ=q;f(g);return c};
  box.className='blub';box.style.cssText=`width:${(360+pad*2)*k}px;height:${(380+pad*2)*k}px;margin:${-pad*k}px`;const art=makeArt(q);
  box.append(sheet('bob',drawLogoBubble),sheet('sway',g=>drawLogoWhale(g,art)));return box}
