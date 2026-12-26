/* Generated manifest: every game is installed before offline readiness is announced. */
// Generated release fingerprint. Keep this line in sync with the offline manifest.
const VERSION='v76-47b82992020b4d64';
importScripts('offline-files.js?v='+VERSION);
if(self.OFFLINE_VERSION!==VERSION)throw new Error('Das Offline-Manifest passt nicht zur App-Version.');
const PREFIX='fuehlmemory:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const files=self.OFFLINE_FILES;
const aliases=self.OFFLINE_ALIASES||{};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);let cursor=0,completed=0;
 const previous=[];for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)previous.push(await caches.open(name));
 async function matches(response,expected){
  if(!response?.ok)return false;
  if(!expected)return true;
  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===expected;
 }
 async function reuse(request,expected){
  if(!expected)return false;
  for(const old of previous){
   const response=await old.match(request);
   if(await matches(response,expected)){await cache.put(request,response);return true;}
  }
  return false;
 }
 async function download(request,file,expected){
  let failure;
  for(let attempt=0;attempt<3;attempt++){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
   try{
    let response=await fetch(request,{signal:controller.signal});
    if(!response.ok)throw Error('Offline-Datei fehlt: '+file+' (HTTP '+response.status+')');
    if(!await matches(response,expected)){
     // During a Pages rollout the unversioned URL can still return the previous release.
     const url=new URL(request.url);url.searchParams.set('offline',VERSION);
     response=await fetch(new Request(url,{cache:'reload'}),{signal:controller.signal});
     if(!await matches(response,expected))throw Error('Offline-Datei hat einen anderen Stand: '+file);
    }
    await cache.put(request,response);return;
   }catch(error){failure=error;}finally{clearTimeout(timer);}
   if(attempt<2)await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
  }
  throw Error('Offline-Datei '+file+': '+(failure?.message||'Download unterbrochen'));
 }
 const report=async()=>{for(const client of await self.clients.matchAll({includeUncontrolled:true}))client.postMessage({type:'COLLECTION_DOWNLOAD',completed,total:files.length});};
 await Promise.all(Array.from({length:4},async()=>{while(cursor<files.length){
  const file=files[cursor++],request=new Request(new URL(file,self.registration.scope),{cache:'reload'});
  const expected=self.OFFLINE_HASHES?.[file];
  try{if(!await matches(await cache.match(request),expected)&&!await reuse(request,expected))await download(request,file,expected);}
  catch(error){for(const client of await self.clients.matchAll({includeUncontrolled:true}))client.postMessage({type:'COLLECTION_DOWNLOAD_ERROR',file,detail:error.message});throw error;}
 completed++;if(completed%10===0||completed===files.length)await report();
 }}));
 // Keep partial downloads for retry; the previous release remains active.
 // No skipWaiting: an existing game must not receive new files mid-round.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
})()));
async function offlineStatus(){const cache=await caches.open(CACHE),keys=new Set((await cache.keys()).map(r=>r.url));return {version:VERSION,ready:files.every(file=>keys.has(new URL(file,self.registration.scope).href)),count:files.length};}
self.addEventListener('message',event=>{
 if(event.data==='SKIP_WAITING')event.waitUntil(self.skipWaiting());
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
  const cache=await caches.open(CACHE),cached=await cache.match(target,{ignoreSearch:true});
  if(cached)return event.request.headers.has('range')&&/\.(?:mp4|m4a)$/i.test(url.pathname)?rangeResponse(cached,event.request.headers.get('range')):cached;
  // Never mask a missing game document with the menu, or mix uncached app code into a release.
  return fetch(alias?target:event.request);
 })());
});
