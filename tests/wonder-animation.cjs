const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../synonymmemory/wonder-animation.js'),'utf8');
const assets=path.join(__dirname,'../synonymmemory/wonder-assets');
function pngSize(file){const b=fs.readFileSync(path.join(assets,file));return [b.readUInt32BE(16),b.readUInt32BE(20)]}
const noop=()=>{},classes=()=>{const c=new Set();return{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x)}};
async function setup(count,fresh=false,{deferDecode=false,deferPlay=false,hiddenFrame=false}={}){
 let releaseDecode,releasePlay;const decodeGate=deferDecode?new Promise(r=>releaseDecode=r):Promise.resolve();let pendingPlay=null;
 const size={width:393,height:492};let drawCalls=0,now=1000;
 const ctx=new Proxy({}, {get:(t,k)=>k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(64*64*4).fill(255)}):k==='drawImage'?()=>drawCalls++:t[k]??noop,set:(t,k,v)=>(t[k]=v,true)});
 const elements={};function element(){return{style:{},classList:classes(),children:[],listeners:{},clientLeft:0,clientTop:0,get clientWidth(){return size.width},get clientHeight(){return size.height},append(e){this.children.push(e)},addEventListener(k,f){this.listeners[k]=f},setAttribute:noop,getBoundingClientRect:()=>({...size,left:10,top:15}),getContext:k=>k==='2d'?ctx:null,checked:true}}
 const d={querySelector:q=>elements[q]??=element(),getElementById:q=>elements['#'+q]??=element(),createElement:element,documentElement:{style:{setProperty:noop},scrollHeight:600},body:element(),hidden:false,addEventListener:noop};
 const c={console,document:d,location:{search:'?count='+count+(fresh?'&new=1':''),origin:'https://test.invalid'},URLSearchParams,parent:{postMessage:noop},
 Audio:class{constructor(src){this.src=src;this.currentTime=0;this.paused=true;this.listeners={}}addEventListener(k,f){this.listeners[k]=f}play(){if(deferPlay){const cue=this;pendingPlay=new Promise(r=>{releasePlay=()=>{cue.paused=false;r()}});return pendingPlay}this.paused=false;return Promise.resolve()}pause(){this.paused=true}},
 Image:class{set src(s){const name=s.split('/').pop();this.srcUrl=s;[this.naturalWidth,this.naturalHeight]=name.endsWith('.png')?pngSize(name):name.startsWith('frame-')?[2048,1024]:[1536,1024];this.complete=true;}decode(){return decodeGate}},
 ResizeObserver:class{observe(){}},devicePixelRatio:1,matchMedia:()=>({matches:false}),performance:{now:()=>now},requestAnimationFrame:noop,window:{addEventListener:noop,frameElement:{closest:()=>hiddenFrame?{}:null}},cancelAnimationFrame:noop,addEventListener:noop};
 vm.createContext(c);vm.runInContext(source,c);await new Promise(setImmediate);return{c,d,size,run:s=>vm.runInContext(s,c),setNow:v=>now=v,draws:()=>drawCalls,releaseDecode:async()=>{releaseDecode?.();await new Promise(setImmediate)},releasePlay:async()=>{releasePlay?.();await new Promise(setImmediate)}};
}
(async()=>{
const e=await setup(10);const {run,size,d}=e;assert.equal(run('hitButtons.length'),10);assert.equal(run('playingMusic'),null);assert.equal(run('cues.size'),9);
let hits=0,frames=0;
for(const [width,height] of [[350,437],[800,500],[730,456],[980,612],[510,638],[1360,850]]){
 size.width=width;size.height=height;run('resize()');
 for(let i=0;i<10;i++){
  const p=run('boxes['+i+']');assert.equal(run('hitAt('+p.x+','+p.y+')'),i);
  d.querySelector('#scene').listeners.click({detail:1,clientX:p.x+10,clientY:p.y+15});assert.equal(run('active.i'),i);assert(run('!koshiMusic.paused'));
  for(let k=0;k<=20;k++){run('drawCreature('+i+',1000,true,'+k/20+')');frames++;}
  run('stop()');assert(run('koshiMusic.paused'));hits++;
 }
}
for(let i=0;i<10;i++){run('begin('+i+')');assert.equal(run('active.i'),i);run('frame(active.start+defs[active.i][3]-1)');assert(run('!koshiMusic.paused'));run('frame(active.start+defs[active.i][3]+1)');assert.equal(run('active'),null);assert(run('!koshiMusic.paused&&playingMusic===koshiMusic'));assert(run('koshiMusic.src.endsWith("koshi-lichtung-"+defs['+i+'][3]+".m4a")'));run('koshiMusic.listeners.ended()');assert(run('koshiMusic.paused&&koshiMusic.currentTime===0&&playingMusic===null'));run('begin('+i+')');assert.equal(run('active.i'),i);run('stop()');}
const locked=await setup(3);assert.equal(locked.run('hitButtons.length'),3);assert.equal(locked.run('hitAt(boxes[9].x,boxes[9].y)'),-1);locked.run('begin(9)');assert.equal(locked.run('active'),null);
const fresh=await setup(4,true);assert.equal(fresh.run('arrival.i'),3);assert(fresh.run('!koshiMusic.paused&&koshiMusic.src.endsWith("koshi-lichtung-4900.m4a")'));fresh.run('koshiMusic.currentTime=.9');fresh.run('frame(arrival.start+1001)');assert.equal(fresh.run('arrival'),null);assert.equal(fresh.run('active.i'),3);assert(fresh.run('!koshiMusic.paused&&koshiMusic.currentTime===.9'));fresh.d.querySelector('#audio').checked=false;fresh.d.querySelector('#audio').listeners.change({target:{checked:false}});assert(fresh.run('koshiMusic.paused'));fresh.run('begin(3)');assert(fresh.run('koshiMusic.paused'));
// An iframe may be hidden without a document visibility event.
const hidden=await setup(1,true,{hiddenFrame:true});assert.equal(hidden.run('playingMusic'),null,'hidden clearing must not start an arrival cue');
const late=await setup(1,true,{deferDecode:true});late.run('window.SynonymWonderLifecycle.close()');await late.releaseDecode();assert.equal(late.run('loaded'),false);assert(late.run('[...cues.values()].every(c=>c.paused&&c.currentTime===0)'),'late image decode cannot restart music');
const pending=await setup(1,true,{deferPlay:true});assert(pending.run('playingMusic===koshiMusic'));pending.run('window.SynonymWonderLifecycle.close()');assert.equal(pending.run('playingMusic'),null);await pending.releasePlay();assert(pending.run('[...cues.values()].every(c=>c.paused&&c.currentTime===0)'),'late media promise is silenced after closing');pending.run('begin(0)');assert.equal(pending.run('playingMusic'),null);
fresh.run('window.SynonymWonderLifecycle.close()');assert(fresh.run('disposed&&active===null&&arrival===null&&[...cues.values()].every(c=>c.paused&&c.currentTime===0)'));
// The parent must synchronously close the original media lifecycle before
// hiding/navigating the iframe and restoring the finished game view.
const parentEvents=[],parentSection={hidden:true},parentButton={focus:noop},parentFrame={style:{},contentWindow:{SynonymWonderLifecycle:{close(){parentEvents.push('audio-stop')}},location:{replace(url){parentEvents.push(url)}}}};
const parentElements={'syn-clearing':parentSection,'syn-wonder-frame':parentFrame,'syn-wonder-close':parentButton,'syn-wonder-owner':{}};
const parentContext={document:{getElementById:id=>parentElements[id]},window:{},addEventListener:noop,scrollTo:noop};
vm.createContext(parentContext);vm.runInContext(fs.readFileSync(path.join(__dirname,'../synonymmemory/wonder-ui.js'),'utf8'),parentContext);
parentContext.window.SynonymWonder.open({count:1},{fresh:true,ownerName:'Test',onClose:()=>parentEvents.push('result')});
parentEvents.length=0;parentButton.onclick();
assert.deepEqual(parentEvents,['audio-stop','about:blank','result']);assert.equal(parentSection.hidden,true);
parentButton.onclick();assert.deepEqual(parentEvents,['audio-stop','about:blank','result'],'repeated close is inert');
assert(e.draws()>0);console.log('PASS '+hits+' pointer hits at six screen/zoom sizes, '+frames+' sampled animation frames, repeats, fresh arrival and locked figures');
})().catch(e=>{console.error(e);process.exit(1)});
