const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const entries=['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html'];
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
try{
for(const viewport of [{width:390,height:844},{width:844,height:390},{width:768,height:1024},{width:1024,height:768}]){
  let context=await browser.newContext({viewport,hasTouch:true,isMobile:viewport.width===390});
  let page=await context.newPage();
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',{timeout:120000});
  if(await page.locator('#login').evaluate(e=>e.open)){
    await page.locator('#name').fill('Testkind');
    await page.locator('#newProfile button').click();
  }
  // The new reverse is installed with the rest of the game and is usable
  // on an offline first visit; all Begleiter choices retain their behavior.
  await context.setOffline(true);
  await page.goto(base+'prototypen/begleiter-memory/index.html');
  await page.locator('.begleiter-navigation').waitFor();
  assert.equal(await page.locator('.begleiter-tile:visible').count(),5);
  assert(await page.locator('.collection-font-button').isVisible());
  assert.equal(await page.locator('.begleiter-tile-art').first().evaluate(e=>getComputedStyle(e).backgroundImage.startsWith('url(')),true);
  assert.equal(await page.locator('.begleiter-figures').first().evaluate(e=>getComputedStyle(e).backgroundImage.startsWith('url(')),true);
  await page.locator('#variant').click();
  assert(await page.locator('#variant-options').isVisible());
  await page.locator('#variant-options [data-value="articles"]').click();
  await page.locator('#progress-toggle').click();
  assert(await page.locator('#progress-options').isVisible());
  await page.locator('#progress-toggle').click();
  assert.equal(await page.locator('#progress-options').isVisible(),false);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
  assert(await page.evaluate(async()=>{const r=await fetch('../../assets/backs/begleiter-rueckseite.webp');return r.ok&&r.headers.get('content-type').includes('image');}));
  await page.locator('#start').click();
  await page.locator('#ready').click();
  assert(await page.locator('.card[data-state="covered"]').first().evaluate(e=>getComputedStyle(e).backgroundImage.includes('begleiter-rueckseite.webp')));
  await context.setOffline(false);
  await page.goto(base+'index.html?menu=1');
  // Management stays available without putting installation actions inside the name chooser.
  await page.goto(base+'index.html');
  await page.evaluate(()=>localStorage.removeItem('fuehlmemory-profiles-v1'));
  await page.reload();
  assert.equal(await page.locator('#login').evaluate(el=>el.open),true);
  assert.equal(await page.locator('#update').isVisible(),false);
  await page.locator('#manageAppFromLogin').click();
  assert.equal(await page.locator('#update').isVisible(),true);
  assert.equal(await page.locator('#install').isVisible(),true);
  assert.equal(await page.locator('#profiles button').count(),0);
  await page.locator('#update').click();
  await page.waitForFunction(()=>document.getElementById('updateStatus').textContent==='Du verwendest die aktuelle Version.');
  await page.locator('#appManagement').getByRole('button',{name:'Schließen',exact:true}).click();
  await context.close();
  context=await browser.newContext({viewport,hasTouch:true,isMobile:viewport.width===390,serviceWorkers:'block'});
  await context.addInitScript(()=>localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'test',profiles:[{id:'test',name:'Testkind',level:1,count:6}]})));
  page=await context.newPage();
  await page.goto(base+'index.html?menu=1');
  assert.equal(await page.locator('.games .game').count(),4);
  const dims=await page.locator('.games .game > .play').evaluateAll(els=>els.map(el=>({
   x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,height:el.getBoundingClientRect().height,bottom:el.getBoundingClientRect().bottom,
   label:el.textContent.trim()
  })));
  assert(dims.every(button=>button.label==='Spielen'),JSON.stringify(dims));
  if(viewport.width<=600||viewport.height<=500){assert(dims[1].y>dims[0].y&&dims[1].x===dims[0].x,JSON.stringify(dims));}
  else{assert(Math.abs(dims[0].bottom-dims[1].bottom)<=6,JSON.stringify({viewport,buttons:dims}));}
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
  assert(overflow<=3,'Menu horizontal overflow '+overflow+' '+JSON.stringify(viewport));
  for(const href of entries){
    // Test the full common intro -> game -> Android/browser back route.
    await page.goto(base+'index.html?menu=1');
    const link=page.locator('.games a[href="'+href+'"]');
    await link.click();
    await page.locator('#introOverlay:not([hidden])').waitFor({timeout:8000});
    await page.locator('#introSkip').click();
    await page.waitForURL(url=>url.pathname.endsWith('/'+href),{timeout:10000});
    await page.goBack({waitUntil:'domcontentloaded'});
    await page.waitForURL(url=>url.pathname.endsWith('/index.html')&&url.searchParams.get('menu')==='1',{timeout:10000});
    // Back-forward cache must never resurrect the animation over the main menu.
    assert.equal(await page.locator('#introOverlay').isVisible(),false,
      'Stale intro overlay after browser back: '+href);
    assert.equal(await page.locator('.games .game').count(),4);

  }
  const target='https://hamthor-web.github.io/Verruecktes_lesen_und_finden/';
  await page.route(target, route=>route.fulfill({body:'Verrückt gesucht!'}));
  await page.goto(base+'verrueckt-gesucht/index.html');
  await page.waitForURL(target);
  console.log('PASS viewport '+viewport.width+'x'+viewport.height+': 3 games, menu alignment, intro transitions, back gestures and moved game link.');
  await context.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
