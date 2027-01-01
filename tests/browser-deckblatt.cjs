const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const key='fuehlmemory-profiles-v1';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:393,height:780},hasTouch:true,isMobile:true});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'index.html');
  assert.equal(await p.title(),'Lesespiele: Paare finden');
  assert.equal(await p.locator('#landing h1').innerText(),'Lesespiele: Paare finden');
  assert(await p.locator('#landing').isVisible());assert(await p.locator('#game-menu').isHidden());
  assert(await p.locator('#login').isHidden());
  assert(await p.locator('#coverUpdate').isVisible());
  assert(await p.locator('#coverUpdateStatus').isHidden());
  await p.locator('#coverProfile').click();
  assert(await p.locator('#login').isVisible());
  await p.locator('#appInfoFromLogin').click();await p.locator('#appInfo').waitFor({state:'visible'});
  assert.equal(await p.locator('#appInfoTitle').innerText(),'Informationen für Erwachsene');
  for(const name of ['Die vier Spiele','Profile und Spielstände','Offline spielen'])assert.equal(await p.locator('#appInfo summary').filter({hasText:name}).count(),1);
  assert(await p.locator('#appInfo a[href="https://play.google.com/store/apps/developer?id=Heike+Amthor"]').isVisible());
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),null);
  await p.locator('#appInfoClose').click();await p.locator('#appInfo').waitFor({state:'hidden'});
  await p.locator('#manageAppFromLogin').click();assert(await p.locator('#exportBackup').isVisible());await p.locator('#appManagement').getByRole('button',{name:'Schließen',exact:true}).click();
  await p.locator('#name').fill('Testkind');await p.locator('#newProfile button').click();
  await p.waitForFunction(()=>!document.getElementById('intro-video').paused&&document.getElementById('intro-video').currentTime>.1);
  await p.waitForFunction(()=>!document.getElementById('intro-music').paused&&document.getElementById('intro-music').currentTime>.1);require('node:fs').mkdirSync('/tmp/issue88',{recursive:true});await p.screenshot({path:'/tmp/issue88/intro.png'});
  await p.locator('#play').waitFor({state:'visible',timeout:15000});
  assert(await p.locator('#intro-still').isVisible());assert(await p.locator('#intro-still').evaluate(img=>img.complete&&img.naturalWidth>0));
  assert(await p.locator('#intro-music').evaluate(a=>!a.paused&&a.loop));
  await p.locator('#intro-ton').click();assert(await p.locator('#intro-music').evaluate(a=>a.paused));
  await p.locator('#intro-ton').click();await p.waitForFunction(()=>!document.getElementById('intro-music').paused);
  await p.locator('#eltern-button').click();assert(await p.locator('#eltern-informationen').isVisible());await p.locator('#close-why').click();
  const saved=await p.evaluate(key=>localStorage.getItem(key),key);
  await p.locator('#play').click();assert(await p.locator('#game-menu').isVisible());assert(await p.locator('#landing').isHidden());
  assert(await p.locator('#intro-music').evaluate(a=>a.paused));assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),saved);
  assert.equal(await p.locator('.games .game').count(),4);assert(new URL(p.url()).searchParams.has('menu'));
  await p.locator('#back-cover').click();assert(await p.locator('#landing').isVisible());
  assert.equal(await p.locator('#coverProfile').innerText(),'Profil: Testkind');
  for(const [width,height] of [[320,568],[393,780],[780,393],[768,1024],[1024,768]]){
   await p.setViewportSize({width,height});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+'x'+height+' horizontal clipping');
   for(const selector of ['#play','#coverInfo','#intro-ton','#coverUpdate']){const r=await p.locator(selector).boundingBox();assert(r&&r.width>=40&&r.height>=40&&r.x>=0&&r.x+r.width<=width+1,selector+' '+width+'x'+height);}
  }
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  await c.setOffline(true);
  await p.goto(base+'index.html');
  await p.locator('#play').waitFor({state:'visible',timeout:15000});
  assert(await p.locator('#landing h1').evaluate(async e=>{await document.fonts.ready;return getComputedStyle(e).fontFamily.startsWith('Andika')&&document.fonts.check('700 16px Andika');}));
  await p.locator('#intro-ton').click(); // If autoplay is already allowed, this first disables it.
  if(await p.locator('#intro-music').evaluate(a=>a.paused))await p.locator('#intro-ton').click();
  await p.waitForFunction(()=>!document.getElementById('intro-music').paused&&document.getElementById('intro-music').currentTime>.1);
  await p.locator('#intro-repeat').click();await p.waitForFunction(()=>!document.getElementById('intro-video').paused&&document.getElementById('intro-video').currentTime>.1);
  await p.locator('#play').waitFor({state:'visible',timeout:15000});assert(await p.locator('#intro-music').evaluate(a=>!a.paused));
  await p.locator('#play').click();assert(await p.locator('#intro-music').evaluate(a=>a.paused));assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),saved);
  await p.locator('.games a[href="prototypen/begleiter-memory/index.html"]').click();await p.locator('#introSkip').click();await p.waitForURL('**/prototypen/begleiter-memory/index.html');
  await p.goBack();await p.waitForURL('**/index.html?menu=1');assert(await p.locator('#game-menu').isVisible());assert(await p.locator('#landing').isHidden());
  assert.deepEqual(errors,[]);await c.close();
  const fallback=await browser.newContext({serviceWorkers:'block'});await fallback.addInitScript(()=>localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',count:6,level:1}]})));
  const f=await fallback.newPage();await f.route('**/deckblatt.mp4',r=>r.abort());await f.route('**/koshi-intro.m4a',r=>r.abort());await f.goto(base+'index.html');await f.locator('#play').waitFor({state:'visible',timeout:15000});await f.locator('#play').click();assert(await f.locator('#game-menu').isVisible());assert.equal(await f.locator('#greeting').innerText(),'Hallo Anna!');await fallback.close();
  console.log('PASS approved cover, production profiles, privacy/management before login, video and continuous Koshi, mute/leave/replay, five screen sizes, offline playback, return to menu and media fallback');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

