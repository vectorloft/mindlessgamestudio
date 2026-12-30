const fs=require('fs'),vm=require('vm'),assert=require('assert');
(async()=>{
 const events=[],storage={},els={},timers=[];
 class MockAudio{constructor(url){this.url=url}play(){events.push('music:play');return Promise.resolve()}pause(){events.push('music:pause')}}
 class MockContext{constructor(){this.state='running';this.destination={}}createGain(){return {gain:{},connect(){}}}decodeAudioData(data){return Promise.resolve(data)}createBufferSource(){return {connect(){},start(){events.push(this.buffer)}}}}
 const env={window:{AudioContext:MockContext},document:{hidden:false,getElementById:id=>els[id]??={setAttribute(k,v){this[k]=v}}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},fetch:url=>Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve(url)}),Audio:MockAudio,setTimeout:f=>timers.push(f),Date};
 vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../audio.js'),'utf8'),env);
 const a=env.window.ClockAudio;a.bind();assert.equal(els.sfxToggle['aria-pressed'],'true');a.fight();await new Promise(r=>setImmediate(r));assert(events.includes('assets/audio/bell.wav'));
 for(const n of ['hit','cross','body','block','dodge','perfect','heavy','uppercut','hurt','ready','special','ko'])a.play(n);for(const n of ['hit','cross','body','block','dodge','perfect','heavy','uppercut','hurt','ready','special','ko'])assert(events.includes('assets/audio/'+n+'.wav'));
 els.sfxToggle.onclick();assert.equal(els.sfxToggle['aria-pressed'],'false');const count=events.length;a.play('hit');assert.equal(events.length,count);
 els.musicToggle.onclick();assert.equal(els.musicToggle['aria-pressed'],'false');assert.equal(events.at(-1),'music:pause');
 a.pause();a.resume();assert.equal(events.at(-1),'music:pause');els.musicToggle.onclick();assert.equal(events.at(-1),'music:play');
 els.sfxToggle.onclick();a.finish(true);assert(events.includes('assets/audio/bell.wav'));a.menu();const n=events.length;timers.forEach(f=>f());assert.equal(events.length,n);
 assert.equal(JSON.parse(storage['clock-out-audio-v1']).music,true);
 // The native path prewarms once, never fetches files, and schedules audio
 // and independent tactile cues at exactly the same contact delay.
 const nativeEvents=[],nativeTimers=[],nativeEls={},musicCalls=[];
 const native={window:{ClockNative:{prepareAudio(){nativeEvents.push('prepare')},play(n){nativeEvents.push('sound:'+n)},haptic(n){nativeEvents.push('haptic:'+n)},music(on,reset,track){nativeEvents.push('music:'+on);musicCalls.push({on,reset,track})}}},document:{hidden:false,getElementById:id=>nativeEls[id]??={setAttribute(k,v){this[k]=v}}},localStorage:{getItem(){return null},setItem(){}},fetch(){throw Error('native must not fetch audio')},setTimeout:(fn,delay)=>nativeTimers.push({fn,delay}),Date};
 vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../audio.js'),'utf8'),native);
 const na=native.window.ClockAudio;na.bind();na.resume();na.unlock();assert.equal(nativeEvents.filter(e=>e==='prepare').length,1);
 na.cue('uppercut','uppercut',55);assert(!nativeEvents.includes('sound:uppercut'));assert.equal(nativeTimers.at(-1).delay,55);
 nativeTimers.pop().fn();assert.deepEqual(nativeEvents.slice(-2),['sound:uppercut','haptic:uppercut']);
 nativeEls.sfxToggle.onclick();na.cue('perfect');assert.equal(nativeEvents.at(-1),'haptic:perfect');assert(!nativeEvents.includes('sound:perfect'));
 nativeEls.sfxToggle.onclick();na.cue('body','body',34);na.pause();const beforePause=nativeEvents.length;nativeTimers.pop().fn();assert.equal(nativeEvents.length,beforePause);
 na.resume();na.cue('heavy','heavy',34);na.finish(true);nativeTimers.sort((a,b)=>a.delay-b.delay).splice(0).forEach(t=>t.fn());assert(nativeEvents.indexOf('sound:heavy')<nativeEvents.indexOf('sound:ko'));assert(nativeEvents.includes('haptic:ko'));
 na.resume();na.finish(false,true);assert.equal(nativeEvents.at(-1),'haptic:bell');
 native.document.hidden=true;const beforeHidden=nativeEvents.length;na.cue('hit');assert.equal(nativeEvents.length,beforeHidden);
 native.document.hidden=false;musicCalls.length=0;
 na.beginMusic(0);assert.deepEqual(musicCalls.at(-1),{on:true,reset:true,track:'shift'});
 na.intensity(61);assert.equal(musicCalls.length,1);
 na.intensity(60);assert.equal(musicCalls.at(-1).track,'pressure');
 na.intensity(65);na.intensity(59);assert.equal(musicCalls.length,2,'heal and HUD updates do not churn tracks');
 na.intensity(25);assert.equal(musicCalls.at(-1).track,'final-bell');
 na.intensity(0);assert.equal(musicCalls.length,3);
 na.pause();assert.equal(musicCalls.at(-1).on,false);na.resume();assert.equal(musicCalls.at(-1).track,'final-bell');
 nativeEls.musicToggle.onclick();assert.equal(musicCalls.at(-1).on,false);nativeEls.musicToggle.onclick();assert.equal(musicCalls.at(-1).track,'final-bell');
 na.beginMusic(3);assert.deepEqual(musicCalls.at(-1),{on:true,reset:true,track:'rush'});
 na.intensity(19);assert.equal(musicCalls.at(-1).track,'final-bell');
 na.finish(true);assert.equal(musicCalls.at(-1).on,false);na.menu();assert.deepEqual(musicCalls.at(-1),{on:false,reset:true,track:'shift'});
 // Browser fallback uses no more than two loop players and halts fading on pause.
 const media=[],fadeTimers=[];class Track{constructor(url){this.url=url;this.playing=false;media.push(this)}play(){this.playing=true;return Promise.resolve()}pause(){this.playing=false}}
 const web={window:{},document:{hidden:false},localStorage:{getItem(){return null}},Audio:Track,setTimeout:fn=>fadeTimers.push(fn),Date};
 vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../audio.js'),'utf8'),web);
 const wa=web.window.ClockAudio;wa.beginMusic(4);assert(media.at(-1).url.endsWith('rush.mp3'));wa.intensity(60);await Promise.resolve();assert.equal(media.filter(m=>m.playing).length,2);
 while(fadeTimers.length)fadeTimers.shift()();assert.equal(media.filter(m=>m.playing).length,1);assert(media.at(-1).url.endsWith('pressure.mp3'));
 wa.intensity(25);await Promise.resolve();wa.pause();while(fadeTimers.length)fadeTimers.shift()();assert.equal(media.filter(m=>m.playing).length,0);wa.resume();assert.equal(media.filter(m=>m.playing).length,1);assert(media.at(-1).url.endsWith('final-bell.mp3'));
 console.log('PASS: adaptive soundtrack thresholds, late-rival opening, healing latch, crossfade, mute, pause/resume, finish and reset');
 console.log('PASS: native prewarm, paired timed audio/haptics, independent mute, final contact/KO, cancellation and timeout bell');
 console.log('PASS: sound effects, fight bell, mute preferences, pause/resume, stale victory effect cancellation');
})().catch(e=>{console.error(e);process.exitCode=1});
