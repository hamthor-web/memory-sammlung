const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const entries=['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html'];
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]}));});
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));await page.route('**/synonymmemory/app.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(path.join(__dirname,'../synonymmemory/app.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.__navDeck=()=>deck;})();')}));
 async function equalNavigation(selector){
  await page.waitForFunction(()=>[...document.styleSheets].some(s=>s.href?.endsWith('/collection-consistency.css')));
  const items=page.locator(selector+' > :is(a,button):visible');
  const metrics=await items.evaluateAll(es=>es.slice(0,2).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,font:s.fontFamily,size:s.fontSize};}));
  assert.equal(metrics.length,2,JSON.stringify(metrics));
  const [a,b]=metrics;
  assert(a.x<b.x&&Math.abs(a.y-b.y)<=1&&Math.abs(a.w-b.w)<=1&&Math.abs(a.h-b.h)<=1&&a.font===b.font&&a.size===b.size,JSON.stringify({selector,metrics}));
 }
 async function nav(view,open=false){await page.waitForFunction(({view,open})=>window.history.state?.collectionNavV2&&window.history.state.view===view&&window.history.state.overlay===open,{view,open});}
 for (const viewport of [
  {width: 390, height: 844}, {width: 844, height: 390},
  {width: 768, height: 1024}, {width: 1024, height: 768},
  {width: 820, height: 1180}, {width: 1180, height: 820},
 ]) {
  await page.setViewportSize(viewport);
  await page.goto(base + 'index.html?menu=1');
  assert.deepEqual(await page.locator('.game h2').allTextContents(), [
   'Eigenschaften merken und finden', 'Ein Wort, zwei Bilder',
   'Zwei Wörter, eine Sache', 'Wörter und ihre Begleiter',
  ]);
  assert.deepEqual((await page.locator('.games .game a').allTextContents()).map(text => text.trim()),
   ['Spielen', 'Spielen', 'Spielen', 'Spielen']);
  const newTileImage = page.locator('.game-begleiter img');
  assert.equal(await newTileImage.getAttribute('src'), 'assets/menu/begleiter-memory.png');
  assert(await newTileImage.evaluate(img => img.complete && img.naturalWidth > 0));
  const tiles = await page.locator('.games .game').evaluateAll(cards => cards.map(card => {
   const {x, y, width, height} = card.getBoundingClientRect();
   const link = card.querySelector('a');
   const button = link.getBoundingClientRect();
   const label = link.querySelector('.banner-label');
   const text = label.getBoundingClientRect();
   const {fontFamily, fontSize, fontWeight, lineHeight, color, textAlign} = getComputedStyle(label);
   return {
    x, y, width, height, buttonWidth: button.width, buttonHeight: button.height,
    labelOffsetX: text.x + text.width / 2 - (button.x + button.width / 2),
    labelOffsetY: text.y + text.height / 2 - (button.y + button.height / 2),
    labelStyle: {fontFamily, fontSize, fontWeight, lineHeight, color, textAlign},
   };
  }));
  const [first, second] = tiles;
  if (viewport.width === 390 || viewport.height === 390) {
   assert(second.y > first.y && second.x === first.x);
  } else {
   assert.equal(first.y, second.y);
  }
  for (const tile of tiles) {
   assert.equal(tile.width, first.width);
   assert.equal(tile.height, first.height);
   assert.equal(tile.buttonWidth, first.buttonWidth);
   assert.equal(tile.buttonHeight, first.buttonHeight);
   assert.deepEqual(tile.labelStyle, first.labelStyle);
   assert(Math.abs(tile.labelOffsetX) < 0.1, 'button text must be centered horizontally');
   assert(Math.abs(tile.labelOffsetY) < 0.1, 'button text must be centered vertically');
  }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
 }
 await page.setViewportSize({width:390,height:844});await page.locator('#manageApp').click();assert(await page.locator('#appManagement').evaluate(e=>e.open));assert(await page.locator('#update').isVisible());await page.locator('#appManagement').getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#changeProfile').click();assert.equal(await page.locator('#update').isVisible(),false);await page.locator('#closeLogin').click();console.log('PASS phone/tablet menu, common names and separate app management');
 for(const entry of entries){await page.goto(base+entry);await nav('settings');assert(await page.locator('#collectionProfile').evaluate(el=>el.getBoundingClientRect().height<=90),'profile and text sizing should fit a compact header');assert(await page.locator('#collectionGameNav a').isVisible());assert.equal(await page.locator('#collectionGameNav .collection-settings').isVisible(),false);await page.locator('#collectionFont').click();
  if(entry==='eigenschaften.html'){const panel=page.locator('#start .property-size');assert(await panel.evaluate(el=>el.open));await nav('settings');await panel.locator('summary').click();}
  else{await nav('settings',true);await page.goBack();await nav('settings');}
  assert.equal(await page.locator('dialog[open]').count(),0);
  if(entry==='eigenschaften.html'){await page.locator('#startGame').click();await nav('round');await page.locator('#cards .card').first().click();}
  if(entry.startsWith('wortmemory')){await page.locator('#wordPairsToggle').click();await page.locator('.count[data-count="6"]').click();await page.locator('#startWordMemory').click();await nav('round');const ids=await page.locator('#grid .card').evaluateAll(es=>es.map(e=>e.dataset.pair));await page.locator('#grid .card').nth(0).click();await page.locator('#grid .card').nth(ids.findIndex(id=>id!==ids[0])).click();}
  if(entry.startsWith('synonymmemory')){await page.locator('[data-mode="1"]').click();await page.locator('#syn-pairs-toggle').click();await page.locator('[data-count="6"]').click();await page.locator('#syn-start').click();await nav('round');await page.locator('#syn-board button').first().click();assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false);const secondIndex=await page.evaluate(()=>__navDeck().findIndex(card=>card.id!==__navDeck()[0].id));await page.locator('#syn-board button').nth(secondIndex).click();}
  await nav('round',true);await page.goBack();await nav('round');await equalNavigation('#collectionGameNav');assert(await page.locator('#collectionGameNav').getByRole('button',{name:'Wie spielen?',exact:true}).isVisible());if(entry.startsWith('synonymmemory')||entry.startsWith('wortmemory')){assert(await page.locator('#collectionContinueReading').isVisible());await page.locator('#collectionContinueReading').click();await nav('round',true);await page.goBack();await nav('round');}
  await page.goBack();await nav('settings');const game=entry==='eigenschaften.html'?'eigenschaften':entry.startsWith('wortmemory')?'wortmemory':'synonymmemory';assert(await page.evaluate(game=>CollectionSession.progress.loadRound('anna',game)!==null,game));await page.goBack();await page.waitForURL(url=>url.pathname.endsWith('/index.html')&&url.searchParams.get('menu')==='1');console.log('PASS overlay -> settings -> collection, saved round: '+entry);
 }
 // A required handover cannot be bypassed with Back or Escape.
 await page.goto(base+'synonymmemory/index.html');await page.locator('#collectionDialog').getByRole('button',{name:'Neue Runde',exact:true}).click();await nav('settings');await page.locator('[data-mode="2"]').click();await page.locator('#syn-pairs-toggle').click();await page.locator('[data-count="6"]').click();await page.locator('#syn-start').click();await nav('round');
 const mismatchIndex=await page.evaluate(()=>__navDeck().findIndex(card=>card.id!==__navDeck()[0].id));await page.locator('#syn-board button').nth(0).click();assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false,'No intermediate dialog after first card');await page.locator('#syn-board button').nth(mismatchIndex).click();await page.locator('#syn-no').click();
 await page.locator('#syn-next').click();await nav('round',true);await page.goBack();await page.waitForTimeout(150);assert.equal(await page.locator('#collectionDialog').isVisible(),true);await page.keyboard.press('Escape');assert.equal(await page.locator('#collectionDialog').isVisible(),true);await page.locator('#collectionDialog').getByRole('button',{name:'Ich bin bereit',exact:true}).click();await nav('round');await page.locator('#collectionGameNav').getByRole('button',{name:'Wie spielen?',exact:true}).click();await nav('settings');await page.locator('#collectionGameNav a').click();await page.waitForURL(url=>url.pathname.endsWith('/index.html'));assert.deepEqual(errors,[]);console.log('PASS handover protection and explicit settings/home routes');
 await page.goto(base+'wortmemory/test-zweispieler-2026-11-06.html');await page.waitForURL(url=>url.pathname.endsWith('/wortmemory/index.html'));assert(await page.locator('#collectionGameNav').isVisible());assert.deepEqual(errors,[]);console.log('PASS legacy word entry opens the same maintained game');
 await page.goto(base+'prototypen/begleiter-memory/index.html');
 await page.locator('#setup #start').click();
 await page.locator('.begleiter-navigation #back').waitFor();
 await equalNavigation('.begleiter-navigation');
 console.log('PASS equal dimensions and aligned navigation for all four memories');
 await context.close();
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exitCode=1;});

