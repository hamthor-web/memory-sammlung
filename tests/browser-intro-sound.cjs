const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const entries=[
 ['eigenschaften.html','koshi-intro.m4a'],
 ['wortmemory/index.html','koshi-intro-kurz.m4a'],
 ['synonymmemory/index.html','koshi-intro.m4a'],
 ['prototypen/begleiter-memory/index.html','koshi-intro.m4a']
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'test',profiles:[{id:'test',name:'Testkind',level:1,count:6}]}));});
  const page=await context.newPage();
  const menu=base+'index.html?menu=1';
  await page.goto(menu);
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  for(const offline of [false,true]){
   await context.setOffline(offline);
   for(const [href,clip] of entries){
    await page.goto(menu);
    await page.evaluate(()=>{
     const sound=document.querySelector('#introSound'),pause=sound.pause.bind(sound);
     sessionStorage.removeItem('intro-sound-stopped');
     sound.pause=()=>{sessionStorage.setItem('intro-sound-stopped','yes');pause();};
    });
    await page.locator('.games a[href="'+href+'"]').click();
    await page.waitForFunction(clip=>{
     const a=document.querySelector('#introSound'),v=document.querySelector('#introVideo');
     return a.currentSrc.endsWith('/'+clip)&&!a.paused&&!a.muted&&a.volume>0&&a.currentTime>.1&&!v.paused;
    },clip,{timeout:10000});
    // Short word intro runs to completion; other intros prove skip stops audio.
    if(!href.startsWith('wortmemory/'))await page.locator('#introSkip').click();
    await page.waitForURL(url=>url.pathname.endsWith('/'+href),{timeout:20000});
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('intro-sound-stopped')),'yes');
    await page.goBack({waitUntil:'domcontentloaded'});
    await page.waitForURL(menu);
    assert(await page.locator('#introSound').evaluate(a=>a.paused));
    assert(!await page.locator('#introOverlay').isVisible());
    console.log('PASS Koshi',offline?'offline':'online',href);
   }
  }
  await context.close();
  const blocked=await browser.newContext({serviceWorkers:'block'});
  await blocked.addInitScript(()=>localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'test',profiles:[{id:'test',name:'Testkind',level:1,count:6}]})));
  const p=await blocked.newPage();
  await p.route('**/koshi-intro-kurz.m4a',route=>route.abort());
  await p.goto(menu);
  await p.locator('.games a[href="wortmemory/index.html"]').click();
  await p.waitForURL('**/wortmemory/index.html',{timeout:15000});
  console.log('PASS unavailable Koshi does not block game');
  await blocked.close();
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
