const {chromium}=require('playwright');const assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]}));});
 const page=await context.newPage();await page.goto(base+'index.html?menu=1');await page.waitForFunction(()=>document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',{timeout:120000});
 const ready=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;const channel=new MessageChannel();return new Promise(resolve=>{channel.port1.onmessage=e=>resolve(e.data);reg.active.postMessage('OFFLINE_STATUS',[channel.port2]);});});assert(ready.ready);assert(ready.count>0);assert.equal(await page.evaluate(async()=>(await navigator.serviceWorker.getRegistrations()).length),1);
 await context.setOffline(true);const failures=[];page.on('requestfailed',r=>failures.push([r.url(),r.failure()?.errorText]));
 for(const path of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html']){await page.goto(base+path);if(path==='eigenschaften.html'){await page.locator('#startGame').click();await page.locator('#ready').click();await page.locator('#fan button').last().click();}if(path.startsWith('wortmemory')){await page.locator('#wordPairsToggle').click();await page.locator('.count[data-count="6"]').click();await page.locator('#startWordMemory').click();}if(path.startsWith('synonymmemory')){await page.locator('[data-mode="1"]').click();await page.locator('#syn-pairs-toggle').click();await page.locator('[data-count="6"]').click();await page.locator('#syn-start').click();}await page.evaluate(async()=>{await Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode()));});assert.deepEqual(await page.evaluate(()=>[...document.images].filter(i=>i.complete&&i.getAttribute('src')&&!i.naturalWidth).map(i=>i.getAttribute('src')).filter(s=>!s.startsWith('data:'))),[]);console.log('PASS first-ever offline start '+path);}
 await page.goto(base+'index.html?menu=1');
 await page.locator('#introVideo').evaluate(v=>v.addEventListener('ended',()=>sessionStorage.setItem('offlineIntroEnded','1')));
 await page.locator('.begleiter-link').click();
 await page.waitForURL('**/prototypen/begleiter-memory/index.html');
 await page.locator('#start').click();await page.locator('#ready').click();
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('offlineIntroEnded')),'1');
 assert.equal(await page.locator('.board .card').count(),4);
 console.log('PASS first-ever offline entry through Begleiter menu and intro');
 const videos=['assets/intro/deckblatt.mp4','assets/intro/begleiter-memory.mp4','assets/intro/fuehlmemory.mp4','assets/intro/wortmemory.mp4','assets/intro/synonymmemory.mp4','assets/intro/koshi-intro.m4a','assets/intro/koshi-intro-kurz.m4a','assets/animations/Memory_Jubel_Zwei_Woerter_Eine_Bedeutung.mp4','assets/animations/Fuehlmemory_Wuerstchen_Jubelanimation.mp4'];
 for(const file of videos){const status=await page.evaluate(async url=>{const r=await fetch(url,{headers:{Range:'bytes=0-9'}});return {status:r.status,bytes:(await r.arrayBuffer()).byteLength};},base+file);assert.deepEqual(status,{status:206,bytes:10});}
 const alias=await page.evaluate(async base=>{const r=await fetch(base+'assets/cards/27_Bernhardiner.png');return {status:r.status,type:r.headers.get('content-type'),bytes:(await r.arrayBuffer()).byteLength};},base);assert.equal(alias.status,200);assert.match(alias.type,/image\/webp/);assert(alias.bytes>0);
 await page.goto(base+'index.html?menu=1');await page.locator('#appInfoButton').click();assert(await page.locator('#appInfo').isVisible());assert.equal(await page.locator('#appInfo a[href^="mailto:"]').getAttribute('href'),'mailto:lesespiele.heike.amthor@gmx.de');await page.locator('#appInfoClose').click();await page.locator('#appInfo').waitFor({state:'hidden'});
 await page.locator('#manageApp').click();page.once('dialog',d=>d.accept());const backupDownload=page.waitForEvent('download',{timeout:10000});await page.locator('#exportBackup').click();let savedBackup;try{savedBackup=await backupDownload;}catch(error){throw Error('Offline backup: '+await page.locator('#backupStatus').innerText());}assert.match(savedBackup.suggestedFilename(),/^Memory-Lesen-Sicherung-.*\.json$/);
 // Chromium cancels outstanding media ranges on navigation. Each listed video
 // was independently fetched offline above and returned the requested bytes.
 const verifiedVideos=new Set(videos.map(file=>base+file));
 assert.deepEqual(failures.filter(([url,error])=>error!=='net::ERR_ABORTED'||!verifiedVideos.has(url)),[]);console.log('PASS offline intro/reward videos, byte ranges and single worker');await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
