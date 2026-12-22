const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'index.html?menu=1');
 await page.waitForFunction(()=>document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
 await ctx.setOffline(true);
 await page.goto(base+'synonymmemory/wonder-clearing.html?count=10');
 await page.waitForFunction(()=>loaded);
 await page.evaluate(()=>document.fonts.ready);
 assert(await page.evaluate(()=>document.fonts.check('20px Andika')&&getComputedStyle(document.body).fontFamily.startsWith('Andika')));
 assert(await page.evaluate(()=>imgs.every(im=>im.naturalWidth)&&Object.values(sheets).every(im=>im.naturalWidth)&&flirrSheets.every(im=>im.naturalWidth)));
 for(let i=0;i<10;i++){
  const target=page.locator('.creature').nth(i);
  await target.scrollIntoViewIfNeeded();
  const tap=async()=>{const b=await target.boundingBox();await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)};
  await tap();
  await page.waitForFunction(i=>active?.i===i&&playingMusic===creatureMusic[i]&&playingMusic.currentTime>.05,i,{timeout:5000});
  assert.equal(await page.evaluate(()=>creatureMusic.filter(a=>!a.paused).length),1);
  // Complete the greeting, then replay without unlocking or changing collection count.
  await page.evaluate(()=>{active.start=performance.now()-defs[active.i][3]-10});
  await page.waitForFunction(()=>active===null&&playingMusic===null);
  await tap();await page.waitForFunction(i=>active?.i===i&&playingMusic?.currentTime>.05,i);
  await page.evaluate(()=>stop());
 }
 await page.locator('#audio').uncheck();
 await page.locator('.creature').first().tap();
 assert.equal(await page.evaluate(()=>playingMusic),null);
 assert.equal(await page.locator('#count').innerText(),'10 von 10');
 await page.screenshot({path:'/tmp/wonder-offline.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS first-ever offline clearing: all 10 tracks really playing and replaying, no overlap, artwork, offline Andika, mute, unchanged count');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
