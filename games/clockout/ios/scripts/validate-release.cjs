const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const ios=path.resolve(__dirname,'..'),root=path.resolve(ios,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'clockout-release-')),out=path.join(tmp,'Web');
try{
 execFileSync('/bin/bash',[path.join(__dirname,'prepare-web.sh'),out],{stdio:'inherit'});
 const js=fs.readdirSync(out).filter(n=>n.endsWith('.js'));
 for(const file of js)execFileSync(process.execPath,['--check',path.join(out,file)],{stdio:'inherit'});
 execFileSync(process.execPath,['--check',path.join(ios,'ClockOut/NativeBridge.js')],{stdio:'inherit'});
 const css=fs.readFileSync(path.join(out,'style.css'),'utf8'),html=fs.readFileSync(path.join(out,'index.html'),'utf8');
 const refs=new Set([...css.matchAll(/url\(['"]?(assets\/[^)'"]+)['"]?\)/g),...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map(m=>m[1]));
 for(const name of ['hit.wav','cross.wav','body.wav','heavy.wav','uppercut.wav','block.wav','dodge.wav','perfect.wav','hurt.wav','ready.wav','bell.wav','special.wav','ko.wav','shift.mp3','rush.mp3','pressure.mp3','final-bell.mp3'])refs.add('assets/audio/'+name);
 for(const ref of refs)assert(fs.statSync(path.join(out,ref)).size>0,'Missing '+ref);
 assert(html.includes('nativePrivacy')&&html.includes('nativeHaptics'));assert(fs.readFileSync(path.join(out,'game.js'),'utf8').includes('ClockNative.onSuspend'));
 // Assert the offline bundle stays local and every JavaScript save key is
 // accepted by the native host. Also validate the gear sprite bridge list.
 const native=fs.readFileSync(path.join(ios,'ClockOut/GameViewController.swift'),'utf8');
 const bridge=fs.readFileSync(path.join(ios,'ClockOut/NativeBridge.js'),'utf8');
 const engine=js.map(name=>fs.readFileSync(path.join(out,name),'utf8')).join('\n')+'\n'+bridge;
 const saves=new Set(engine.match(/clock-out-[a-z0-9-]+-v[0-9]+/g));
 for(const key of saves)assert(native.includes('"'+key+'"'),'Native save not accepted: '+key);
 const gear=fs.readFileSync(path.join(out,'gear.js'),'utf8');
 const spriteList=gear.match(/const paths=\[([^\]]+)\]/)[1]+','+gear.match(/const fighterPaths=\{([^}]+)\}/)[1]+','+gear.match(/const fighterUppercutPaths=\{([^}]+)\}/)[1];
 for(const match of spriteList.matchAll(/'([^']+\.webp)'/g)){const file=match[1];assert(native.includes('"'+file+'"'),'Native sprite not accepted: '+file);assert(fs.statSync(path.join(out,'assets',file)).size>0);}
 assert(!/(?:src|href)\s*=\s*["'](?:https?:)?\/\//i.test(html),'Remote HTML dependency');
 assert(!/url\(\s*["']?(?:https?:)?\/\//i.test(css),'Remote CSS dependency');
 assert(!/(?:fetch|new WebSocket|new EventSource)\s*\(\s*["'](?:https?:)?\/\//i.test(engine),'Remote network endpoint');
 const size=dir=>fs.readdirSync(dir,{withFileTypes:true}).reduce((total,f)=>total+(f.isDirectory()?size(path.join(dir,f.name)):fs.statSync(path.join(dir,f.name)).size),0);
 const bytes=size(out);assert(bytes<30*1024*1024,'Offline web bundle exceeds 30 MiB review threshold');
 console.log('PASS: '+saves.size+' persisted key mappings, native gear paths, no literal remote resource endpoints, '+(bytes/1024/1024).toFixed(1)+' MiB offline web bundle');
 // Copy the existing simulation suites alongside the staged, native-hooked engine.
 const testDir=path.join(out,'tests');fs.cpSync(path.join(root,'tests'),testDir,{recursive:true});
 for(const test of fs.readdirSync(testDir).filter(n=>n.endsWith('.test.cjs'))){const file=path.join(testDir,test);fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('../dist/','../'));execFileSync(process.execPath,[file],{stdio:'inherit'});}
 execFileSync(process.execPath,[path.join(__dirname,"native-bridge.test.cjs")],{stdio:"inherit"});
 const icon=fs.readFileSync(path.join(ios,'ClockOut/Assets.xcassets/AppIcon.appiconset/AppIcon.png'));assert.equal(icon.readUInt32BE(16),1024);assert.equal(icon.readUInt32BE(20),1024);assert.equal(icon[24],8);assert.equal(icon[25],2);
 console.log('PASS: '+refs.size+' asset references, offline bundle, native hooks, existing fight simulations, 1024 × 1024 opaque RGB icon');
}catch(e){console.error(e);process.exitCode=1}finally{fs.rmSync(tmp,{recursive:true,force:true})}
