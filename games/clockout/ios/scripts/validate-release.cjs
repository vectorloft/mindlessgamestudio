const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const ios=path.resolve(__dirname,'..'),root=path.resolve(ios,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'clockout-release-')),out=path.join(tmp,'Web');
try{
 execFileSync('/bin/bash',[path.join(__dirname,'prepare-web.sh'),out],{stdio:'inherit'});
 const js=fs.readdirSync(out).filter(n=>n.endsWith('.js'));
 for(const file of js)execFileSync(process.execPath,['--check',path.join(out,file)],{stdio:'inherit'});
 execFileSync(process.execPath,['--check',path.join(ios,'ClockOut/NativeBridge.js')],{stdio:'inherit'});
 const css=fs.readFileSync(path.join(out,'style.css'),'utf8'),html=fs.readFileSync(path.join(out,'index.html'),'utf8');
 const refs=new Set([...css.matchAll(/url\(['"]?(assets\/[^)'"]+)['"]?\)/g),...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map(m=>m[1]));
 for(const name of ['hit.wav','cross.wav','body.wav','heavy.wav','uppercut.wav','block.wav','dodge.wav','perfect.wav','hurt.wav','ready.wav','bell.wav','special.wav','ko.wav','shift.mp3'])refs.add('assets/audio/'+name);
 for(const ref of refs)assert(fs.statSync(path.join(out,ref)).size>0,'Missing '+ref);
 assert(html.includes('nativePrivacy')&&html.includes('nativeHaptics'));assert(fs.readFileSync(path.join(out,'game.js'),'utf8').includes('ClockNative.onSuspend'));
 // Copy the existing simulation suites alongside the staged, native-hooked engine.
 const testDir=path.join(out,'tests');fs.cpSync(path.join(root,'tests'),testDir,{recursive:true});
 for(const test of fs.readdirSync(testDir).filter(n=>n.endsWith('.test.cjs'))){const file=path.join(testDir,test);fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('../dist/','../'));execFileSync(process.execPath,[file],{stdio:'inherit'});}
 execFileSync(process.execPath,[path.join(__dirname,"native-bridge.test.cjs")],{stdio:"inherit"});
 const icon=fs.readFileSync(path.join(ios,'ClockOut/Assets.xcassets/AppIcon.appiconset/AppIcon.png'));assert.equal(icon.readUInt32BE(16),1024);assert.equal(icon.readUInt32BE(20),1024);assert.equal(icon[24],8);assert.equal(icon[25],2);
 console.log('PASS: '+refs.size+' asset references, offline bundle, native hooks, existing fight simulations, 1024 × 1024 opaque RGB icon');
}catch(e){console.error(e);process.exitCode=1}finally{fs.rmSync(tmp,{recursive:true,force:true})}
