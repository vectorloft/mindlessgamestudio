
(()=>{'use strict';const $=id=>document.getElementById(id),g=$('game'),scene=$('scene'),chef=$('chef'),player=$('player'),overlay=$('overlay'),call=$('callout');const sound=window.ClockAudio||{unlock(){},play(){},fight(){},pause(){},resume(){},menu(){},finish(){},controls:'',bind(){}};const records=window.ClockRecords||{get:()=>({wins:0,losses:0,perfects:0,bestMs:null,bestGrade:null,bestCombo:0}),record:()=>null,totals:()=>({wins:0,losses:0,perfects:0,sRanks:0,combo:0,bestMs:Infinity}),awards:()=>[],time:()=> '—'};let performanceStats={elapsed:0,damage:0,counters:0,blocked:0,evades:0,combo:0},recordBack=null,recordTab='corporate';const overtime=window.ClockOvertime;let overtimeRun=null,dailyRun=null;const rewards=window.ClockRewards;const gear=window.ClockGear;const formatScore=n=>Number(n).toLocaleString('en-US');const LEVELS={1:{name:'CHEF SEAR',wind:3200,open:3800,damage:12,hit:[5,7],rageHit:12,rageEvade:16,award:'EMPLOYEE OF THE MINUTE'},2:{name:'SPECIAL DELIVERY',wind:2200,open:2700,damage:10,hit:[9,12],rageHit:9,rageEvade:12,award:'RETURN TO SENDER'},3:{name:'DR. DRILL',wind:1450,open:2450,damage:10,hit:[10,14],rageHit:10,rageEvade:12,award:'NO CAVITIES'},11:{name:'THE INTERN',wind:3300,open:3800,damage:12,hit:[5,7],rageHit:12,rageEvade:16,award:'PROBATION COMPLETE',win:'Your first promotion. Not bad for day one.',loss:'Looks like you need a little more training.'},12:{name:'THE OFFICE MANAGER',wind:2450,open:2900,damage:11,hit:[8,10],rageHit:11,rageEvade:14,award:'OFFICE POLITICS',win:'The office is under new management.',loss:'Your request has been denied.'},9:{name:'HR',wind:1850,open:2600,damage:10,hit:[10,13],rageHit:10,rageEvade:13,award:'REVIEW COMPLETE',win:'Performance review: exceeds expectations.',loss:'Please schedule a follow-up with HR.'},13:{name:'THE PRODUCT MANAGER',wind:1550,open:2350,damage:10,hit:[12,14],rageHit:10,rageEvade:12,award:'SHIPPED IT',win:'Finally, something made it to production.',loss:'Let’s circle back next quarter.'},8:{name:'SPRINT LORD',wind:1700,open:2050,damage:10,hit:[12,14],rageHit:10,rageEvade:14,award:'BUILD PASSED',win:'Production is stable. For now.',loss:'The build failed. Try another deployment.'},14:{name:'THE SCRUM MASTER',wind:1550,open:2150,damage:10,hit:[13,15],rageHit:10,rageEvade:10,award:'SPRINT COMPLETE',win:'Stand-up is officially over.',loss:'That story needs another sprint.'},15:{name:'THE DIRECTOR',wind:1450,open:1950,damage:10,hit:[14,16],rageHit:10,rageEvade:12,award:'PERFORMANCE APPROVED',win:'She’s approved your promotion.',loss:'Your approach needs another revision.'},16:{name:'THE VP',wind:1450,open:1900,damage:10,hit:[15,18],rageHit:10,rageEvade:12,award:'EXECUTIVE MATERIAL',win:'You’ve made it to the executive floor.',loss:'The leadership team has other plans.'},17:{name:'THE CFO',wind:1280,open:1850,damage:10,hit:[16,19],rageHit:10,rageEvade:12,award:'BALANCED THE BOOKS',win:'The numbers are in. You’re moving upstairs.',loss:'Your promotion didn’t fit the budget.'},10:{name:'THE BOSS',wind:1280,open:1900,damage:10,hit:[17,21],rageHit:10,rageEvade:12,award:'TOP OF THE LADDER',win:'You’ve conquered the corporate ladder. Now clock out.',loss:'Unfortunately, you’re working overtime.'},4:{name:'PIPE WRENCH',wind:1750,open:2450,damage:10,hit:[11,14],rageHit:10,rageEvade:12,award:'PRESSURE RELEASED',win:'Another leak fixed. Another shift done.',loss:'That’s going to need a service call.'},5:{name:'TORQUE',wind:1900,open:2150,damage:10,hit:[12,14],rageHit:10,rageEvade:12,award:'FULL SERVICE',win:'That engine is officially out of gear.',loss:'Back to the shop with you.'},6:{name:'COACH PAIN',wind:1600,open:1550,damage:10,hit:[13,16],rageHit:10,rageEvade:12,award:'PERSONAL RECORD',win:'No more reps. You earned your rest day.',loss:'Again! One more set.'},7:{name:'THE AUDITOR',wind:1420,open:2200,damage:10,hit:[14,15],rageHit:10,rageEvade:10,award:'BOOKS BALANCED',win:'The audit is complete. You passed.',loss:'Discrepancy detected.'},18:{name:'DOUBLE SHOT',wind:1400,open:1950,damage:10,hit:[13,16],rageHit:10,rageEvade:11,award:'PERFECT BREW',win:'That was a strong double shot.',loss:'Your order’s been remade.'},19:{name:'NIGHT SHIFT',wind:1400,open:2000,damage:10,hit:[14,17],rageHit:10,rageEvade:12,award:'SHIFT HANDED OFF',win:'Time to get some well-earned sleep.',loss:'Looks like another all-nighter.'},20:{name:'LAST CALL',wind:1300,open:2000,damage:10,hit:[16,19],rageHit:10,rageEvade:12,award:'HOUSE CLOSED',win:'Lights up. Everybody goes home.',loss:'The door stays closed tonight.'}};let level=1,chainLeft=0,chainTotal=0;
const PERKS={0:{name:'OVERTIME',desc:'Spinning uppercut for 12 damage. Interrupts one strike, not a whole combo.',source:'Starter perk'},1:{name:'SECOND HELPING',desc:'Finish your next 3-hit counter combo for 10 bonus damage.',source:'Defeat Chef Sear'},2:{name:'EXPRESS DELIVERY',desc:'Three rapid hits for 15 total damage. Interrupts one strike.',source:'Defeat Special Delivery'},3:{name:'LOCAL ANESTHETIC',desc:'Slow incoming attacks for 5 seconds.',source:'Defeat Dr. Drill'},11:{name:"BEGINNER'S LUCK",desc:'Recover up to 12 health when Rage is full.',source:'Defeat The Intern'},12:{name:'PAPERWORK',desc:'Deal 6 damage and open a short counter window. Multi-strike attacks still continue.',source:'Defeat The Office Manager'},9:{name:'MANDATORY MEETING',desc:'Block the next incoming strike. Counter only if it was the final strike.',source:'Defeat HR'},13:{name:'SCOPE CREEP',desc:'Your next opening allows up to five punches and lasts 0.8 seconds longer.',source:'Defeat The Product Manager'},8:{name:'SYSTEM OVERLOAD',desc:'Spinning uppercut for 14 damage. Interrupts one strike; no free counter.',source:'Defeat Sprint Lord'},14:{name:'RAPID SPRINT',desc:'For 5 seconds, counter punches are faster and deal 2 extra damage.',source:'Defeat The Scrum Master'},15:{name:'EXECUTIVE PRESSURE',desc:'Your next perfect dodge deals 8 damage; ordinary dodges deal 4. Two dodges total.',source:'Defeat The Director'},16:{name:'POWER TRIP',desc:'Take half damage from the next two incoming strikes.',source:'Defeat The VP'},17:{name:'EXPENSE ACCOUNT',desc:'Your next three successful counter punches each restore 4 health.',source:'Defeat The CFO'},10:{name:'GOLDEN PARACHUTE',desc:'Survive the next knockout and recover 20 health. Once per fight.',source:'Defeat The Boss'},4:{name:'PRESSURE RELEASE',desc:'Add 8 seconds to the clock (up to one minute) and recover 6 health.',source:'Defeat Pipe Wrench'},5:{name:'TURBO CHARGE',desc:'Your next two counter punches deal 4 extra damage each.',source:'Defeat Torque'},6:{name:'PERSONAL BEST',desc:'Complete your next three-hit combo to recover 10 health.',source:'Defeat Coach Pain'},7:{name:'TAX REFUND',desc:'Deal 10 instant damage and keep 15% of your Rage.',source:'Defeat The Auditor'},18:{name:'DOUBLE SHOT',desc:'Two fast hits for 10 total damage. Keep 25% Rage.',source:'Defeat Double Shot'},19:{name:'TRIAGE',desc:'Recover 18 health below 30 HP; otherwise recover 8.',source:'Defeat Night Shift'},20:{name:'LAST CALL',desc:'Deal 8 damage, or 14 when fewer than 20 seconds remain.',source:'Defeat Last Call'}};
let mode='corporate',equipped=0,pendingLevel=11,doubleNext=false,slowUntil=0,flurryHits=0,shield=false,extraHits=false,rapidUntil=0,pressure=0,lastDodge='',habit=0,vpRage=false,expense=0,bailout=false,bailoutUsed=false,bossStage=1,tauntEnd=0,turbo=0,fitness=false,flurryMax=3,flurryDamage=10;const maxCombo=()=>extraHits?5:3;
const PERK_GROUPS={Power:[0,2,7,8,18,20],Technique:[1,5,13,14,15],Defense:[3,9,12,16],Recovery:[4,6,10,11,17,19]};
const perkGroup=id=>Object.keys(PERK_GROUPS).find(k=>PERK_GROUPS[k].includes(Number(id)));
let armorHits=0,flurryResumeChain=false;
const perkBusy=()=>!!(doubleNext||shield||extraHits||now<slowUntil||now<rapidUntil||pressure>0||armorHits>0||expense>0||turbo>0||fitness||bailout||phase==='perk-flurry');
// Instant damage perks do not cancel an incoming strike. Give the actual
// uppercut contact time to land before accepting the activation.
const latePower=()=>[7,20].includes(equipped)&&phase==='wind'&&phaseEnd-now<=POWER_CONTACT+50;
const perkUnavailable=()=>perkBusy()||powerMotionLocked(now)||latePower()||!!(pendingImpact&&pendingImpact.at>now)||(equipped===10&&bailoutUsed)||(equipped===13&&phase==='open'&&combo>=3);
function powerMotionLocked(t=performance.now()){
 if(state!=='play'||player.dataset.pose!=='punch'||player.dataset.punchKind!=='power'||t>=poseEnd)return false;
 // A non-interrupting ability may be evaded out of AFTER contact if a new
 // strike enters its dodge window. Never replace the wind-up before contact.
 return !([7,20].includes(equipped)&&phase==='wind'&&t>=playerArtStart+POWER_CONTACT&&phaseEnd-t<=timing().evade);
}
function gainRage(amount){rage=clamp(rage+(perkBusy()?Math.ceil(amount/2):amount))}
function remainingChain(){return (phase==='wind'&&chainLeft>1)||phase==='chain-evaded'}
function interruptStrike(){const resume=remainingChain();if(!resume){endSignature();chainLeft=0}perfectCounter=false;return resume}
const config=()=>LEVELS[level];const tier=()=>Math.max(0,(CORPORATE.includes(level)?CORPORATE:SIDE).indexOf(level));// Hand-tuned difficulty curve: protect the first three learning fights and
// the already-demanding finals. The middle floors build pressure gradually.
const TIER_CURVE={
 wind:[1420,1343,1266,1160,1065,1000,925,850,800,727],
 open:[1500,1434,1368,1220,1130,1080,1000,950,920,906],
 evade:[570,545,520,480,448,420,390,365,355,345],
 idle:[540,509,478,430,390,355,320,290,265,261],
 hit:[7,8,10,12,14,15,16,17,17,18]
};
// Every attack still telegraphs through the same commit phase. Heavy swings
// allow more reaction time; fast professionals and followups have less.
const RIVAL_READ_WINDOWS={
 11:[0,25,0],12:[0,15,0],9:[0,15,0],13:[-16,15,-16],8:[-118,18,-118],
 14:[0,20,0],15:[-65,18,-45],16:[-5,25,0],17:[-5,18,0],10:[0,14,0],
 1:[10,35,0],2:[-5,18,0],3:[0,20,0],4:[0,24,-5],5:[-108,16,-108],
 6:[-75,18,0],7:[0,18,0],18:[-10,16,-8],19:[-4,22,0],20:[0,12,0]
};
const readWindow=(base,i)=>{
 if(phase!=='wind')return base;
 const profile=RIVAL_READ_WINDOWS[level],offset=profile[attack==='hook'?1:attack==='jab'?0:2];
 const followup=i>=4&&i<=8&&chainTotal>1&&chainLeft<chainTotal?8:0;
 return Math.max(320,base+offset-followup);
};
const timing=()=>{const i=tier();return {wind:TIER_CURVE.wind[i],open:TIER_CURVE.open[i],evade:readWindow(TIER_CURVE.evade[i],i),idle:TIER_CURVE.idle[i],damage:Math.round(8-i*.25),hit:TIER_CURVE.hit[i],rageHit:8-Math.floor(i/3),rageEvade:9-Math.floor(i/3)}};const coachEnabled=()=>level===11&&!overtimeRun&&!dailyRun;let punchHand=0,evadeCooldown=0,blockUntil=0,tauntCount=0,hitZone='any',heldZone='head',targetLesson=0,learnTargets=false;
let targetingLearned=false;try{targetingLearned=localStorage.getItem('clock-out-targeting-v2')==='done'}catch{}
const targeting=()=>tier()>=3;
// Readable, fixed target sequences give rivals unique counter rhythms
// without surprise damage or hidden requirements. Every next target is shown.
const RIVAL_TARGET_PATTERNS={
 8:['head','head','body'],14:['body','head','head'],15:['head','body','head'],
 16:['body','body','head'],17:['head','body','body'],10:['head','body','head','body'],
 5:['head','body','body'],6:['body','body','head'],7:['head','body','head'],
 18:['head','head','body'],19:['body','head','body'],20:['head','body','head','body']
};
const chooseZone=()=>{
 if(!targeting())return 'any';
 if(learnTargets)return targetLesson===0?'head':'body';
 const pattern=RIVAL_TARGET_PATTERNS[level];
 if(pattern&&!learnHands)return pattern[(Math.max(0,round-1)+combo)%pattern.length];
 return tier()>=7?((round+combo)%2?'head':'body'):(attack==='hook'?'body':'head');
};
const targetTraining=()=>learnTargets&&phase==='open';
let handLearned=false,learnHands=false,handLesson=0,lastCounterHand='',alternating=true,heldHand='right';
try{handLearned=localStorage.getItem('clock-out-hands-v1')==='done'}catch{}
const otherHand=h=>h==='left'?'right':'left';
const handTraining=()=>learnHands&&!learnTargets&&phase==='open';
const requiredHand=()=>phase!=='open'||learnTargets||tier()<4?'any':
 handTraining()?(handLesson===0?'left':'right'):
 combo===0?otherHand(chef.dataset.hand):(tier()>=7||level===7||level===15&&enemy<=65||[5,8].includes(level)&&enemy<=50)?otherHand(lastCounterHand):'any';
const autoHand=()=>requiredHand()==='any'?otherHand(lastCounterHand):requiredHand();
function playerPunch(hand='right',zone='head',el=player,kind='regular'){
 el.dataset.hand=hand;el.dataset.hitZone=zone;el.dataset.punchKind=kind;
 const aim=aimPunch(el,hand,zone,kind);
 if(el===player){punchAim=aim;if(kind==='power')punchEnd=Math.max(punchEnd,now+POWER_SPAN)}
 pose(el,'punch');
 if(el!==player){if(kind==='power'&&!reducedMotionArt()){practicePower={el,aim,start:performance.now()};paintPracticePower(practicePower.start);queueFrame()}else{el.dataset.artFrame=kind==='power'?'uppercut-contact':'target-contact';if(kind==='power'){paintSpinFrame(el,8);paintPracticeContact(aim)}writePunchVisual(kind==='power'?pinUppercut(spinGloves()[2],aim.contact,0,1.065):aim.motion,el)}}
}
function completeHandLesson(){handLesson++;if(handLesson>=2){learnHands=false;handLearned=true;try{localStorage.setItem('clock-out-hands-v1','done')}catch{}$('coach').hidden=true;phaseEnd=now+Math.max(1300,timing().open);show('HANDS MASTERED!','good',650)}}
// Distinct workplace-themed last-stand flurries. Their length increases with career tier.
const SIGNATURES={
 11:['PROBATION PANIC',['jab','hook'],1.12],12:['DENIED!',['right','hook'],1.02],9:['FINAL WARNING',['hook','jab'],1.13],
 13:['LAST-MINUTE PIVOT',['jab','right','hook'],1.04],8:['PRODUCTION OUTAGE',['left','right','left'],.97],
 14:['SPRINT DEADLINE',['hook','left','hook'],.98],15:['PERFORMANCE REVIEW',['right','left','hook'],1.05],
 16:['HOSTILE TAKEOVER',['left','hook','right'],.96],17:['BUDGET FREEZE',['right','hook','hook'],1.04],
 10:['YOU’RE FIRED!',['left','right','hook','left'],.92],
 1:['KITCHEN NIGHTMARE',['hook'],1.24],2:['SPECIAL DELIVERY',['jab','right'],1.09],3:['ROOT CANAL',['hook','jab'],1.15],
 4:['BURST PIPE',['hook','left','hook'],1.06],5:['REDLINE',['right','left','right'],.97],
 6:['ONE MORE REP!',['jab','hook','jab'],1.06],7:['FINAL AUDIT',['left','right','hook'],1.03],
 18:['TRIPLE ESPRESSO',['jab','jab','hook'],.93],19:['CODE BLUE',['right','hook','left'],1.05],20:['CLOSING TIME',['hook','right','left','hook'],.96]
};
let signatureUsed=false,signatureActive=null,perfectCounter=false,perfectUntil=0,comboUntil=0;

// Each rival has a readable cadence, not a random difficulty spike.
// style, guard tempo (seconds), round-by-round wind multiplier, idle offsets
// (ms), counter-window offset (ms), ordinary single-strike pattern.
// Existing feints, chains, phase changes and signature attacks still own their
// attack selection. Coaching, target lessons and hand lessons remain untimed.
const RIVAL_PERSONALITIES={
 11:['nervous',.85,[1.04,1.12,.96,1.08],[35,90,20],75,['jab','hook','jab','jab','hook']],
 12:['measured',1.48,[1.06,.94,1.04,.92],[80,-20,55],30,['jab','hook','right','jab']],
 9:['calculating',1.86,[1.1,.94,1.14,.96],[100,20,70],-35,['jab','hook','right','hook']],
 13:['restless',.98,[.96,1.12,.92,1.04],[-30,80,-65],-115,['jab','right','hook','left']],
 8:['restless',.73,[.91,1.04,.94,1.06],[-65,25,-45],-305,['left','right','hook']],
 14:['rhythmic',.9,[1,.98,1.03,.97],[-45,15,-30],95,['left','hook','right']],
 15:['calculating',1.7,[1.12,.93,1.05,.90],[95,-35,45],-165,['jab','jab','hook','right']],
 16:['heavy',1.98,[1.07,.94,1.04,.92],[100,-25,80],70,['jab','hook','right']],
 17:['measured',1.65,[1.10,.92,1.08,.94],[30,100,-45],-75,['jab','right','hook']],
 10:['commanding',2.2,[1.06,.96,1.12,.90],[55,-45,95],-25,['left','hook','right']],
 1:['heavy',1.95,[1.12,1.06,1.12,1.04],[90,65,30],110,['jab','hook','hook','jab']],
 2:['rhythmic',1.05,[.93,1.05,.94,1.03],[-45,45,15],-10,['jab','right','jab','hook']],
 3:['calculating',2.04,[1.08,.92,1.12,.96],[30,100,55],-25,['jab','hook']],
 4:['heavy',1.72,[1.07,1.12,.95,1.02],[85,-35,60],-100,['jab','hook','hook','left']],
 5:['restless',.91,[1.04,.92,1.03,.91],[-25,-70,25],-280,['left','right','hook']],
 6:['rhythmic',.8,[.96,1.05,.96,1.05],[-65,15,-45],-250,['jab','hook','jab','hook']],
 7:['measured',1.52,[1.04,.98,1.04,.98],[65,10,65],65,['left','right']],
 18:['nervous',.56,[.91,.94,1.02,.92],[-80,20,-50],30,['jab','hook']],
 19:['calculating',1.9,[1.06,.92,1.08,.96],[70,25,-25],-45,['jab','hook','left','right']],
 20:['commanding',1.25,[1.03,.91,1.07,.93],[-30,50,-45],-30,['left','right','hook']]
};
const personality=()=>RIVAL_PERSONALITIES[level];
const cycleValue=(values,n)=>values[Math.max(0,n-1)%values.length];
const ordinaryAttack=()=>level===11&&teaching()?(round===1?'jab':'hook'):cycleValue(personality()[5],round);
const rivalIdle=()=>Math.max(150,(timing().idle+cycleValue(personality()[3],round))*(tier()>=2&&enemy<=40?.72:1));
const rivalOpening=()=>Math.max(760,timing().open+personality()[4]+(attack==='hook'?55:0));
const chainReward=()=>level===14&&chainTotal>=3?85:level===7&&chainTotal>=2?60:level===18&&chainTotal>=3?420:0;
function syncRivalPersonality(){const p=personality();g.dataset.rivalStyle=p[0];g.style.setProperty('--rival-guard-tempo',p[1]+'s');}
const perfectWindow=()=>{
 const base=Math.max(125,195-tier()*7);
 // A short commitment must not inadvertently make half of every fast
 // attack a perfect dodge. Precision scales to the actual tell.
 return [5,8,6,15].includes(level)?Math.min(base,Math.max(90,Math.round(timing().evade*.28))):base;
};
const heldDodgeGrace=()=>tier()<3?100:tier()<6?80:60;
function endSignature(){signatureActive=null;g.dataset.signature='false';}
let perkFlashUntil=0,readyAnnounced=false;
let playerArtStart=0,rivalArtStart=0,parryArtStart=0;
// Contact atlas registration: measured glove centres and waist anchors in
// each square cell. Authored arm trajectories, not mirrored right-hand art.
const PUNCH_ART={
 'left-head':{glove:[.91,.30],waist:[.39,.96]},
 'right-head':{glove:[.89,.19],waist:[.33,.97]},
 'left-body':{glove:[.85,.63],waist:[.32,.96]},
 'right-body':{glove:[.87,.59],waist:[.33,.97]},
 power:{glove:[.41,.075],waist:[.51,.98]}
};
const POWER_SPAN=780,POWER_CONTACT=272;
// A shared pose rig from the approved hand-centered 20-drawing spin.
const SPIN_KNOTS=[[0,0,310,630,0,1],[245,0,310,630,0,1],[300,1,302,637,2,1],[345,2,290,649,6,1],[390,3,285,654,8,1],[435,4,291,646,5,1],[480,5,300,620,0,1.01],[515,6,307,580,-5,1.025],[550,7,314,540,-8,1.04],[585,8,320,501,-10,1.05],[625,9,326,462,-9,1.06],[665,10,327,440,-6,1.06],[705,11,323,429,-3,1.06],[745,12,316,426,0,1.06],[785,13,309,433,3,1.055],[825,14,301,450,5,1.05],[865,15,294,477,7,1.035],[910,16,289,518,8,1.025],[960,17,292,569,6,1.015],[1010,18,301,622,3,1.005],[1060,19,310,649,1,1],[1130,19,310,640,0,1],[1215,0,310,630,0,1],[2000,0,310,630,0,1]];
const SPIN_GLOVE_TRACK=[[480,390,465],[515,342,420],[550,312,315],[585,300,208],[625,300,130],[650,300,85],[680,300,65],[710,300,53],[745,300,48],[780,300,55],[820,300,69],[865,300,88],[890,300,115]];
const SPIN_HEAD_TRACK=[[865,306,203],[910,313,235],[940,309,254]];
const SPIN_GLOVES=[[.652,.57],[.623,.355],[.508,.21],[.508,.21],[.522,.067],[.522,.067],[.522,.067],[.513,.069],[.515,.069],[.510,.072]];
const SPIN_WAISTS=[[.39,.95],[.39,.79],[.39,.78],[.39,.78],[.40,.78],[.39,.78],[.47,.83],[.47,.83],[.47,.83],[.47,.83],[.52,.83],[.52,.83],[.52,.83],[.52,.83],[.52,.83],[.52,.83],[.54,.82],[.54,.79],[.43,.80],[.47,.80]];
const UPPERCUT_ART=Object.fromEntries(['classic','female-a','female-b','male-b'].map(id=>[id,{contact:{glove:[.71,.16],waist:[.47,.98]}}]));
// Per-character registered glove centers prevent small drawing differences
// from becoming a sideways jump. The motion path is identical.
const SPIN_FIGHTER_GLOVES={
 'female-a':[[.66,.58],[.63,.34],[.50,.195],[.51,.195],[.515,.078],[.515,.075],[.518,.077],[.516,.077],[.511,.078],[.515,.076]],
 'female-b':[[.66,.59],[.64,.35],[.507,.21],[.515,.21],[.516,.083],[.518,.083],[.515,.078],[.515,.08],[.51,.076],[.515,.079]],
 'male-b':[[.66,.60],[.64,.35],[.50,.21],[.51,.21],[.52,.075],[.515,.075],[.518,.07],[.515,.073],[.515,.075],[.51,.075]]
};
const spinGloves=()=>SPIN_FIGHTER_GLOVES[fighterChoice]||SPIN_GLOVES;
const FIGHTER_TYPES=[
 {id:'classic',name:'THE ORIGINAL',style:'Classic · Male'},
 {id:'female-a',name:'THE STRIKER',style:'Braided bun · Female'},
 {id:'female-b',name:'THE CHALLENGER',style:'Auburn bob · Female'},
 {id:'male-b',name:'THE CONTENDER',style:'Close crop · Male'}
];
const FIGHTER_CONTACTS={
 'female-a':{'left-head':{glove:[.89,.28],waist:[.36,.98]},'right-head':{glove:[.90,.20],waist:[.37,.98]},'left-body':{glove:[.85,.73],waist:[.32,.98]},'right-body':{glove:[.82,.82],waist:[.37,.98]},power:{glove:[.49,.08],waist:[.52,.98]}},
 'female-b':{'left-head':{glove:[.90,.25],waist:[.35,.98]},'right-head':{glove:[.90,.18],waist:[.35,.98]},'left-body':{glove:[.84,.81],waist:[.32,.98]},'right-body':{glove:[.84,.82],waist:[.37,.98]},power:{glove:[.76,.09],waist:[.46,.98]}},
 'male-b':{'left-head':{glove:[.89,.26],waist:[.30,.98]},'right-head':{glove:[.89,.17],waist:[.36,.98]},'left-body':{glove:[.86,.82],waist:[.35,.98]},'right-body':{glove:[.89,.73],waist:[.34,.98]},power:{glove:[.57,.08],waist:[.57,.98]}}
};
const fighterArt=(hand,zone,power=false)=>{const art=FIGHTER_CONTACTS[fighterChoice]||PUNCH_ART;return power?UPPERCUT_ART[fighterChoice].contact:art[hand+'-'+zone]||art['right-head']};
let fighterChoice='classic';
try{const saved=localStorage.getItem('clock-out-player-v1');if(FIGHTER_TYPES.some(f=>f.id===saved))fighterChoice=saved}catch{}
function selectFighter(id){if(!FIGHTER_TYPES.some(f=>f.id===id))return false;fighterChoice=id;g.dataset.playerType=id;try{localStorage.setItem('clock-out-player-v1',id)}catch{}gear?.apply(g,rewards?.selected(cleared,records)||'original',id);return true}
const neutralPunch=()=>[0,0,0,1];
let punchOrigin=neutralPunch(),punchVisual=neutralPunch(),punchAim=null,impactFinishAt=0,practicePower=null,pendingImpact=null,activeImpactUntil=0;
function resetMotionArt(){clearImpact();impactFinishAt=0;practicePower=null;playerArtStart=rivalArtStart=parryArtStart=0;punchOrigin=neutralPunch();punchVisual=neutralPunch();punchAim=null;setData(player,'punchKind','regular');setData(player,'punchVisual','idle');setData(player,'artFrame','base');setData(chef,'artFrame','base')}
function playerMiddle(p,hand){return p==='punch'?(hand==='left'?'left-mid':'right-mid'):p==='left'||p==='right'?'side-mid':p==='duck'?'duck-mid':p==='block'?'brace':p==='hit'?'hurt':'base'}
const motionPreference=typeof document.documentElement!=='undefined'&&typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const reducedMotionArt=()=>!!motionPreference?.matches;
const poseOrigin=p=>({left:[-6,0,-5,1],right:[3,0,3,1],duck:[0,6,0,1],hit:[-3,4,-5,1],block:[0,1,0,1]})[p]||neutralPunch();
const mixPose=(a,b,t)=>{const u=Math.max(0,Math.min(1,t)),e=u*u*(3-2*u);return a.map((v,i)=>v+(b[i]-v)*e)};
const cap=(v,min,max)=>Math.max(min,Math.min(max,v));
const rotatePoint=(x,y,rad,scale)=>[scale*(x*Math.cos(rad)-y*Math.sin(rad)),scale*(x*Math.sin(rad)+y*Math.cos(rad))];
// Solve once at punch input using the visible target before HUD/KO/recoil
// changes it. Fit the contact glove while keeping the waist horizontally
// planted; a modest forward/up reach is allowed, rather than a sideways lunge.
function solvePunchAim(art,tx,ty,power=false){
 const root=[.5,.95],guard=[.39,.95],ax=art.glove[0]-art.waist[0],ay=art.glove[1]-art.waist[1],dx=tx-guard[0],dy=ty-guard[1];
 let angle=(Math.atan2(dy,dx)-Math.atan2(ay,ax))*180/Math.PI;
 angle=((angle+540)%360)-180;angle=cap(angle,-48,38);
 const scale=cap(Math.hypot(dx,dy)/Math.max(.1,Math.hypot(ax,ay)),power?1.08:.84,power?1.36:1.32),rad=angle*Math.PI/180;
 const waist=rotatePoint(art.waist[0]-root[0],art.waist[1]-root[1],rad,scale);
 const fist=rotatePoint(art.glove[0]-root[0],art.glove[1]-root[1],rad,scale);
 const planted=[guard[0]-root[0]-waist[0],guard[1]-root[1]-waist[1]];
 const driftX=cap(tx-root[0]-fist[0]-planted[0],-.065,.065);
 const driftY=cap(ty-root[1]-fist[1]-planted[1],-.29,.23);
 const x=planted[0]+driftX,y=planted[1]+driftY;
 return {motion:[x*100,y*100,angle,scale],contact:[root[0]+fist[0]+x,root[1]+fist[1]+y],waist:[guard[0]+driftX,guard[1]+driftY]};
}
function aimPunch(el,hand,zone,kind){
 const practice=el!==player,arena=practice?el.parentElement:scene,rival=practice?$('practiceRival'):chef;
 const rr=rival?.getBoundingClientRect?.(),ar=arena?.getBoundingClientRect?.(),gr=g.getBoundingClientRect?.();
 const bounds=ar?.width&&ar?.height?ar:gr,artZone=zone==='body'?'body':'head',power=kind==='power',art=fighterArt(hand,artZone,power);
 // offset metrics are untransformed, so consecutive punches never re-aim
 // from a partially recoiled pose. Scene scaling is compensated separately.
 const actualW=arena?.offsetWidth||bounds?.width||390,actualH=arena?.offsetHeight||bounds?.height||844;
 const w=el.offsetWidth||actualW*(practice?.94:1.03),h=el.offsetHeight||w;
 const px=Number.isFinite(el.offsetLeft)?el.offsetLeft:actualW*(practice?-.05:-.13),py=Number.isFinite(el.offsetTop)?el.offsetTop:actualH*(practice?1.05:.91)-h;
 const sx=(bounds?.width||actualW)/actualW,sy=(bounds?.height||actualH)/actualH;
 let x=rr?.width?rr.left+rr.width*(artZone==='body'?.59:.51):bounds.left+bounds.width*.55;
 let y=rr?.height?rr.top+rr.height*(artZone==='body'?.58:power?.32:.25):bounds.top+bounds.height*.4;
 const active=!practice&&!power&&g.dataset.target===artZone,required=g.dataset.counterHand||'any';
 const marker=active?$('targetMarker'):null,mr=marker&&!marker.hidden?marker.getBoundingClientRect?.():null;
 if(mr?.width&&mr?.height&&(required==='any'||required===hand)){x=mr.left+mr.width/2;y=mr.top+mr.height/2}
 else if(!power&&rr?.width)x+=rr.width*(hand==='left'?-.085:.085);
 const tx=((x-bounds.left)/sx-px)/w,ty=((y-bounds.top)/sy-py)/h;
 el.style.setProperty('--fighter-contact-x',art.glove[0]*100+'%');el.style.setProperty('--fighter-contact-y',art.glove[1]*100+'%');const result=solvePunchAim(art,tx,ty,power);
 // Register the impact to the solved, actually rendered glove rather than
 // the requested target (the solver may clamp the reach). Scene-local
 // coordinates move with the fighters if the camera shakes.
 return {...result,zone:artZone,target:[tx,ty],impact:[(px+result.contact[0]*w)/actualW*100,(py+result.contact[1]*h)/actualH*100]};
}
function writePunchVisual(v,el=player){
 if(el===player)punchVisual=v;
 el.style.setProperty('--punch-transform','translate('+v[0].toFixed(2)+'%,'+v[1].toFixed(2)+'%) rotate('+v[2].toFixed(2)+'deg) scale('+v[3].toFixed(3)+')');
}
// Hermite interpolation of the approved animation: interpolated motion at
// display refresh rate, independent of the 20 authored silhouettes.
function spinInterp(list,t,indices){
 let i=list.findIndex((a,i)=>i<list.length-1&&t>=a[0]&&t<list[i+1][0]);
 if(i<0)i=t<list[0][0]?0:list.length-2;
 const a=list[i],b=list[i+1],p=list[Math.max(0,i-1)],q=list[Math.min(list.length-1,i+2)],dt=b[0]-a[0],u=cap((t-a[0])/dt,0,1);
 return {i,u,v:indices.map(j=>{const m0=(b[j]-p[j])/Math.max(1,b[0]-p[0])*dt,m1=(q[j]-a[j])/Math.max(1,q[0]-a[0])*dt;return cap((2*u**3-3*u*u+1)*a[j]+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*b[j]+(u**3-u*u)*m1,Math.min(a[j],b[j]),Math.max(a[j],b[j]))})};
}
function spinEase(t){t=cap(t,0,1);return t*t*(3-2*t)}
function pinUppercut(pivot,anchor,angle=0,scale=1){
 const w=rotatePoint(pivot[0]-.5,pivot[1]-.95,angle*Math.PI/180,scale);
 return [(anchor[0]-.5-w[0])*100,(anchor[1]-.95-w[1])*100,angle,scale];
}
function uppercutMotion(elapsed,aim,origin=neutralPunch()){
 const t=245+cap(elapsed/POWER_SPAN,0,1)*970;
 const {i,u,v}=spinInterp(SPIN_KNOTS,t,[2,3,4,5]);
 const k=u<.5?SPIN_KNOTS[i][1]:SPIN_KNOTS[i+1][1];
 let [x,y,r,s]=v,pivot=SPIN_WAISTS[k];
 const glove=k>=6&&k<=15;
 if(glove){pivot=spinGloves()[k-6];[x,y]=spinInterp(SPIN_GLOVE_TRACK,t,[1,2]).v;r=k<10?-4+4*cap((t-515)/115,0,1):0;s=k<10?1.025+.04*cap((t-515)/110,0,1):1.065}
 else if(k===16){pivot=[.50,.278];[x,y]=spinInterp(SPIN_HEAD_TRACK,t,[1,2]).v;r=3;s=.94}
 // The old preview was 600×680, on a 465px character rig. Convert
 // its anchors to local player coordinates; align the rise to contact.
 const contactX=.39+(300-310)/465,contactY=.95+(208-630)/465;
 const follow=spinEase((t-480)/105)*(1-spinEase((t-930)/240));
 let target=[.39+(x-310)/465+(aim.contact[0]-contactX)*follow,.95+(y-630)/465+(aim.contact[1]-contactY)*follow];
 let motion=pinUppercut(pivot,target,r,s);
 if(t<300)motion=mixPose(origin,motion,(t-245)/55);
 if(k===0&&t>1130)return ['punch-guard',mixPose(motion,neutralPunch(),(t-1130)/85),0];
 return [t<570?'uppercut-load':t<650?'uppercut-contact':t<1010?'uppercut-rise':'uppercut-recover',motion,k];
}
function paintSpinFrame(el,k){
 const gloves=[[.75,.49],[.68,.67],[.69,.72],[.69,.75],[.70,.58],[.76,.43],...spinGloves(),[.20,.22],[.25,.40],[.72,.51],[.73,.48]];
 const p=gloves[k]||gloves[0];
 const badge=[[.40,.45],[.43,.48],[.43,.52],[.45,.50],[.43,.48],[.45,.43],[.44,.49],[.50,.43],[.43,.42],[.43,.42],[.35,.37],[.35,.37],[.35,.37],[.35,.37],[.35,.37],[.35,.37],[.31,.40],[.43,.47],[.42,.47],[.44,.47]][k];
 el.dataset.spinFrame=String(k);
 el.style.setProperty('--spin-cell-x',(k%4/3*100)+'%');el.style.setProperty('--spin-cell-y',(Math.floor(k/4)/4*100)+'%');
 el.style.setProperty('--spin-glove-x',p[0]*100+'%');el.style.setProperty('--spin-glove-y',p[1]*100+'%');
 el.style.setProperty('--spin-badge-x',badge[0]*100+'%');el.style.setProperty('--spin-badge-y',badge[1]*100+'%');el.style.setProperty('--spin-badge-angle',(k>=8&&k<=15?-55:-25)+'deg');el.style.setProperty('--spin-trail-opacity',k>=6&&k<=16?'0.82':'0');
}
function paintPracticeContact(aim){
 const rival=$('practiceRival'),burst=$('practiceImpact');if(!rival||!burst)return;
 pose(rival,'stun');rival.classList.add('practice-contact');
 burst.style.setProperty('--practice-impact-x',aim.impact[0].toFixed(2)+'%');burst.style.setProperty('--practice-impact-y',aim.impact[1].toFixed(2)+'%');
 burst.classList.add('pop');
}
function paintPracticePower(t){
 const p=practicePower;if(!p)return;
 const [art,v,k]=uppercutMotion(Math.max(0,t-p.start),p.aim);paintSpinFrame(p.el,k);
 setData(p.el,'artFrame',art);writePunchVisual(v,p.el);
 if(!p.contactShown&&t>=p.start+POWER_CONTACT&&t<p.start+POWER_SPAN){p.contactShown=true;paintPracticeContact(p.aim);combatFeedback('uppercut')}
 if(t>=p.start+POWER_SPAN){pose(p.el,'guard');pose($('practiceRival'),'guard');$('practiceRival').classList.remove('practice-contact');$('practiceImpact').classList.remove('pop');practicePower=null}
}
function punchMotion(elapsed,span){
 const power=player.dataset.punchKind==='power',contact=punchAim?.motion||neutralPunch();
 if(power&&punchAim){const [art,v,k]=uppercutMotion(elapsed,punchAim,punchOrigin);paintSpinFrame(player,k);writePunchVisual(v);return art}
 const strikeAt=Math.min(34,span*.25),releaseAt=Math.min(77,span*.46),returnAt=Math.max(releaseAt+12,span*.66),guardAt=span-18;
 const middle=playerMiddle('punch',player.dataset.hand);
 let art='target-contact',v;
 if(elapsed<strikeAt){art=middle;v=mixPose(punchOrigin,[0,0,0,1],elapsed/strikeAt)}
 else if(elapsed<releaseAt){v=contact}
 else if(elapsed>=guardAt){art='punch-guard';v=neutralPunch()}
 else if(elapsed>=returnAt){art=middle;v=mixPose([contact[0]*.18,contact[1]*.18,contact[2]*.18,1],neutralPunch(),(elapsed-returnAt)/(guardAt-returnAt))}
 else {v=mixPose(contact,[contact[0]*.18,contact[1]*.18,contact[2]*.18,1],(elapsed-releaseAt)/(returnAt-releaseAt))}
 writePunchVisual(v);return art;
}
function markMotionPose(el,p,previous){
 if(el===player)playerArtStart=now;
 if(reducedMotionArt()){if(el===player&&p==='punch'){setData(el,'punchVisual','active');setData(el,'artFrame',el.dataset.punchKind==='power'?'uppercut-contact':'target-contact');if(el.dataset.punchKind==='power')paintSpinFrame(el,8);writePunchVisual(el.dataset.punchKind==='power'&&punchAim?pinUppercut(spinGloves()[2],punchAim.contact,0,1.065):punchAim?.motion||neutralPunch());return}if(el===player)setData(el,'punchVisual','idle');setData(el,'artFrame','base');return}
 if(el===player){
  if(p==='punch'){if(el.dataset.punchKind==='power')paintSpinFrame(el,0);punchOrigin=previous==='punch'?punchVisual:poseOrigin(previous);writePunchVisual(punchOrigin);setData(el,'punchVisual','active')}
  else setData(el,'punchVisual','idle');
  setData(el,'artFrame',p==='punch'&&el.dataset.punchKind==='power'?'uppercut-load':playerMiddle(p,el.dataset.hand))
 }
 if(el===chef){rivalArtStart=now;setData(el,'artFrame',level===11?({guard:'idle-mid',jabwind:'jab-mid',wind:'hook-mid',strike:'strike-mid',stun:'recoil-mid'})[p]||'base':'base')}
}
function updateMotionArt(t){
 if(reducedMotionArt()){if(player.dataset.pose!=='punch'){setData(player,'punchVisual','idle');setData(player,'artFrame','base')}setData(chef,'artFrame','base');return}
 const p=player.dataset.pose,elapsed=Math.max(0,t-playerArtStart),remaining=poseEnd-t;
 let art='base';
 if(p==='punch'){const span=Math.max(90,poseEnd-playerArtStart);art=punchMotion(elapsed,span)}
 else if(p==='left'||p==='right'||p==='duck'){if(elapsed<55||remaining<62)art=playerMiddle(p,player.dataset.hand)}
 else if(p==='block')art='brace';
 else if(p==='hit')art=elapsed<190?'hurt':'brace';
 setData(player,'artFrame',art);
 if(level!==11){setData(chef,'artFrame','base');return}
 const r=chef.dataset.pose,age=Math.max(0,t-rivalArtStart);
 let rArt='base';
 if(chef.classList.contains('parry')){if(t-parryArtStart<48)rArt='brace-mid'}
 else if(r==='guard'&&age<105)rArt='idle-mid';
 else if(r==='jabwind'&&age<105)rArt='jab-mid';
 else if(r==='wind'&&age<118)rArt='hook-mid';
 else if(r==='strike'&&age<38)rArt='strike-mid';
 else if(r==='stun'&&!pendingImpact&&age<52)rArt='recoil-mid';
 setData(chef,'artFrame',rArt)
}
function clearCombatEffects(){resetMotionArt();perkFlashUntil=0;readyAnnounced=false;endSignature();signatureUsed=false;perfectCounter=false;perfectUntil=comboUntil=0;g.dataset.perfect='false';g.dataset.finisher='false';}
function startSignature(t){const sig=SIGNATURES[level];signatureUsed=true;signatureActive=sig;g.dataset.signature='true';chainLeft=chainTotal=sig[1].length;beginAttack(t,sig[1][0],config().wind);show(sig[0],'danger',650)}
function nextSignature(t){const sig=signatureActive;beginAttack(t,sig[1][chainTotal-chainLeft],config().wind)}

// Combat state remains frame-accurate. DOM painting is conditional; tracking
// the moving aim marker is the only visual geometry read during an open window.
const setData=(el,k,v)=>{if(el.dataset[k]!==v)el.dataset[k]=v};
const setProp=(el,k,v)=>{if(el[k]!==v)el[k]=v};
const setStyle=(el,k,v)=>{if(el.style[k]!==v)el.style[k]=v};
let targetPaintAt=-Infinity,lastTarget='any',lastFrameHud=-Infinity,lastHudPhase='';
function targetHud(){
 const marker=$('targetMarker'),anchor=$('targetAnchor'),target=g.dataset.target,active=target!=='any';
 setProp(marker,'hidden',!active);
 if(!active){lastTarget='any';targetPaintAt=-Infinity;return}
 const side=g.dataset.counterHand||'any',label=(side==='any'?'':side.toUpperCase()+' · ')+(target==='body'?'BODY':'HEAD');setProp(marker,'textContent',label);
 if(lastTarget===target+side&&now>=targetPaintAt&&now-targetPaintAt<34)return;
 lastTarget=target+side;targetPaintAt=now;
 const a=anchor.getBoundingClientRect(),b=g.getBoundingClientRect();
 if(a.width&&b.width){setStyle(marker,'left',(a.left+a.width/2-b.left+(side==='left'?-a.width*.52:side==='right'?a.width*.52:0))+'px');setStyle(marker,'top',(a.top+a.height/2-b.top)+'px');setStyle(marker,'width',Math.max(54,a.width)+'px')}
}
function targetCoach(){const coach=$('coach');if(handTraining()){setProp(coach,'hidden',false);setProp(coach,'textContent','NEW · '+(desktop?(requiredHand()==='left'?'Hold Shift + ':'')+(hitZone==='body'?'J':'F'):'Tap the glowing '+requiredHand()+' side')+' to counter. No rush.');return}if(!targetTraining())return;setProp(coach,'hidden',false);setProp(coach,'textContent',(targetLesson===0?'NEW · AIM YOUR PUNCHES. ':'NOW SWITCH TARGETS. ')+(desktop?(hitZone==='head'?'Press F / SPACE for the head.':'Press J for the body.'):'Tap the glowing '+hitZone+' target.')+' No rush.')}
// Runtime prewarming is intentionally bounded. Keep only paths, not decoded
// Image objects from previous bouts. CSS can always request an evicted texture.
const warmQueue=[],warmActive=new Set(),warmComplete=new Set();
function rememberWarm(path){warmComplete.delete(path);warmComplete.add(path);if(warmComplete.size>32)warmComplete.delete(warmComplete.values().next().value)}
function pumpWarm(){
 if(typeof Image!=='function'||document.hidden||window.ClockNative?.active===false)return;
 // On iOS, avoid queuing speculative sprite decodes during a live attack.
 // The intro and idle beats still get a chance to warm the next pose.
 if(window.ClockNative&&state==='play'&&!cinema&&phase!=='idle')return;
 const limit=window.ClockNative?1:2;
 while(warmActive.size<limit&&warmQueue.length){
  const path=warmQueue.shift(),img=new Image();warmActive.add(path);let done=false,timer;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;warmActive.delete(path);if(ok)rememberWarm(path);pumpWarm()};
  img.decoding='async';img.onerror=()=>finish(false);img.onload=()=>{if(typeof img.decode==='function'){try{img.decode().then(()=>finish(true),()=>finish(false))}catch{finish(false)}}else finish(true)};
  timer=setTimeout(()=>{finish(false);img.removeAttribute?.('src')},4000);
  try{img.src=window.ClockAsset?window.ClockAsset(path):path}catch{finish(false)}
 }
}
function warmArt(path){
 if(!path||typeof Image!=='function'||warmComplete.has(path)||warmActive.has(path)||warmQueue.includes(path))return;
 if(window.ClockBootLoaded?.delete(path)){rememberWarm(path);return}
 warmQueue.push(path);pumpWarm()
}
function discardWarmQueue(){warmQueue.length=0}
function prewarmPunchArt(){
 for(const n of ['uppercut-'+fighterChoice+'.webp',...(fighterChoice==='classic'?['chef-sear-sprites.webp','player-target-punches.webp','player-power-uppercut.webp','player-worn-sprites.webp','player-critical-sprites.webp','player-left-punches.webp','player-motion-fresh.webp','player-motion-worn.webp','player-motion-critical.webp']:['fighter-'+fighterChoice+'.webp'])])warmArt('assets/'+n)
}
const rivalDamageAtlases={9:['hr-sprites','rival-blocks-2'],11:['intern-sprites','intern-motion'],12:['office-manager-sprites','office-manager-extra'],13:['product-manager-sprites','rival-blocks-2'],14:['scrum-master-sprites','rival-blocks-2']};
function prewarmRivalDamage(id){for(const condition of ['worn','critical'])for(const atlas of rivalDamageAtlases[id]||[])warmArt('assets/'+atlas+'-'+condition+'.webp')}
function ensureGear(){if(rewards)gear?.apply(g,rewards.selected(cleared,records),fighterChoice)}
function prewarmBlock(id){
 const group=id<=6?1:id<=10||id===13||id===14?2:3;
 warmArt(id===11||id===12?'assets/rookie-extra-poses.webp':'assets/rival-blocks-'+group+'.webp')
}
function prewarmKnockout(id){warmArt(window.ClockKnockoutArt?.[id])}
const homeMarkup=overlay.innerHTML,settingsMarkup=$('settingsTemplate').innerHTML;let practicePreview=false,practiceReturn=null;let menuPage='title',practiceStep=0,practiceHits=0,practiceBusy=false,practiceLastHand='',practiceSession=0,practiceTouch=null,practiceAdvanceTimer=0;let cleared=new Set();try{const saved=JSON.parse(localStorage.getItem('clock-out-cleared-v1')||'[]');if(Array.isArray(saved))cleared=new Set(saved.filter(n=>Number.isInteger(n)&&LEVELS[n]))}catch{}try{const n=Number(localStorage.getItem('clock-out-equipped-v1')||0);if(PERKS[n]&&(n===0||cleared.has(n)))equipped=n}catch{}const hasPerks=()=>cleared.size>0;const desktop=typeof matchMedia==="function"&&matchMedia("(hover:hover) and (pointer:fine)").matches&&!/(?:^|[?&])controls=touch(?:&|$)/.test(window.location?.search||"");g.dataset.input=desktop?"keyboard":"touch";let state='menu',phase='idle',hp=100,enemy=100,rage=0,left=60000,phaseEnd=0,last=0,attack='jab',defense='',defenseEnd=0,poseEnd=0,punchEnd=0,callEnd=0,flashEnd=0,combo=0,round=0,pausedAt=0,wasState='',startX=0,startY=0,started=0,pointer=null,gestureConsumed=false,drag=null,attackSerial=0,now=0,heldPunch=false;
const TAUNTS={"1":["YOU CALL THAT A PUNCH?","I'VE HAD TOUGHER SOUFFLÉS."],"2":["RETURN TO SENDER, LOSER.","MY MAILBAG HITS HARDER."],"3":["I'VE SEEN TOUGHER BABY TEETH.","OPEN WIDE, CHAMP."],"4":["YOU HIT LIKE A LEAKY FAUCET.","CALL A PROFESSIONAL."],"5":["YOU'RE RUNNING ON EMPTY.","THAT'S ALL YOU'VE GOT?"],"6":["MY WARMUP HITS HARDER.","THAT WAS EMBARRASSING."],"7":["YOUR PERFORMANCE DOESN'T ADD UP.","ZERO RETURN ON INVESTMENT."],"8":["I'VE SEEN BETTER CODE FROM AN INTERN.","SKILL ISSUE. REJECTED."],"9":["THIS IS WHY YOU'RE ON A PIP.","WE'LL KEEP YOUR RESUME ON FILE."],"10":["YOU'RE REPLACEABLE.","I COULD FIRE YOU WITH ONE FINGER."],"11":["FIRST DAY AND I'M ALREADY BETTER.","DID YOU LIE ON YOUR RESUME?"],"12":["I'VE SEEN BETTER FROM THE TEMP.","DENIED. TRY ACTUALLY WORKING."],"13":["YOUR OUTPUT IS PATHETIC.","I'M CUTTING YOU FROM THE ROADMAP."],"14":["YOU'RE THE BLOCKER.","THAT'S NOT EVEN A STORY POINT."],"15":["IS THAT YOUR BEST WORK?","YOU'RE NOT PROMOTION MATERIAL."],"16":["YOU'RE NOT IN MY LEAGUE.","LET'S PUT YOU BACK IN THE MAILROOM."],"17":["YOU'RE A COST CENTER.","I'M CUTTING YOUR BUDGET. AND YOU."],"18":["THAT PUNCH WAS DECAF.","YOU'RE NOT EVEN WORTH A TIP."],"19":["I'VE SEEN MORE LIFE IN A WAITING ROOM.","YOU NEED A NAP."],"20":["YOU'RE NOT GETTING IN, KID.","GO HOME. YOU'RE EMBARRASSING YOURSELF."]};
// Taunts are rare, clearly separated dialogue beats, never interruptions to attack chains.
const LATE_TAUNTS={1:"YOU'RE NOT EVEN ON THE MENU.",2:"I'LL DELIVER YOUR RESIGNATION.",3:"YOU'LL NEED AN APPOINTMENT AFTER THIS.",4:"YOU'RE THE LEAK I NEED TO FIX.",5:"YOU'RE BEYOND REPAIR.",6:"DON'T QUIT BEFORE THE LAST REP.",7:"YOUR CAREER IS A WRITE-OFF.",8:"YOU'RE A BUG. I'M THE PATCH.",9:"I'VE ALREADY FILED YOUR PAPERWORK.",10:"I DON'T EVEN KNOW YOUR NAME.",11:"IMAGINE LOSING TO THE INTERN.",12:"I'M DENYING YOUR PROMOTION.",13:"CONSIDER YOUR ROLE DEPRECATED.",14:"YOU'RE GETTING CUT FROM THE TEAM.",15:"YOU'RE WAY OUT OF YOUR DEPTH.",16:"BACK TO THE MAILROOM.",17:"YOU'RE NOT WORTH THE HEADCOUNT.",18:"YOU'RE GETTING DECAF NEXT TIME.",19:"YOUR SHIFT ISN'T OVER YET.",20:"THIS IS YOUR LAST WARNING."};
let lastTauntAt=0,blockedAtTaunt=0,tauntDuration=0;
function hideTaunt(){tauntEnd=0;$('taunt').hidden=true;g.dataset.taunting='false';g.dataset.tauntPaused='false'}
function maybeTaunt(t){
 if(round<3||teaching()||learnTargets||learnHands||tauntCount>=2||enemy<=0||hp<=0||performanceStats.elapsed-lastTauntAt<(tauntCount?10500:6500))return false;
 const blocked=performanceStats.blocked-blockedAtTaunt>=3;
 if(!(blocked||Math.min(hp,enemy)<=(tauntCount?30:62)))return false;
 const line=tauntCount===0?TAUNTS[level][1]:LATE_TAUNTS[level];
 ++tauntCount;lastTauntAt=performanceStats.elapsed;blockedAtTaunt=performanceStats.blocked;
 tauntDuration=Math.min(4000,Math.max(2800,1500+line.length*44));tauntEnd=t+tauntDuration;phase='taunt';phaseEnd=tauntEnd;g.dataset.phase='taunt';g.dataset.taunting='true';g.dataset.tauntPaused='false';
 const b=$('taunt');$('tauntSpeaker').textContent=config().name;$('tauntLine').textContent='“'+line+'”';b.style.setProperty('--taunt-duration',tauntDuration+'ms');b.hidden=false;
 call.classList.remove('visible');clearImpact();g.dataset.perfect=g.dataset.finisher='false';perfectUntil=comboUntil=0;
 heldPunch=false;resetPointer();defense='';defenseEnd=punchEnd=0;pose(player,'guard');pose(chef,'watch');chef.dataset.direction='';guide('');hud();return true;
}
function tickTaunt(t){const delta=Math.max(0,t-last);last=t;heldPunch=false;
 // Preserve remaining timed perk effects and clock during the dialogue.
 if(slowUntil>t-delta)slowUntil+=delta;if(rapidUntil>t-delta)rapidUntil+=delta;
 if(t>=tauntEnd){hideTaunt();phase='idle';g.dataset.phase='idle';phaseEnd=t+400;pose(chef,'guard');pose(player,'guard');guide('');hud()}
}
const clamp=(n)=>Math.max(0,Math.min(100,n));
function guide(kind=''){const coach=$('coach');if(state==='play'&&!coachEnabled())kind='';const active=state==='play'&&!cinema&&teaching()&&!!kind;coach.hidden=!active;if(active)coach.textContent=kind==='punch'?'TRAINING · His guard is open. '+(desktop?'Use F / Shift + F':'Tap left and right 3 times')+' to counter!':kind==='duck'?'TRAINING · A wide swing is coming. '+(desktop?'Press ↓ or S':'Drag or swipe down')+' to duck.':'TRAINING · Read the cue, then '+(desktop?'press the arrow key':'drag or swipe in the indicated direction')+'. No rush!';g.dataset.guide=kind;const controls=document.querySelectorAll('[data-action]');controls.forEach(b=>b.classList.toggle('guided',kind==='dodge'?(b.dataset.action==='left'||b.dataset.action==='right'):kind===b.dataset.action));const h=$('hint');h.classList.toggle('guide',!!kind);h.textContent=desktop?(kind==='dodge'?'PRESS A / D OR ← / →':kind==='left'?'PRESS A OR ←':kind==='right'?'PRESS D OR →':kind==='duck'?'PRESS S OR ↓':kind==='punch'?'HOLD SPACE / F · '+maxCombo()+' HITS':'F: head · J: body · SHIFT: left hand'):(kind==='dodge'?'←  DRAG TO DODGE  →':kind==='left'?'←  DRAG LEFT':kind==='right'?'DRAG RIGHT  →':kind==='duck'?'↓  DRAG DOWN TO DUCK':kind==='punch'?'TAP TO COUNTER · '+maxCombo()+' HITS':'TAP LEFT / RIGHT · DRAG TO EVADE');}
function teaching(){return coachEnabled()&&round<=2}function opening(){return (teaching()||learnTargets||learnHands)?Infinity:now+rivalOpening()+chainReward()+(extraHits?800:0)+(perfectCounter?180:0)}function matches(a){return attack==='hook'?a==='duck':attack==='left'||attack==='right'?a===attack:a==='left'||a==='right'}
function combatFeedback(name,kind=name,delay=0){if(sound.cue)sound.cue(name,kind,delay);else sound.play(name)}
function evade(a,allowPerfect=true){if(drag&&drag.serial===attackSerial)drag.used=true;performanceStats.evades++;const perfect=allowPerfect&&!teaching()&&Number.isFinite(phaseEnd)&&phaseEnd-now>=-50&&phaseEnd-now<=perfectWindow();combatFeedback(perfect?'perfect':'dodge');if(perfect){perfectCounter=true;perfectUntil=now+500;g.dataset.perfect='true';gainRage(4);}if(level===15&&a!=='duck'){habit=a===lastDodge?habit+1:1;lastDodge=a}defense=a;defenseEnd=now+340;poseEnd=defenseEnd;pose(player,a);pose(chef,'strike');gainRage(timing().rageEvade);phase=chainLeft>1?'chain-evaded':'evaded';hitZone=chooseZone();phaseEnd=now+145;guide('');if(perfect&&!coachEnabled())show('PERFECT DODGE!','perfect',800);else if(coachEnabled())show(chainLeft>1?(chainLeft-1)+' MORE!':a==='duck'?'NICE DUCK!':'NICE DODGE!','good',180);if(pressure>0){pressure--;const damage=perfect?8:4;enemy=clamp(enemy-damage);impact('special');show('PRESSURE! −'+damage,'good',180);if(!enemy){hud();finish(true);return}}hud()}const pose=(el,p)=>{const previous=el.dataset.pose;if(previous!==p&&p==='guard'){el.dataset.returnPose=previous||'guard';el.dataset.returnZone=el.dataset.hitZone||'any';el.dataset.returnHand=el.dataset.hand||'right'}if(el===chef&&p==='strike'){el.classList.remove('parry');blockUntil=0}el.dataset.pose=p;if(previous!==p||p==='punch'||p==='stun'||p==='strike')markMotionPose(el,p,previous);if(el===chef&&p==='guard')el.dataset.stance=round%2?'alt':'base'};const show=(t,type='good',ms=550)=>{if(state==='play'&&!coachEnabled()&&type==='cue'){call.classList.remove('visible');return}call.textContent=t;call.className='callout visible '+type;callEnd=now+ms};function impactPoint(kind,zone){
 const sr=scene.getBoundingClientRect(),el=kind==='hurt'?player:chef,r=el.getBoundingClientRect();
 if(!sr.width||!sr.height||!r.width||!r.height)return [55,48];
 let x=r.left+r.width*(kind==='hurt'?.52:.51),y=r.top+r.height*(kind==='hurt'?.22:zone==='body'?.58:zone==='head'?.25:.43);
 if(kind!=='hurt'&&zone!=='any'&&g.dataset.target===zone){const a=$('targetMarker').getBoundingClientRect();if(a.width&&a.height){x=a.left+a.width/2;y=a.top+a.height/2}}
 return [(x-sr.left)/sr.width*100,(y-sr.top)/sr.height*100];
}
// Feedback is visual-only: damage, input windows and timers still resolve on
// the original combat clock. On contact we fire *all* audiovisual cues together.
const IMPACT_PROFILES={
 tap:{camera:[.48,.22,.15],recoil:[2.2,-2.1,4,1.01],ms:175,peak:1.05},
 cross:{camera:[.68,.28,.22],recoil:[3.2,-2.6,6,1.02],ms:195,peak:1.11},
 body:{camera:[.35,.38,.12],recoil:[.9,2.0,-3,.945],ms:205,peak:1.08},
 block:{camera:[0,0,0],recoil:[0,0,0,1],ms:145,peak:1.02},
 finisher:{camera:[1.12,.48,.36],recoil:[4.9,-4.2,10,1.035],ms:245,peak:1.20},
 perfect:{camera:[1.35,.58,.42],recoil:[5.4,-4.8,11,1.04],ms:260,peak:1.24},
 power:{camera:[1.45,.85,.38],recoil:[2.8,-7.0,9,1.06],ms:320,peak:1.28},
 hurt:{camera:[.95,.6,.26],recoil:[0,0,0,1],ms:220,peak:1.13},
 perk:{camera:[.86,.42,.24],recoil:[3.7,-3.3,7,1.025],ms:220,peak:1.15}
};
function clearImpact(keepPending=false){
 if(!keepPending)pendingImpact=null;
 activeImpactUntil=0;
 $('burst').classList.remove('pop');scene.classList.remove('shake');chef.classList.remove('recoil','parry');$('flash').classList.remove('hit');
}
function impactProfile(kind,physical,power,zone){
 if(kind==='block'||kind==='hurt')return kind;
 if(power)return 'power';
 if(physical&&kind==='krak'&&combo===maxCombo())return perfectCounter?'perfect':'finisher';
 if(kind==='special')return 'perk';
 if(physical&&zone==='body')return 'body';
 return kind==='pow'||kind==='krak'?'cross':'tap';
}
function paintImpact(t){
 if(activeImpactUntil&&t>=activeImpactUntil){activeImpactUntil=0;$('burst').classList.remove('pop');scene.classList.remove('shake');chef.classList.remove('recoil')}
 const cue=pendingImpact;if(!cue||t<cue.at)return;
 pendingImpact=null;
 const {kind,profile,hitSound,haptic,cycle,stagger,point}=cue,b=$('burst'),spec=IMPACT_PROFILES[profile];
 activeImpactUntil=t+Math.max(300,spec.ms);
 if(stagger)pose(chef,'stun');
 chef.dataset.impactProfile=profile;scene.dataset.impactProfile=profile;b.dataset.impactProfile=profile;
 b.style.setProperty('--impact-x',point[0].toFixed(2)+'%');b.style.setProperty('--impact-y',point[1].toFixed(2)+'%');
 b.classList.add('pop');
 if(kind==='block'){
  chef.classList.add('parry');parryArtStart=t;if(level===11&&!reducedMotionArt())setData(chef,'artFrame','brace-mid');
  blockUntil=t+Math.min(200,phase==='wind'&&Number.isFinite(phaseEnd)?Math.max(55,phaseEnd-t-95):200);
 }else{
  chef.classList.remove('parry');blockUntil=0;scene.classList.add('shake');
  if(kind==='hurt'){$('flash').classList.add('hit');flashEnd=t+150}
  else if(chef.dataset.pose==='stun'){rivalArtStart=t;chef.classList.add('recoil');if(level===11&&!reducedMotionArt())setData(chef,'artFrame','recoil-mid')}
 }
 combatFeedback(hitSound,haptic);
}
const impact=(kind='bam',zone='any',stagger=false)=>{
 const b=$('burst');clearImpact();b.dataset.fx=kind;
 const physical=!!(player.dataset.pose==='punch'&&punchAim&&kind!=='hurt'&&now-playerArtStart<85),power=physical&&player.dataset.punchKind==='power';
 const actualZone=physical?punchAim.zone:zone;
 setData(b,'powerContact',String(power));setData(b,'contactDelay',String(physical));b.dataset.zone=actualZone;
 const point=physical?punchAim.impact:impactPoint(kind,zone);
 const span=Math.max(90,poseEnd-playerArtStart),delay=physical&&!reducedMotionArt()?(power?POWER_CONTACT:Math.min(34,span*.25)):0;
 b.style.setProperty('--impact-delay',delay.toFixed(1)+'ms');
 b.style.setProperty('--impact-x',point[0].toFixed(2)+'%');b.style.setProperty('--impact-y',point[1].toFixed(2)+'%');
 const profile=impactProfile(kind,physical,power,actualZone),spec=IMPACT_PROFILES[profile],dir=player.dataset.hand==='left'?-1:1;
 const hitSound=kind==='block'?'block':kind==='hurt'?'hurt':kind==='special'?(power?'uppercut':'special'):kind==='krak'?'heavy':actualZone==='body'?'body':kind==='pow'?'cross':'hit';
 const haptic=profile==='perfect'?'perfect-counter':profile==='finisher'?'finisher':hitSound;
 const cycle=b.dataset.cycle==='b'?'a':'b';b.dataset.cycle=cycle;chef.dataset.cycle=cycle;scene.dataset.cycle=cycle;
 b.dataset.impactProfile=profile;scene.dataset.impactProfile=profile;chef.dataset.impactProfile=profile;
 const [cx,cy,cr]=spec.camera;
 // A heavy body blow folds the torso rather than lifting the head.
 const [rx,ry,rr,rs]=physical&&actualZone==='body'&&['finisher','perfect','perk'].includes(profile)?[1.6,3.9,-6,.92]:spec.recoil;
 scene.style.setProperty('--contact-kick-x',(dir*cx)+'%');scene.style.setProperty('--contact-kick-y',(-cy)+'%');scene.style.setProperty('--contact-kick-r',(dir*cr)+'deg');
 scene.style.setProperty('--contact-motion-ms',spec.ms+'ms');
 chef.style.setProperty('--contact-recoil-x',(dir*rx)+'%');chef.style.setProperty('--contact-recoil-y',ry+'%');chef.style.setProperty('--contact-recoil-r',(dir*rr)+'deg');chef.style.setProperty('--contact-recoil-s',String(rs));chef.style.setProperty('--contact-motion-ms',spec.ms+'ms');
 b.style.setProperty('--contact-peak',String(spec.peak));
 pendingImpact={kind,profile,hitSound,haptic,point,cycle,stagger,at:now+delay};
 if(delay===0)paintImpact(now);
 else if(chef.dataset.pose==='stun'&&level===11)setData(chef,'artFrame','base');
};
function syncPerkVisual(){setData(g,'equippedPerk',hasPerks()?String(equipped):'none');const active=state==='play'&&!cinema&&phase!=='taunt'&&(now<perkFlashUntil||!!g.dataset.boost||phase==='perk-flurry');setData(g,'perkVisual',!hasPerks()?'none':active?'active':g.dataset.perkReady==='true'?'ready':'equipped')}
function hud(){if(state==='play'&&enemy>0)sound.intensity?.(enemy);setData(g,'counterHand',state==='play'&&!cinema&&!powerMotionLocked(now)&&combo<maxCombo()?requiredHand():'any');setData(g,'target',state==='play'&&enemy>0&&!cinema&&phase==='open'&&!powerMotionLocked(now)&&combo<maxCombo()?hitZone:'any');targetHud();if(state==='play'&&!cinema)targetCoach();setData(g,'hasPerk',String(hasPerks()));const healthStage=state==='menu'?'fresh':hp<=25?'critical':hp<=60?'worn':'fresh';setData(g,'health',healthStage);const rivalHealth=state==='menu'||state==='practice'?'fresh':enemy<=25?'critical':enemy<=60?'worn':'fresh';setData(g,'rivalHealth',rivalHealth);const indicator=$('healthStatus');const labelHealth=healthStage==='critical'?'CRITICAL':healthStage==='worn'?'WORN':'';if(indicator.textContent!==labelHealth)indicator.textContent=labelHealth;setProp(indicator,'hidden',!labelHealth);setData(g,'enraged',(level===8&&enemy<=50||level===16&&enemy<=55||level===17&&enemy<=50||level===10&&enemy<=65||level===5&&enemy<=65||level===20&&left<=20000)?'true':'false'); setStyle($('hp'),'width',hp+'%');setStyle($('enemy'),'width',enemy+'%');setStyle($('rage'),'width',rage+'%');setProp($('special'),'disabled',!hasPerks()||rage<100||state!=='play'||phase==='taunt'||perkUnavailable());const label=latePower()&&rage>=100?'WAIT FOR OPENING':turbo>0?'TURBO '+turbo+'/2':fitness?'3 HIT REWARD READY':bailout?'PARACHUTE READY':equipped===10&&bailoutUsed?'PARACHUTE USED':expense>0?'EXPENSE '+expense+'/3':doubleNext?'COMBO BOOST READY':shield?'MEETING READY':extraHits?'5 HIT READY':now<slowUntil?'SLOWED':now<rapidUntil?'SPRINT ACTIVE':pressure>0?'PRESSURE '+pressure+'/2':armorHits>0?'POWER TRIP '+armorHits+'/2':PERKS[equipped].name;if($('special').textContent!==label)$('special').textContent=label;const perkHint=$('gesturePerk'),ready=!$('special').disabled&&!cinema;if(rage<100||!hasPerks())readyAnnounced=false;if(ready&&!readyAnnounced){readyAnnounced=true;combatFeedback('ready')}setData(g,'perkReady',String(ready));const gestureLabel=ready?'↑ SWIPE UP · '+label:label;if(perkHint.textContent!==gestureLabel)perkHint.textContent=gestureLabel;setData(g,'dark',level===19&&phase==='blackout'&&state==='play'?'true':'false');setData(g,'boost',turbo>0?'turbo':fitness?'fitness':bailout?'bailout':expense>0?'expense':doubleNext?'double':shield?'shield':extraHits?'scope':now<slowUntil?'slow':now<rapidUntil?'rapid':pressure>0?'pressure':armorHits>0?'armor':'');syncPerkVisual();setStyle($('remaining'),'width',Math.max(0,Math.ceil(left/100)*100/600)+'%');const secs=Math.max(0,Math.ceil(left/1000));setProp($('clock'),'textContent',overtimeRun||dailyRun?Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'):left<=0?'OVERTIME':'4:59:'+String(Math.floor((60000-left)/1000)).padStart(2,'0'));const runStatus=$('runStatus');setProp(runStatus,'hidden',!overtimeRun&&!dailyRun);setData(g,'overtime',String(!!overtimeRun));setData(g,'daily',String(!!dailyRun));if(dailyRun){const label='DAILY · '+dailyRun.name;if(runStatus.textContent!==label)runStatus.textContent=label;}if(overtimeRun){const label='BOUT '+(overtimeRun.wins+1)+ ' · '+formatScore(overtimeRun.score)+' PTS';if(runStatus.textContent!==label)runStatus.textContent=label;}}
function storeWin(){const first=!hasPerks();cleared.add(level);if(first)equipped=level;syncPerkVisual();try{localStorage.setItem('clock-out-cleared-v1',JSON.stringify([...cleared]));if(first)localStorage.setItem('clock-out-equipped-v1',String(equipped))}catch{}}
function menuState(){discardWarmQueue();practicePreview=false;practiceReturn=null;practiceSession++;practiceTouch=null;clearTimeout(practiceAdvanceTimer);practiceAdvanceTimer=0;practiceBusy=false;clearCombatEffects();menuPage='home';$('arcadeTitle').hidden=true;overlay.classList.remove('home-screen');overlay.classList.remove('practice-screen');g.classList.remove('practicing');overtimeRun=null;dailyRun=null;g.dataset.daily='false';overlay.classList.remove('reward-screen');g.dataset.overtime='false';overlay.classList.remove('overtime-screen');overlay.classList.remove('result-screen');clearCinema();sound.menu();hideTaunt();g.classList.add('menu-mode');heldPunch=false;resetPointer();state='menu';guide('');call.classList.remove('visible');$('flash').classList.remove('hit');$('burst').classList.remove('pop');overlay.classList.remove('victory');overlay.classList.remove('loadout');overlay.classList.remove('records');doubleNext=false;slowUntil=0;shield=false;extraHits=false;rapidUntil=0;pressure=0;armorHits=0;flurryResumeChain=false;lastDodge='';habit=0;vpRage=false;expense=0;bailout=bailoutUsed=false;bossStage=1;turbo=0;fitness=false;flurryMax=3;flurryDamage=10;overlay.hidden=false;pose(player,'guard');pose(chef,'guard');chef.dataset.direction='';hud()}
function showHome(){menuState();ensureGear();overlay.classList.add('home-screen');g.dataset.level='1';$('opponentName').textContent=LEVELS[1].name;overlay.classList.remove('fight-select');overlay.innerHTML=homeMarkup;$('start').onclick=()=>{sound.unlock();showSelect()};$('careerHome').onclick=()=>showRecords(showHome);bindOvertimeHome();bindRewardHome();bindHomeExtras();sound.bind()}
const CORPORATE=[11,12,9,13,8,14,15,16,17,10],SIDE=[1,2,3,4,5,6,7,18,19,20];
const ROSTER={1:{title:'CHEF SEAR',desc:'Chef · Slow, heavy hooks'},2:{title:'SPECIAL DELIVERY',desc:'Mail carrier · Quick two-hit deliveries'},3:{title:'DR. DRILL',desc:'Dentist · Delayed strikes'},4:{title:'PIPE WRENCH',desc:'Plumber · Punishes blocked punches'},5:{title:'TORQUE',desc:'Mechanic · Fast strikes, shifting targets'},6:{title:'COACH PAIN',desc:'Personal trainer · Body shots, quick recovery'},7:{title:'THE AUDITOR',desc:'Accountant · Mirrored attacks, alternating hands'},18:{title:'DOUBLE SHOT',desc:'Barista · Caffeinated flurries'},19:{title:'NIGHT SHIFT',desc:'Nurse · Blackouts and late double attacks'},20:{title:'LAST CALL',desc:'Bouncer · Pressure as time runs out'},8:{title:'SPRINT LORD',desc:'Engineering manager · Quick reads, shifting targets'},9:{title:'HR',desc:'Fake openings · Performance Review'},10:{title:'THE BOSS',desc:'CEO · Controlled strikes, three phases'},11:{title:'THE INTERN',desc:'Rookie · Nervous jabs, big openings'},12:{title:'THE OFFICE MANAGER',desc:'Gatekeeper · Measured double attacks'},13:{title:'THE PRODUCT MANAGER',desc:'Mid-fight pivots · Scope Creep'},14:{title:'THE SCRUM MASTER',desc:'Agile enthusiast · Builds to four-hit combos'},15:{title:'THE DIRECTOR',desc:'Reads repeated dodges · Alternating hands'},16:{title:'THE VP',desc:'Two-phase power swings · Power Trip'},17:{title:'THE CFO',desc:'Finance · Delays and Rage-draining hits'}};
function isCorporate(n){return CORPORATE.includes(n)}
function available(n){if(!LEVELS[n])return false;const idx=CORPORATE.indexOf(n);return idx<=0||cleared.has(CORPORATE[idx-1])||cleared.has(n)}
function nextFight(n){const list=isCorporate(n)?CORPORATE:SIDE;const next=list[list.indexOf(n)+1];return available(next)?next:null}
function bindOvertimeHome(){const b=$('overtimeHome');if(!b)return;const unlocked=!!overtime?.unlocked(cleared);b.textContent=unlocked?'OVERTIME MODE':'OVERTIME · UNLOCK';b.classList.toggle('unlocked',unlocked);b.onclick=showOvertime}
function showOvertime(){
 menuState();overlay.classList.remove('fight-select');overlay.classList.add('overtime-screen');
 const unlocked=!!overtime?.unlocked(cleared),count=overtime?.required.filter(n=>cleared.has(n)).length||0,best=overtime?.best()||{score:0,streak:0},pool=overtime?.pool(cleared)||[];
 overlay.innerHTML='<div class="roster-top"><button class="roster-back" id="otBack" aria-label="Back to title">← BACK</button><span class="roster-brand">CLOCK <b>OUT!</b></span></div><div class="ot-header"><div class="eyebrow">SURVIVAL MODE</div><h2>OVER<span>TIME!</span></h2><p>One shift. No full recovery.</p></div><div class="ot-scoreboard"><div><span>HIGH SCORE</span><b>'+formatScore(best.score)+'</b></div><div><span>BEST STREAK</span><b>'+best.streak+'</b></div></div><div class="ot-rules"><div><b>RIVALS</b><span>Fight opponents you’ve already defeated.</span></div><div><b>HEALTH</b><span>Recover up to 15 HP after each knockout.</span></div><div><b>TIME</b><span>60 seconds per fight. Each circuit gets tougher.</span></div></div>'+ (unlocked?'<label class="ot-perk">EQUIPPED PERK<select id="otPerk">'+Object.keys(PERKS).filter(k=>canEquip(Number(k))).map(k=>'<option value="'+k+'" '+(equipped===Number(k)?'selected':'')+'>'+PERKS[k].name+'</option>').join('')+'</select></label><div class="ot-pool">'+pool.length+' RIVALS IN ROTATION'+(best.streak<5?' · OVERTIME GREEN '+best.streak+'/5':'')+'</div><button class="primary ot-primary" id="otStart">START OVERTIME</button>':'<div class="ot-locked"><strong>UNLOCK OVERTIME</strong><span>Clear the Intern, Office Manager and HR.</span><div class="ot-progress"><i style="width:'+count/3*100+'%"></i></div><span>'+count+' / 3 PROMOTIONS</span></div><button class="primary" id="otUnlock">CONTINUE CAREER</button>');
 $('otBack').onclick=showHome;if(unlocked){$('otPerk').onchange=()=>{const n=Number($('otPerk').value);if(canEquip(n)){equipped=n;syncPerkVisual();try{localStorage.setItem('clock-out-equipped-v1',String(n))}catch{}}};$('otStart').onclick=beginOvertime}else $('otUnlock').onclick=()=>{mode='corporate';showSelect()};
}
function beginOvertime(){
 if(!overtime?.unlocked(cleared)){showOvertime();return}
 overtimeRun=overtime.create(cleared);overlay.classList.remove('overtime-screen');start(overtime.current(overtimeRun))
}
function overtimeSummary(reason='CLOCKED OUT'){
 if(!overtimeRun)return;const r=overtimeRun;clearCinema();overtime.end(r);sound.menu();hideTaunt();heldPunch=false;resetPointer();state='over';guide('');hud();
 const best=overtime.best();overlay.classList.remove('victory','result-screen');overlay.classList.add('overtime-screen');overlay.hidden=false;
 overlay.innerHTML='<div class="eyebrow">'+reason+'</div><h2 class="ot-end-title">SHIFT<br><span>COMPLETE</span></h2><div class="ot-scoreboard"><div><span>FINAL SCORE</span><b>'+formatScore(r.score)+'</b></div><div><span>RIVALS DEFEATED</span><b>'+r.wins+'</b></div></div>'+(overtime.isBest(r)?'<div class="ot-new-best">NEW PERSONAL BEST!</div>':'')+'<div class="ot-facts"><div><b>'+r.perfects+'</b><span>PERFECT FIGHTS</span></div><div><b>'+formatScore(best.score)+'</b><span>HIGH SCORE</span></div><div><b>'+best.streak+'</b><span>BEST STREAK</span></div></div><button class="primary ot-primary" id="otAgain">TRY AGAIN</button><button class="secondary" id="otSetup">OVERTIME MENU</button><button class="menu-link" id="otHome">BACK TO TITLE</button>';
 $('otAgain').onclick=beginOvertime;$('otSetup').onclick=showOvertime;$('otHome').onclick=showHome
}
function finishOvertime(win,timeout){
 const r=overtimeRun;if(!r||r.ended)return;
 state='over';sound.finish(win,timeout);hideTaunt();heldPunch=false;resetPointer();guide('');hud();
 const result=()=>{if(!win){overtimeSummary(timeout?'TIME’S UP':'KNOCKED OUT');return}const next=roundResult.next;overlay.classList.remove('victory','result-screen');overlay.classList.add('overtime-screen');overlay.hidden=false;
 overlay.innerHTML='<div class="eyebrow">OVERTIME · BOUT '+r.wins+' CLEARED</div><h2 class="ot-end-title">STILL<br><span>ON THE CLOCK!</span></h2><div class="ot-scoreboard"><div><span>RUN SCORE</span><b>'+formatScore(r.score)+'</b></div><div><span>STREAK</span><b>'+r.wins+'</b></div></div><div class="ot-heal"><span>'+(roundResult.perfect?'PERFECT FIGHT · ':'')+'+'+formatScore(roundResult.earned)+' POINTS</span><strong>'+(roundResult.recovery?'+'+roundResult.recovery+' HP RECOVERED':'FULL HEALTH')+'</strong><div class="ot-progress health"><i style="width:'+r.hp+'%"></i></div><span>'+r.hp+' / 100 HP</span></div><div class="ot-next"><span>NEXT · CIRCUIT '+roundResult.lap+'</span><strong>'+LEVELS[next].name+'</strong></div>'+newGear+'<button class="primary ot-primary" id="otContinue">NEXT FIGHT</button><button class="menu-link" id="otEnd">END RUN</button>';
 $('otContinue').onclick=()=>start(next);$('otEnd').onclick=()=>overtimeSummary('CLOCKED OUT')};
 const beforeGear=unlockedGear(),roundResult=win?overtime.win(r,hp,left,performanceStats.damage):null,newGear=gearRewards(beforeGear);
 if(timeout)result();else knockoutCinema(win,result)
}

function unlockedGear(){return rewards?.wardrobe(cleared,records).filter(o=>o.unlocked).map(o=>o.id)||[]}
function gearRewards(before){const unlocked=rewards?.wardrobe(cleared,records).filter(o=>o.unlocked&&!before.includes(o.id))||[];return unlocked.length?'<div class="reward-new">GEAR UNLOCKED · '+unlocked.map(o=>o.name).join(' · ')+'</div>':''}
function rewardTop(backText='Back to title'){return '<div class="roster-top"><button class="roster-back" id="rewardBack" aria-label="'+backText+'">← BACK</button><span class="roster-brand">CLOCK <b>OUT!</b></span></div>'}
function bindRewardHome(){if(!rewards)return;const daily=$('dailyHome');daily.textContent=rewards.daily().done?'DAILY · COMPLETE':'DAILY FIGHT';daily.onclick=showDaily;$('wardrobeHome').onclick=()=>showWardrobe(showHome);$('fighterHome').onclick=()=>showFighters(showHome)}
function rewardMenu(){menuState();overlay.classList.remove('fight-select');overlay.classList.add('reward-screen')}
function dailyStatsMarkup(st){return '<div class="reward-stats daily-stats"><div><span>STREAK</span><b>'+st.streak+'</b></div><div><span>BEST STREAK</span><b>'+st.bestStreak+'</b></div><div><span>COMPLETED</span><b>'+st.total+'</b></div></div>'}
function showDaily(){
 if(!rewards)return;rewardMenu();const d=rewards.daily(),st=rewards.stats();
 overlay.innerHTML=rewardTop()+'<div class="reward-heading"><div class="eyebrow">'+d.date+'</div><h2>DAILY <span>FIGHT!</span></h2><p>A new opponent and objective every day.</p></div><div class="daily-rival fight-card" data-fight="'+d.rival+'"><span class="portrait" aria-hidden="true"></span><span class="level-tag">TODAY’S RIVAL</span><strong>'+LEVELS[d.rival].name+'</strong><span class="fight-desc">'+ROSTER[d.rival].desc+'</span></div><div class="reward-objective"><span>YOUR ASSIGNMENT</span><strong>'+d.name+'</strong><p>'+d.desc+'</p><small>60 seconds'+(hasPerks()?' · Equipped perk allowed':'')+'</small></div>'+dailyStatsMarkup(st)+(d.done?'<div class="reward-new">✓ TODAY’S SHIFT COMPLETE'+(d.bestMs?' · BEST '+records.time(d.bestMs):'')+'</div>':'')+'<button class="primary" id="dailyStart">'+(d.done?'BEAT YOUR BEST':'CLOCK IN')+'</button><button class="menu-link" id="dailyLocker">LOCKER ROOM</button>';
 $('rewardBack').onclick=showHome;$('dailyStart').onclick=()=>{dailyRun=rewards.daily();start(dailyRun.rival)};$('dailyLocker').onclick=()=>showWardrobe(showDaily)
}
function finishDaily(win,timeout){
 const d=dailyRun,prior=unlockedGear(),result=rewards.finish(d,{...performanceStats,win}),unlock=gearRewards(prior);
 state='over';sound.finish(win,timeout);hideTaunt();heldPunch=false;resetPointer();guide('');hud();
 const render=()=>{const st=rewards.stats();overlay.classList.remove('result-screen','victory');overlay.classList.add('reward-screen');overlay.hidden=false;
 overlay.innerHTML='<div class="eyebrow">DAILY FIGHT · '+d.date+'</div><div class="reward-heading"><h2>'+(result.met?'SHIFT <span>COMPLETE!</span>':'TRY <span>AGAIN!</span>')+'</h2><p>'+(result.met?(result.fresh?'Daily assignment completed.':result.improved?'New daily personal best!':'Already completed today. Try for a faster time!'):(win?'You won the fight, but missed the assignment.':timeout?'Time is up.':'Your rival won this time.'))+'</p></div><div class="reward-objective"><span>'+d.name+'</span><strong>'+ (result.met?'✓ PASSED':'NOT COMPLETED')+'</strong><p>'+d.desc+'</p></div><div class="result-stats"><div><span>DAMAGE</span><b>'+performanceStats.damage+'</b></div><div><span>COMBO</span><b>'+performanceStats.combo+' HIT</b></div><div><span>TIME</span><b>'+records.time(performanceStats.elapsed)+'</b></div></div>'+unlock+(result.improved?'<div class="reward-new">DAILY BEST · '+records.time(result.bestMs)+'</div>':'')+dailyStatsMarkup(st)+'<button class="primary" id="dailyRetry">'+(result.met?'REPLAY':'TRY AGAIN')+'</button><button class="secondary" id="dailyMenu">DAILY MENU</button><button class="menu-link" id="dailyHomeBack">BACK TO TITLE</button>';
 $('dailyRetry').onclick=()=>{dailyRun=rewards.daily();start(dailyRun.rival)};$('dailyMenu').onclick=showDaily;$('dailyHomeBack').onclick=showHome};
 if(timeout)render();else knockoutCinema(win,render)
}
function showFighters(back=showHome){
 rewardMenu();menuPage='fighters';overlay.innerHTML=rewardTop()+'<div class="reward-heading"><div class="eyebrow">YOUR PLAYER</div><h2>CHOOSE <span>FIGHTER</span></h2><p>Four fighters. Same controls, abilities and stats.</p></div><div class="fighter-choice-grid">'+FIGHTER_TYPES.map(f=>'<button type="button" id="fighter-'+f.id+'" class="fighter-choice'+(fighterChoice===f.id?' selected':'')+'" aria-pressed="'+(fighterChoice===f.id)+'"><span class="fighter-choice-art" data-fighter-preview="'+f.id+'" aria-hidden="true"></span><strong>'+f.name+'</strong><small>'+f.style+'</small><b>'+(fighterChoice===f.id?'SELECTED':'CHOOSE')+'</b></button>').join('')+'</div><button class="secondary" id="fighterUppercut">TRY UPPERCUT</button><button class="primary" id="fighterDone">CONTINUE</button>';
 $('rewardBack').onclick=back;$('fighterDone').onclick=back;$('fighterUppercut').onclick=()=>previewUppercut(()=>showFighters(back));FIGHTER_TYPES.forEach(f=>{$('fighter-'+f.id).onclick=()=>{if(selectFighter(f.id))showFighters(back)}})
}
function showWardrobe(back=showHome){
 if(!rewards)return;rewardMenu();const options=rewards.wardrobe(cleared,records),selected=rewards.selected(cleared,records);
 overlay.innerHTML=rewardTop()+'<div class="reward-heading"><div class="eyebrow">PLAYER GEAR</div><h2>LOCKER <span>ROOM</span></h2><p>Earn new colors for any fighter.</p></div><div class="gear-preview"><span class="gear-preview-art" aria-hidden="true"></span><div><small>'+FIGHTER_TYPES.find(f=>f.id===fighterChoice).name+'</small><strong>'+options.find(o=>o.id===selected).name+'</strong><span>'+options.filter(o=>o.unlocked).length+' / '+options.length+' UNLOCKED</span></div></div><div class="gear-list">'+options.map(o=>'<button id="gear-'+o.id+'" class="gear-card'+(selected===o.id?' selected':'')+'" '+(o.unlocked?'':'disabled')+' aria-pressed="'+(selected===o.id)+'"><i style="--swatch:'+o.color+'"></i><span><strong>'+o.name+'</strong><small>'+o.desc+'</small></span><b>'+(selected===o.id?'EQUIPPED':o.unlocked?'EQUIP':Math.min(o.count,o.goal)+'/'+o.goal)+'</b></button>').join('')+'</div><button class="secondary" id="wardrobeFighter">CHOOSE FIGHTER</button>';
 $('wardrobeFighter').onclick=()=>showFighters(()=>showWardrobe(back));$('rewardBack').onclick=back;options.filter(o=>o.unlocked).forEach(o=>{$('gear-'+o.id).onclick=()=>{if(rewards.equip(o.id,cleared,records)){gear?.apply(g,o.id,fighterChoice);showWardrobe(back)}}})
}

function showSelect(){
menuState();overlay.classList.add('fight-select');const list=mode==='corporate'?CORPORATE:SIDE;
overlay.innerHTML='<div class="roster-top"><button class="roster-back" id="rosterBack" aria-label="Back to title">← BACK</button><div class="roster-tools">'+(hasPerks()?'<button class="roster-back" id="rosterAbilities">ABILITIES</button>':'')+'<button class="roster-back" id="careerRoster">RECORDS</button></div></div><div class="roster-header"><h2>'+(mode==='corporate'?'CORPORATE<br>LADDER':'SIDE<br>HUSTLES')+'</h2><div class="roster-progress"><strong>'+list.filter(n=>cleared.has(n)).length+'/'+list.length+'</strong> CLEARED</div></div><div class="roster-tabs"><button id="corporateTab" class="'+(mode==='corporate'?'active':'')+'">CORPORATE LADDER</button><button id="sideTab" class="'+(mode==='side'?'active':'')+'">SIDE HUSTLES</button></div>'+(hasPerks()?'<button class="roster-equipped" id="rosterCurrentPerk"><span>EQUIPPED · '+perkGroup(equipped)+'</span><strong>'+PERKS[equipped].name+'</strong><b>CHANGE →</b></button>':'')+'<div class="roster-list">'+list.map((n,i)=>{const m=ROSTER[n],done=cleared.has(n),ready=available(n),exists=!!LEVELS[n],portrait='',rank=records.get(n).bestGrade;return '<button class="fight-card'+(exists?'':' preview')+portrait+'" id="fight'+n+'" data-fight="'+n+'" '+(ready?'':'disabled ')+'aria-label="'+m.title+(done?', completed':ready?'':', locked')+'"><span class="portrait" aria-hidden="true"></span><span class="level-tag">'+(mode==='corporate'?'FLOOR ':'SIDE SHIFT ')+(i+1)+(n===10?' · FINAL BOSS':'')+'</span><strong>'+m.title+'</strong><span class="fight-desc">'+m.desc+'</span><span class="card-bottom"><span class="card-cta">'+(ready?(done?'REPLAY':'FIGHT')+' <span aria-hidden="true">→</span>':exists?'EARN PROMOTION':'COMING SOON')+'</span><span class="status'+(done?' cleared':'')+'">'+(done?(rank?rank+' RANK':'✓ CLEARED'):ready?'READY':exists?'LOCKED':'IN DEVELOPMENT')+'</span></span></button>'}).join('')+'</div>';
if(hasPerks()){$('rosterAbilities').onclick=$('rosterCurrentPerk').onclick=()=>showAbilities(showSelect);}$('rosterBack').onclick=showHome;$('careerRoster').onclick=()=>showRecords(showSelect);$('corporateTab').onclick=()=>{mode='corporate';showSelect()};$('sideTab').onclick=()=>{mode='side';showSelect()};list.filter(available).forEach(n=>{$('fight'+n).onclick=()=>showLoadout(n)})}
function showRecords(back=recordBack||showHome){
 recordBack=back;menuState();overlay.classList.remove('fight-select');overlay.classList.add('records');
 const t=records.totals(),awards=records.awards(cleared),list=recordTab==='corporate'?CORPORATE:SIDE;
 overlay.innerHTML='<div class="roster-top"><button class="roster-back" id="recordBack" aria-label="Back">← BACK</button><span class="roster-brand">CLOCK <b>OUT!</b></span></div><h2>CAREER RECORDS</h2><div class="record-summary"><div><b>'+cleared.size+'/20</b><span>RIVALS CLEARED</span></div><div><b>'+t.wins+'</b><span>RECORDED WINS</span></div><div><b>'+t.perfects+'</b><span>PERFECT FIGHTS</span></div></div><div class="records-scroll"><section class="career-awards"><h3>AWARDS <small>'+awards.filter(a=>a.earned).length+'/'+awards.length+'</small></h3><div class="award-grid">'+awards.map(a=>'<div class="career-award '+(a.earned?'earned':'')+'"><span class="award-icon" aria-hidden="true">'+(a.earned?'★':'☆')+'</span><div><strong>'+a.name+'</strong><small>'+a.desc+'</small><span class="award-progress">'+(a.earned?'EARNED':Math.min(a.count,a.goal)+' / '+a.goal)+'</span></div></div>').join('')+'</div></section><section class="career-fights"><h3>PERSONAL BESTS</h3><div class="roster-tabs"><button id="recordCorp" class="'+(recordTab==='corporate'?'active':'')+'">CORPORATE LADDER</button><button id="recordSide" class="'+(recordTab==='side'?'active':'')+'">SIDE HUSTLES</button></div>'+list.map((n,i)=>{const r=records.get(n),done=cleared.has(n),ready=available(n);return '<button class="record-fighter" id="recordFight'+n+'" '+(ready?'':'disabled')+'><span class="record-grade" data-grade="'+(r.bestGrade||'none')+'">'+(r.bestGrade||(done?'✓':'—'))+'</span><span class="record-fighter-copy"><small>'+(recordTab==='corporate'?'FLOOR ':'SHIFT ')+(i+1)+'</small><strong>'+LEVELS[n].name+'</strong><span class="record-meta">'+(r.bestMs?'KO '+records.time(r.bestMs)+' · '+r.bestCombo+' HIT COMBO':done?'Cleared · no timed record':r.losses?'Try again · '+r.losses+' loss'+(r.losses===1?'':'es'):ready?'Not yet recorded':'Locked')+(r.perfects?' · PERFECT':'')+'</span></span><span class="record-play">'+(ready?(done?'REPLAY':'FIGHT'):'LOCKED')+'</span></button>'}).join('')+'<details class="grade-rules"><summary>HOW FIGHT GRADES WORK</summary><p>S: no damage, at least 80% clean counters. A: 25 damage or less, at least 65% clean counters. B: 60 damage or less. C: all other wins. Perfect means no damage taken, even if you heal later. Records start with this update.</p></details></section></div>';
 $('recordBack').onclick=back;$('recordCorp').onclick=()=>{recordTab='corporate';showRecords(back)};$('recordSide').onclick=()=>{recordTab='side';showRecords(back)};list.filter(available).forEach(n=>{$('recordFight'+n).onclick=()=>showLoadout(n)});
}
function resultStats(r){if(!r)return '';return '<div class="result-stats"><div class="result-grade" data-grade="'+(r.rank||'none')+'"><span>'+(r.win?'GRADE':'DAMAGE')+'</span><b>'+(r.win?r.rank:r.damage)+'</b></div><div><span>FIGHT TIME</span><b>'+records.time(r.elapsed)+'</b></div><div><span>BEST COMBO</span><b>'+r.combo+' HIT</b></div></div>'+(r.perfect||r.fastest||r.improved?'<div class="result-best">'+(r.perfect?'PERFECT FIGHT':r.fastest?'NEW KO RECORD':'NEW BEST GRADE')+'</div>':'')}
function canEquip(n){return hasPerks()&&!!PERKS[n]&&(n===0||cleared.has(n))}
function selectPerk(n){if(!canEquip(n))return;equipped=n;syncPerkVisual();try{localStorage.setItem('clock-out-equipped-v1',String(n))}catch{}renderLoadout()}
let equipBack=showHome;
function renderLoadout(){overlay.innerHTML='<div class="roster-top"><button class="roster-back" id="loadBack">← BACK</button><span class="roster-brand">CLOCK <b>OUT!</b></span></div><div class="load-header"><h2>ABILITIES</h2><p>Equip one ability. Its emblem appears on your sleeve. <strong>'+Object.keys(PERKS).filter(k=>canEquip(+k)).length+' / 21 unlocked</strong>.</p></div><div class="loadout-list">'+Object.keys(PERKS).sort((a,b)=>Number(+b===equipped)-Number(+a===equipped)||Number(canEquip(+b))-Number(canEquip(+a))).map(k=>{const n=Number(k),p=PERKS[n],unlocked=canEquip(n),selected=equipped===n;return '<button id="perk'+n+'" class="perk-card'+(selected?' selected':'')+'" data-perk="'+n+'" '+(unlocked?'':'disabled ')+'aria-pressed="'+selected+'"><span class="perk-art" aria-hidden="true"><i class="perk-art-emblem"></i></span><span class="perk-copy"><span class="perk-group">'+perkGroup(n)+'</span><b>'+p.name+'</b><small>'+p.desc+'</small><i>'+(selected?'✓ EQUIPPED':unlocked?'TAP TO EQUIP':p.source.toUpperCase()+' TO UNLOCK')+'</i></span></button>'}).join('')+'</div><button class="primary" id="loadStart">DONE</button>';$('loadBack').onclick=equipBack;$('loadStart').onclick=equipBack;Object.keys(PERKS).forEach(k=>{if(canEquip(Number(k)))$('perk'+k).onclick=()=>selectPerk(Number(k))})}
function showAbilities(back=showHome){if(!hasPerks())return;menuState();equipBack=back;overlay.classList.remove('fight-select');overlay.classList.add('loadout');renderLoadout()}
function showLoadout(n){if(!available(n))return;mode=isCorporate(n)?'corporate':'side';menuState();start(n)}
let cinema=null;
const cast=window.ClockCinema||{};
function clearCinema(){resetMotionArt();cinema=null;g.dataset.cinema='';g.dataset.motion='';g.dataset.accent='';$('cinematic').hidden=true;$('koOrbit').hidden=true}
function openCinema(kind,motion,accent,kicker,name,line,duration,complete,stance='guard'){
 clearCinema();const t=performance.now();cinema={kind,start:t,end:t+duration,complete,stance,posed:false};
 g.dataset.cinema=kind;g.dataset.motion=motion;g.dataset.accent=accent;$('cinemaKicker').textContent=kicker;$('cinemaName').textContent=name;$('cinemaLine').textContent=line;$('cinematic').hidden=false;$('cinemaSkip').textContent=kind==='ko'?'CONTINUE':'SKIP';call.classList.remove('visible');guide('');heldPunch=false;pointer=null;$('special').disabled=true;queueFrame();
}
function skipCinema(){if(!cinema)return;const done=cinema.complete;clearCinema();done();queueFrame()}
function cinemaTick(t){if(!cinema)return;if(cinema.kind==='intro'&&!cinema.posed&&t>=cinema.start+430){cinema.posed=true;pose(chef,cinema.stance)}if(t>=cinema.end)skipCinema()}
function introCinema(){
 const beat=cast[level]||['rookie','sky','watch','stagger','SHIFT COMPLETE'];
 const begin=()=>{now=performance.now();last=now;phaseEnd=now+450;pose(chef,'guard');pose(player,'guard');sound.play('bell');show('FIGHT!', 'good',400);hud()};
 hideTaunt();pose(chef,'guard');
 openCinema('intro',beat[0],beat[1],overtimeRun?'OVERTIME · BOUT '+(overtimeRun.wins+1):dailyRun?'DAILY CHALLENGE':level===10?'FINAL FIGHT · CEO':isCorporate(level)?'FLOOR '+(CORPORATE.indexOf(level)+1):'SIDE HUSTLE',config().name,learnTargets?'NEW: AIM AT THE GLOWING HEAD OR BODY TARGET AFTER A DODGE.':'“'+TAUNTS[level][0]+'”',learnTargets?3500:level===10?3150:2700,begin,beat[2]);
}
function knockoutCinema(win,result){
 const beat=cast[level]||['rookie','sky','watch','stagger','SHIFT COMPLETE'];
 clearImpact();blockUntil=0;
 if(win){pose(chef,'stun');pose(player,'guard')}else pose(player,'hit');
 // A win is a victory tableau, not an automatic fade. Continue when ready.
 openCinema(win?'ko':'loss',win?beat[3]:'player-fall',win?beat[1]:'ember',win?'KNOCKOUT':'KNOCKED OUT',win?'K.O.':'DOWN!',win?beat[4]:'BACK TO WORK',win?Infinity:1100,result);
 if(win){
  const theme=window.ClockKnockoutThemes?.[level]||[50,15,'⭐','✨','⭐'];
  const orbit=$('koOrbit');orbit.style.setProperty('--ko-head-x',theme[0]+'%');orbit.style.setProperty('--ko-head-y',theme[1]+'%');
  for(let i=0;i<3;i++)$('koStar'+i).textContent=theme[i+2];
  orbit.hidden=false;
 }
}
function start(nextLevel=level){discardWarmQueue();ensureGear();clearCombatEffects();overlay.classList.remove('reward-screen');overlay.classList.remove('overtime-screen');overlay.classList.remove('result-screen');performanceStats={elapsed:0,damage:0,counters:0,blocked:0,evades:0,combo:0};resetPointer();clearCinema();g.classList.remove('menu-mode');if(typeof nextLevel==='number'&&LEVELS[nextLevel])level=nextLevel;if(sound.beginMusic)sound.beginMusic(tier());else sound.resume();g.dataset.level=String(level);syncRivalPersonality();prewarmPunchArt();prewarmRivalDamage(level);prewarmBlock(level);prewarmKnockout(level);$('opponentName').textContent=config().name;chainLeft=chainTotal=0;evadeCooldown=blockUntil=tauntCount=lastTauntAt=blockedAtTaunt=0;hitZone='any';learnTargets=targeting()&&!targetingLearned&&!overtimeRun&&!dailyRun;targetLesson=0;learnHands=tier()>=4&&!handLearned&&!overtimeRun&&!dailyRun;handLesson=0;lastCounterHand='';alternating=true;player.dataset.hand='right';chef.classList.remove('parry');punchHand=0;chef.dataset.hand='right';g.dataset.phase='idle';chef.dataset.direction='';overlay.classList.remove('victory');overlay.classList.remove('fight-select');overlay.classList.remove('loadout');$('burst').classList.remove('pop');doubleNext=false;slowUntil=0;shield=false;extraHits=false;rapidUntil=0;pressure=0;armorHits=0;flurryResumeChain=false;lastDodge='';habit=0;vpRage=false;expense=0;bailout=bailoutUsed=false;bossStage=1;turbo=0;fitness=false;flurryMax=3;flurryDamage=10;flurryHits=0;heldPunch=false;state='play';phase='idle';hp=overtimeRun?overtimeRun.hp:100;enemy=100;rage=0;left=60000;round=combo=0;defense='';defenseEnd=poseEnd=punchEnd=callEnd=flashEnd=0;now=performance.now();last=now;phaseEnd=now+450;overlay.hidden=true;pose(player,'guard');pose(chef,'guard');guide('');hideTaunt();hud();introCinema()}
function finish(win,timeout=false){if(state!=='play')return;if(win&&!timeout&&!reducedMotionArt()&&player.dataset.pose==='punch'){const until=player.dataset.punchKind==='power'?poseEnd:pendingImpact?pendingImpact.at+105:0;if(now<until){impactFinishAt=until;heldPunch=false;resetPointer();return}}impactFinishAt=0;resetPointer();if(overtimeRun){finishOvertime(win,timeout);return;}if(dailyRun){finishDaily(win,timeout);return;}const priorGear=unlockedGear(),priorAwards=records.awards(cleared).filter(a=>a.earned).map(a=>a.name);const matchRecord=records.record(level,{...performanceStats,win});sound.finish(win,timeout);hideTaunt();heldPunch=false;state='over';const newPerk=win&&!cleared.has(level),firstPerk=newPerk&&!hasPerks();if(win)storeWin();const newGear=gearRewards(priorGear),newAwards=records.awards(cleared).filter(a=>a.earned&&!priorAwards.includes(a.name));const next=nextFight(level);guide('');hud();$('clock').textContent='5:00 PM';const result=()=>{for(const name of ['loadout','reward-screen','records','fight-select'])overlay.classList.remove(name);g.classList.remove('menu-mode');state='over';overlay.classList.toggle('victory',win);overlay.classList.add('result-screen');overlay.hidden=false;overlay.innerHTML='<div class="result-summary"><div class="result-summary-body"><div class="eyebrow">'+(win?(level===10?'CORPORATE LADDER COMPLETE':isCorporate(level)?'PROMOTION EARNED':'SHIFT COMPLETE'):'SHIFT EXTENDED')+'</div>'+(win?'<h2 class="victory-title"><img src="assets/clocked-out-logo.webp" alt="CLOCKED OUT!"></h2>':'<h2>'+(timeout?'OVERTIME!':'BACK TO WORK!')+'</h2>') +resultStats(matchRecord)+(newPerk?'<button class="ability-unlocked" id="resultEquip"><span>NEW ABILITY UNLOCKED</span><strong>'+PERKS[level].name+' · VIEW →</strong><small>'+PERKS[level].desc+'</small></button>':'')+(newGear?'<button class="reward-new result-gear" id="resultGear">'+newGear.replace(/<\/?div[^>]*>/g,'')+' · VIEW →</button>':'')+(newAwards.length?'<div class="reward-new result-award">AWARD · '+newAwards.map(a=>a.name).join(' · ')+'</div>':'')+'</div></div><div class="result-actions">'+(win&&next?'<button class="primary" id="next">'+(isCorporate(level)?'NEXT FLOOR':'NEXT SHIFT')+'</button><button class="secondary" id="retry">REPLAY FIGHT</button>':'<button class="primary" id="retry">'+(win?'PLAY AGAIN':'TRY AGAIN')+'</button>')+'<div class="result-links"><button class="menu-link" id="resultMenu">FIGHT SELECT</button></div></div>';$('retry').onclick=()=>start(level);if(win&&next)$('next').onclick=()=>showLoadout(next);$('resultMenu').onclick=showSelect;if(newPerk)$('resultEquip').onclick=()=>showAbilities(result);if(newGear)$('resultGear').onclick=()=>showWardrobe(result)};if(timeout){result();return}knockoutCinema(win,result)}
function pause(){resetPointer();if(cinema){skipCinema();if(state!=='play')return}if(state==='play'){sound.pause();clearImpact(true);if(phase==='taunt')g.dataset.tauntPaused='true';else hideTaunt();heldPunch=false;state='pause';pausedAt=performance.now();overlay.hidden=false;overlay.innerHTML='<div class="eyebrow">TAKE FIVE</div><h2>ON BREAK</h2><button class="primary" id="resume">RESUME</button>'+(overtimeRun?'<button class="menu-link" id="pauseMenu">END RUN</button>':dailyRun?'<button class="secondary" id="restart">RESTART CHALLENGE</button><button class="menu-link" id="pauseMenu">EXIT TO DAILY FIGHT</button>':'<button class="secondary" id="restart">RESTART FIGHT</button><button class="menu-link" id="pauseMenu">EXIT TO FIGHT SELECT</button>')+sound.controls;sound.bind();$('resume').onclick=resume;if(!overtimeRun)$('restart').onclick=start;$('pauseMenu').onclick=overtimeRun?()=>overtimeSummary('RUN ENDED'):dailyRun?showDaily:showSelect;hud()}else if(state==='pause')resume()}
function shiftFightTime(d){
 playerArtStart+=d;rivalArtStart+=d;parryArtStart+=d;
 if(pendingImpact)pendingImpact.at+=d;if(impactFinishAt)impactFinishAt+=d;if(activeImpactUntil)activeImpactUntil+=d;
 phaseEnd+=d;evadeCooldown+=d;if(blockUntil)blockUntil+=d;
 defenseEnd+=d;poseEnd+=d;punchEnd+=d;callEnd+=d;flashEnd+=d;
 if(slowUntil)slowUntil+=d;if(rapidUntil)rapidUntil+=d;if(perfectUntil)perfectUntil+=d;if(comboUntil)comboUntil+=d;if(perkFlashUntil)perkFlashUntil+=d;
 if(phase==='taunt')tauntEnd+=d;
 if(drag?.first!=null)drag.first+=d;
}
function recoverFightFrame(t){
 if(state!=='play'||cinema)return true;
 const gap=t-last;
 // Real suspension is still handled by visibility and the native scene.
 // A missed frame while visible must never skip a defense window or stop a bout.
 if(gap>10000){suspendGame();return false}
 if(gap>160){shiftFightTime(gap);last=t}
 return true;
}
function resume(){if(state!=='pause'||document.hidden||window.ClockNative?.active===false)return;now=performance.now();sound.resume();shiftFightTime(now-pausedAt);if(phase==='taunt')g.dataset.tauntPaused='false';last=now;state='play';overlay.hidden=true;hud();prewarmPunchArt();prewarmRivalDamage(level);prewarmBlock(level);prewarmKnockout(level);queueFrame()}
function action(a,zone=heldZone,hand=heldHand){if(document.hidden||window.ClockNative?.active===false)return;if(state==='practice'){practiceAction(a,hand);return}if(cinema||state!=='play'||impactFinishAt||phase==='taunt'||(a==='special'&&!hasPerks()))return;now=performance.now();if(!recoverFightFrame(now)||powerMotionLocked(now))return;if(a==='special'){if(rage<100||perkUnavailable())return;rage=0;perkFlashUntil=now+850;if(![0,2,7,8,12,18,20].includes(equipped))combatFeedback('special');else{heldPunch=false;defense='';defenseEnd=0;resetPointer();}
if(equipped===4){left=Math.min(60000,left+8000);hp=clamp(hp+6);if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('PRESSURE RELEASE · +TIME','good',700);hud();return}
if(equipped===5){turbo=2;hud();return}
if(equipped===6){fitness=true;hud();return}
if(equipped===19){hp=clamp(hp+(hp<30?18:8));hud();return}
if(equipped===7||equipped===20){enemy=clamp(enemy-(equipped===7?10:left<20000?14:8));if(equipped===7)rage=15;playerPunch('right','head',player,'power');poseEnd=now+POWER_SPAN;impact('special','head',phase==='idle'||phase==='open');if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show(PERKS[equipped].name+'!','good',700);hud();if(!enemy)finish(true);return}
if(equipped===17){expense=3;hud();return}
if(equipped===10){bailout=true;bailoutUsed=true;hud();return}
if(equipped===15){pressure=2;if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('EXECUTIVE PRESSURE!','good',750);hud();return}
if(equipped===16){armorHits=2;if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('POWER TRIP!','good',750);hud();return}
if(equipped===8){const resume=interruptStrike();enemy=clamp(enemy-14);phase=resume?'chain-evaded':'recover';phaseEnd=now+POWER_SPAN+70;combo=0;playerPunch('right','head',player,'power');poseEnd=now+POWER_SPAN;guide('');impact('special','head',true);show('SYSTEM OVERLOAD!','good',850);hud();if(!enemy)finish(true);return}
if(equipped===14){rapidUntil=now+5000;if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('RAPID SPRINT!','good',750);hud();return}
if(equipped===9){shield=true;if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('MANDATORY MEETING!');hud();return}
if(equipped===13){extraHits=true;if(phase==='open'){phaseEnd+=800;guide('punch');show('SCOPE CREEP · 5 HITS!','good',750)}else if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('SCOPE CREEP · 5 HITS!','good',750);hud();return}
if(equipped===11){hp=clamp(hp+12);if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show("BEGINNER'S LUCK ·  +12 HP!");hud();return}
if(equipped===12){const resume=interruptStrike();enemy=clamp(enemy-6);phase=resume?'chain-evaded':'open';phaseEnd=now+POWER_SPAN+(resume?70:950);combo=0;hitZone=chooseZone();playerPunch('right','head',player,'power');poseEnd=now+POWER_SPAN;guide('punch');impact('special','head',true);show('PAPERWORK!');hud();if(!enemy)finish(true);return}
if(equipped===1){doubleNext=true;if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('SECOND HELPING!');hud();return}
if(equipped===3){slowUntil=now+5000;if(phase==='wind'&&Number.isFinite(phaseEnd)){phaseEnd=now+Math.max(0,phaseEnd-now)*1.7;callEnd=phaseEnd;}else if(!['delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase)){show('LOCAL ANESTHETIC!')}hud();return}
if(equipped===2||equipped===18){flurryResumeChain=interruptStrike();phase='perk-flurry';phaseEnd=now;flurryHits=0;flurryMax=equipped===18?2:3;flurryDamage=5;if(equipped===18)rage=25;combo=0;guide('');pose(chef,'stun');show(PERKS[equipped].name+'!','good',900);hud();return}
const resume=interruptStrike();enemy=clamp(enemy-12);phase=resume?'chain-evaded':'recover';phaseEnd=now+POWER_SPAN+50;combo=0;playerPunch('right','head',player,'power');poseEnd=now+POWER_SPAN;guide('');impact('special','head',true);show('OVERTIME!');hud();if(!enemy)finish(true);return}
if(phase==='perk-flurry')return;if(a==='punch'){if(now<punchEnd)return;
if(phase==='evaded'){endSignature();phase='open';phaseEnd=opening();pose(chef,'stun');guide('punch')}
if(phase==='open'&&combo>=maxCombo())return;
if(hand==='auto')hand=autoHand();punchEnd=now+(now<rapidUntil?180:275);defense='';defenseEnd=0;playerPunch(hand,zone);poseEnd=now+(now<rapidUntil?135:175);
if(phase==='feint'){performanceStats.blocked++;const penalty=level===17?25:10;rage=clamp(rage-penalty);impact('block');show(hasPerks()?'BAIT! −'+penalty+' RAGE':'BAIT!','bad',Math.max(200,phaseEnd-now));hud();return}
if(phase==='open'){if((hitZone!=='any'&&zone!==hitZone)||(requiredHand()!=='any'&&hand!==requiredHand())){performanceStats.blocked++;impact('block');hud();return}const landedZone=zone;const inHandLesson=handTraining();if(combo===0)alternating=true;else if(hand===lastCounterHand)alternating=false;lastCounterHand=hand;chef.dataset.hitZone=zone;const finisher=combo+1===maxCombo(),boosted=doubleNext&&finisher,precision=finisher&&perfectCounter&&!learnTargets;enemy=clamp(enemy-timing().damage-(now<rapidUntil?2:0)-(turbo>0?4:0)-(boosted?10:0)-(precision?2:0));gainRage(timing().rageHit);if(boosted)doubleNext=false;if(turbo>0)turbo--;if(expense>0){expense--;hp=clamp(hp+4)}combo++;if(inHandLesson)completeHandLesson();if(targetTraining()){targetLesson++;if(targetLesson>=2){learnTargets=false;targetingLearned=true;try{localStorage.setItem('clock-out-targeting-v2','done')}catch{}$('coach').hidden=true;phaseEnd=learnHands?Infinity:now+Math.max(1300,timing().open);show('TARGETS MASTERED!','good',850)}}hitZone=chooseZone();performanceStats.counters++;performanceStats.combo=Math.max(performanceStats.combo,combo);pose(chef,'stun');impact(boosted?'special':combo===1?'bam':combo===2?'pow':'krak',targeting()?landedZone:'any');if(coachEnabled()||combo===maxCombo())show(boosted?'BOOSTED HIT!':combo===maxCombo()?(alternating?(hand==='left'?'LEFT! RIGHT! CRACK!':'RIGHT! LEFT! CRACK!'):maxCombo()+' HIT COMBO'):'COUNTER! '+combo+'/'+maxCombo(),combo===maxCombo()?'good':'cue',combo===maxCombo()?420:(teaching()?Infinity:Math.max(400,phaseEnd-now)));if(combo===maxCombo()){comboUntil=now+360;g.dataset.finisher='true';if(precision)show('PERFECT COUNTER!', 'perfect',850);perfectCounter=false;if(fitness){fitness=false;hp=clamp(hp+10);show('PERSONAL BEST ·  +10 HP!','good',650)}extraHits=false;guide('');phaseEnd=Math.min(phaseEnd,now+180)}else{guide('punch')}if(!enemy)finish(true)}
else{performanceStats.blocked++;impact('block');if(level===4&&phase==='idle'){round++;chainLeft=chainTotal=0;beginAttack(now,'hook',1750);$('hint').textContent='PRESSURE DROP · '+$('hint').textContent;hud();return}if(!['wind','delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase))show('BLOCKED','bad',320)}hud();return}
if(phase==='wind'&&matches(a)&&(teaching()||phaseEnd-now<=timing().evade)&&now>=evadeCooldown){evadeCooldown=now+220;evade(a);return}if(['delay','feint','pivot','standup','vp-transition','boss-transition','blackout'].includes(phase)){pose(player,a);poseEnd=now+350;return}
if(phase==='evaded'||phase==='chain-evaded')return;
if(now<evadeCooldown)return;evadeCooldown=now+380;defense=a;defenseEnd=now+165;poseEnd=defenseEnd;pose(player,a==='block'?'block':a)}
function bossAttack(){const patterns=bossStage===3?[['left','hook','right','hook'],['right','left','hook','right']]:[['right','hook','left'],['left','right','hook']];return patterns[(round-1)%2][chainTotal-chainLeft]}
function startBossChain(t){chainTotal=chainLeft=bossStage===3?4:3;beginAttack(t,bossAttack(),bossStage===3?1050:1200)}
function scrumAttack(){const patterns=[['left','hook','right','hook'],['hook','right','left','hook'],['right','left','hook','right']];return patterns[(round-1)%3][chainTotal-chainLeft]}
function beginAttack(t,type,ms,watch=false){hideTaunt();chef.classList.remove('parry');blockUntil=0;ms=Math.min(ms*.72,timing().wind);ms*=cycleValue(personality()[2],round);if(tier()>=2){ms*=.96;if(enemy<=40)ms*=.87;}chef.dataset.readHabit='false';if(chainTotal>1&&chainLeft<chainTotal)ms*=.83;if(signatureActive)ms*=signatureActive[2];ms=Math.max(460,ms);if(overtimeRun)ms*=overtime.speed(overtimeRun);
if(t<slowUntil)ms*=1.7;attack=type;attackSerial++;phase='wind';phaseEnd=teaching()?Infinity:t+ms;
const dir=attack==='left'||attack==='right';g.dataset.attack=attack;g.dataset.phase='wind';g.dataset.tell='prepare';chef.dataset.direction=dir?attack:'';chef.dataset.hand=dir?attack:(punchHand++%2?'left':'right');
pose(chef,watch&&!dir?'watch':attack==='hook'?'wind':'jabwind');defense='';defenseEnd=0;guide(attack==='hook'?'duck':dir?attack:'dodge');
show(attack==='hook'?'DUCK!':dir?'DODGE '+attack.toUpperCase()+'!':'DODGE!','cue',teaching()?Infinity:ms);
if(coachEnabled()&&level===5)$('hint').textContent='GEAR '+(enemy<=35?'3':enemy<=65?'2':'1')+' · '+$('hint').textContent;
if(coachEnabled()&&level===19)$('hint').textContent='LIGHTS UP · '+$('hint').textContent;
if(coachEnabled()&&level===20)$('hint').textContent='MISSED DODGES COST 5 SECONDS · '+$('hint').textContent;
if(coachEnabled()&&level===8&&enemy<=50)$('hint').textContent='CODE RED · '+$('hint').textContent;
if(coachEnabled()&&chainTotal>1){const hint=$('hint');hint.textContent=(level===7?'DOUBLE ENTRY '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':level===18?'DOUBLE SHOT '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':level===20?'LAST CALL '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':level===10?'MANDATORY OVERTIME '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':level===17?'BUDGET CUTS '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':level===16?'POWER TRIP '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':level===14?'SPRINT '+(chainTotal-chainLeft+1)+'/'+chainTotal+' · ':watch?(level===12?'DOUBLE CHECK · ':level===13?'SPRINT REVIEW · ':'PRIORITY SHIPPING · '):'2/2 · ')+hint.textContent}
}
// CSS owns idle poses and the indefinite KO orbit; JavaScript only needs
// a render clock during active simulation, finite cinematics, or a practice power punch.
let frameQueued=false;
function needsFrame(){return !document.hidden&&window.ClockNative?.active!==false&&(state==='play'||!!(cinema&&Number.isFinite(cinema.end))||!!practicePower)}
function queueFrame(){if(frameQueued||!needsFrame())return;frameQueued=true;requestAnimationFrame(runFrame)}
function runFrame(t){frameQueued=false;try{frame(t)}finally{queueFrame()}}
function frame(t){if(state==='play'&&!cinema)t=Math.max(last,t);now=t;if(document.hidden||window.ClockNative?.active===false){if(state==='play')suspendGame();return}if(!recoverFightFrame(t))return;if(cinema){cinemaTick(t);return}if(state==='practice'){paintPracticePower(t);return}if(state!=='play')return;paintImpact(t);if(impactFinishAt){last=t;updateMotionArt(t);if(t>=impactFinishAt){impactFinishAt=0;finish(true)}return}if(phase==='taunt'){tickTaunt(t);return}performanceStats.elapsed+=Math.max(0,t-last);if(!teaching()&&!targetTraining()&&!handTraining())left=Math.max(0,left-Math.min(t-last,100));last=t;if((overtimeRun||dailyRun||level===20)&&left<=0){finish(false,true);return}if(t>callEnd&&call.classList.contains('visible'))call.classList.remove('visible');if(perfectUntil&&t>=perfectUntil){perfectUntil=0;g.dataset.perfect='false'}if(comboUntil&&t>=comboUntil){comboUntil=0;g.dataset.finisher='false'}if(t>flashEnd&&$('flash').classList.contains('hit'))$('flash').classList.remove('hit');if(t>poseEnd && player.dataset.pose!=='guard')pose(player,'guard');if(heldPunch&&phase==='open'&&combo<maxCombo()&&t>=punchEnd&&tier()<3)action('punch',heldZone,heldHand);if(state!=='play')return;setData(g,'phase',phase);setData(g,'attack',attack);setData(g,'tell',phase==='wind'&&(teaching()||phaseEnd-t<=timing().evade)?'commit':'prepare');if(blockUntil&&t>=blockUntil){blockUntil=0;chef.classList.remove('parry')}if(t>=phaseEnd){if(phase==='idle'){hideTaunt();endSignature();perfectCounter=false;round++;combo=0;chainLeft=(level===2&&round%3===0||level===12&&round%2===0||level===13&&round%3===0)?2:0;chainTotal=chainLeft;if(!signatureUsed&&enemy<=35&&!(level===10&&bossStage<3)&&!(level===16&&!vpRage)&&!teaching()){startSignature(t)}else if(level===8){const types=['left','right','hook','right','left','hook'];beginAttack(t,types[(round-1)%types.length],config().wind*(enemy<=50?.72:1))}
else if(level===15){const read=habit>=2;const type=read?(lastDodge==='left'?'right':'left'):ordinaryAttack();if((read&&enemy<=65)||(enemy<=65&&round%2===0))chainTotal=chainLeft=2;beginAttack(t,type,config().wind);if(read)chef.dataset.readHabit='true'}
else if(level===16){if(enemy<=55&&!vpRage){vpRage=true;phase='vp-transition';phaseEnd=t+420;pose(chef,'watch');chef.dataset.direction='';guide('');show('POWER TRIP!','cue',1000);$('hint').textContent='PHASE 2 · DOUBLE ATTACKS'}else if(vpRage){chainTotal=chainLeft=2;beginAttack(t,round%2===0?'left':'right',1150)}else beginAttack(t,round%2===0?'hook':'jab',config().wind)}
else if(level===17){if(round%3===0){attack=round%2?'hook':'right';phase='feint';phaseEnd=t+330;pose(chef,'watch');guide('');show('BUDGET REVIEW!','cue',750);$('hint').textContent=hasPerks()?'WAIT · EARLY PUNCHES COST RAGE':'WAIT · READ THE ATTACK'}else if(enemy<=50||round%2===0){chainTotal=chainLeft=2;beginAttack(t,round%2?'left':'right',config().wind)}else beginAttack(t,'jab',config().wind)}
else if(level===10){const stage=enemy<=35?3:enemy<=65?2:1;if(stage>bossStage){bossStage=stage;phase='boss-transition';phaseEnd=t+450;pose(chef,'watch');chef.dataset.direction='';guide('');show(stage===3?'MANDATORY OVERTIME!':'BOARDROOM BLITZ!','cue',1300);$('hint').textContent='PHASE '+stage+'/3 · '+(stage===3?'FOUR ATTACKS':'THREE ATTACKS')}else if(bossStage>1)startBossChain(t);else beginAttack(t,['left','hook','right'][(round-1)%3],config().wind)}
else if(level===4){beginAttack(t,ordinaryAttack(),config().wind)}
else if(level===5){beginAttack(t,(enemy<=35?['right','left','hook']:['left','hook','right'])[(round-1)%3],enemy<=35?950:enemy<=65?1300:config().wind)}
else if(level===6){beginAttack(t,ordinaryAttack(),config().wind);$('hint').textContent='NO DAYS OFF · COUNTER OR HE HEALS'}
else if(level===7){chainTotal=chainLeft=2;beginAttack(t,round%2?'left':'right',config().wind)}
else if(level===18){chainTotal=chainLeft=enemy<=45&&round%3===0?3:round%4===0&&enemy>35?1:2;beginAttack(t,round%2?'jab':'hook',config().wind)}
else if(level===19){if(round>=2&&(round%2===0||enemy<=45))chainTotal=chainLeft=2;attack=['jab','hook','left','right'][(round-1)%4];phase='blackout';phaseEnd=t+300;pose(chef,'watch');chef.dataset.direction='';guide('');show('LIGHTS OUT!','cue',650);$('hint').textContent=desktop?'A / D · S · SPACE':'TAP · DRAG'}
else if(level===20){chainTotal=chainLeft=left<=20000?3:2;beginAttack(t,round%2?'left':'right',config().wind)}
else if(level===14){chainTotal=chainLeft=enemy<=25&&round%3===0?4:round%3===0&&enemy>25?1:enemy<=65&&round%2===0?3:2;phase='standup';phaseEnd=t+260;pose(chef,'watch');chef.dataset.direction='';guide('');show('SPRINT START!','cue',550);$('hint').textContent=chainTotal+' DEFENSES · GET READY'}
else if(level===9&&round%2===0){attack=round%4===0?'hook':'jab';phase='feint';phaseEnd=t+440;pose(chef,'watch');guide('');show('FAKE OPENING!','cue',1250);$('hint').textContent=desktop?'A / D · S · SPACE':'TAP · DRAG'}
else if(level===13&&round>1&&round%3!==0){attack=round%2===0?'jab':'hook';phase='pivot';phaseEnd=t+330;pose(chef,attack==='hook'?'wind':'jabwind');guide('');show('CHANGE OF PLANS...','cue',850);$('hint').textContent=desktop?'A / D · S · SPACE':'TAP · DRAG'}
else if(level===3){attack=round%2===0?'hook':'jab';phase='delay';phaseEnd=t+([300,650,450][(round-1)%3]);pose(chef,'watch');guide('');show('WAIT...','cue',phaseEnd-t);$('hint').textContent=desktop?'A / D · S · SPACE':'TAP · DRAG'}else beginAttack(t,chainLeft?'jab':ordinaryAttack(),config().wind,!!chainLeft)}
else if(phase==='blackout'){beginAttack(t,attack,config().wind)}else if(phase==='boss-transition'){if(bossStage===3&&!signatureUsed)startSignature(t);else startBossChain(t)}else if(phase==='vp-transition'){chainTotal=chainLeft=2;beginAttack(t,round%2===0?'left':'right',1150)}else if(phase==='standup'){beginAttack(t,scrumAttack(),config().wind)}else if(phase==='feint'){beginAttack(t,attack,config().wind)}else if(phase==='pivot'){beginAttack(t,attack==='hook'?'jab':'hook',config().wind)}else if(phase==='delay'){beginAttack(t,attack,config().wind)}else if(phase==='perk-flurry'){if(flurryHits<flurryMax){flurryHits++;enemy=clamp(enemy-flurryDamage);playerPunch(flurryHits===flurryMax?'right':flurryHits%2?'left':'right','head',player,flurryHits===flurryMax?'power':'regular');poseEnd=t+(flurryHits===flurryMax?POWER_SPAN:185);pose(chef,'stun');impact(flurryHits===flurryMax?'special':flurryHits===1?'bam':'pow');phaseEnd=t+(flurryHits===flurryMax?POWER_SPAN+50:180);if(!enemy){finish(true);return}}else{phase=flurryResumeChain?'chain-evaded':'idle';phaseEnd=flurryResumeChain?t:t+rivalIdle();flurryResumeChain=false;pose(chef,'guard');guide('');combo=0}}
else if(phase==='wind'&&drag?.dir&&drag.armed&&!drag.used&&drag.serial===attackSerial&&matches(drag.dir)){evadeCooldown=now+220;evade(drag.dir,false)}else if(phase==='wind'&&defenseEnd>=t&&matches(defense)){evade(defense)}else if(phase==='wind'&&shield){shield=false;const resume=interruptStrike();phase=resume?'chain-evaded':'open';phaseEnd=resume?t+145:opening();combo=0;hitZone=chooseZone();pose(chef,resume?'strike':'stun');impact('block');guide(resume?'':'punch');show('STRIKE BLOCKED!','good',700)}
else if(phase==='wind'){resetPointer();pose(chef,'strike');guide('');const beforeHit=hp;hp=clamp(hp-Math.ceil((timing().hit+(attack==='hook'?4:0)+(signatureActive?2:0)+(level===8&&enemy<=50?1:0)-(level===14&&chainTotal>1?1:0))*(armorHits>0?.5:1)*(overtimeRun?overtime.damage(overtimeRun):1)));if(armorHits>0)armorHits--;performanceStats.damage+=beforeHit-hp;endSignature();perfectCounter=false;chainLeft=0;if(level===17){rage=clamp(rage-25)}if(level===20){left=Math.max(0,left-5000)}if(!hp&&bailout){bailout=false;hp=20;show('GOLDEN PARACHUTE!','good',900);phase='recover';phaseEnd=t+1000;pose(player,'guard');hud();return}pose(player,'hit');poseEnd=t+350;impact('hurt');show(level===17?(hasPerks()?'BUDGET CUT! −25 RAGE':'BUDGET CUT!'):level===20?'LAST CALL! −5 SEC':'OUCH!','bad',650);phase='recover';phaseEnd=t+380;if(!hp){finish(false);return}}
else if(phase==='chain-evaded'){chainLeft--;if(signatureActive)nextSignature(t);else if(level===7)beginAttack(t,attack==='left'?'right':'left',1120);else if(level===18)beginAttack(t,attack==='hook'?'jab':'hook',1140);else if(level===15)beginAttack(t,attack==='hook'?'jab':'hook',config().wind);else if(level===19)beginAttack(t,attack==='hook'?'left':'hook',config().wind);else if(level===20)beginAttack(t,chainLeft===1?'hook':attack==='left'?'right':'left',1000);else if(level===10)beginAttack(t,bossAttack(),Math.max(820,(bossStage===3?1050:1200)-80*(chainTotal-chainLeft)));else if(level===17)beginAttack(t,'hook',1050);else if(level===16)beginAttack(t,'hook',1050);else if(level===14)beginAttack(t,scrumAttack(),Math.max(1050,config().wind-125*(chainTotal-chainLeft)));else beginAttack(t,'hook',level===12?2100:level===13?1350:1650)}else if(phase==='evaded'){endSignature();chainLeft=0;phase='open';phaseEnd=opening();pose(chef,'stun');guide('punch');if(!perfectUntil)show('COUNTER!', 'cue',teaching()?Infinity:timing().open);targetCoach()}else{if(phase==='open'){extraHits=false;if(level===6&&combo===0){enemy=clamp(enemy+10);show('SECOND WIND · +10 HP','bad',800)}}phase='idle';phaseEnd=t+rivalIdle();pose(chef,'guard');guide('');combo=0;maybeTaunt(t)}}
if(window.ClockNative&&phase==='idle'&&warmQueue.length)pumpWarm();updateMotionArt(t);if(lastHudPhase!==phase||t-lastFrameHud>=34||t<lastFrameHud){lastHudPhase=phase;lastFrameHud=t;hud()}}
const availableLessons=()=>practicePreview?[['special','POWER UPPERCUT','Swipe up or tap the button','Press ↑ / W or tap the button']]:[['left','DODGE LEFT','Drag or swipe left','Press ← / A'],['right','DODGE RIGHT','Drag or swipe right','Press → / D'],['duck','DUCK','Drag or swipe down','Press ↓ / S'],['punch-left','LEFT PUNCH','Tap the left half','Press Shift + F'],['punch-right','RIGHT PUNCH','Tap the right half','Press F'],['punch','COUNTER','Land 3 punches, alternating sides','Alternate F / Shift + F for 3 punches'],...(hasPerks()?[['special','USE YOUR PERK','Swipe up','Press ↑ / W']]:[])];
function setHomeMenu(open,returnFocus=false){const layer=$('homeMenu'),button=$('openHomeMenu');if(!layer||!button)return;layer.hidden=!open;button.setAttribute?.('aria-expanded',String(open));if(open)$('closeHomeMenu').focus?.({preventScroll:true});else if(returnFocus)button.focus?.({preventScroll:true})}
function bindHomeExtras(){const abilities=$('abilitiesHome');if(abilities){abilities.hidden=!hasPerks();abilities.onclick=()=>showAbilities(showHome)}$('howHome').onclick=showHow;$('settingsHome').onclick=showSettings;$('openHomeMenu').onclick=()=>setHomeMenu($('homeMenu').hidden);$('closeHomeMenu').onclick=()=>setHomeMenu(false,true);$('menuBackdrop').onclick=()=>setHomeMenu(false,true);setHomeMenu(false)}

function showTitle(){menuState();menuPage='title';overlay.hidden=true;$('arcadeTitle').hidden=false}
function showSettings(){menuState();menuPage='settings';overlay.classList.remove('fight-select');overlay.classList.add('reward-screen');overlay.innerHTML=settingsMarkup;$('settingsBack').onclick=showHome;sound.bind()}
function showHow(){menuState();menuPage='how';overlay.classList.remove('fight-select');overlay.classList.add('reward-screen');overlay.innerHTML=`<div class="roster-top"><button class="secondary roster-back" id="howBack">← BACK</button><div class="brand">CLOCK <b>OUT!</b></div></div><div class="reward-heading"><h2>HOW TO <span>PLAY</span></h2><p>Read the rival. Evade the attack. Counter when their guard drops. Dodge just before impact for a perfect counter bonus.</p></div><div class="gesture-guide">${[['↔','DODGE','Drag or swipe left or right','A / D or ← / →'],['↓','DUCK','Drag or swipe down','S or ↓'],['✊','LEFT / RIGHT PUNCH','Tap left or right. Later, aim for the glowing side of the HEAD or BODY target.','F: head · J: body · Hold Shift for left · Space: alternate'],...(hasPerks()?[['↑','PERK','Swipe up when Rage is full','W or ↑']]:[])].map(([i,n,m,k])=>`<div><b aria-hidden="true">${i}</b><span><strong>${n}</strong><small>${desktop?k:m}</small></span></div>`).join('')}</div>${hasPerks()?'<p class="training-note">Fill your Rage meter by dodging and landing counters. Each rival you beat unlocks a new perk.</p>':''}<button class="primary" id="trainingStart">START PRACTICE</button><button class="secondary" id="howFight">CHOOSE A FIGHT</button>`;$('howBack').onclick=showHome;$('trainingStart').onclick=showPractice;$('howFight').onclick=showSelect}
function showPractice(){menuState();enterPractice()}
function previewUppercut(back){menuState();practicePreview=true;practiceReturn=back;enterPractice()}
function enterPractice(){ensureGear();prewarmPunchArt();menuPage='practice';state='practice';practiceStep=0;practiceHits=0;practiceBusy=false;practiceLastHand='';g.dataset.level='11';g.classList.add('practicing');overlay.classList.remove('fight-select');overlay.classList.add('practice-screen');drawPractice()}
function drawPractice(){const lessons=availableLessons(),done=practiceStep>=lessons.length;const l=lessons[practiceStep];overlay.innerHTML=`<div class="roster-top"><button class="secondary roster-back" id="practiceBack">← BACK</button><div class="brand">PRACTICE</div></div><div class="practice-progress" aria-label="Lesson progress">${lessons.map((_,i)=>`<i class="${i<practiceStep?'complete':i===practiceStep?'current':''}"></i>`).join('')}</div><div class="practice-art"><div class="fighter chef" id="practiceRival" data-pose="${done||l[0]==='special'?'guard':l[0]==='duck'?'wind':l[0].startsWith('punch')?'stun':'jabwind'}"></div><div class="fighter player" id="practicePlayer" data-pose="guard"></div><div class="burst practice-impact" id="practiceImpact" data-fx="special" aria-hidden="true"></div><div class="practice-rage" ${!practicePreview&&!done&&l[0]==='special'?'':'hidden'}>RAGE FULL</div>${!done&&l[0]==='punch'?'<div class="practice-counter-controls"><button type="button" id="practiceCounterLeft" data-next="true">LEFT</button><span class="practice-counter-count" id="practiceCounterCount" aria-live="polite">0 / 3</span><button type="button" id="practiceCounterRight" data-next="true">RIGHT</button></div>':'<div class="practice-art-label">'+(done?'NICE WORK!':desktop?'USE KEYS OR GESTURES':'GESTURE HERE')+'</div>'}</div><div class="practice-instruction"><span>${practicePreview?FIGHTER_TYPES.find(f=>f.id===fighterChoice).name:done?'TRAINING COMPLETE':'LESSON '+(practiceStep+1)+' / '+lessons.length}</span><h2 id="practiceCue">${done?'READY TO FIGHT?':l[1]}</h2><p id="practiceFeedback">${done?'Time to clock in.':(desktop?l[3]:l[2])}</p></div>${practicePreview?'<button class="primary" id="practiceUppercut">UPPERCUT!</button><button class="secondary" id="practiceSkip">BACK TO FIGHTERS</button>':done?'<button class="primary" id="practiceFight">CHOOSE A FIGHT</button><button class="secondary" id="practiceAgain">PRACTICE AGAIN</button>':'<button class="secondary" id="practiceSkip">EXIT PRACTICE</button>'}`;$('practiceBack').onclick=practiceReturn||showHow;if(practicePreview){$('practiceUppercut').onclick=()=>practiceAction('special');$('practiceSkip').onclick=practiceReturn;return}if(done){$('practiceFight').onclick=showSelect;$('practiceAgain').onclick=showPractice}else {$('practiceSkip').onclick=showHow;if(l[0]==='punch'){$('practiceCounterLeft').onclick=()=>practiceAction('punch','left');$('practiceCounterRight').onclick=()=>practiceAction('punch','right');paintPracticeCounter()}}}
function paintPracticeCounter(message=''){
 const count=$('practiceCounterCount'),left=$('practiceCounterLeft'),right=$('practiceCounterRight'),feedback=$('practiceFeedback');
 if(!count||!left||!right||!feedback)return;
 count.textContent=practiceHits+' / 3';
 const next=practiceLastHand?otherHand(practiceLastHand):'either';
 left.dataset.next=String(practiceHits<3&&(next==='left'||next==='either'));
 right.dataset.next=String(practiceHits<3&&(next==='right'||next==='either'));
 feedback.textContent=message||(practiceHits===0?'Tap either side to start':practiceHits>=3?'NICE COMBO!':'Good hit · Tap '+next.toUpperCase()+' next');
}
function practiceAction(a,hand='right'){const lessons=availableLessons();if(practiceBusy||practiceStep>=lessons.length)return;const l=lessons[practiceStep],feedback=$('practiceFeedback');const expected=l[0];if(hand==='auto')hand=expected==='punch-left'?'left':expected==='punch-right'?'right':otherHand(practiceLastHand);if(a!==expected&&!(a==='punch'&&expected==='punch-'+hand)){if(expected==='punch'){paintPracticeCounter(practiceLastHand?'Tap '+otherHand(practiceLastHand).toUpperCase()+' next':'Tap either side to start');return}feedback.textContent='Try again · '+(desktop?l[3]:l[2]);return}const step=practiceStep,session=practiceSession;if(expected==='punch'&&hand===practiceLastHand){paintPracticeCounter('Tap '+otherHand(practiceLastHand).toUpperCase()+' next');return}if(a==='punch'||a==='special')playerPunch(a==='special'?'right':hand,'head',$('practicePlayer'),a==='special'?'power':'regular');else pose($('practicePlayer'),a);if(expected==='punch')practiceLastHand=hand;if(expected==='punch'&&++practiceHits<3){paintPracticeCounter();combatFeedback('hit');const current=$('practicePlayer');setTimeout(()=>{if(state==='practice'&&session===practiceSession&&step===practiceStep&&current===$('practicePlayer'))pose(current,'guard')},145);return}practiceBusy=true;if(expected==='punch')paintPracticeCounter();else feedback.textContent='NICE!';practiceAdvanceTimer=setTimeout(()=>{if(state!=='practice'||practiceSession!==session||practiceStep!==step)return;practiceAdvanceTimer=0;if(!practicePreview)practiceStep++;practiceHits=0;practiceBusy=false;practiceLastHand='';practiceTouch=null;resetPointer();drawPractice()},a==='special'?POWER_SPAN+65:320);if(a!=='special'||reducedMotionArt())combatFeedback(a==='punch'?'hit':a==='special'?'uppercut':'dodge')}
$('pressStart').onclick=()=>{if($('arcadeTitle').inert)return;sound.unlock();showHome()};$('cinemaSkip').onclick=skipCinema;$('start').onclick=()=>{sound.unlock();showSelect()};$('careerHome').onclick=()=>showRecords(showHome);bindOvertimeHome();bindRewardHome();bindHomeExtras();sound.bind();const pauseButton=$('pause');let pausePress=null;
pauseButton.addEventListener('pointerdown',e=>{if(e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;pausePress={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,valid:false};try{pauseButton.setPointerCapture(e.pointerId)}catch{}});
pauseButton.addEventListener('pointermove',e=>{if(pausePress?.id===e.pointerId&&Math.hypot(e.clientX-pausePress.x,e.clientY-pausePress.y)>14)pausePress.moved=true});
pauseButton.addEventListener('pointerup',e=>{if(pausePress?.id!==e.pointerId)return;const r=pauseButton.getBoundingClientRect();pausePress.valid=!pausePress.moved&&Math.hypot(e.clientX-pausePress.x,e.clientY-pausePress.y)<=14&&e.clientX>=r.left&&e.clientX<=r.left+r.width&&e.clientY>=r.top&&e.clientY<=r.top+r.height});
pauseButton.addEventListener('pointercancel',()=>{pausePress=null});
pauseButton.onclick=e=>{const valid=!e||e.detail===0||pausePress?.valid;pausePress=null;if(valid)pause()};
$('special').onclick=()=>action('special');document.querySelectorAll('[data-action]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();action(b.dataset.action)});b.addEventListener('click',e=>{if(e.detail===0)action(b.dataset.action)})});
function gestureAction(dx,dy,final=false){
 const ax=Math.abs(dx),ay=Math.abs(dy),distance=Math.max(ax,ay),threshold=desktop?18:20;
 if(distance<threshold)return final?'punch':null;
 if(!final&&distance<threshold*1.8&&Math.min(ax,ay)>distance*.85)return null;
 return ay>ax?(dy>0?'duck':'special'):(dx<0?'left':'right')
}
function tapZone(x,y){const a=$('targetMarker').getBoundingClientRect?.();if(g.dataset.target!=='any'&&a?.width){const dx=x-a.left-a.width/2,dy=y-a.top-a.height/2;if(Math.abs(dx)<=a.width*.85&&Math.abs(dy)<=a.height*.78)return g.dataset.target;}
 const r=chef.getBoundingClientRect?.();if(!r)return 'head';return y<r.top+r.height*.43?'head':'body'}
function tapHand(x){const r=(state==='practice'&&$('practiceRival')?$('practiceRival').parentElement:state==='play'&&g.dataset.target!=='any'?$('targetAnchor'):g).getBoundingClientRect();return x<r.left+r.width/2?'left':'right'}
let dragReturnTimer=0;
const dodgeDirection=a=>a==='left'||a==='right'||a==='duck';
function newDrag(el,width){return {el,width:width||390,dir:'',first:null,serial:-1,armed:false,used:false,special:false,practiceDir:''}}
function dragVisual(d,dir,dx,dy){
 if(!d?.el)return;
 const x=dir==='left'||dir==='right'?Math.max(-24,Math.min(24,dx/d.width*100)):0;
 const y=dir==='duck'?Math.max(0,Math.min(24,dy/d.width*85)):0;
 d.transform='translate('+x.toFixed(2)+'%,'+y.toFixed(2)+'%) rotate('+(x*.38).toFixed(2)+'deg)';
 d.el.style.setProperty('--drag-transform',d.transform);setData(d.el,'dragReturn','false');
 setData(d.el,'drag',dir);
}
function clearDrag(d,settle=false){
 if(!d)return;
 if(settle&&d.dir&&d.el===player){
  if(dodgeDirection(player.dataset.pose)){pose(player,'guard');poseEnd=0}
  if(player.dataset.pose==='guard'){player.style.setProperty('--drag-return-transform',d.transform||'none');setData(player,'dragReturn','true');clearTimeout(dragReturnTimer);dragReturnTimer=setTimeout(()=>setData(player,'dragReturn','false'),160)}
 }
 setData(d.el,'drag','');d.dir='';d.serial=-1;d.armed=false;
}
function resetPointer(settle=false){clearDrag(drag,settle);drag=null;pointer=null;gestureConsumed=false}
function practiceDrag(d,dx,dy){
 if(!d||!dodgeDirection(availableLessons()[practiceStep]?.[0]))return;
 const a=gestureAction(dx,dy);
 if(dodgeDirection(a)){d.dir=a;d.practiceDir=a;dragVisual(d,a,dx,dy)}
 else if(Math.max(Math.abs(dx),Math.abs(dy))<12)clearDrag(d);
}
function resetPracticeInput(){clearDrag(practiceTouch?.drag);practiceTouch=null;resetPointer(true)}
function practiceGesture(x,y,endX,endY,dragDir=''){
 if(practiceBusy)return;
 const l=availableLessons()[practiceStep];if(!l)return;
 const arena=$('practiceRival')?.parentElement?.getBoundingClientRect();
 if(!arena)return;
 const dx=endX-x,dy=endY-y;
 const isPunch=l[0].startsWith('punch');
 // On punch lessons finger drift should not become a dodge. On the final
 // counter drill any single-finger action counts as the tapped starting side,
 // since the lesson's goal is hand alternation, not precise swipe rejection.
 const a=l[0]==='punch'||(isPunch&&Math.max(Math.abs(dx),Math.abs(dy))<=Math.max(44,arena.width*.14))?'punch':dragDir||gestureAction(dx,dy,true);
 if(a)practiceAction(a,a==='punch'?(x<arena.left+arena.width/2?'left':'right'):'right');
}
function practiceTouchStart(e){
 if(state!=='practice'||!e.target.closest('.practice-art')||e.target.closest('button'))return;
 if(e.cancelable)e.preventDefault();
 if(practiceBusy||e.touches.length!==1){resetPracticeInput();return}
 const t=e.changedTouches[0];if(!t)return;
 practiceTouch={id:t.identifier,x:t.clientX,y:t.clientY,session:practiceSession,step:practiceStep,drag:newDrag($('practicePlayer'),$('practiceRival')?.parentElement?.getBoundingClientRect().width)};
}
function practiceTouchMove(e){
 if(state!=='practice'||!practiceTouch)return;
 if(e.cancelable)e.preventDefault();
 if(e.touches.length!==1){resetPracticeInput();return}
 const t=Array.from(e.touches).find(t=>t.identifier===practiceTouch.id);if(t)practiceDrag(practiceTouch.drag,t.clientX-practiceTouch.x,t.clientY-practiceTouch.y);
}
function practiceTouchEnd(e){
 if(state!=='practice'||!practiceTouch)return;
 const start=practiceTouch,t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
 if(!t)return;
 if(e.cancelable)e.preventDefault();
 clearDrag(start.drag);practiceTouch=null;resetPointer();
 if(start.session!==practiceSession||start.step!==practiceStep||practiceBusy)return;
 practiceGesture(start.x,start.y,t.clientX,t.clientY,start.drag?.practiceDir);
}
g.addEventListener('touchstart',practiceTouchStart,{passive:false});
g.addEventListener('touchmove',practiceTouchMove,{passive:false});
g.addEventListener('touchend',practiceTouchEnd,{passive:false});
g.addEventListener('touchcancel',()=>{if(state==='practice')resetPracticeInput()},{passive:true});

g.addEventListener('pointerdown',e=>{if(state==='practice'&&e.pointerType==='touch')return;if(document.hidden||window.ClockNative?.active===false||cinema||(state==='play'&&(phase==='taunt'||powerMotionLocked()))||!['play','practice'].includes(state)||pointer!==null||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0)||e.target.closest('button'))return;pointer=e.pointerId;gestureConsumed=false;startX=e.clientX;startY=e.clientY;drag=newDrag(state==='practice'?$('practicePlayer'):player,state==='practice'?$('practiceRival')?.parentElement?.getBoundingClientRect().width:g.clientWidth||g.getBoundingClientRect().width);try{g.setPointerCapture(pointer)}catch{}});
g.addEventListener('pointermove',e=>{
 if(e.pointerId!==pointer||!drag)return;
 const dx=e.clientX-startX,dy=e.clientY-startY;
 if(state==='practice'){practiceDrag(drag,dx,dy);return}
 if(state!=='play'||drag.special||!recoverFightFrame(performance.now()))return;if(powerMotionLocked()){gestureConsumed=true;clearDrag(drag);return}
 const a=gestureAction(dx,dy);
 if(dodgeDirection(a)){
  if(drag.dir!==a){drag.dir=a;drag.serial=phase==='wind'?attackSerial:-1;/* A held pull gets only a small grace window beyond a normal swipe. */drag.armed=phase==='wind'&&(teaching()||phaseEnd-performance.now()<=timing().evade+heldDodgeGrace());drag.used=false;drag.first??=performance.now();gestureConsumed=true;action(a)}
  if(drag)dragVisual(drag,a,dx,dy);
 }else if(a==='special'&&!gestureConsumed){gestureConsumed=true;drag.special=true;action(a)}
 else if(Math.max(Math.abs(dx),Math.abs(dy))<12&&drag.dir)clearDrag(drag,true);
});
g.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;if(state==='practice'){const dir=drag?.practiceDir;resetPointer();practiceGesture(startX,startY,e.clientX,e.clientY,dir);return}const a=gestureConsumed?null:gestureAction(e.clientX-startX,e.clientY-startY,true);const held=drag?.first!=null&&performance.now()-drag.first>=150;resetPointer(held);if(a)action(a,a==='punch'?tapZone(e.clientX,e.clientY):heldZone,a==='punch'?tapHand(e.clientX):heldHand)});
g.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)resetPointer(true)});
g.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)resetPointer(true)});
document.addEventListener('keydown',e=>{if(cinema){if([' ','Enter','Escape'].includes(e.key)&&!e.repeat){e.preventDefault();skipCinema()}return}const m={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'duck',' ':'punch',ArrowUp:'special',a:'left',d:'right',s:'duck',f:'punch',j:'punch',w:'special',A:'left',D:'right',S:'duck',F:'punch',J:'punch',W:'special'};if(menuPage==='title'&&state==='menu'&&[' ','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();if($('arcadeTitle').inert)return;showHome();sound.unlock();return}if(state==='practice'&&m[e.key]){e.preventDefault();if(!e.repeat)practiceAction(m[e.key],e.key===' '?'auto':e.shiftKey?'left':'right');return}if(m[e.key]&&state==='play'){e.preventDefault();if(m[e.key]==='punch'){heldPunch=true;heldZone=['j','J'].includes(e.key)?'body':'head';heldHand=e.key===' '?'auto':e.shiftKey?'left':'right'}if(!e.repeat||phase==='wind'&&m[e.key]!=='punch')action(m[e.key])}if(e.key==='Escape'){if(state==='practice'){(practiceReturn||showHow)();return}if(state==='menu'&&['how','settings'].includes(menuPage)){showHome();return}if(state==='menu'&&menuPage==='title'){return}if(state==='menu'&&overlay.classList.contains('home-screen')&&$('homeMenu')&&!$('homeMenu').hidden){setHomeMenu(false,true);return}if(state==='menu'&&menuPage==='home'&&!overlay.classList.contains('reward-screen')&&!overlay.classList.contains('overtime-screen')&&!overlay.classList.contains('records')&&!overlay.classList.contains('loadout')&&!overlay.classList.contains('fight-select')){showTitle();return}if(state==='menu'&&(overlay.classList.contains('reward-screen')||overlay.classList.contains('overtime-screen')))showHome();else if(state==='menu'&&overlay.classList.contains('records'))(recordBack||showHome)();else if(state==='menu'&&overlay.classList.contains('loadout'))showSelect();else if(state==='menu'&&overlay.classList.contains('fight-select'))showHome();else pause()}});document.addEventListener('keyup',e=>{if([' ','f','F','j','J'].includes(e.key))heldPunch=false});window.addEventListener('blur',()=>{heldPunch=false;resetPracticeInput()});// A system interruption may reach both WebKit and UIKit. Never toggle a
// paused fight back on, never dismiss the victory tableau, and freeze at
// the last simulated frame rather than counting time spent offscreen.
function suspendGame(){discardWarmQueue();heldPunch=false;resetPracticeInput();if(state==='play'){const freezeAt=cinema?null:last;pause();if(state==='pause'&&freezeAt!==null)pausedAt=Math.min(pausedAt,freezeAt)}else sound.pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendGame();else queueFrame()});
if(window.ClockNative){window.ClockNative.onSuspend=suspendGame;window.ClockNative.onActive=queueFrame}guide('');hud();g.classList.add('menu-mode');g.dataset.playerType=fighterChoice;window.ClockOutEngineReady=true;queueFrame()})();


