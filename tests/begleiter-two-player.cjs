const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
const output = '/tmp/begleiter-layout';
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
 try {
  const context = await browser.newContext({viewport:{width:360,height:780}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {let seed=246813579;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);});
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  if(await page.locator('#login').evaluate(e=>e.open)){
   await page.locator('#name').fill('Fairness-Test');
   await page.locator('#newProfile button').click();
  }
  await page.goto(base+'prototypen/begleiter-memory/index.html');
  await page.waitForFunction(()=>document.body.classList.contains('begleiter-layout'));
  const $ = id => page.locator('#'+id);
  const clickMode = n => page.locator('[data-mode="'+n+'"]').click();
  const chooseOpen = async () => {await $('visibility').click();await page.locator('#visibility-options [data-value="open"]').click();};
  const cards = state => page.locator('#board .card[data-state="'+state+'"]');
  await chooseOpen();
  assert(await $('count').isHidden());
  await clickMode(2);
  assert(await $('visibility').isDisabled());
  assert.equal(await $('visibility').textContent(),'Karten verdeckt spielen');
  assert(await $('count').isVisible());
  assert(await page.locator('#visibility-options [data-value="open"]').isDisabled());
  await clickMode(1); assert(await $('visibility').isEnabled());
  await chooseOpen(); assert(await $('count').isHidden());
  await clickMode(2); assert(await $('count').isVisible());
  await $('first-name').fill('Anna'); await $('second-name').fill('Ben');
  fs.mkdirSync(output,{recursive:true});
  for(const [width,height,size] of [[360,780,1],[915,412,1.5],[1024,768,2]]){
   await page.setViewportSize({width,height});
   await page.evaluate(size=>document.querySelector('#setup').style.setProperty('--type-size',size),size);
   assert(await $('visibility').isVisible());assert(await $('visibility').isDisabled());
   assert.equal(await $('visibility').evaluate(el=>getComputedStyle(el,'::after').content),'none');
   await page.screenshot({path:output+'/two-player-'+width+'-Aa'+size*100+'.png',fullPage:true});
  }
  await page.evaluate(()=>document.querySelector('#setup').style.setProperty('--type-size',1));
  await context.setOffline(true);
  // All variants, directions and field sizes. The defensive start guard
  // must also correct a legacy or programmatically assigned open setting.
  for(const count of [4,6,8])for(const variant of ['articles','verbs','mixed'])for(const direction of ['word','partner']){
   await page.evaluate(({count,variant,direction})=>{
    Object.assign(setup,{mode:2,visibility:'open',count,variant,direction});
    startRound();
   },{count,variant,direction});
   assert.equal(await page.evaluate(()=>game.visibility),'memory');
   assert.equal(await cards('open').count(),count);
   assert(await $('ready').isVisible());
   await $('ready').click();
   assert.equal(await cards('covered').count(),count);
   assert.equal(await cards('open').count(),0);
   let wrong = await page.evaluate(()=>game.cards.findIndex(c=>!matches(game.query,c,game.direction)));
   if(wrong>=0){
    await page.locator('#board [data-index="'+wrong+'"]').click();
    await page.waitForFunction(()=>game.phase==='handover');
    assert.equal(await page.evaluate(()=>game.player),1);
    assert.equal(await cards('covered').count(),count);
    await $('take-turn').click();
   }
   const before=await page.evaluate(()=>({player:game.player,points:[...game.points],answer:game.cards.findIndex(c=>matches(game.query,c,game.direction))}));
   await page.locator('#board [data-index="'+before.answer+'"]').click();
   await $('next').click();
   assert.equal(await page.evaluate(()=>game.player),before.player);
   assert.equal(await page.evaluate(()=>game.points[game.player]),before.points[before.player]+1);
   assert.equal(await cards('done').count(),1);
   assert.equal(await cards('covered').count(),count-1);
   await $('back').click();
  }
  // Existing open round. Create the exact historical checkpoint shape from
  // a valid partially played round, and preserve ALL state except visibility.
  await page.evaluate(()=>{Object.assign(setup,{mode:2,visibility:'memory',count:4,variant:'articles',direction:'word'});startRound();document.querySelector('#ready').click();chooseCard(game.cards.findIndex(c=>matches(game.query,c,game.direction)));document.querySelector('#next').click();});
  await $('back').click();
  const legacy=await page.evaluate(()=>{
   const state=checkpoint();
   state.round.visibility='open';
   state.completed={maschine:['already-earned']};
   state.units={maschine:6};
   state.picture='maschine';
   state.selectedCount=8;
   CollectionSession.save(gameKey,state);
   CollectionSession.flush();
   return checkpoint();
  });
  const expected=structuredClone(legacy);expected.round.visibility='memory';
  await page.reload();
  assert.deepEqual(await page.evaluate(()=>checkpoint()),legacy);
  await $('resume').click();
  assert.deepEqual(await page.evaluate(()=>checkpoint()),expected);
  assert.deepEqual(await page.evaluate(()=>game),expected.round);
  assert.equal(await cards('open').count(),0);
  assert.equal(await cards('covered').count(),3);
  await $('back').click();await page.reload();await $('resume').click();
  assert.deepEqual(await page.evaluate(()=>checkpoint()),expected);
  assert.equal(await cards('covered').count(),3);
  await $('back').click();
  await clickMode(1);await chooseOpen();
  await $('start').click();await $('replace-round').click();
  assert.equal(await page.evaluate(()=>game.visibility),'open');
  assert.equal(await cards('open').count(),4);assert(await $('ready').isHidden());
  assert.deepEqual(await page.evaluate(()=>checkpoint().completed),legacy.completed);
  assert.deepEqual(await errors,[]);
  console.log('PASS two-player option lock, 18 variant/direction/size combinations offline, turns, old round migration and preserved reward, solo open, phone/tablet/large Aa');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
