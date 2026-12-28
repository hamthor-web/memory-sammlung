const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../dist');let fail=true,requests=[],release=1;
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
// Exact previous production worker, to exercise migration from installed legacy caches.
const legacyWorker="/* Generated manifest: every game is installed before offline readiness is announced. */\n// Generated release fingerprint. Keep this line in sync with the offline manifest.\nconst VERSION='v76-bf7663e5e5bdbb02';\nimportScripts('offline-files.js?v='+VERSION);\nif(self.OFFLINE_VERSION!==VERSION)throw new Error('Das Offline-Manifest passt nicht zur App-Version.');\nconst PREFIX='fuehlmemory:'+self.registration.scope+':';\nconst CACHE=PREFIX+VERSION;\nconst files=self.OFFLINE_FILES;\nconst aliases=self.OFFLINE_ALIASES||{};\nself.addEventListener('install',event=>event.waitUntil((async()=>{\n const cache=await caches.open(CACHE);let cursor=0,completed=0;\n const previous=[];for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)previous.push(await caches.open(name));\n async function matches(response,expected){\n  if(!response?.ok)return false;\n  if(!expected)return true;\n  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());\n  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===expected;\n }\n async function reuse(request,expected){\n  if(!expected)return false;\n  for(const old of previous){\n   const response=await old.match(request);\n   if(await matches(response,expected)){await cache.put(request,response);return true;}\n  }\n  return false;\n }\n async function download(request,file,expected){\n  let failure;\n  for(let attempt=0;attempt<3;attempt++){\n   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);\n   try{\n    let response=await fetch(request,{signal:controller.signal});\n    if(!response.ok)throw Error('Offline-Datei fehlt: '+file+' (HTTP '+response.status+')');\n    if(!await matches(response,expected)){\n     // During a Pages rollout the unversioned URL can still return the previous release.\n     const url=new URL(request.url);url.searchParams.set('offline',VERSION);\n     response=await fetch(new Request(url,{cache:'reload'}),{signal:controller.signal});\n     if(!await matches(response,expected))throw Error('Offline-Datei hat einen anderen Stand: '+file);\n    }\n    await cache.put(request,response);return;\n   }catch(error){failure=error;}finally{clearTimeout(timer);}\n   if(attempt<2)await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));\n  }\n  throw Error('Offline-Datei '+file+': '+(failure?.message||'Download unterbrochen'));\n }\n const report=async()=>{for(const client of await self.clients.matchAll({includeUncontrolled:true}))client.postMessage({type:'COLLECTION_DOWNLOAD',completed,total:files.length});};\n await Promise.all(Array.from({length:4},async()=>{while(cursor<files.length){\n  const file=files[cursor++],request=new Request(new URL(file,self.registration.scope),{cache:'reload'});\n  const expected=self.OFFLINE_HASHES?.[file];\n  try{if(!await matches(await cache.match(request),expected)&&!await reuse(request,expected))await download(request,file,expected);}\n  catch(error){for(const client of await self.clients.matchAll({includeUncontrolled:true}))client.postMessage({type:'COLLECTION_DOWNLOAD_ERROR',file,detail:error.message});throw error;}\n completed++;if(completed%10===0||completed===files.length)await report();\n }}));\n // Keep partial downloads for retry; the previous release remains active.\n // No skipWaiting: an existing game must not receive new files mid-round.\n})()));\nself.addEventListener('activate',event=>event.waitUntil((async()=>{\n await self.clients.claim();\n const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));\n})()));\nasync function offlineStatus(){const cache=await caches.open(CACHE),keys=new Set((await cache.keys()).map(r=>r.url));return {version:VERSION,ready:files.every(file=>keys.has(new URL(file,self.registration.scope).href)),count:files.length};}\nself.addEventListener('message',event=>{\n if(event.data==='SKIP_WAITING')event.waitUntil(self.skipWaiting());\n if(event.data==='CLAIM_COLLECTION')event.waitUntil(self.clients.claim());\n if(event.data==='OFFLINE_STATUS'&&event.ports[0])event.waitUntil(offlineStatus().then(status=>event.ports[0].postMessage(status)));\n});\nasync function rangeResponse(response,range){\n const bytes=await response.arrayBuffer(),size=bytes.byteLength,match=/^bytes=(\\d*)-(\\d*)$/.exec(range);\n const invalid=()=>new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});\n if(!match||(!match[1]&&!match[2]))return invalid();\n const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));\n const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;\n if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size)return invalid();\n return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('Content-Type')||'video/mp4','Content-Length':String(end-start+1),'Content-Range':`bytes ${start}-${end}/${size}`,'Accept-Ranges':'bytes'}});\n}\nself.addEventListener('fetch',event=>{\n const url=new URL(event.request.url);\n if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;\n event.respondWith((async()=>{\n  const relative=decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length)),alias=aliases[relative],target=alias?new URL(alias,self.registration.scope).href:event.request.url;\n  const cache=await caches.open(CACHE),cached=await cache.match(target,{ignoreSearch:true});\n  if(cached)return event.request.headers.has('range')&&/\\.(?:mp4|m4a)$/i.test(url.pathname)?rangeResponse(cached,event.request.headers.get('range')):cached;\n  // Never mask a missing game document with the menu, or mix uncached app code into a release.\n  return fetch(alias?target:event.request);\n })());\n});\n";
const largeComment=Buffer.from('\n/* '+ 'x'.repeat(16*1024*1024) +' */\n');
function changed(file,bytes){
 if(file==='/sw.js')return Buffer.from((release===1?legacyWorker:bytes.toString()).replace(/^const VERSION='[^']+';$/m,"const VERSION='quota-release-"+release+"';"));
 if(release===1)return bytes;
 if(file==='/cards.js')return Buffer.concat([bytes,release===2?Buffer.from('\n/* incremental update */\n'):largeComment]);
 return bytes;
}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://local');let file=decodeURIComponent(url.pathname);if(file==='/')file='/index.html';
 requests.push({path:file,mode:req.headers['sec-fetch-mode']});
 if(fail&&file==='/cards.js'){res.writeHead(503);res.end('interrupted');return;}
 const target=path.join(root,file);if(!target.startsWith(root+'/')){res.writeHead(403);res.end();return;}
 try{
  let bytes=changed(file,fs.readFileSync(target));
  if(file==='/offline-files.js'){
   bytes=Buffer.from(bytes.toString().replace(/(self.OFFLINE_VERSION=")([^"]+)/,'$1quota-release-'+release)
    .replace(/self\.OFFLINE_HASHES=(.*);/,(all,json)=>{
     const hashes=JSON.parse(json);
     for(const f of ['sw.js','cards.js'])hashes[f]=sha(changed('/'+f,fs.readFileSync(path.join(root,f))));
     return 'self.OFFLINE_HASHES='+JSON.stringify(hashes)+';';
    }));
  }
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'application/octet-stream');res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(8767,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:393,height:852}}),page=await context.newPage(),origin='http://127.0.0.1:8767';
  const cdp=await context.newCDPSession(page);
  await page.goto(origin+'/aktualisierung-retten.html');assert.match(await page.locator('h1').innerText(),/Version 2/);
  for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768]]){
   await page.setViewportSize({width,height});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert(await page.locator('#retry').isVisible());
  }
  await page.evaluate(()=>localStorage.setItem('recovery-profile-test','preserved'));
  await page.locator('#retry').click();await page.waitForFunction(()=>!document.getElementById('retry').disabled);
  assert.match(await page.locator('#status').innerText(),/unterbrochen/);await page.screenshot({path:'/tmp/recovery-phone.png',fullPage:true});
  await page.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.installing);
  fail=false;await page.locator('#retry').click();await page.waitForURL('**/index.html?menu=1',{timeout:60000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('recovery-profile-test')),'preserved');
  // Wait for the canonical menu worker as in the original regression.
  await page.evaluate(()=>window.CollectionOffline.ready);
  await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();if(r?.waiting)r.waiting.postMessage('SKIP_WAITING');return r?.active?.scriptURL===new URL('sw.js',location.href).href&&r.active.state==='activated'&&!r.installing&&!r.waiting;},{},{timeout:60000});
  assert.equal(await page.locator('#update').isEnabled(),true);
  // Real Chromium's storage quota: an already installed 108 MB release
  // has only 8 MB extra space, far too little for an entire second copy.
  let measured=await cdp.send('Storage.getUsageAndQuota',{origin});
  assert(measured.usage>30*1024*1024,'full offline app really occupies storage');
  // A previous interrupted release left a redundant staging cache behind.
  // Never touch the live cache or an unrelated application's cache.
  await page.evaluate(async()=>{
   await (await caches.open('fuehlmemory:'+location.origin+'/:abandoned-stage')).put(location.origin+'/stale-file',new Response('x'.repeat(2*1024*1024)));
   await (await caches.open('unrelated-test-app')).put(location.origin+'/sentinel',new Response('keep'));
  });
  const headroom=8*1024*1024,limit=Math.ceil(measured.usage+headroom);
  await cdp.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:limit});
  const effective=await cdp.send('Storage.getUsageAndQuota',{origin});
  assert.equal(effective.quota,limit,'real per-origin quota override active');
  release=2;const before=requests.length;
  await page.goto(origin+'/aktualisierung-retten.html');await page.locator('#retry').click();await page.waitForURL('**/index.html?menu=1',{timeout:60000});
  console.log('Second-release media requests',requests.slice(before).filter(p=>/\.(mp4|webp|png|jpeg|jpg)$/.test(p.path)));
  assert.equal(requests.slice(before).filter(p=>p.mode==='cors'&&/\.(mp4|webp|png|jpeg|jpg)$/.test(p.path)).length,0,'unchanged media reused across release fingerprints');
  assert.equal(await page.evaluate(()=>localStorage.getItem('recovery-profile-test')),'preserved');
  const readStatus=()=>page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;return new Promise(resolve=>{const c=new MessageChannel();c.port1.onmessage=e=>{c.port1.close();resolve(e.data);};reg.active.postMessage('OFFLINE_STATUS',[c.port2]);});});
  await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();if(r?.waiting)r.waiting.postMessage('SKIP_WAITING');return r?.active?.scriptURL===new URL('sw.js',location.href).href&&r.active.state==='activated'&&!r.installing&&!r.waiting;},{},{timeout:60000});
  const migrated=await readStatus();console.log('Migrated worker status',JSON.stringify(migrated));
  console.log('Migrated cache inventory',await page.evaluate(async()=>Promise.all((await caches.keys()).map(async n=>({name:n,count:(await (await caches.open(n)).keys()).length})))));
  assert.equal(migrated.version,'quota-release-2');assert(migrated.ready,'activated incremental release must have every file: '+JSON.stringify(migrated));
  assert.equal(await page.evaluate(async()=> (await caches.keys()).includes('fuehlmemory:'+location.origin+'/:abandoned-stage')),false);
  assert.equal(await page.evaluate(async()=>await (await (await caches.open('unrelated-test-app')).match(location.origin+'/sentinel')).text()),'keep');
  const updated=await cdp.send('Storage.getUsageAndQuota',{origin});
  assert(updated.usage<limit,'updated full app stays within constrained storage');
  console.log('PASS real Chromium quota-constrained incremental update:',{before:measured.usage,limit,after:updated.usage});
  await context.setOffline(true);
  for(const route of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html','prototypen/begleiter-memory/index.html']){
   await page.goto(origin+'/'+route);assert.equal(await page.locator('body').isVisible(),true);assert(await page.title());
  }
  await page.goto(origin+'/index.html?menu=1');assert.equal(await page.evaluate(()=>localStorage.getItem('recovery-profile-test')),'preserved');
  assert((await readStatus()).ready);
  await context.setOffline(false);
  // A genuinely too-large changed file must fail without discarding the
  // active release; a child can continue playing the installed version.
  release=3;const beforeFailure=requests.length;
  const quotaBeforeFailure=await cdp.send('Storage.getUsageAndQuota',{origin});
  assert.equal(quotaBeforeFailure.quota,limit,'quota still limited after offline round-trip');
  console.log('Negative-test quota before attempt',quotaBeforeFailure.usage,quotaBeforeFailure.quota);
  await page.goto(origin+'/aktualisierung-retten.html');
  await page.evaluate(()=>{
   window.__updateTrace=[];
   navigator.serviceWorker.addEventListener('message',e=>{
    if(e.data?.type==='COLLECTION_DOWNLOAD_ERROR'){
     const item={type:e.data.type,code:e.data.code,detail:e.data.detail,version:e.data.version,scriptURL:e.source?.scriptURL};
     window.__updateTrace.push(item);console.log('QUOTA regression message',JSON.stringify(item));
    }
   });
  });
  page.on('console',m=>{if(m.text().startsWith('QUOTA regression message'))console.log(m.text());});
  await page.locator('#retry').click();
  try{
   await page.waitForFunction(()=>location.pathname.endsWith('/aktualisierung-retten.html')&&!document.getElementById('retry')?.disabled&&!!document.getElementById('status'),null,{timeout:60000});
   assert.match(await page.locator('#status').innerText(),/Speicher/);
   await page.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.installing);
   assert(page.url().endsWith('/aktualisierung-retten.html'),'failed update must never redirect');
   const trace=await page.evaluate(()=>window.__updateTrace||[]);
   console.log('Negative-test trace',JSON.stringify(trace));
   assert(trace.some(e=>e.code==='QUOTA'&&e.version==='quota-release-3'),'real failed target reported storage quota');
   assert(requests.slice(beforeFailure).some(r=>r.path==='/cards.js'&&r.mode==='cors'),'genuinely changed oversized file was requested');
  }catch(error){
   console.error('Negative-test failed at URL',page.url(),'quota',await cdp.send('Storage.getUsageAndQuota',{origin}));
   console.error('Worker status',await readStatus());throw error;
  }
  assert.equal((await readStatus()).version,'quota-release-2');assert((await readStatus()).ready);
  await context.setOffline(true);await page.goto(origin+'/index.html?menu=1');
  assert.equal(await page.evaluate(()=>localStorage.getItem('recovery-profile-test')),'preserved');
  assert((await readStatus()).ready);
  console.log('PASS genuinely insufficient quota leaves prior release offline-ready, previous profile preserved, clear recovery notice.');
  await context.close();
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
