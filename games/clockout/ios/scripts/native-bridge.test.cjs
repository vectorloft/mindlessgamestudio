const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const calls=[],handlers={},buttons={nativeHaptics:{id:'nativeHaptics',setAttribute(k,v){this[k]=v}},nativePrivacy:{id:'nativePrivacy'},nativeHapticTest:{id:'nativeHapticTest'},nativeHapticStatus:{id:'nativeHapticStatus'}};
const document={hidden:false,addEventListener:(e,fn)=>handlers[e]=fn,getElementById:id=>buttons[id]};
const window={__clockOutSaves:{'clock-out-cleared-v1':'[11]'},webkit:{messageHandlers:{clockout:{postMessage(data){calls.push(data);return Promise.resolve(data.action==='sprite'?'data:image/webp;base64,AA==':true)}}}}};
const ctx=vm.createContext({window,document,console,Promise,MutationObserver:class{observe(){}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../ClockOut/NativeBridge.js'),'utf8'),ctx);
assert.equal(window.ClockStorage.getItem('clock-out-cleared-v1'),'[11]');
window.ClockStorage.setItem('clock-out-cleared-v1','[11,12]');
assert.equal(window.ClockStorage.getItem('clock-out-cleared-v1'),'[11,12]');
assert.equal(calls.at(-1).action,'save');assert.equal(calls.at(-1).value,'[11,12]');
handlers.DOMContentLoaded();assert.equal(buttons.nativeHaptics['aria-pressed'],'true');
handlers.click({target:{closest:()=>buttons.nativeHaptics}});assert.equal(window.ClockStorage.getItem('clock-out-haptics-v1'),'off');assert.equal(buttons.nativeHaptics['aria-pressed'],'false');assert.equal(buttons.nativeHapticTest.disabled,true);
handlers.click({target:{closest:()=>buttons.nativeHaptics}});assert.equal(buttons.nativeHapticTest.disabled,false);assert.equal(calls.at(-1).kind,'test');handlers.click({target:{closest:()=>buttons.nativeHapticTest}});assert.equal(calls.at(-1).action,'haptic');assert.equal(calls.at(-1).kind,'test');
handlers.click({target:{closest:()=>buttons.nativePrivacy}});assert.equal(calls.at(-1).action,'privacy');
window.ClockNative.ready();assert.equal(calls.at(-1).action,'bootReady');
window.ClockNative.prepareAudio();assert.equal(calls.at(-1).action,'prepareAudio');
window.ClockNative.play('hit');assert.equal(calls.at(-1).action,'sound');
window.ClockNative.music(true,false,'pressure');assert.equal(calls.at(-1).playing,true);assert.equal(calls.at(-1).track,'pressure');
window.ClockNative.haptic('special');assert.equal(calls.at(-1).kind,'special');
let suspended=false;window.ClockNative.onSuspend=()=>suspended=true;window.ClockNative.suspend();assert(suspended);
window.ClockNative.sprite('chef-sear-sprites.webp').then(s=>{assert(s.startsWith('data:image/webp'));console.log('PASS: native bridge routes saves, preferences, audio, haptics, privacy, sprites and suspension')}).catch(e=>{console.error(e);process.exitCode=1});

const nativeSource=fs.readFileSync(path.join(__dirname,'../ClockOut/GameViewController.swift'),'utf8');
for(const key of ['clock-out-targeting-v2','clock-out-hands-v1','clock-out-player-v1']){assert(nativeSource.includes('"'+key+'"'));window.ClockStorage.setItem(key,'done');assert.equal(calls.at(-1).key,key);}
assert(nativeSource.includes('setVolume(musicVolume, fadeDuration: 0.65)'));assert(nativeSource.includes('musicTracks.contains(track)'));assert(nativeSource.includes('fadingMusic?.stop()'));
assert(nativeSource.includes('import CoreHaptics'));assert(nativeSource.includes('CHHapticEvent(eventType: .hapticTransient'));assert(nativeSource.includes('UIImpactFeedbackGenerator'));
console.log('PASS: native tutorial/avatar persistence and Core Haptics fallback/test routing');

for(const kind of ['finisher','perfect-counter','uppercut']){assert(nativeSource.includes('"'+kind+'": ['));window.ClockNative.haptic(kind);assert.equal(calls.at(-1).kind,kind);}
console.log('PASS: distinct finisher, precision and uppercut Core Haptics routing');

assert.equal(window.ClockNative.active,false);
window.ClockNative.setActive(true);assert.equal(window.ClockNative.active,true);
let backgrounded=0,foregrounded=0;window.ClockNative.onSuspend=()=>backgrounded++;window.ClockNative.onActive=()=>foregrounded++;
window.ClockNative.setActive(false);assert.equal(backgrounded,1);assert.equal(foregrounded,0);window.ClockNative.setActive(true);assert.equal(backgrounded,1);assert.equal(foregrounded,1);
const appDelegate=fs.readFileSync(path.join(__dirname,'../ClockOut/AppDelegate.swift'),'utf8');
assert(appDelegate.includes('game?.foregroundGame()'));
assert(nativeSource.includes('notifyOthersOnDeactivation'));
assert(nativeSource.includes('now - last < 15'));
assert(nativeSource.includes('NSURLErrorCancelled'));
console.log('PASS: explicit native foreground availability, audio release and bounded process recovery');

// An AVAudioSession notification is not a scene lifecycle transition.
const interruptionHandler=nativeSource.slice(nativeSource.indexOf('@objc private func audioInterrupted'),nativeSource.indexOf('// Only the packaged file origin'));
assert(interruptionHandler.includes('self.audio.beginInterruption()'));
assert(interruptionHandler.includes('self.audio.endInterruption(resumeIfActive: self.isGameActive)'));
assert(!interruptionHandler.includes('self.suspendGame()'));
assert(nativeSource.includes('guard !interrupted, let volume'));
assert(nativeSource.includes('guard playing, !interrupted'));
assert(nativeSource.includes('if resumeIfActive && wantsMusic'));
console.log('PASS: audio interruption is handled separately from game suspension');
