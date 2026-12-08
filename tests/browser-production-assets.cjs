const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.addInitScript(()=>localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]})));const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'wortmemory/test-zweispieler-2026-11-06.html');await p.waitForURL(url=>url.pathname.endsWith('/wortmemory/index.html'));await p.locator('#wordPairsToggle').click();await p.locator('.count[data-count="6"]').click();await p.locator('#startWordMemory').click();assert.equal(await p.locator('#grid .card').count(),12);await p.locator('#grid .card').first().click();await p.waitForFunction(()=>[...document.querySelectorAll('#grid .card.flipped img')].every(im=>im.complete&&im.naturalWidth>0));assert.deepEqual(errors,[]);
 console.log('PASS old word URL opens the canonical game');await c.close();
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
