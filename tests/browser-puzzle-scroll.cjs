const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,serviceWorkers:process.env.SCROLL_ONLINE_ONLY?'block':'allow'});
  await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'scroll-test',name:'Test',level:1,count:6}],activeId:'scroll-test'}));});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const touch=await context.newCDPSession(page);
  async function swipe(x,y,dy){
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=12;i++){await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+dy*i/12}]});await page.waitForTimeout(20);}
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(350);
  }
  async function prepare(){
   await page.goto(base+'eigenschaften.html');
   await page.evaluate(()=>{
    const pieces={},layouts={};for(const p of PROPERTY_PUZZLES){pieces[p.id]=1;layouts[p.id]=[{x:p.width*.3,y:p.height*.25,placed:false}];}
    localStorage.setItem('memory-progress-v1:scroll-test',JSON.stringify({propertyPuzzles:{version:1,selected:PROPERTY_PUZZLES[0].id,pieces,layouts,receipts:{}}}));PropertyPuzzles.refresh();
   });
   if(await page.locator('#puzzleSetup').isHidden())await page.locator('#puzzleToggle').tap();
  }
  async function setupPreview(n){
   await page.setViewportSize({width:393,height:580});
   await page.evaluate(n=>{
    const p=PROPERTY_PUZZLES[0],key='memory-progress-v1:scroll-test',profile=JSON.parse(localStorage.getItem(key));
    profile.propertyPuzzles.pieces[p.id]=n;profile.propertyPuzzles.selected=p.id;
    localStorage.setItem(key,JSON.stringify(profile));PropertyPuzzles.refresh();
   },n);
   const preview=page.locator('#puzzlePreview .puzzle-picture');
   await preview.waitFor({state:'visible'});require('node:fs').mkdirSync('/tmp/issue88',{recursive:true});await page.screenshot({path:'/tmp/issue88/puzzle-preview-'+n+'.png',fullPage:true});
   await page.evaluate(()=>{const e=document.querySelector('#puzzlePreview .puzzle-picture');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80);});
   await page.waitForTimeout(100);
   const point=await preview.evaluate((e,n)=>{
    const g=e.querySelector('.puzzle-piece path'),b=e.getBoundingClientRect();
    let x=b.x+b.width*.5,y=b.y+b.height*.5;
    if(n&&g){const r=g.getBBox(),pt=new DOMPoint(r.x+r.width/2,r.y+r.height/2).matrixTransform(g.getScreenCTM());x=pt.x;y=pt.y;}
    const sc=document.scrollingElement,hit=document.elementFromPoint(x,y);
    return {x,y,top:sc.scrollTop,max:sc.scrollHeight-sc.clientHeight,hit:hit?.closest('.puzzle-table--preview')===null,overflow:getComputedStyle(e.parentElement).overflowY};
   },n);
   assert.equal(point.overflow,'visible','read-only preview cannot trap the scroll');
   assert(point.hit,'static SVG does not intercept gestures');
   assert(point.y>70&&point.y<580,'preview swipe starts inside the visible image');
   // The preview is near the bottom of the setup page: swipe down to scroll back up.
   assert(point.top>50,'page can scroll towards its beginning');
   await swipe(point.x,point.y,Math.min(150,550-point.y));
   assert(await page.evaluate(()=>scrollY)<point.top-20,'page must scroll from '+(n?'earned piece':'empty picture'));
   // Also verify an upward finger gesture, towards the Start button.
   await page.evaluate(top=>window.scrollTo(0,top-100),point.top);
   await page.waitForTimeout(100);
   const rect=await preview.boundingBox();
   const y=Math.min(520,rect.y+rect.height*.5);
   const before=await page.evaluate(()=>scrollY);
   await swipe(rect.x+rect.width*.5,y,-Math.min(150,y-30));
   assert(await page.evaluate(()=>scrollY)>before+20,'upward swipe from the preview reaches the lower controls');
   await page.locator('#startGame').scrollIntoViewIfNeeded();
   assert(await page.locator('#startGame').isVisible(),'start remains reachable');
   assert(!await page.locator('#puzzleImageDialog').isVisible(),'swipe does not open assembly');
   await page.setViewportSize({width:393,height:852});
  }
  async function exercise(mode){
   await page.locator('#'+mode).tap();
   await page.locator('#puzzleDialog').waitFor({state:'visible'});
   await page.waitForFunction(()=>document.querySelector('#puzzleChoices .puzzle-piece')?.hasAttribute('transform'));
   const point=await page.evaluate(()=>{
    const d=document.querySelector('#puzzleDialog'),g=document.querySelector('#puzzleChoices .puzzle-piece'),p=g.querySelector('path'),b=p.getBBox(),m=p.getScreenCTM();
    const pt=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(m);
    return {x:pt.x,y:pt.y,max:d.scrollHeight-d.clientHeight,top:d.scrollTop};
   });
   assert(point.max>50,'overview is scrollable');assert(point.y>100&&point.y<await page.evaluate(()=>innerHeight),'first image is visible');
   await swipe(point.x,point.y,-Math.min(190,point.y-35));
   const after=await page.locator('#puzzleDialog').evaluate(d=>d.scrollTop);
   assert(after>point.top+20,mode+' swipe begun on a puzzle piece must scroll the overview (got '+after+')');
   assert(await page.locator('#puzzleDialog').isVisible(),'swipe must not select a puzzle');assert(!await page.locator('#puzzleImageDialog').isVisible(),'swipe must not open assembly');
   await page.locator('#puzzleDialog').evaluate(d=>d.scrollTop=0);await page.waitForTimeout(100);
   const img=page.locator('#puzzleChoices .puzzle-picture').first();const box=await img.boundingBox();
   await page.touchscreen.tap(box.x+box.width*.5,box.y+Math.min(box.height*.5,120));
   if(mode==='puzzleManual'){assert(!await page.locator('#puzzleDialog').isVisible(),'tap selects the puzzle');}
   else{
    await page.locator('#puzzleImageDialog').waitFor({state:'visible'});
    assert.equal(await page.locator('#puzzleImageMount .puzzle-piece').evaluate(el=>getComputedStyle(el).touchAction),'none','assembly keeps drag gesture');
    await page.locator('#puzzleImageClose').tap();await page.locator('#puzzleDialogClose').tap();
   }
  }
  // The actual reward view (not only the static preview) must allow a swipe
  // from inside its blank tabletop to reach the buttons beneath the puzzle.
  async function finishReward(){
   await prepare();
   await page.locator('#startGame').tap();
   await page.evaluate(()=>{const s=roundSnapshot();if(!s?.puzzleRun)throw Error('Missing puzzle reward');restoreRound({...s,perfect:false,found:s.field,stage:'finish'});});
   const board=page.locator('#puzzleReward .puzzle-picture').first();
   await board.waitFor({state:'visible'});
   await page.waitForFunction(()=>document.querySelector('#puzzleReward .puzzle-piece')?.hasAttribute('transform'));
   assert(await page.locator('#puzzleReward .puzzle-piece').count()>0);
   const transforms=()=>board.locator('.puzzle-piece').evaluateAll(gs=>gs.map(g=>[g.dataset.piece,g.getAttribute('transform')]).sort());
   // Find a genuine, interior blank area, not the narrow outer scroll strip.
   async function point(piece=false){
    return board.evaluate((svg,piece)=>{
     const b=svg.getBoundingClientRect(),host=svg.parentElement.getBoundingClientRect();
     const left=Math.max(b.left,host.left,0)+24,right=Math.min(b.right,host.right,innerWidth)-24;
     const top=Math.max(b.top,100),bottom=Math.min(b.bottom,innerHeight-100);
     for(let y=top+8;y<bottom;y+=8)for(let x=left;x<right;x+=8){
      const hit=document.elementFromPoint(x,y);
      if(piece?!!hit?.closest('.puzzle-piece'):hit===svg)return {x,y};
     }
     return null;
    },piece);
   }
   for(const [width,height] of [[393,580],[852,393],[768,650]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>{document.querySelector('#finish').style.setProperty('--field-zoom','1.5');const svg=document.querySelector('#puzzleReward .puzzle-picture');window.scrollTo(0,svg.getBoundingClientRect().top+scrollY-80);});
    await page.waitForTimeout(100);
    const dimensions=await board.evaluate(svg=>({height:svg.parentElement.clientHeight,scrollHeight:svg.parentElement.scrollHeight,overflow:getComputedStyle(svg.parentElement).overscrollBehaviorY}));
    assert(dimensions.scrollHeight<=dimensions.height+2,'no nested vertical scroll region on reward board');
    assert.equal(dimensions.overflow,'auto','empty tabletop gesture may scroll its page');
    const before=await transforms(),start=await point();
    assert(start,'blank tabletop must be reachable '+width+'×'+height);
    const top=await page.evaluate(()=>scrollY);
    await swipe(start.x,start.y,-Math.min(150,start.y-35));
    assert(await page.evaluate(()=>scrollY)>top+20,'upward swipe begun on empty reward tabletop scrolls toward the buttons');
    assert.deepEqual(await transforms(),before,'free-area swipe never drags a piece');
    const lower=await page.evaluate(()=>scrollY),back=await point();
    assert(back,'there is still free space after scrolling');
    await swipe(back.x,back.y,Math.min(150,height-back.y-25));
    assert(await page.evaluate(()=>scrollY)<lower-20,'downward swipe on blank tabletop scrolls back up');
    assert.deepEqual(await transforms(),before,'scroll back preserves pieces');
    await page.locator('#again').scrollIntoViewIfNeeded();
    assert(await page.locator('#again').isVisible(),'repeat stays reachable');
   }
   // Selected piece: a swipe must not be interpreted as a tap-to-place.
   await page.setViewportSize({width:768,height:852});
   await page.evaluate(()=>{document.querySelector('#finish').style.setProperty('--field-zoom','1');const svg=document.querySelector('#puzzleReward .puzzle-picture');window.scrollTo(0,svg.getBoundingClientRect().top+scrollY-80);});
   await page.waitForTimeout(100);
   const piece=await point(true);assert(piece,'visible puzzle piece');
   await page.touchscreen.tap(piece.x,piece.y);
   assert.equal(await board.locator('.puzzle-selected').count(),1);
   const before=await transforms(),free=await point();assert(free);
   const top=await page.evaluate(()=>scrollY);
   await swipe(free.x,free.y,-Math.min(150,free.y-35));
   assert(await page.evaluate(()=>scrollY)>top+20,'a selected piece cannot block empty-area scroll');
   assert.deepEqual(await transforms(),before,'swipe with selected piece does not relocate it');
   assert.equal(await board.locator('.puzzle-selected').count(),1);
   const destination=await point();assert(destination);
   await page.touchscreen.tap(destination.x,destination.y);
   assert.equal(await board.locator('.puzzle-selected').count(),0,'tap-to-place remains possible');
   assert.notDeepEqual(await transforms(),before,'tap places the selected piece');
   await page.locator('#again').scrollIntoViewIfNeeded();
   await page.locator('#again').tap();
   assert(await page.locator('#game').isVisible(),'repeat button starts a new round');
   await page.evaluate(()=>{reset();CollectionSession.clear('eigenschaften');});
   await page.setViewportSize({width:393,height:852});
  }
  await prepare();
  await setupPreview(0);await setupPreview(1);
  for(const mode of ['puzzleManual','puzzleGallery','puzzleResume'])await exercise(mode);
  await finishReward();
  console.log('PASS online: setup preview, touch scroll in choose/gallery/resume, interactive reward tabletop scrolling and tap-to-place in three formats');
  if(!process.env.SCROLL_ONLINE_ONLY){
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:180000});
   const ready=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;const ch=new MessageChannel();return new Promise(resolve=>{ch.port1.onmessage=e=>resolve(e.data);reg.active.postMessage('OFFLINE_STATUS',[ch.port2]);});});
   assert(ready.ready,'complete offline cache is ready');
   await context.setOffline(true);
   await prepare();
   await setupPreview(0);await setupPreview(1);
   for(const mode of ['puzzleManual','puzzleGallery','puzzleResume'])await exercise(mode);
   await finishReward();
   console.log('PASS offline: same real touchscreen gestures after navigation through service worker, including reward tabletop');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});

