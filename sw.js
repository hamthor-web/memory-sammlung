/* Generated manifest: every game is installed before offline readiness is announced. */
// Generated release fingerprint. Keep this line in sync with the offline manifest.
const VERSION='v76-d609d8990f7ac39a';
importScripts('offline-files.js?v='+VERSION);
if(self.OFFLINE_VERSION!==VERSION)throw new Error('Das Offline-Manifest passt nicht zur App-Version.');
const PREFIX='fuehlmemory:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const files=self.OFFLINE_FILES;
const aliases=self.OFFLINE_ALIASES||{};
// A release owns a small, durable index. Unchanged bytes stay in their
// existing cache; neither a network download nor a second copy is needed.
const INDEX=new URL('__memory_offline_release_index__',self.registration.scope).href;
const fileURL=file=>new URL(file,self.registration.scope).href;
const owned=name=>typeof name==='string'&&name.startsWith(PREFIX);
let releaseIndex=null;
async function readIndex(name){
 const response=await (await caches.open(name)).match(INDEX);
 if(!response)return null;
 try{
  const index=await response.json();
  if(PREFIX+index.version!==name||!index.sources||!Array.isArray(index.previous))return null;
  if(Object.values(index.sources).some(source=>!owned(source)))return null;
  return index;
 }catch{return null;}
}
async function currentIndex(){
 return releaseIndex??=await readIndex(CACHE);
}
function lowSpace(error){return error?.name==='QuotaExceededError'||/quota exceeded/i.test(error?.message||'');}
function askWorker(worker){
 return new Promise(resolve=>{
  if(!worker||typeof MessageChannel==='undefined'){resolve(null);return;}
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null);},4000);
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data);};
  try{worker.postMessage('OFFLINE_STATUS',[channel.port2]);}catch{clearTimeout(timer);channel.port1.close();resolve(null);}
 });
}
async function discardAbandonedStages(){
 // Never guess which cache is active. Only remove orphaned, regenerable
 // staging caches when EVERY live worker positively identifies its ready
 // release and all of its backing caches. No profile storage is touched.
 if(!('active' in self.registration)||!('waiting' in self.registration)||!self.registration.active)return;
 const live=[self.registration.active,self.registration.waiting].filter(Boolean);
 const reports=await Promise.all(live.map(askWorker));
 // The registration can change while waiting for the replies.
 if(self.registration.active!==live[0]||self.registration.waiting!==(live[1]||null))return;
 const names=new Set(await caches.keys()),keep=new Set([CACHE]);
 for(const report of reports){
  if(!report?.ready||typeof report.version!=='string'||!names.has(PREFIX+report.version))return;
  keep.add(PREFIX+report.version);
  if(report.sourceCaches!==undefined){
   if(!Array.isArray(report.sourceCaches)||report.sourceCaches.some(name=>!owned(name)||!names.has(name)))return;
   for(const name of report.sourceCaches)keep.add(name);
  }
 }
 for(const name of names)if(owned(name)&&!keep.has(name))await caches.delete(name);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Recovery registers a query-string worker, then the menu registers the
 // canonical URL for the SAME fingerprint. Do not rebuild its live index
 // or run staging cleanup again merely because the script URL changed.
 const existing=await readIndex(CACHE);
 if(existing&&(await indexStatus(existing)).ready){releaseIndex=existing;return;}
 await discardAbandonedStages();
 const cache=await caches.open(CACHE);let cursor=0,completed=0;
 const previous=[];for(const name of await caches.keys())if(owned(name)&&name!==CACHE)previous.push({name,cache:await caches.open(name)});
 const sources={};let writtenBytes=0;
 // Purely local diagnostic counters; no child/profile data is inspected.
 async function matches(response,expected){
  if(!response?.ok)return false;
  if(!expected)return true;
  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===expected;
 }
 async function reuse(request,expected){
  if(!expected)return null;
  for(const old of previous){
   const response=await old.cache.match(request);
   if(await matches(response,expected))return old.name;
  }
  return null;
 }
 async function download(request,file,expected){
  let failure;
  for(let attempt=0;attempt<3;attempt++){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
   try{
    let response=await fetch(request,{signal:controller.signal});
    if(!response.ok)throw Error('Offline-Datei fehlt: '+file+' (HTTP '+response.status+')');
    if(!await matches(response,expected)){
     const url=new URL(request.url);url.searchParams.set('offline',VERSION);
     response=await fetch(new Request(url,{cache:'reload'}),{signal:controller.signal});
     if(!await matches(response,expected))throw Error('Offline-Datei hat einen anderen Stand: '+file);
    }
    await cache.put(request,response);writtenBytes+=self.OFFLINE_SIZES?.[file]||0;return;
   }catch(error){if(lowSpace(error))throw error;failure=error;}finally{clearTimeout(timer);}
   if(attempt<2)await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
  }
  throw Error('Offline-Datei '+file+': '+(failure?.message||'Download unterbrochen'));
 }
 const report=async()=>{for(const client of await self.clients.matchAll({includeUncontrolled:true}))client.postMessage({type:'COLLECTION_DOWNLOAD',version:VERSION,scriptURL:self.location.href,completed,total:files.length});};
 const reportError=async(file,error)=>{
  let storage=null;try{if(typeof navigator!=='undefined'&&navigator.storage?.estimate)storage=await navigator.storage.estimate();}catch{}
  const diagnostic={completed,total:files.length,writtenBytes,fileBytes:self.OFFLINE_SIZES?.[file]??null,storage:storage?{usage:storage.usage,quota:storage.quota}:null};
  for(const client of await self.clients.matchAll({includeUncontrolled:true}))client.postMessage({type:'COLLECTION_DOWNLOAD_ERROR',version:VERSION,scriptURL:self.location.href,file,code:lowSpace(error)?'QUOTA':'DOWNLOAD',detail:lowSpace(error)?'Nicht genug freier Browser-Speicher für die neuen Dateien.':'Offline-Datei '+file+': '+(error?.message||'Download unterbrochen'),diagnostic});
 };
 // Wait for all started tasks on failure; no later writes after rejection.
 let failure;
 await Promise.all(Array.from({length:4},async()=>{while(!failure&&cursor<files.length){
  const file=files[cursor++],request=new Request(fileURL(file),{cache:'reload'});
  const expected=self.OFFLINE_HASHES?.[file];
  try{
   if(await matches(await cache.match(request),expected))sources[request.url]=CACHE;
   else{
    const reused=await reuse(request,expected);
    if(reused)sources[request.url]=reused;
    else{await download(request,file,expected);sources[request.url]=CACHE;}
   }
  }catch(error){if(!failure){failure=error;await reportError(file,error);}return;}
  completed++;if(completed%10===0||completed===files.length)await report();
 }}));
 if(failure)throw failure;
 const index={version:VERSION,sources,previous:previous.map(old=>old.name)};
 try{await cache.put(INDEX,new Response(JSON.stringify(index),{headers:{'Content-Type':'application/json'}}));}
 catch(error){await reportError('release-index',error);throw error;}
 const persisted=await readIndex(CACHE),verified=await indexStatus(persisted);
 if(!verified.ready){const error=Error('Offline-Index unvollständig: '+verified.missing.slice(0,5).join(', '));await reportError('release-index',error);throw error;}
 releaseIndex=persisted;
 // Partial changed files are kept for retry. The old release remains
 // untouched until the new index has been stored and activation requested.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const index=await currentIndex();
 const verified=await indexStatus(index);
 if(!verified.ready)throw Error('Offline-Index unvollständig vor Aktivierung: '+verified.missing.slice(0,5).join(', '));
 // Finish pruning before claiming windows to avoid overlapping a new
 // canonical registration with the previous activation's cache cleanup.
 // Retain every backing cache referenced by the activated index, and
 // remove only the superseded entries in known prior caches. No duplicate
 // cache grows with each update, and other apps' caches are never touched.
 const keep=new Map();
 for(const [url,name] of Object.entries(index.sources)){
  if(!keep.has(name))keep.set(name,new Set());
  keep.get(name).add(url);
 }
 for(const name of index.previous){
  if(!owned(name)||name===CACHE)continue;
  const urls=keep.get(name);
  if(!urls){await caches.delete(name);continue;}
  const old=await caches.open(name);
  for(const request of await old.keys())if(!urls.has(request.url))await old.delete(request);
 }
 await self.clients.claim();
})()));
async function indexStatus(index){
 const sourceCaches=index?[...new Set(Object.values(index.sources))]:[];
 const names=new Set(await caches.keys()),keys=new Map();
 for(const name of sourceCaches)if(names.has(name))keys.set(name,new Set((await (await caches.open(name)).keys()).map(r=>r.url)));
 const missing=index?files.filter(file=>{const url=fileURL(file);return !keys.get(index.sources[url])?.has(url);}):['release-index'];
 return {version:VERSION,ready:!!index&&missing.length===0,count:files.length,sourceCaches,missing};
}
async function offlineStatus(){return indexStatus(await currentIndex());}
self.addEventListener('message',event=>{
 if(event.data==='SKIP_WAITING')event.waitUntil((async()=>{if((await offlineStatus()).ready)await self.skipWaiting();})());
 if(event.data==='CLAIM_COLLECTION')event.waitUntil(self.clients.claim());
 if(event.data==='OFFLINE_STATUS'&&event.ports[0])event.waitUntil(offlineStatus().then(status=>event.ports[0].postMessage(status)));
});
async function rangeResponse(response,range){
 const bytes=await response.arrayBuffer(),size=bytes.byteLength,match=/^bytes=(\d*)-(\d*)$/.exec(range);
 const invalid=()=>new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
 if(!match||(!match[1]&&!match[2]))return invalid();
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size)return invalid();
 return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('Content-Type')||'video/mp4','Content-Length':String(end-start+1),'Content-Range':`bytes ${start}-${end}/${size}`,'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{
  const relative=decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length)),alias=aliases[relative],target=alias?new URL(alias,self.registration.scope).href:event.request.url;
  const exact=new URL(target);exact.search='';exact.hash='';
  const index=await currentIndex(),source=index?.sources[exact.href];
  const cached=source?await (await caches.open(source)).match(exact.href):null;
  if(cached)return event.request.headers.has('range')&&/\.(?:mp4|m4a)$/i.test(url.pathname)?rangeResponse(cached,event.request.headers.get('range')):cached;
  // Never mask a missing game document with the menu, or mix uncached app code into a release.
  return fetch(alias?target:event.request);
 })());
});
