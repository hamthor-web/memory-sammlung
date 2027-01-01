const {chromium}=require('playwright'),assert=require('node:assert/strict');
// The properties game is the reference for illustrated setting tiles and main
// action signs. Check all four start pages without changing their game rules.
async function checkSetupButtons(page, href, viewport, base='http://127.0.0.1:8765/') {
  const cases={
    'eigenschaften.html': ['#propertySettings .setting-tiles','.setting-tile','#startGame','#start .mode-picker button','#start'],
    'wortmemory/index.html': ['#wordSettings .setting-tiles','.setting-tile','#startWordMemory','#selection .mode-picker button','#selection'],
    'synonymmemory/index.html': ['#syn-start-options .setting-tiles','.setting-tile','#syn-start','#syn-setup .row.mode button','#synonym-demo'],
    'prototypen/begleiter-memory/index.html': ['#setup .setup-options','.begleiter-tile','#setup #start','#setup .mode-picker button','#setup']
  };
  const [grid,tile,start,mode,scaleTarget]=cases[href];
  await page.goto(base+href);
  await page.locator(start).waitFor();
  await page.locator(grid+' '+tile+':visible').first().waitFor();
  const measure=()=>page.evaluate(({grid,tile,start,mode})=>{
    const rect=e=>e.getBoundingClientRect();
    const visible=e=>e.getClientRects().length>0;
    const g=document.querySelector(grid), action=document.querySelector(start);
    const modes=[...document.querySelectorAll(mode)].filter(visible);
    const tiles=[...g.querySelectorAll(tile)].filter(visible);
    const bounds=rect(action), style=getComputedStyle(action);
    const label=action.querySelector('.banner-label')||action;
    const range=document.createRange();range.selectNodeContents(label);
    const lines=new Set([...range.getClientRects()].filter(r=>r.width>0&&r.height>0).map(r=>Math.round(r.top)));
    return {
      grid:rect(g).width, tiles:tiles.map(e=>({w:rect(e).width,x:rect(e).left})),
      start:{w:bounds.width,h:bounds.height,disabled:action.disabled,opacity:style.opacity,
        content:getComputedStyle(action,'::before').content,borderImage:getComputedStyle(action,'::before').borderImageSource,background:getComputedStyle(action,'::before').backgroundImage,lines:lines.size},
      modes:modes.map(e=>({w:rect(e).width,h:rect(e).height})),
      overflow:document.documentElement.scrollWidth-innerWidth
    };
  },{grid,tile,start,mode});
  await page.locator(start+'.memory-primary').waitFor();
  await page.waitForFunction(()=>[...document.styleSheets].some(s=>s.href?.endsWith('/collection-consistency.css')));
  const normal=await measure();
  if(href.startsWith('wortmemory')||href.startsWith('synonymmemory')){
    const sizing=page.locator('.memory-inline-sizing:not(.memory-round-sizing)');
    assert(await sizing.isVisible(),'same sizing entry on the setup screen');
    await sizing.click();
    const dialog=page.locator(href.startsWith('wortmemory')?'#collectionFontDialog[open]':'#syn-settings[open]');
    await dialog.waitFor();
    await page.screenshot({path:'/tmp/branding/audit-'+href.split('/')[0]+'-'+viewport.width+'-sizing.png'});
    await dialog.getByRole('button',{name:'Fertig',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(()=>!window.history.state?.overlay);
  }

  assert(normal.tiles.length>=2,JSON.stringify({href,viewport,normal}));
  assert(normal.tiles.every(t=>t.w/normal.grid<=.35 && t.w>0),JSON.stringify({href,viewport,normal}));
  assert(normal.start.w<=viewport.width && normal.start.w>0 && normal.start.h>=48 && normal.start.lines<=2 && normal.start.content!=='none' && normal.start.content!=='normal',JSON.stringify({href,viewport,normal}));
  assert(normal.modes.length===2 && Math.abs(normal.modes[0].h-normal.modes[1].h)<=2 && Math.abs(normal.modes[0].w-normal.modes[1].w)<=2,
    JSON.stringify({href,viewport,normal}));
  assert(normal.overflow<=3,JSON.stringify({href,viewport,normal}));
  if(href.startsWith('wortmemory')) {
    assert(!normal.start.disabled);
    assert.equal(await page.locator('#selectedPairs').innerText(),'6 Paare');
    for (const n of [8,10,12,6]) {
      await page.locator('#wordPairsToggle').click();
      await page.locator('.count[data-count="'+n+'"]').click();
      assert.equal(await page.locator('#selectedPairs').innerText(),n+' Paare');
      assert.equal(await page.locator('.count[aria-pressed="true"]').getAttribute('data-count'),String(n));
    }
    assert(await page.locator(start).isEnabled());
  }
  if(href.startsWith('synonymmemory')) {
    assert(normal.start.disabled && normal.start.borderImage.includes('synonymmemory-paper.webp'));
    assert.equal(await page.locator('#syn-selected-pairs').innerText(),'6 Paare');
    await page.locator('[data-mode="1"]').click();
    assert(await page.locator(start).isEnabled());
    for (const n of [8,10,12,6]) {
      await page.locator('#syn-pairs-toggle').click();
      await page.locator('[data-count="'+n+'"]').click();
      assert.equal(await page.locator('#syn-selected-pairs').innerText(),n+' Paare');
      assert.equal(await page.locator('[data-count][aria-pressed="true"]').getAttribute('data-count'),String(n));
    }
    assert(await page.locator(start).isEnabled());
    assert((await measure()).start.borderImage===normal.start.borderImage);
  }
  async function checkSearchExample(){
    assert(await page.locator('#direction + #search-example').isVisible());
    assert.equal(await page.locator('#direction').getAttribute('aria-describedby'),'search-example');
    assert(await page.locator('#search-example').evaluate(e=>{
      const r=e.getBoundingClientRect(),b=e.previousElementSibling.getBoundingClientRect(),t=e.parentElement.getBoundingClientRect();
      return b.bottom<=r.top+1 && r.left>=t.left-1 && r.right<=t.right+1 && r.bottom<=t.bottom+1 &&
        getComputedStyle(e,'::before').content.includes('Beispiel:');
    }));
    assert.match(await page.locator('#search-example').innerText(),/→/);
  }
  if(href.startsWith('prototypen/begleiter-memory/')) {
    for(const variant of ['articles','verbs','mixed']){
      await page.locator('#variant').click();
      await page.locator('#variant-options [data-value="'+variant+'"]').click();
      await page.locator('#direction').click();
      await page.locator('#direction-options [data-value="word"]').click();
      await checkSearchExample();
      const word=await page.locator('#search-example').innerText();
      await page.locator('#direction').click();
      await page.locator('#direction-options [data-value="partner"]').click();
      await checkSearchExample();
      assert.notEqual(await page.locator('#search-example').innerText(),word);
    }
    await page.locator('#direction').click();
    await page.locator('#direction-options [data-value="word"]').click();
  }
  // Capture each expandable setting and the actual two-player form, then
  // restore the screen so established regression checks still apply.
  const settingTriggers=href==='eigenschaften.html'?['#levelToggle','#countToggle','#puzzleToggle']:href==='wortmemory/index.html'?['#wordPairsToggle','#wordTreesToggle']:href==='synonymmemory/index.html'?['#syn-pairs-toggle','#syn-success-toggle']:['#visibility','#variant','#direction','#count','#progress-toggle'];
  for(const trigger of settingTriggers){
    const t=page.locator(trigger);
    if(await t.isVisible()){
      if(await t.getAttribute('aria-expanded')!=='true')await t.click();
      await page.screenshot({path:'/tmp/branding/audit-'+href.split('/')[0]+'-'+viewport.width+'-'+trigger.slice(1)+'.png',fullPage:true});
      if(await t.getAttribute('aria-expanded')==='true')await t.click();
    }
  }
  const help=page.locator('details.play-instructions, #setup details.instructions').first();
  if(await help.isVisible()){await help.locator('summary').click();await page.screenshot({path:'/tmp/branding/audit-'+href.split('/')[0]+'-'+viewport.width+'-instructions.png',fullPage:true});await help.locator('summary').click();}
  await page.locator(mode).last().click();
  const form=page.locator('#duoNames:visible,#playerNames:visible,#syn-names:visible,#setup #names:visible');
  const children=await form.evaluate(e=>[...e.querySelectorAll('label')].map(label=>{
    const input=label.querySelector('input'),r=input.getBoundingClientRect();
    return {text:label.firstChild.textContent.trim(),x:r.x,y:r.y,w:r.width,h:r.height};
  }));
  assert.deepEqual(children.map(c=>c.text),['Erstes Kind','Zweites Kind']);
  assert(Math.abs(children[0].w-children[1].w)<=2 && Math.abs(children[0].h-children[1].h)<=2 && children.every(c=>c.h>=48),JSON.stringify({href,viewport,children}));
  if(viewport.width<=520) assert(children[1].y>=children[0].y+children[0].h,JSON.stringify({href,viewport,children}));
  else assert(Math.abs(children[0].y-children[1].y)<=2,JSON.stringify({href,viewport,children}));
  await page.screenshot({path:'/tmp/branding/audit-'+href.split('/')[0]+'-'+viewport.width+'-two-player.png',fullPage:true});
  await page.locator(mode).first().click();
  const enabled=await measure();
  const prefix='/tmp/branding/setup-'+href.split('/')[0]+'-'+viewport.width+'x'+viewport.height;
  await page.screenshot({path:prefix+'-normal.png',fullPage:true});
  assert(Math.abs(normal.start.w-enabled.start.w)<=2 && Math.abs(normal.start.h-enabled.start.h)<=2,
    JSON.stringify({href,viewport,normal,enabled}));
  // Exercise the same CSS zoom variables set by the four real size controls.
  await page.locator(scaleTarget).evaluate(e=>{
    e.style.setProperty('--menu-size','1.4');
    e.style.setProperty('--read-scale','1.4');
    e.style.setProperty('--button-zoom','1.4');
    e.style.setProperty('--control-zoom','1.4');
    e.style.setProperty('--fontzoom','1.4');
    e.style.setProperty('--type-size','1.4');
    e.style.setProperty('--field-size','1.4');
  });
  if(href.startsWith('prototypen/begleiter-memory/')) await checkSearchExample();
  const large=await measure();
  assert(large.tiles.every(t=>t.w<=large.grid+2 && t.w>0),JSON.stringify({href,viewport,large}));
  assert(large.overflow<=3,JSON.stringify({href,viewport,large}));
  await page.screenshot({path:prefix+'-large.png',fullPage:true});
  console.log('PASS unified setup buttons '+href+' '+viewport.width+'x'+viewport.height);
}



// Exercise the shared cover, menu and dialogs at normal and enlarged
// root text size. No new Aa setting is introduced on the common menu.
async function checkSharedSurfaces(page){
 const dir='/tmp/branding';
 async function typography(selector){
  const result=await page.locator(selector).evaluateAll(async nodes=>{
   await document.fonts.ready;
   const visible=nodes.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
   return {count:visible.length,fonts:visible.map(e=>({label:e.id||e.className||e.tagName,font:getComputedStyle(e).fontFamily})),loaded:document.fonts.check('16px Andika')&&document.fonts.check('700 16px Andika')};
  });
  assert(result.count>0&&result.loaded&&result.fonts.every(e=>e.font.startsWith('Andika')),JSON.stringify({selector,result}));
 }
 async function noHorizontalOverflow(selector){
  const result=await page.locator(selector).evaluate(e=>{
   const r=e.getBoundingClientRect();
   return {left:r.left,right:r.right,width:innerWidth,scroll:e.scrollWidth,client:e.clientWidth};
  });
  assert(result.left>=-1&&result.right<=result.width+1&&result.scroll<=result.client+2,JSON.stringify({selector,result}));
 }
 async function snap(name){await page.screenshot({path:dir+'/shared-'+name+'.png'});}
 for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});
  for(const zoom of [1,1.5]){
   await page.evaluate(zoom=>{document.documentElement.style.fontSize=16*zoom+'px';window.scrollTo(0,0);},zoom);
   const name=width+'x'+height+'-'+zoom;
   await typography('#game-menu h1,#game-menu h2,#game-menu p,#game-menu header strong,#game-menu header button,#game-menu .banner-label,#collectionProfile');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&scrollY<=1));
   assert(await page.locator('#collectionProfile').isHidden(),'Duplicate active profile row is hidden in the menu');
   if(height<=500)assert(await page.locator('.games').evaluate(e=>e.getBoundingClientRect().top<innerHeight-60),'At least the first game is visible on the shallow landscape screen');
   await snap(name+'-menu');
   await page.locator('#changeProfile').click();
   await typography('#login h2,#login p,#login label,#login button,#login input');
   await noHorizontalOverflow('#login');
   assert(await page.locator('#login').evaluate(e=>e.scrollTop<=1),'The profile chooser opens at its beginning');
   await snap(name+'-login');
   await page.locator('#closeLogin').click();
   await page.locator('#manageApp').click();
   await typography('#appManagement h2,#appManagement h3,#appManagement button,#appManagement label,#appManagement select,#appManagement p,#appManagement a');
   await noHorizontalOverflow('#appManagement');
   assert.equal(await page.locator('#deleteProfileSelect option').first().textContent(),'Kein Profil gewählt');
   assert(await page.locator('#appManagement').evaluate(e=>e.scrollTop<=1),'Management opens at its beginning');
   await snap(name+'-management');
   await page.locator('#appManagement').getByRole('button',{name:'Schließen',exact:true}).click();
   await page.locator('#appInfoButton').click();
   await typography('#appInfo h2,#appInfo p,#appInfo a,#appInfo button,#appInfo summary');
   await noHorizontalOverflow('#appInfo');
   await snap(name+'-info');
   await page.locator('#appInfoClose').click();
   await page.locator('#back-cover').click();
   await page.locator('#play').waitFor({state:'visible'});
   await typography('#landing h1,#landing button,#landing .status');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   for(const selector of ['#play','#coverInfo','#intro-ton','#coverUpdate']){
    const r=await page.locator(selector).boundingBox();
    assert(r&&r.width>=40&&r.height>=40&&r.x>=-1&&r.x+r.width<=width+1,selector+' '+name);
   }
   await page.evaluate(()=>window.scrollTo(0,0));
   await snap(name+'-cover');
   await page.locator('#eltern-button').click();
   await typography('#eltern-informationen h2,#eltern-informationen p,#eltern-informationen button');
   await noHorizontalOverflow('#eltern-informationen');
   await page.locator('#close-why').click();
   await page.locator('#play').click();
   assert(await page.locator('#game-menu').isVisible());
   assert(await page.evaluate(()=>scrollY<=1),'The game menu must open at its beginning '+name);
   console.log('PASS common menu, cover, profile chooser, management, information, local Andika and navigation: '+name);
  }
 }
 await page.evaluate(()=>document.documentElement.style.fontSize='');
}

