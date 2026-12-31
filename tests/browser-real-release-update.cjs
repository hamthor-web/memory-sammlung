const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const {targetFiles,olderFiles,nextFiles,game}=require('./update-release-fixtures.cjs');
const MiB=1048576,modern=targetFiles(),old=olderFiles('v85',modern),next=nextFiles(modern),prefix='/memory-sammlung/';
// The historic 8 MiB allowance covers non-star changes. Bound the new media separately.
function starBytes(release){
 const bytes=[...release.files].reduce((n,[f,b])=>n+(f.startsWith('assets/stars/')?b.length:0),0);
 assert(bytes>0&&bytes<5*MiB);
 return bytes;
}
let release=old,requests=[];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.m4a':'audio/mp4','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/control.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Independent CacheStorage control</title>');return;}const f=decodeURIComponent(u.pathname.slice(prefix.length))||'./',bytes=u.pathname.startsWith(prefix)&&release.files.get(f);
 requests.push({f,mode:req.headers['sec-fetch-mode'],version:release.manifest.OFFLINE_VERSION});
 if(!bytes){res.writeHead(404);res.end('missing');return;}
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',mime[path.extname(f==='./'?'index.html':f)]||'application/octet-stream');res.end(bytes);
});
(async()=>{
 await new Promise(r=>server.listen(8769,'127.0.0.1',r));
 const origin='http://127.0.0.1:8769',base=origin+prefix,browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage(),cdp=await c.newCDPSession(p);
  const registry={activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}]};
  await c.addInitScript(registry=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(registry));},registry);
  await p.goto(base+'index.html?menu=1');
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline')?.textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  const readStatus=async()=>{for(let attempt=0;attempt<3;attempt++){const status=await p.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();return new Promise(resolve=>{const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();resolve(null);},8000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data);};reg?.active?.postMessage('OFFLINE_STATUS',[ch.port2]);});});if(status)return status;console.warn('Timed out waiting for OFFLINE_STATUS, retry '+(attempt+1));}throw Error('No OFFLINE_STATUS reply after three attempts');};
  assert.equal((await readStatus()).version,old.manifest.OFFLINE_VERSION);
  const snapshot=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k==='fuehlmemory-profiles-v1'||k.startsWith('memory-progress-v1:'))));
  async function select(id){await p.goto(base+'index.html?menu=1');await p.evaluate(id=>MemoryProfiles.createStore(localStorage).select(id),id);}
  for(const id of ['anna','ben']){
   await select(id);
   await p.goto(base+'eigenschaften.html');await p.locator('#startGame').click();await p.locator('#ready').click();await p.evaluate(id=>{CollectionSession.flush();const ids=PROPERTY_PUZZLES.map(p=>p.id),s=PropertyPuzzleStore.createStore(localStorage,ids);s.award(id,{id:'migration-puzzle-'+id,puzzle:ids[0],level:3,complete:true});MemoryProgress.createStore(localStorage).awardStar(id,'eigenschaften','migration-star-'+id);},id);
   await p.goto(base+'wortmemory/index.html');await p.locator('#startWordMemory').click();await p.locator('#grid .card').first().click();await p.evaluate(id=>{CollectionSession.flush();const s=WordTreeStore.createStore(localStorage),r=s.award(id,'migration-tree-'+id,'rosa');s.seen(id,r.run);},id);
   await p.goto(base+'synonymmemory/index.html');await p.locator('[data-mode="1"]').click();await p.locator('#syn-pairs-toggle').click();await p.locator('[data-count="6"]').click();await p.locator('#syn-start').click();await p.locator('#syn-board button').first().click();await p.evaluate(id=>{CollectionSession.flush();SynonymSuccess.store.award(id,{world:'garden',roundId:'migration-garden-'+id,complete:true});SynonymSuccess.store.award(id,{world:'clearing',roundId:'migration-clearing-'+id,complete:true});},id);
   await p.goto(base+game);await p.locator('#start').click();await p.locator('#ready').click();await p.evaluate(id=>{const state=checkpoint(),played=readRound();finishProgress(state,{...played,id:'migration-machine-'+id,picture:'maschine',mode:1,phase:'finish',points:[played.cards.length,0]});finishProgress(state,{...played,id:'migration-orchestra-'+id,picture:'orchester',mode:1,phase:'finish',points:[played.cards.length,0]});CollectionSession.save(gameKey,state);CollectionSession.flush();},id);
   await p.goto(base+'index.html?menu=1');
  }
  const saved=await snapshot();
  for(const id of ['anna','ben']){
   const progress=JSON.parse(saved['memory-progress-v1:'+id]);
   assert.deepEqual(Object.keys(progress.rounds).sort(),['begleiter-memory','eigenschaften','synonymmemory','wortmemory']);
   assert(progress.propertyPuzzles&&progress.wordTrees&&progress.synonymSuccess&&progress.wonderClearing&&progress.stars);
   assert(progress.rounds['begleiter-memory'].state.round&&progress.rounds['begleiter-memory'].state.completed);
  }
  await p.evaluate(async()=>{await (await caches.open('unrelated-app-migration')).put(location.origin+'/sentinel',new Response('keep'));});
  const initial=await cdp.send('Storage.getUsageAndQuota',{origin});assert(initial.usage>30*MiB);
  await cdp.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:Math.ceil(initial.usage+2*MiB)});
  release=modern;
  await p.goto(base+'aktualisierung-retten.html');await p.locator('#retry').click();
  await p.waitForFunction(()=>!document.getElementById('retry').disabled&&/Speicher/.test(document.getElementById('status').textContent),null,{timeout:120000});
  require('node:fs').mkdirSync('/tmp/migration-screens',{recursive:true});await p.screenshot({path:'/tmp/migration-screens/update-quota-safe-failure.png'});
  await p.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.installing,{}, {timeout:30000});
  assert.equal((await readStatus()).version,old.manifest.OFFLINE_VERSION);assert((await readStatus()).ready);assert.deepEqual(await snapshot(),saved);
  await c.setOffline(true);await p.goto(base+'index.html?menu=1');assert((await readStatus()).ready);assert.deepEqual(await snapshot(),saved);await c.setOffline(false);
  await cdp.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:Math.ceil(initial.usage+8*MiB+starBytes(modern))});
  await p.goto(base+'aktualisierung-retten.html');await p.locator('#retry').click();
  await p.waitForURL('**/index.html?menu=1',{timeout:120000});
  await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();if(r?.waiting)r.waiting.postMessage('SKIP_WAITING');return r?.active?.scriptURL===new URL('sw.js',location.href).href&&r.active.state==='activated'&&!r.installing&&!r.waiting;},null,{timeout:60000});
  assert.equal((await readStatus()).version,modern.manifest.OFFLINE_VERSION);assert((await readStatus()).ready);assert.deepEqual(await snapshot(),saved);
  assert.equal(await p.evaluate(async()=>await (await (await caches.open('unrelated-app-migration')).match(location.origin+'/sentinel')).text()),'keep');
  const migrated=await cdp.send('Storage.getUsageAndQuota',{origin});
  console.log('PASS actual previous release, constrained migration following failed update, identical saved profiles and all four rounds:',{initial:initial.usage,after:migrated.usage,quota:migrated.quota});
  // Diagnostic page must only read local metadata.
  // Test the user-visible diagnostics rather than the browser's unrelated
  // load-event timing; wait for its actual metadata and check the same data.
  await p.goto(base+'update-diagnose.html',{waitUntil:'domcontentloaded',timeout:45000});
  await p.waitForFunction(()=>document.getElementById('version')?.textContent.includes('offline bereit')&&document.getElementById('quota')?.textContent.includes('MiB'));
  assert.deepEqual(await snapshot(),saved);
  require('node:fs').mkdirSync('/tmp/migration-screens',{recursive:true});
  await p.screenshot({path:'/tmp/migration-screens/diagnostics.png'});

  assert.match(await p.locator('#quota').innerText(),/MiB/);
  await c.setOffline(true);
  for(const id of ['anna','ben']){
   await select(id);
   for(const [f,board] of [['eigenschaften.html','#cards'],['wortmemory/index.html','#grid'],['synonymmemory/index.html','#syn-board'],[game,'#board']]){
    await p.goto(base+f);
    if(f===game)await p.locator('#resume').click();else await p.getByRole('button',{name:'Weiterspielen',exact:true}).click();
    await p.locator(board).waitFor({state:'visible'});
   }
  }
  await p.goto(base+'index.html?menu=1');const priorNext=await snapshot();await c.setOffline(false);
  const beforeNext=await cdp.send('Storage.getUsageAndQuota',{origin});await cdp.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:Math.ceil(beforeNext.usage+1024*1024)});
  const requestStart=requests.length;release=next;
  await p.goto(base+'aktualisierung-retten.html');await p.locator('#retry').click();await p.waitForURL('**/index.html?menu=1',{timeout:120000});
  await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();if(r?.waiting)r.waiting.postMessage('SKIP_WAITING');return r?.active?.scriptURL===new URL('sw.js',location.href).href&&r.active.state==='activated'&&!r.installing&&!r.waiting;},null,{timeout:60000});
  assert.equal((await readStatus()).version,next.manifest.OFFLINE_VERSION);assert((await readStatus()).ready);assert.deepEqual(await snapshot(),priorNext);
  assert.equal(requests.slice(requestStart).filter(r=>r.f.startsWith('prototypen/begleiter-memory/media/')).length,0);
  console.log('PASS two profiles resumed all four games offline, next text-only update under 1 MiB, unchanged media not fetched and progress intact');
  await c.close();

  // Independent cold-install and CacheStorage control: distinguish genuine
  // quota failure from malformed assets or a broken production package.
  release=modern;
  const limited=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await limited.addInitScript(registry=>{
   if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(registry));
   window.qaErrors=[];
   navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.type==='COLLECTION_DOWNLOAD_ERROR')window.qaErrors.push(e.data);});
  },registry);
  const lp=await limited.newPage(),lc=await limited.newCDPSession(lp);
  await lc.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:64*MiB});
  await lp.goto(base+'index.html?menu=1');
  await lp.waitForFunction(()=>window.qaErrors.length>0,null,{timeout:120000});
  const coldError=await lp.evaluate(()=>window.qaErrors[0]);
  assert.equal(coldError.code,'QUOTA');assert(coldError.diagnostic.completed>0&&coldError.diagnostic.completed<coldError.diagnostic.total);
  const coldUsage=await lc.send('Storage.getUsageAndQuota',{origin});
  const coldProfiles=await lp.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1'));
  console.log('PASS cold exact production package reproduces safe partial QUOTA at 64 MiB:',{error:coldError.code,diagnostic:coldError.diagnostic,usage:coldUsage.usage,quota:coldUsage.quota});
  await lp.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.installing,null,{timeout:30000});
  await lc.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:160*MiB});
  await lp.goto(base+'aktualisierung-retten.html');await lp.locator('#retry').click();
  await lp.waitForURL('**/index.html?menu=1',{timeout:120000});
  await lp.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline')?.textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  assert.equal(await lp.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1')),coldProfiles);
  await limited.setOffline(true);
  for(const [f,button] of [['eigenschaften.html','#startGame'],['wortmemory/index.html','#startWordMemory'],['synonymmemory/index.html','#syn-start'],[game,'#start']]){
   const response=await lp.goto(base+f);assert(response?.ok());await lp.locator(button).waitFor({state:'attached'});
  }
  console.log('PASS exact cold package resumes after raising quota to 160 MiB; both profiles preserved, all four pages offline');
  await limited.close();

  // No application code on control.html, no worker, no profile fixture:
  // a raw browser CacheStorage put with synthetic bytes must also fail.
  const control=await browser.newContext(),cp=await control.newPage(),cc=await control.newCDPSession(cp);
  await cp.goto(origin+'/control.html');
  await cc.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:64*MiB});
  const raw=await cp.evaluate(async()=>{
   const cache=await caches.open('qa-independent-synthetic');let n=0;
   try{for(;n<70;n++)await cache.put('/control-'+n,new Response(new Uint8Array(1048576)));return {n};}
   catch(e){return {n,name:e.name,message:e.message,estimate:await navigator.storage.estimate()};}
  });
  assert.equal(raw.name,'QuotaExceededError');assert(raw.n>0&&raw.n<70);
  console.log('PASS independent CacheStorage-only control reaches native quota error:',raw);
  await control.close();

  // Actual live-origin evidence when main is deployed; on the PR, verify
  // the currently released base is reachable before using this path.
  if(modern.manifest.OFFLINE_VERSION==='v76-9c2c621352215113'&&process.env.GITHUB_ACTIONS==='true'){
  const liveBase='https://hamthor-web.github.io/memory-sammlung/';
  const isMain=process.env.GITHUB_EVENT_NAME==='push'&&process.env.GITHUB_REF==='refs/heads/main';
  const expected=isMain?modern:old;
  const {sha}=require('./update-release-fixtures.cjs');
  async function liveBytes(f){
   const url=new URL(f==='./'?'':f,liveBase);url.searchParams.set('qa',Date.now().toString());
   const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
   if(!response.ok)throw Error('Live HTTP '+response.status+' for '+f);
   return Buffer.from(await response.arrayBuffer());
  }
  let liveOK=false,lastLiveError;
  for(let i=0;i<(isMain?35:3);i++){
   try{const b=await liveBytes('sw.js');if(sha(b)!==sha(expected.files.get('sw.js')))throw Error('Live worker does not yet match expected version');liveOK=true;break;}
   catch(e){lastLiveError=e;await new Promise(r=>setTimeout(r,isMain?10000:2000));}
  }
  assert(liveOK,'Live worker check: '+lastLiveError?.message);
  const files=['./','index.html','sw.js','offline-files.js','eigenschaften.html','wortmemory/index.html','synonymmemory/index.html',game];
  if(isMain)files.push('update-diagnose.html','aktualisierung-retten.html',...modern.manifest.OFFLINE_FILES.filter(f=>f.startsWith('prototypen/begleiter-memory/media/')));
  // Rate-limit concurrent public GETs; do not submit any profile data.
  let li=0;
  await Promise.all(Array.from({length:4},async()=>{while(li<files.length){const f=files[li++];assert.equal(sha(await liveBytes(f)),sha(expected.files.get(f)),'Live exact bytes '+f);}}));
  console.log('PASS '+(isMain?'published main version':'unchanged public base preflight')+' '+expected.manifest.OFFLINE_VERSION+', '+files.length+' exact live HTTP files on '+liveBase);
  }
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
