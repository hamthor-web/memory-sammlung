const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8');
const scope='https://example.test/memory-sammlung/',cacheData=new Map();let fail=null,skips=0,downloads=0,staleMenu=false,versionedRequests=0,transient=0;
const key=r=>typeof r==='string'?new URL(r,scope).href:r.url;
const caches={async open(name){if(!cacheData.has(name))cacheData.set(name,new Map());const data=cacheData.get(name);return {async put(request,response){data.set(key(request),response);},async match(request){return data.get(key(request))?.clone();},async keys(){return [...data.keys()].map(url=>new Request(url));}};},async keys(){return [...cacheData.keys()];},async delete(name){return cacheData.delete(name);}};
function worker(version,hashes){const events={};const self={OFFLINE_VERSION:version,OFFLINE_HASHES:hashes,OFFLINE_FILES:['./','index.html','cards.js'],registration:{scope},location:{origin:'https://example.test'},clients:{async claim(){},async matchAll(){return [];}},skipWaiting(){skips++;},addEventListener:(name,fn)=>events[name]=fn};const context=vm.createContext({self,caches,URL,Request,Response,crypto:require("node:crypto").webcrypto,Uint8Array,AbortController,setTimeout,clearTimeout,importScripts(){},async fetch(request){
 downloads++;
 const url=new URL(key(request));
 if(url.pathname.endsWith('/cards.js')&&transient>0){transient--;return new Response('temporary',{status:503});}
 if(url.pathname.endsWith(fail||'UNMATCHABLE'))return new Response('missing',{status:404});
 if(url.searchParams.has('offline'))versionedRequests++;
 const stale=staleMenu&&url.pathname.endsWith('/index.html')&&!url.searchParams.has('offline');
 return new Response(stale?'stale':version);
}});vm.runInContext(source.replace(/^const VERSION='[^']+';$/m,`const VERSION='${version}';`),context);return {context,events,async dispatch(name,data={}){let pending;events[name]({...data,waitUntil(promise){pending=promise;}});await pending;}};}
(async()=>{
 const old=worker('old');await old.dispatch('install');await old.dispatch('activate');const oldCache='fuehlmemory:'+scope+':old';assert(cacheData.has(oldCache));
 fail='cards.js';const broken=worker('broken');await assert.rejects(()=>broken.dispatch('install'),/Offline-Datei fehlt/);assert(cacheData.has(oldCache));assert(cacheData.has('fuehlmemory:'+scope+':broken'),'retain partial release for retry');assert.equal(skips,0);
 fail=null;const beforeRetry=downloads;const retry=worker('broken');await retry.dispatch('install');assert.equal(downloads-beforeRetry,1,'retry downloads only the missing file');assert.equal((await vm.runInContext('offlineStatus()',retry.context)).ready,true);assert(cacheData.has(oldCache),'retry preserves active version');const beforeNew=downloads;const digest=text=>require('node:crypto').createHash('sha256').update(text).digest('hex');const next=worker('new',{'cards.js':digest('old'),'index.html':digest('new')});await next.dispatch('install');assert.equal(downloads-beforeNew,2,'unchanged old asset reused; changed HTML fetched');assert(cacheData.has(oldCache),'old version stays while the update is waiting');assert.equal(skips,0,'install must never activate automatically');
 await next.dispatch('message',{data:'SKIP_WAITING'});assert.equal(skips,1);await next.dispatch('activate');assert(!cacheData.has(oldCache));assert.equal((await vm.runInContext('offlineStatus()',next.context)).ready,true);
 const active=cacheData.get('fuehlmemory:'+scope+':new');active.delete(scope+'cards.js');assert.equal((await vm.runInContext('offlineStatus()',next.context)).ready,false,'one missing asset prevents readiness');
 staleMenu=true;
 const complete=worker('complete',{'index.html':digest('complete')});
 await complete.dispatch('install');
 assert.equal(versionedRequests,1,'an outdated menu triggers a version-specific fetch');
 const menu=cacheData.get('fuehlmemory:'+scope+':complete').get(scope+'index.html');
 assert.equal(await menu.text(),'complete','only matching bytes are cached for the new release');
 transient=2;const transientRelease=worker('retry-transient',{'cards.js':digest('retry-transient')});await transientRelease.dispatch('install');assert.equal(transient,0);assert.equal((await vm.runInContext('offlineStatus()',transientRelease.context)).ready,true);
 console.log('PASS bounded transient retry; failed update rollback, deliberate activation, full-file readiness and stale menu recovery');
})().catch(e=>{console.error(e);process.exitCode=1;});
