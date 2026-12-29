/* State-machine regression without a browser; the browser suite covers rendered hit-testing and media decoding. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../synonymmemory/verrueckter-garten/index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('sync();if(integrated)initializeIntegrated();','sync();');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const mods=['pot0','snail','flower','mole','frog','house','headstand','gnomes','kite','wurst'];
const hs=['hit0','snail-hit','flower-hit','mole-hit','frog-hit','house-hit','headstand-hit','gnome-hit-roof','kite-hit','wurst-hit'];
class El{constructor(){this.classes=new Set();this.style={setProperty(k,v){this[k]=v}};this.handlers={};this.dataset={};this.history=[];this.hidden=true;this.checked=true;this.classList={add:(...args)=>{args.forEach(a=>this.classes.add(a));this.history.push(args)},remove:(...args)=>args.forEach(a=>this.classes.delete(a)),contains:a=>this.classes.has(a)}}addEventListener(e,fn){this.handlers[e]=fn}removeEventListener(e,fn){if(this.handlers[e]===fn)delete this.handlers[e]}}
async function make(n,fresh){const e=Object.fromEntries(ids.map(i=>[i,new El()]));
let fakeNow=0,painted=0;
class Img{set src(v){queueMicrotask(()=>this.onload?.())}}
let canvas=new Proxy({}, {get:(o,k)=>k==='drawImage'?()=>{painted++}:(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>true});
for(const id of ['gnome-motion','gnome-final','kite-motion','kite-final','wurst-motion','wurst-final'])e[id].getContext=()=>canvas;
for(const id of ['snail-video','snail-video-late']){const v=e[id];v.duration=8;v.pause=()=>{};v.currentTime=0;v.ended=false;v.play=()=>{v.ended=false;setTimeout(()=>{v.ended=true;v.handlers.ended?.()},1);return Promise.resolve()}}
const ctx={console,Audio:class{constructor(src){this.src=src;this.currentTime=0;this.paused=true;this.plays=0}play(){this.plays++;this.paused=false;return Promise.resolve()}pause(){this.paused=true}},window:{addEventListener(){}},Image:Img,location:{search:'?integrated=1&count='+n+(fresh?'&new=1':'')},URLSearchParams,document:{documentElement:new El(),getElementById:i=>e[i],addEventListener(){}},requestAnimationFrame:f=>queueMicrotask(()=>f(fakeNow+=100)),clearTimeout,setTimeout:(f,ms)=>ms>=10000?setTimeout(f,ms):queueMicrotask(f)};
vm.createContext(ctx);vm.runInContext(script,ctx);await vm.runInContext('initializeIntegrated()',ctx);
assert.equal(e.garden.dataset.stage,String(n));assert.equal(e.garden.dataset.busy,'false');assert.equal(vm.runInContext('[...gardenCues.values()].reduce((n,c)=>n+c.plays,0)',ctx),fresh&&n?1:0);assert.equal(vm.runInContext('gardenSound?.paused ?? true',ctx),!(fresh&&n));if(fresh&&n)assert.equal(vm.runInContext('gardenSound.src',ctx),'assets/koshi-garten-'+[12430,8600,7470,9150,9790,8620,8770,21190,12340,10600][n-1]+'.m4a');for(let i=0;i<mods.length;i++){assert.equal(e[mods[i]].classes.has(i===0?'grown':'visible'),i<n,mods[i]);assert.equal(e[hs[i]].hidden,i>=n,hs[i]);}
for(const id of ['unlock','next','reset']){assert(e[id].hidden);await e[id].handlers.click();assert.equal(e.garden.dataset.stage,String(n))}
return {e,ctx,painted:()=>painted};
}
(async()=>{for(let n=0;n<=10;n++){await make(n,false);if(n)await make(n,true)}
const {e,ctx,painted}=await make(10,false);const before=e['gnomes-show'].history.length;await e['wurst-hit'].handlers.click();assert(e['wurst-show'].history.some(x=>x.includes('visible')));assert.equal(e['gnomes-show'].history.length,before);assert.equal(e.garden.dataset.stage,'10');assert(painted()>100);assert(!e.garden.handlers.click);assert.equal(vm.runInContext('[...gardenCues.values()].reduce((n,c)=>n+c.plays,0)',ctx),1);for(const id of hs.slice(0,-1))await e[id].handlers.click();assert.equal(vm.runInContext('[...gardenCues.values()].reduce((n,c)=>n+c.plays,0)',ctx),10);assert(!vm.runInContext('gardenSound.paused',ctx));e['garden-audio'].checked=false;e['garden-audio'].handlers.change();assert(vm.runInContext('gardenSound.paused',ctx));await e['wurst-hit'].handlers.click();assert.equal(vm.runInContext('[...gardenCues.values()].reduce((n,c)=>n+c.plays,0)',ctx),10);
console.log('PASS all ten restored and freshly earned stages, changed order, no demo unlock/reset, individual replay and idle state');})().catch(err=>{console.error(err);process.exit(1)});
