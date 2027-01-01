const assert=require('node:assert/strict'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const {targetFiles,olderFiles,nextFiles,game}=require('./update-release-fixtures.cjs');
const scope='https://example.test/memory-sammlung/',prefix='fuehlmemory:'+scope+':',indexURL=scope+'__memory_offline_release_index__';
// The historic 8 MiB allowance covers non-star changes. Bound the new media separately.
function starBytes(release){
 const bytes=[...release.files].reduce((n,[f,b])=>n+(f.startsWith('assets/stars/')?b.length:0),0);
 assert(bytes>0&&bytes<5*MiB);
 return bytes;
}
const url=f=>new URL(f,scope).href,key=r=>typeof r==='string'?new URL(r,scope).href:r.url,MiB=1048576;
class R{constructor(b){this.b=Buffer.isBuffer(b)?b:Buffer.from(b);this.ok=true;}clone(){return new R(this.b)}arrayBuffer(){return this.b.buffer.slice(this.b.byteOffset,this.b.byteOffset+this.b.byteLength)}json(){return JSON.parse(this.b.toString())}}
async function scenario(name,modern){
 const old=olderFiles(name,modern),legacyCache=prefix+old.manifest.OFFLINE_VERSION,foreign='other-app';
 const original=new Map(old.manifest.OFFLINE_FILES.map(f=>[url(f),old.files.get(f)]));
 const index={version:old.manifest.OFFLINE_VERSION,sources:Object.fromEntries([...original.keys()].map(u=>[u,legacyCache])),previous:[]};
 original.set(indexURL,Buffer.from(JSON.stringify(index)));
 const data=new Map([[legacyCache,new Map(original)],[foreign,new Map([[url('sentinel'),Buffer.from('do not touch')]])]]);
 const used=()=>[...data.values()].flatMap(x=>[...x.values()]).reduce((s,b)=>s+b.length,0);
 const start=used();let quota=start+2*MiB,peak=start,messages=[],downloads=[];
 const caches={async open(n){if(!data.has(n))data.set(n,new Map());let a=data.get(n);return{async match(r){const b=a.get(key(r));return b?new R(b):undefined},async put(r,res){const b=res.b;if(used()-(a.get(key(r))?.length||0)+b.length>quota)throw Object.assign(Error('quota exceeded'),{name:'QuotaExceededError'});a.set(key(r),b);peak=Math.max(peak,used())},async keys(){return [...a.keys()].map(u=>new Request(u))},async delete(r){return a.delete(key(r))}}},async keys(){return [...data.keys()]},async delete(n){return data.delete(n)}};
 const handle=report=>({postMessage(t,ports){ports[0].postMessage(report);ports[0].close()}});
 let active=handle({ready:true,version:old.manifest.OFFLINE_VERSION,sourceCaches:[legacyCache]});
 function worker(release){
  const events={},self={...release.manifest,registration:{scope,active,waiting:null},location:{origin:new URL(scope).origin,href:scope+'sw.js'},clients:{async claim(){},async matchAll(){return[{postMessage:m=>messages.push(m)}]}},addEventListener:(n,f)=>events[n]=f,skipWaiting(){}};
  const context=vm.createContext({self,caches,URL,Request,Response:R,MessageChannel,crypto:webcrypto,Uint8Array,AbortController,setTimeout,clearTimeout,importScripts(){},async fetch(req){let u=new URL(key(req));u.search='';let f=u.href.slice(scope.length);if(!f)f='./';downloads.push(f);return new R(release.files.get(f))}});
  vm.runInContext(release.files.get('sw.js').toString(),context);
  return {async dispatch(n){let p;events[n]({waitUntil(x){p=x}});return p},status:()=>vm.runInContext('offlineStatus()',context)};
 }
 let w=worker(modern);
 await assert.rejects(()=>w.dispatch('install'),/quota exceeded/);
 assert(messages.some(m=>m.code==='QUOTA'&&m.diagnostic?.fileBytes>0));assert([...original].every(([u,b])=>data.get(legacyCache).get(u).equals(b)));
 quota=start+8*MiB+starBytes(modern);w=worker(modern);await w.dispatch('install');assert((await w.status()).ready);assert([...original].every(([u,b])=>data.get(legacyCache).get(u).equals(b)));
 await w.dispatch('activate');let status=await w.status();assert(status.ready);assert.equal(data.get(foreign).get(url('sentinel')).toString(),'do not touch');
 for(let i=0;i<10;i++){const file='synonymmemory/wonder-assets/melody-'+i+'.m4a';assert(original.has(url(file)),'old release contained archived melody');assert(!modern.files.has(file),'new release excludes archived melody');assert([...data.values()].every(cache=>!cache.has(url(file))),'unused melody removed from owned cache on activation');}
 const migrationPeak=peak-start;assert(migrationPeak<8*MiB+starBytes(modern));
 active=handle(status);quota=used()+512*1024;const before=used();peak=before;downloads=[];
 const next=worker(nextFiles(modern));await next.dispatch('install');assert((await next.status()).ready);assert.deepEqual(downloads.sort(),['offline-files.js',game].sort());await next.dispatch('activate');assert((await next.status()).ready);
 console.log('PASS',name,'exact old release; 2 MiB failure safe, 8 MiB plus seven stars migration, 512 KiB subsequent text-only update, other cache intact',{migrationBytes:migrationPeak,futurePeakBytes:peak-before});
}
(async()=>{const modern=targetFiles();for(const name of ['v84','v85'])await scenario(name,modern)})().catch(e=>{console.error(e);process.exitCode=1});
