/* Clock Out! — independent audio engine. Playback starts only after interaction. */
(()=>{
'use strict';
const KEY='clock-out-audio-v1',path='assets/audio/',names=['hit','heavy','block','dodge','bell','special'];
let settings={sfx:true,music:true},ctx=null,bus=null,track=null,active=false,loaded=false,serial=0;
const buffers={},pending={}, fallback={};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['sfx','music'])if(typeof saved[k]==='boolean')settings[k]=saved[k]}catch{}
function unlock(){
  if(!ctx){const Context=window.AudioContext||window.webkitAudioContext;if(Context)try{ctx=new Context();bus=ctx.createGain();bus.gain.value=.8;bus.connect(ctx.destination)}catch{ctx=null}}
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
  if(!loaded&&ctx){loaded=true;for(const n of names)fetch(path+n+'.wav').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{buffers[n]=b;const req=pending[n];delete pending[n];if(req&&req.serial===serial&&Date.now()-req.time<900)play(n)}).catch(()=>{});}
  if(!track&&typeof Audio==='function'){track=new Audio(path+'shift.mp3');track.loop=true;track.preload='auto';track.volume=.22;}
}
function play(name){
  if(!settings.sfx||!names.includes(name))return;
  if(ctx){if(!buffers[name]){pending[name]={serial,time:Date.now()};return}if(ctx.state!=='running')return;try{const source=ctx.createBufferSource();source.buffer=buffers[name];source.connect(bus);source.start()}catch{}}
  else if(typeof Audio==='function'){try{const el=fallback[name]||(fallback[name]=new Audio(path+name+'.wav'));el.currentTime=0;el.volume=.8;el.play().catch(()=>{})}catch{}}
}
function updateMusic(){if(!track)return;if(active&&settings.music&&!document.hidden){track.play().catch(()=>{})}else track.pause()}
function fight(){serial++;unlock();active=true;updateMusic();play('bell')}
function pause(){active=false;serial++;updateMusic()}
function resume(){unlock();active=true;updateMusic()}
function menu(){pause();if(track)try{track.currentTime=0}catch{}}
function finish(win){pause();play('bell');if(win){const token=serial;setTimeout(()=>{if(token===serial)play('special')},340)}}
function toggle(k){if(!(k in settings))return;unlock();settings[k]=!settings[k];try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}if(k==='music')updateMusic();if(k==='sfx'&&settings[k])play('block')}
const controls='<div class="audio-settings" aria-label="Audio settings"><button type="button" class="audio-toggle" id="sfxToggle" aria-pressed="true">SFX <b>ON</b></button><button type="button" class="audio-toggle" id="musicToggle" aria-pressed="true">MUSIC <b>ON</b></button></div>';
function bind(){for(const k of ['sfx','music']){const el=document.getElementById(k+'Toggle');if(!el)continue;const paint=()=>{el.setAttribute('aria-pressed',String(settings[k]));el.innerHTML=k.toUpperCase()+' <b>'+(settings[k]?'ON':'OFF')+'</b>'};paint();el.onclick=()=>{toggle(k);paint()}}}
window.ClockAudio={unlock,play,fight,pause,resume,menu,finish,controls,bind};
})();