(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});const ctx=await browser.newContext({serviceWorkers:'block'});await ctx.addInitScript(()=>localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'qa',name:'Heike',level:1,count:6}],activeId:'qa'})));require('node:fs').mkdirSync('/tmp/branding',{recursive:true});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8765/index.html?menu=1');assert(await page.evaluate(()=>scrollY<=1),'Menu starts at the top');for(const [width,height]of [[360,800],[393,780],[780,393],[768,1024],[1024,768]]){await page.setViewportSize({width,height});for(const scale of [1,1.5]){await page.evaluate(scale=>document.documentElement.style.fontSize=16*scale+'px',scale);assert.equal(await page.locator('header > strong').innerText(),'Lesespiele: Paare finden');assert.equal(await page.locator('.app-tagline').innerText(),'Wörter verstehen · Bilder finden · Zusammenhänge entdecken');assert.equal(await page.locator('.game').count(),4);assert.deepEqual(await page.locator('.game a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html','prototypen/begleiter-memory/index.html']);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:`/tmp/branding/name-${width}x${height}-${scale}.png`});}console.log('PASS '+width+'x'+height+' normal and enlarged type, name, subtitle, four games, no horizontal clipping');}await checkSharedSurfaces(page);await page.locator('#appInfoButton').click();assert((await page.locator('#appInfo').innerText()).includes('Lesespiele: Paare finden · Heike Amthor'));await page.locator('#appInfoClose').click();for(const [width,height] of [[390,844],[844,390]]){await page.setViewportSize({width,height});for(const href of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html','prototypen/begleiter-memory/index.html'])await checkSetupButtons(page,href,{width,height});}assert.deepEqual(errors,[]);await browser.close()})().catch(e=>{console.error(e);process.exit(1)});

