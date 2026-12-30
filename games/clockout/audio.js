/* Clock Out! — independent audio engine. Playback starts only after interaction. */
(()=>{
'use strict';
const KEY='clock-out-audio-v1',path='assets/audio/',names=['hit','cross','body','heavy','uppercut','block','dodge','perfect','hurt','ready','bell','special','ko'];
let settings={sfx:true,music:true},ctx=null,bus=null,track=null,active=false,loaded=false,serial=0;
const buffers={},pending={}, fallback={};
const volumes={hit:.80,cross:.84,body:.76,heavy:.92,uppercut:.98,block:.72,dodge:.52,perfect:.65,hurt:.80,ready:.55,bell:.69,special:.70,ko:.83};
const vibrations={hit:9,cross:13,body:17,heavy:25,finisher:[22,22,12],'perfect-counter':[16,28,18],uppercut:[40,35,22],block:7,dodge:6,perfect:[8,35,12],hurt:35,ready:6,bell:8,special:22,ko:[30,45,22]};
let nativePrepared=false;
const musicVolume=.29,fadeMs=650;
let baseTrack='shift',desiredTrack='shift',trackName='',musicStage=0,outgoing=null,fadeToken=0;
function clearFade(){fadeToken++;if(outgoing){outgoing.pause();outgoing=null}}
function makeTrack(name){const media=new Audio(path+name+'.mp3');media.loop=true;media.preload='auto';media.volume=musicVolume;return media}
function fadeTo(name){
 if(typeof Audio!=='function')return;
 clearFade();const old=track,oldName=trackName,token=fadeToken;
 const next=makeTrack(name);track=next;trackName=name;
 next.volume=old?0:musicVolume;outgoing=old;
 next.play().then(()=>{
  if(token!==fadeToken||!old)return;
  let step=0;const tick=()=>{if(token!==fadeToken)return;const p=++step/10;next.volume=musicVolume*p;old.volume=musicVolume*(1-p);
   if(step<10)setTimeout(tick,fadeMs/10);else{old.pause();outgoing=null}};
  setTimeout(tick,fadeMs/10)
 }).catch(()=>{if(token!==fadeToken)return;next.pause();track=old;trackName=oldName;outgoing=null;if(old){old.volume=musicVolume;old.play().catch(()=>{})}})
}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['sfx','music'])if(typeof saved[k]==='boolean')settings[k]=saved[k]}catch{}
function unlock(){
  if(window.ClockNative){if(!nativePrepared){nativePrepared=true;window.ClockNative.prepareAudio?.()}return}
  if(!ctx){const Context=window.AudioContext||window.webkitAudioContext;if(Context)try{ctx=new Context();bus=ctx.createGain();bus.gain.value=.8;bus.connect(ctx.destination)}catch{ctx=null}}
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
  if(!loaded&&ctx){loaded=true;for(const n of names)fetch(path+n+'.wav').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{buffers[n]=b;const req=pending[n];delete pending[n];if(req&&req.serial===serial&&Date.now()-req.time<900)play(n)}).catch(()=>{});}
}
function play(name){
  if(!settings.sfx||!names.includes(name)||document.hidden)return;
  if(window.ClockNative){window.ClockNative.play(name);return}
  if(ctx){if(!buffers[name]){pending[name]={serial,time:Date.now()};return}if(ctx.state!=='running')return;try{const source=ctx.createBufferSource();source.buffer=buffers[name];const gain=ctx.createGain();gain.gain.value=volumes[name]??.8;source.connect(gain);gain.connect(bus);source.start()}catch{}}
  else if(typeof Audio==='function'){try{const el=fallback[name]||(fallback[name]=new Audio(path+name+'.wav'));el.currentTime=0;el.volume=volumes[name]??.8;el.play().catch(()=>{})}catch{}}
}
// Sound and tactile feedback share the visual contact clock. The serial
// invalidates delayed effects when leaving, pausing or restarting a fight.
function cue(name,kind=name,delay=0){
 const token=serial;
 const fire=()=>{if(token!==serial||document.hidden)return;play(name);if(window.ClockNative)window.ClockNative.haptic(kind);else try{navigator.vibrate?.(vibrations[kind]??10)}catch{}};
 if(delay>0)setTimeout(fire,delay);else fire();
}
function updateMusic(reset=false){
 const playing=active&&settings.music&&!document.hidden;
 if(window.ClockNative){window.ClockNative.music(playing,reset,desiredTrack);return}
 if(reset){clearFade();if(track)track.pause();track=null;trackName=''}
 if(!playing){clearFade();track?.pause();return}
 if(!track||trackName!==desiredTrack){fadeTo(desiredTrack);return}
 track.volume=musicVolume;track.play().catch(()=>{})
}
// Health thresholds are latched for a bout, so a healing rival cannot
// repeatedly switch tracks around a boundary. New rounds reset the stage.
function beginMusic(rank=0){serial++;unlock();active=true;musicStage=0;baseTrack=rank>=3?'rush':'shift';desiredTrack=baseTrack;updateMusic(true)}
function intensity(enemyHealth){
 if(!active||enemyHealth<=0)return;
 const next=enemyHealth<=25?2:enemyHealth<=60?1:0;if(next<=musicStage)return;
 musicStage=next;desiredTrack=next===2?'final-bell':'pressure';updateMusic()
}
function fight(){beginMusic();play('bell')}
function pause(){active=false;serial++;updateMusic()}
function resume(){serial++;unlock();active=true;updateMusic()}
function menu(){active=false;serial++;musicStage=0;desiredTrack=baseTrack='shift';updateMusic(true)}
function finish(win,timeout=false){active=false;updateMusic();if(timeout){cue('bell');return}/* keep the final contact cue alive until its strike frame */cue('ko',win?'ko':'hurt',115);const token=serial;setTimeout(()=>{if(token===serial)play('bell')},365)}
function toggle(k){if(!(k in settings))return;unlock();settings[k]=!settings[k];try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}if(k==='music')updateMusic();if(k==='sfx'&&settings[k])play('block')}
const controls='<div class="audio-settings" aria-label="Audio settings"><button type="button" class="audio-toggle" id="sfxToggle" aria-pressed="true">SFX <b>ON</b></button><button type="button" class="audio-toggle" id="musicToggle" aria-pressed="true">MUSIC <b>ON</b></button></div>';
function bind(){for(const k of ['sfx','music']){const el=document.getElementById(k+'Toggle');if(!el)continue;const paint=()=>{el.setAttribute('aria-pressed',String(settings[k]));el.innerHTML=k.toUpperCase()+' <b>'+(settings[k]?'ON':'OFF')+'</b>'};paint();el.onclick=()=>{toggle(k);paint()}}}
window.ClockAudio={unlock,play,cue,fight,beginMusic,intensity,pause,resume,menu,finish,controls,bind};
})();
