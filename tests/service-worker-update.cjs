const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {webcrypto,createHash}=require('node:crypto');
const source=fs.readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8');
const scope='https://example.test/memory-sammlung/',prefix='fuehlmemory:'+scope+':',indexURL=scope+'__memory_offline_release_index__';
const cacheData=new Map(),sizes=new Map(),messages=[];
let fail=null,skips=0,downloads=0,staleMenu=false,versionedRequests=0,transient=0,quota=Infinity,largest=0;
const key=r=>typeof r==='string'?new URL(r,scope).href:r.url;
const used=()=>[...sizes.values()].reduce((sum,entries)=>sum+[...entries.values()].reduce((n,v)=>n+v,0),0);
const caches={
 async open(name){
  if(!cacheData.has(name)){cacheData.set(name,new Map());sizes.set(name,new Map());}
  const data=cacheData.get(name),lengths=sizes.get(name);
  return {
   async put(request,response){
    const url=key(request),length=(await response.clone().arrayBuffer()).byteLength;
    if(used()-(lengths.get(url)||0)+length>quota)throw new DOMException('Quota exceeded','QuotaExceededError');
    data.set(url,response.clone());lengths.set(url,length);largest=Math.max(largest,used());
   },
   async match(request){return data.get(key(request))?.clone();},
   async keys(){return [...data.keys()].map(url=>new Request(url));},
   async delete(request){lengths.delete(key(request));return data.delete(key(request));}
  };
 },
 async keys(){return [...cacheData.keys()];},
 async delete(name){sizes.delete(name);return cacheData.delete(name);}
};
const digest=text=>createHash('sha256').update(text).digest('hex');
function worker(version,hashes,options={}){
 const events={};
 const registration={scope,...options.registration};
 const self={OFFLINE_VERSION:version,OFFLINE_HASHES:hashes,OFFLINE_FILES:['./','index.html','cards.js'],registration,location:{origin:'https://example.test'},clients:{async claim(){},async matchAll(){return [{postMessage:data=>messages.push(data)}];}},skipWaiting(){skips++;},addEventListener:(name,fn)=>events[name]=fn};
 const context=vm.createContext({self,caches,URL,Request,Response,MessageChannel,crypto:webcrypto,Uint8Array,AbortController,setTimeout,clearTimeout,importScripts(){},async fetch(request){
  downloads++;const url=new URL(key(request));
  if(url.pathname.endsWith('/cards.js')&&transient>0){transient--;return new Response('temporary',{status:503});}
  if(url.pathname.endsWith(fail||'UNMATCHABLE'))return new Response('missing',{status:404});
  if(url.searchParams.has('offline'))versionedRequests++;
  const stale=staleMenu&&url.pathname.endsWith('/index.html')&&!url.searchParams.has('offline');
  const content=options.content?.[url.pathname.slice(new URL(scope).pathname.length)]??version;
  return new Response(stale?'stale':content);
 }});
 vm.runInContext(source.replace(/^const VERSION='[^']+';$/m,`const VERSION='${version}';`),context);
 return {context,events,async dispatch(name,data={}){let pending;events[name]({...data,waitUntil(promise){pending=promise;},respondWith(promise){pending=promise;}});return await pending;},async status(){return await vm.runInContext('offlineStatus()',context);},async get(path){return await this.dispatch('fetch',{request:new Request(new URL(path,scope))});}};
}
function handle(report){return {postMessage(type,ports){assert.equal(type,'OFFLINE_STATUS');ports[0].postMessage(report);ports[0].close();}};}
(async()=>{
 const old=worker('old');await old.dispatch('install');await old.dispatch('activate');const oldCache=prefix+'old';assert(cacheData.has(oldCache));
 fail='cards.js';const broken=worker('broken');await assert.rejects(()=>broken.dispatch('install'),/Offline-Datei fehlt/);assert(cacheData.has(oldCache));assert(cacheData.has(prefix+'broken'),'retain partial release for retry');assert.equal(skips,0);
 fail=null;const beforeRetry=downloads;const retry=worker('broken');await retry.dispatch('install');assert.equal(downloads-beforeRetry,1,'retry downloads only the missing file');assert.equal((await retry.status()).ready,true);assert(cacheData.has(oldCache),'retry preserves active version');
 const beforeNew=downloads;const next=worker('new',{'cards.js':digest('old'),'index.html':digest('new')});await next.dispatch('install');assert.equal(downloads-beforeNew,2,'unchanged old asset reused; changed HTML fetched');assert(cacheData.has(oldCache),'old version stays while the update is waiting');assert.equal(skips,0,'install must never activate automatically');
 assert.equal(await (await old.get('index.html')).text(),'old');
 assert.equal(await (await next.get('cards.js?cache-bust=1')).text(),'old');
 assert.equal(cacheData.get(prefix+'new').has(scope+'cards.js'),false,'no duplicate of the reused asset');
 await next.dispatch('message',{data:'SKIP_WAITING'});assert.equal(skips,1);await next.dispatch('activate');
 assert.deepEqual([...cacheData.get(oldCache).keys()],[scope+'cards.js'],'only the referenced old asset survives');assert.equal((await next.status()).ready,true);
 await (await caches.open(oldCache)).delete(scope+'cards.js');assert.equal((await next.status()).ready,false,'one missing asset prevents readiness');
 staleMenu=true;const complete=worker('complete',{'index.html':digest('complete')});await complete.dispatch('install');assert.equal(versionedRequests,1,'an outdated menu triggers a version-specific fetch');
 assert.equal(await cacheData.get(prefix+'complete').get(scope+'index.html').text(),'complete','only matching bytes are cached for the new release');
 staleMenu=false;transient=2;const transientRelease=worker('retry-transient',{'cards.js':digest('retry-transient')});await transientRelease.dispatch('install');assert.equal(transient,0);assert.equal((await transientRelease.status()).ready,true);
 console.log('PASS bounded transient retry; failed update rollback, deliberate activation, full-file readiness and stale menu recovery');

 // Model the genuinely failing installed legacy app: one full large asset
 // plus a failed duplicate staging cache occupying nearly all available space.
 cacheData.clear();sizes.clear();messages.length=0;quota=Infinity;
 const media='M'.repeat(100000),oldMenu='old-menu';
 const legacy=await caches.open(prefix+'legacy');
 await legacy.put(scope,new Response(oldMenu));await legacy.put(scope+'index.html',new Response(oldMenu));await legacy.put(scope+'cards.js',new Response(media));
 const abandoned=await caches.open(prefix+'abandoned');
 await abandoned.put(scope+'cards.js',new Response(media));
 const foreign=await caches.open('other-app');await foreign.put(scope+'foreign',new Response('do not touch'));
 const registration={active:handle({version:'legacy',ready:true}),waiting:null};
 quota=used()+1024;largest=used();
 // Show that copying the existing asset to a new cache with only 1 KiB
 // free is not possible before safe stale-stage cleanup.
 await assert.rejects(()=>caches.open(prefix+'copy-probe').then(c=>c.put(scope+'cards.js',new Response(media))),/Quota exceeded/);
 const modern=worker('modern',{ './':digest('modern'),'index.html':digest('modern'),'cards.js':digest(media)},{registration});
 await modern.dispatch('install');
 assert.equal(cacheData.has(prefix+'abandoned'),false,'confirmed abandoned staging removed');
 assert.equal(cacheData.has('other-app'),true);
 assert.equal(await (await legacy.match(scope+'index.html')).text(),oldMenu,'active legacy contents unchanged during install');
 assert.equal(cacheData.get(prefix+'modern').has(scope+'cards.js'),false,'large unchanged asset remains at original location');
 await modern.dispatch('activate');
 assert.equal((await modern.status()).ready,true);
 assert.equal(await (await modern.get('cards.js')).text(),media);
 assert.deepEqual([...cacheData.get(prefix+'legacy').keys()],[scope+'cards.js']);
 // A second release succeeds with less than 2 KiB free, no full copy.
 quota=used()+2048;largest=used();
 const modern2=worker('modern2',{'./':digest('modern2'),'index.html':digest('modern2'),'cards.js':digest(media)},{registration:{active:handle(await modern.status()),waiting:null}});
 await modern2.dispatch('install');assert.equal((await modern.status()).ready,true);
 assert.equal(await (await modern.get('index.html')).text(),'modern');
 await modern2.dispatch('activate');assert.equal((await modern2.status()).ready,true);
 assert.equal(await (await modern2.get('cards.js')).text(),media);
 assert(largest<=quota);assert.equal(cacheData.has(prefix+'modern'),false,'outdated small-cache version removed');
 // Simulate process restart: source mapping is read from the stored index.
 const restarted=worker('modern2');
 assert.equal((await restarted.status()).ready,true);assert.equal(await (await restarted.get('cards.js')).text(),media);
 // Recovery URL -> canonical URL with the identical release. Even with
 // no space for an extra write, keep the already complete durable index.
 const beforeSame=downloads,usedSame=used();quota=usedSame;
 const same=worker('modern2',{'./':digest('modern2'),'index.html':digest('modern2'),'cards.js':digest(media)},{registration:{active:handle(await modern2.status()),waiting:null}});
 await same.dispatch('install');assert.equal(downloads,beforeSame);assert.equal(used(),usedSame);
 await same.dispatch('activate');assert.equal((await same.status()).ready,true);assert.equal(await (await same.get('cards.js')).text(),media);
 quota=used()+2048;
 // A genuinely bigger changed asset cannot fit under this quota. The old
 // release and foreign cache must remain intact; no retry storm for quota.
 messages.length=0;const huge='N'.repeat(150000);
 const noSpace=worker('no-space',{'./':digest('no-space'),'index.html':digest('no-space'),'cards.js':digest(huge)},{content:{'cards.js':huge},registration:{active:handle(await modern2.status()),waiting:null}});
 await assert.rejects(()=>noSpace.dispatch('install'),/Quota exceeded/);
 assert.equal((await modern2.status()).ready,true);assert.equal(await (await modern2.get('cards.js')).text(),media);
 assert.equal(messages.filter(m=>m.code==='QUOTA').length,1);assert.equal(cacheData.has('other-app'),true);
 // Unknown active identity must not permit destructive staging cleanup.
 quota=Infinity;const unknown=worker('unknown',{'cards.js':digest(media)},{registration:{active:handle(null),waiting:null}});
 await unknown.dispatch('install');assert(cacheData.has(prefix+'no-space'),'unidentified active worker must be treated conservatively');
 assert.equal((await restarted.status()).ready,true);
 console.log('PASS legacy migration and incremental multi-version update under simulated storage quota, restart, safe rollback, orphan cleanup and unknown-active protection');
})().catch(e=>{console.error(e);process.exitCode=1;});
