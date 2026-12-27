const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || '/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const context = await browser.newContext({viewport:{width:360,height:780}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base);
  await page.locator('#name').fill('Offene Karten Test');
  await page.locator('#newProfile button').click();
  await page.waitForFunction(() => document.querySelector('#offline').textContent.includes('Offline bereit'),null,{timeout:120000});
  await context.setOffline(true);
  await page.locator('.begleiter-link').click();
  await page.locator('#introSkip').click();
  await page.waitForURL('**/prototypen/begleiter-memory/index.html');
  for (const picture of ['maschine','orchester']) for (const variant of ['articles','verbs','mixed']) for (const direction of ['word','partner']) {
   await page.evaluate(({picture,variant,direction})=>{Object.assign(setup,{visibility:'open',count:8,variant,direction});selectPicture(picture);renderSetup();},{picture,variant,direction});
   assert(await page.locator('#count').isHidden());
   await page.locator('#visibility').click();
   await page.locator('[data-value="open"]').click();
   await page.locator('#start').click();
   assert.equal(await page.locator('.card').count(),4);
   assert(await page.locator('#ready').isHidden());
   await page.setViewportSize(picture === 'maschine' ? {width:360,height:780} : {width:915,height:412});
   if (picture === 'orchester') await page.evaluate(()=>document.querySelector('#game').style.setProperty('--type-size','1.5'));
   const positions = () => page.locator('.card').evaluateAll(cards=>cards.map(c=>{const r=c.getBoundingClientRect();return [r.x+scrollX,r.y+scrollY,r.width,r.height]}));
   const initial = await positions();
   const stage = await page.evaluate(()=>progressStage(game.picture));
   const wrong = await page.evaluate(()=>game.cards.findIndex(c=>!matches(game.query,c,game.direction)));
   let assisted = 0;
   if(wrong>=0){
    await page.locator('[data-index="'+wrong+'"]').click();
    await page.reload();await page.locator('#resume').click();
    if (picture === 'orchester') await page.evaluate(()=>document.querySelector('#game').style.setProperty('--type-size','1.5'));
    assert.equal(await page.evaluate(()=>game.misses),1);
    await page.locator('[data-index="'+wrong+'"]').click();
    await page.locator('[data-index="'+wrong+'"]').click();
    assert.equal(await page.evaluate(()=>game.phase),'solution');
    await page.reload();await page.locator('#resume').click();
    if (picture === 'orchester') await page.evaluate(()=>document.querySelector('#game').style.setProperty('--type-size','1.5'));
    assert.equal(await page.evaluate(()=>game.phase),'solution');
    assert.equal(await page.evaluate(()=>roundUnits(game)),0);
    if (picture === 'maschine' && variant === 'articles' && direction === 'word') {
     const saved = await page.evaluate(()=>checkpoint());
     const menu = await context.newPage();
     await menu.goto(base+'index.html?menu=1');
     const backup = await menu.evaluate(()=>MemoryBackup.create(localStorage));
     const restoredContext = await browser.newContext();
     const restored = await restoredContext.newPage();
     await restored.goto(base);
     const state = await restored.evaluate(async text=>{
      const doc=await MemoryBackup.parse(text);
      MemoryBackup.apply(localStorage,await MemoryBackup.prepare(localStorage,doc));
      const id=MemoryProfiles.createStore(localStorage).active().id;
      return MemoryProgress.createStore(localStorage).loadRound(id,'begleiter-memory');
     },backup);
     assert.deepEqual(state,saved);
     await restoredContext.close();await menu.close();
     console.log('PASS open shown solution backup roundtrip');
    }
    await page.locator('#next').click();assisted=1;
   }
   while(await page.evaluate(()=>game.phase!=='finish')) {
    assert.equal(await page.locator('[data-state="covered"]').count(),0);
    assert.deepEqual(await positions(),initial);
    const right = await page.evaluate(()=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));
    assert(right>=0);
    assert.equal(await page.evaluate(()=>progressStage(game.picture)),stage);
    await page.locator('[data-index="'+right+'"]').click();
    await page.waitForFunction(()=>game.phase!=='hit');
   }
   assert.equal(await page.evaluate(()=>game.points[0]),4-assisted);
   assert.equal(await page.evaluate(()=>progressStage(game.picture)),stage+1);
   console.log('PASS open offline',picture,variant,direction,'assisted',assisted);
   await page.locator('#back').click();
  }
  assert.deepEqual(errors,[]);
  await browser.close();
 } finally { if(browser.isConnected()) await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
