const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768}});await ctx.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1')){localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'offline-garden',name:'Garten',level:1,count:6}],activeId:'offline-garden'}));localStorage.setItem('memory-progress-v1:offline-garden',JSON.stringify({synonymSuccess:{version:1,selected:'garden',strategy:'choose',garden:{version:1,count:10,roundIds:Array.from({length:10},(_,i)=>'g'+i)}}}));}});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'index.html?menu=1');await page.waitForFunction(()=>document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
 await ctx.setOffline(true);
 await page.goto(base+'synonymmemory/index.html');await page.locator('#syn-success-toggle').click();await page.locator('#syn-view-garden').click();
 const f=page.frameLocator('#syn-garden-frame');await f.locator('#garden[data-stage="10"][data-busy="false"]').waitFor();await f.locator('#background').evaluate(e=>e.decode());await f.locator('#snail-hit').click();await f.locator('#snail-show.visible').waitFor();await f.locator('#garden-audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+5000;function check(){if(gardenSound&&!gardenSound.paused&&gardenSound.currentTime>.05&&gardenSound.currentSrc.endsWith('/koshi-garten-8600.m4a'))return resolve();if(Date.now()>end)return reject(Error('Offline Koshi not playing'));setTimeout(check,50)}check()}));await f.locator('#garden-audio').uncheck();assert(await f.locator('#garden-audio').evaluate(()=>gardenSound.paused));
 await f.locator('#garden[data-stage="10"][data-busy="false"]').waitFor({timeout:20000});
 assert(await f.locator('#snail-video-late').evaluate(e=>e.ended));assert(await f.locator('#wurst').evaluate(e=>e.classList.contains('visible')));
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('memory-progress-v1:offline-garden')).synonymSuccess.garden.count),10);assert.deepEqual(errors,[]);
 console.log('PASS first-ever offline visit, all ten garden elements and offline Flow replay');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
