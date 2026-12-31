// Unit test with mocked media, supplementing real browser and Android tests.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../collection-session.js'),'utf8');
const code=source.slice(source.indexOf(' window.CollectionStar=(()=>{'),source.indexOf(' function resolveAsset'));
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.hidden=false;this.paused=true;this.ended=false;this.controls=false;this.classList={add(){},remove(){}};}
 setAttribute(k,v){this.attributes[k]=v;}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
 prepend(node){node.parent=this;this.children.unshift(node);}
 replaceChildren(){this.children=[];}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
 removeAttribute(k){delete this[k];}
 load(){}
 pause(){this.paused=true;}
 play(){if(this.reject)return Promise.reject(Error('gesture required'));this.paused=false;this.onplaying?.();return Promise.resolve();}
}
let timers=new Map(),seq=0;const globalEvents={},documentEvents={};const entries=[{index:2,round:'already-earned'}];
const sandbox={URL,assetRoot:new URL('https://example.test/'),window:{},CollectionSession:{profile:()=>({id:'kid'}),progress:{loadStars:()=>entries.slice(),awardStar:(owner,world,round)=>{entries.push({index:6,round});return {fresh:true,index:6};}}},document:{hidden:false,createElement:t=>new Element(t),addEventListener:(k,fn)=>documentEvents[k]=fn},addEventListener:(k,fn)=>globalEvents[k]=fn,setTimeout:fn=>{timers.set(++seq,fn);return seq;},clearTimeout:id=>timers.delete(id)};
vm.runInNewContext(code,sandbox);
const api=sandbox.window.CollectionStar,host=new Element('div'),locked=new Element('div'),button=new Element('button');let awards=0,replays=0;
function runTimers(){const active=[...timers.values()];timers.clear();active.forEach(fn=>fn());}
function panel(){return host.children.find(x=>x.className==='star-celebration');}
function gallery(){return host.children.find(x=>x.className==='star-collection');}
function video(){return panel().children[1];}
function skip(){panel().children[2].onclick();}
(async()=>{
 api.show({host,world:'orchester',round:'fresh',lock:[locked],controls:[button],onReveal:()=>awards++,onReplay:()=>replays++});
 assert.equal(entries.length,2);assert.equal(gallery().children.length,1);assert.equal(panel().hidden,true);assert.equal(button.disabled,true);
 runTimers();assert.equal(panel().hidden,false);assert.equal(video().muted,false);assert.match(video().src,/stern-6.mp4$/);assert.equal(video().paused,false);
 sandbox.document.hidden=true;documentEvents.visibilitychange();assert.equal(video().paused,true);sandbox.document.hidden=false;documentEvents.visibilitychange();assert.equal(video().paused,false);
 skip();assert.equal(video().paused,true);assert.equal(gallery().children.length,2);assert.equal(button.disabled,false);assert.equal(awards,1);assert.equal(entries.length,2);
 gallery().children[0].onclick();assert.match(video().src,/stern-2.mp4$/);skip();assert.equal(awards,1);assert.equal(replays,1);
 api.show({host,world:'orchester',sound:false});gallery().children[0].onclick();assert.equal(video().muted,true);skip();
 api.show({host,world:'orchester',sound:true});video().reject=true;gallery().children[0].onclick();await Promise.resolve();assert.equal(panel().hidden,false);assert.equal(video().controls,true);assert.equal(video().muted,false);skip();
 api.clear();assert.equal(host.children.length,0);assert.equal(entries.length,2);
 console.log('PASS mocked lifecycle: ID retention, original sound, mute, autoplay fallback, skip, replay, hide/resume, cleanup.');
})().catch(e=>{console.error(e);process.exitCode=1;});
