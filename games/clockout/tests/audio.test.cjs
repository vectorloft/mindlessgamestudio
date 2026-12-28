const fs=require('fs'),vm=require('vm'),assert=require('assert');
(async()=>{
 const events=[],storage={},els={},timers=[];
 class MockAudio{constructor(url){this.url=url}play(){events.push('music:play');return Promise.resolve()}pause(){events.push('music:pause')}}
 class MockContext{constructor(){this.state='running';this.destination={}}createGain(){return {gain:{},connect(){}}}decodeAudioData(data){return Promise.resolve(data)}createBufferSource(){return {connect(){},start(){events.push(this.buffer)}}}}
 const env={window:{AudioContext:MockContext},document:{hidden:false,getElementById:id=>els[id]??={setAttribute(k,v){this[k]=v}}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},fetch:url=>Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve(url)}),Audio:MockAudio,setTimeout:f=>timers.push(f),Date};
 vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../audio.js'),'utf8'),env);
 const a=env.window.ClockAudio;a.bind();assert.equal(els.sfxToggle['aria-pressed'],'true');a.fight();await new Promise(r=>setImmediate(r));assert(events.includes('assets/audio/bell.wav'));
 a.play('hit');a.play('block');a.play('dodge');a.play('heavy');a.play('special');for(const n of ['hit','block','dodge','heavy','special'])assert(events.includes('assets/audio/'+n+'.wav'));
 els.sfxToggle.onclick();assert.equal(els.sfxToggle['aria-pressed'],'false');const count=events.length;a.play('hit');assert.equal(events.length,count);
 els.musicToggle.onclick();assert.equal(els.musicToggle['aria-pressed'],'false');assert.equal(events.at(-1),'music:pause');
 a.pause();a.resume();assert.equal(events.at(-1),'music:pause');els.musicToggle.onclick();assert.equal(events.at(-1),'music:play');
 els.sfxToggle.onclick();a.finish(true);assert(events.includes('assets/audio/bell.wav'));a.menu();const n=events.length;timers.forEach(f=>f());assert.equal(events.length,n);
 assert.equal(JSON.parse(storage['clock-out-audio-v1']).music,true);
 console.log('PASS: sound effects, fight bell, mute preferences, pause/resume, stale victory effect cancellation');
})().catch(e=>{console.error(e);process.exitCode=1});
