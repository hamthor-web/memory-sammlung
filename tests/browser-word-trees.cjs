/* Run against an authorized local preview: TEST_BASE=http://127.0.0.1:8765/ */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
fs.mkdirSync('/tmp/word-trees',{recursive:true});
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:393,height:780},serviceWorkers:'block',reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}],activeId:'anna'}));});
 await context.addInitScript(()=>{window.rewardAudioStarts=0;window.rewardAudioStops=0;const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(...args){window.rewardAudioStarts++;return start.apply(this,args);};AudioBufferSourceNode.prototype.stop=function(...args){window.rewardAudioStops++;return stop.apply(this,args);};});
 await context.addInitScript(()=>{window.previewRuns=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){if(this instanceof HTMLAudioElement&&this.src.includes('/assets/intro/koshi-intro.m4a')&&this.id!=='introSound'){const audio=this,run={gesture:navigator.userActivation.isActive,played:false,progress:false,audio};window.previewRuns.push(run);const playing=()=>{run.played=!audio.muted&&audio.volume>0;};const progress=()=>{if(run.played&&audio.currentTime>.05){run.progress=true;audio.removeEventListener('timeupdate',progress);}};audio.addEventListener('playing',playing,{once:true});audio.addEventListener('timeupdate',progress);}return play.apply(this,args);};});
 await page.goto(base+'wortmemory/index.html');assert.equal(await page.locator('#treeResume').isDisabled(),true);
 const pairsToggle=page.locator('#wordPairsToggle'),treesToggle=page.locator('#wordTreesToggle');
 assert.equal(await page.locator('#selectedPairs').innerText(),'6 Paare');
 assert.equal(await page.locator('#selectedTree').innerText(),'Zufall beim Start');
 for(const [width,height] of [[393,780],[780,393],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});
  assert.equal(await page.locator('.setting-panel:visible').count(),0);
  assert(await page.locator('.setting-tile img').evaluateAll(imgs=>imgs.length===2&&imgs.every(img=>img.complete&&img.naturalWidth===1000)));
  const pairsBox=await pairsToggle.boundingBox(),treesBox=await treesToggle.boundingBox();
  assert.equal(pairsBox.y,treesBox.y,'Both image buttons appear side by side');
  assert.equal(pairsBox.width,treesBox.width);
  await pairsToggle.click();
  assert.equal(await page.locator('#wordPairsSetup button:visible').count(),4);
  await treesToggle.click();
  assert.equal(await pairsToggle.getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#treeChoice .setting-options button:visible').count(),4);
  await page.keyboard.press('Escape');
  assert.equal(await treesToggle.getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('.setting-panel:visible').count(),0);
  await page.locator('#collectionFont').click();
  await page.locator('#uiZoomIn').click();
  await page.locator('#collectionFontDialog').getByRole('button',{name:'Fertig'}).click();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert((await pairsToggle.boundingBox()).width>=pairsBox.width);
  await page.locator('#collectionFont').click();
  await page.locator('#uiZoomReset').click();
  await page.locator('#collectionFontDialog').getByRole('button',{name:'Fertig'}).click();
 }
 await page.setViewportSize({width:393,height:780});
 await page.locator('#wordTreesToggle').click();await page.locator('#treeChoose').click();assert.equal(await page.locator('#treeChoicesTitle').innerText(),'Welchen Baum möchtest du wählen?');assert.equal(await page.locator('#treeChoose').getAttribute('aria-expanded'),'true');assert.equal(await page.locator('#treeGallery').getAttribute('aria-expanded'),'false');await page.locator('#treeChoices button').filter({hasText:'Mondlichtbaum'}).click();assert.equal(await page.locator('#selectedTree').innerText(),'Mondlichtbaum');await page.locator('#wordPairsToggle').click();await page.locator('[data-count="6"]').click();assert.equal(await page.locator('#selectedPairs').textContent(),'6 Paare');await page.locator('#startWordMemory').click();
 const run=await page.evaluate(()=>treeRun);assert.equal(run.tree,'mond');await page.reload();await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();assert.deepEqual(await page.evaluate(()=>treeRun),run);
 for(let n=0;n<6;n++){
  const indexes=await page.evaluate(()=>{const els=[...document.querySelectorAll('#grid .card')],first=els.find(e=>!e.classList.contains('matched'));return els.map((el,i)=>el.dataset.pair===first.dataset.pair?i:-1).filter(i=>i>=0);});
  await page.locator('#grid .card').nth(indexes[0]).click();await page.locator('#grid .card').nth(indexes[1]).click();await page.locator('#choices button').first().waitFor();const answer=await page.evaluate(()=>pendingQuiz.question.answer);await page.locator('#choices button').nth(answer==='a'?0:1).click();await page.waitForTimeout(850);
 }
 await page.locator('#treeWant').waitFor();await page.screenshot({path:'/tmp/word-trees/earned-tree-invitation.png'});assert.equal(await page.evaluate(()=>WordTrees.pending().after),1);await page.reload();await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();await page.locator('#treeWant').waitFor();assert.equal(await page.evaluate(()=>WordTrees.pending().after),1);
 await page.locator('#treeWant').click();await page.locator('#treeClose:enabled').waitFor();await page.waitForFunction(()=>previewRuns.length===1&&previewRuns[0].gesture&&previewRuns[0].progress&&previewRuns[0].audio.loop);let art=page.frameLocator('.tree-dialog iframe');assert.equal(await art.locator('.item.visible').count(),1);await page.screenshot({path:'/tmp/word-trees/earned-tree-reveal.png'});await page.locator('#treeClose').click();
 const last=await page.evaluate(()=>({id:treeRun.id,names:playerNames,zoom:boardZoom}));
 await page.locator('#again').click();assert(await page.locator('#grid').isVisible());
 const next=await page.evaluate(()=>({id:treeRun.id,tree:treeRun.tree,names:playerNames,zoom:boardZoom,count:currentPairs.length,found}));
 assert.notEqual(next.id,last.id);assert.equal(next.tree,'mond');assert.deepEqual(next.names,last.names);assert.equal(next.zoom,last.zoom);assert.equal(next.count,6);assert.equal(next.found,0);
 await page.evaluate(()=>{showSelection();CollectionSession.clear('wortmemory');});assert.equal(await page.locator('#treeResume').isDisabled(),false);
 await page.locator('#wordTreesToggle').click();
 console.log('PASS full six-pair game, quiz, jubel, saved round, unseen reward reload, once-only reveal');
 await page.evaluate(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined;});
 for(const [width,height] of [[393,780],[780,393],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});
  for(const [id,label] of [['herbst','Herbstbaum'],['mond','Mondlichtbaum'],['rosa','Rosa Zauberbaum'],['zauber','Erster Zauberbaum']]){
   await page.evaluate(id=>{const s=WordTreeStore.createStore(localStorage);for(let i=0;i<10;i++){const r=s.award('anna','qa-'+id+i,id);if(r)s.seen('anna',r.run);}},id);
   const before=await page.evaluate(()=>previewRuns.length);
   await page.locator('#treeGallery').click();assert.equal(await page.locator('#treeChoicesTitle').innerText(),'Meine gesammelten Bäume');assert.equal(await page.locator('#treeGallery').getAttribute('aria-expanded'),'true');await page.locator('#treeChoices button').filter({hasText:new RegExp('^'+label+' ·')}).click();await page.locator('#treeClose:enabled').waitFor();art=page.frameLocator('.tree-dialog iframe');const oak=id==='zauber';assert.equal(await art.locator(oak?'.reward.shown':'.item.visible').count(),10);
   assert.equal(await art.locator('header').isVisible(),false,'single title in parent');
   assert.equal(await art.locator('#grow').isVisible(),false,'preview does not expose a second game control');
   assert.equal(await art.locator('#reset').isVisible(),false);
   assert(await art.locator('body').evaluate(async e=>{await document.fonts.load('400 20px Andika');return getComputedStyle(e).fontFamily.startsWith('Andika')&&document.fonts.check('400 20px Andika')}));
   if(oak)assert.equal(await art.locator('#worldNote').innerText(),'Tippe auf die schon gefundenen Dinge, um sie wieder zum Leben zu erwecken.');
   await page.waitForFunction(n=>previewRuns.length===n+1&&previewRuns[n].gesture&&previewRuns[n].progress&&previewRuns[n].audio.loop,before);
   if(width===393){
    const target=art.locator(oak?'.reward.shown[role=button]':'.item.visible').first();
    for(let tap=0;tap<2;tap++){
     await page.waitForFunction(n=>previewRuns[n].audio.currentTime>1.3,before);
     if(oak)await target.press('Enter');else await target.click();
     await page.waitForFunction(n=>previewRuns[n].audio.currentTime<.9&&!previewRuns[n].audio.paused,before);
     assert.equal(await page.evaluate(()=>previewRuns.length),before+1,'Replay restarts the same loop, not a second track');
    }
   }
   const pictureFit=await art.locator('.scene').evaluate(e=>{
    const r=e.getBoundingClientRect(),scroll=e.closest('.canvas-wrap,.scene-scroll');
    return {width:r.width,height:r.height,viewport:innerHeight,top:r.top,bottom:r.bottom,client:scroll.clientWidth,ratio:r.width/r.height};
   });
   assert(pictureFit.width<=pictureFit.client+2&&pictureFit.height<=pictureFit.viewport+2&&Math.abs(pictureFit.ratio-(oak?1:8/9))<.035,JSON.stringify(pictureFit));
   if(width>height)assert(pictureFit.top>=-1&&pictureFit.bottom<=pictureFit.viewport+1,JSON.stringify(pictureFit));
   if(oak)assert.equal(await art.locator('.message-card').isVisible(),false);
   await page.screenshot({path:`/tmp/word-trees/${id}-${width}x${height}-normal.png`});
   const pictureBefore=await art.locator('.scene').evaluate(e=>e.getBoundingClientRect().width);
   await art.locator(oak?'#textZoom':'#textSize').evaluate(e=>{e.value='150';e.dispatchEvent(new Event('input',{bubbles:true}));});
   const pictureAfter=await art.locator('.scene').evaluate(e=>e.getBoundingClientRect().width);
   for(const selector of oak?['#treeZoom','#textZoom']:['#treeSize','#textSize']){
    assert(await art.locator(selector).evaluate(input=>{
     const root=input.closest('.control'), label=root.querySelector('label,span'), value=root.querySelector('output');
     const a=label.getBoundingClientRect(),b=value.getBoundingClientRect(),r=input.getBoundingClientRect();
     return a.left>=0&&b.right<=innerWidth+1&&r.top>=Math.min(a.bottom,b.bottom)-1&&r.width>0&&r.right<=innerWidth+1&&r.height>=28;
    }),id+' readable complete zoom label/value and separate slider '+width+'x'+height);
   }

   assert(Math.abs(pictureAfter-pictureBefore)<1,`Text zoom preserves tree width: ${id} ${width}x${height}: ${pictureBefore} -> ${pictureAfter}`);
   const fontBefore=await art.locator('body').evaluate(e=>getComputedStyle(e).fontSize);
   await art.locator(oak?'#treeZoom':'#treeSize').evaluate(e=>{e.value='180';e.dispatchEvent(new Event('input',{bubbles:true}));});
   assert.equal(await art.locator('body').evaluate(e=>getComputedStyle(e).fontSize),fontBefore,'Tree zoom preserves font size');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.screenshot({path:`/tmp/word-trees/${id}-${width}x${height}-zoom.png`});
   assert.equal(await page.evaluate(()=>previewRuns.length),before+1,'One Koshi per opened preview, no replay on zoom');
   await page.locator('#treeClose').click();await page.waitForFunction(n=>previewRuns[n].audio.paused,before);
  }
 }
 assert.equal(await page.evaluate(()=>previewRuns.length),17,'One earned reveal plus sixteen actual media previews');assert.equal(await page.evaluate(()=>rewardAudioStarts),0,'Native audio does not duplicate Web Audio');
 await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1'));p.activeId='ben';localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(p));});await page.reload();assert.equal(await page.locator('#treeResume').isDisabled(),true);
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:393,height:780});
 for(const id of ['herbst','mond','rosa','zauber']){
  const before=await page.evaluate(()=>previewRuns.length);
  await page.evaluate(id=>WordTrees.finish({id:'animation-'+id,tree:id},()=>{}),id);
  await page.locator('#treeWant').click();await page.locator('#treeClose:enabled').waitFor();
  const art=page.frameLocator('.tree-dialog iframe');assert.equal(await art.locator(id==='zauber'?'.reward.shown':'.item.visible').count(),1);
  if(id==='zauber')assert.equal(await art.locator('#worldNote').innerText(),'Tippe auf die schon gefundenen Dinge, um sie wieder zum Leben zu erwecken.');
  assert.equal(await page.evaluate(()=>WordTrees.pending()),null);
  await page.waitForFunction(n=>previewRuns.length===n+1&&previewRuns[n].gesture&&previewRuns[n].progress&&previewRuns[n].audio.loop,before);
  await page.locator('#treeClose').click();
 }
 console.log('PASS original arrival animations with normal motion in all four trees');
 await treesToggle.click();
 await page.locator('[data-mode="2"]').click();
 assert.equal(await treesToggle.isVisible(),false);
 assert.equal(await page.locator('#treeChoice').isVisible(),false);assert.deepEqual(errors,[]);
 console.log('PASS four complete trees in four screen formats, repeated element activation restarts sound, both zooms, profile separation and duo exclusion');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
