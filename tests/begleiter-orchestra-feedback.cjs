const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs=require('node:fs');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=document-user-activation-required']});
 try{
  const context=await browser.newContext({viewport:{width:360,height:780},hasTouch:true});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  // Observe the actual trusted input dispatch, not just sticky activation.
  await page.addInitScript(()=>{
   if(window!==window.top)return;
   let gesture=null;
   window.__rewardPlays=[];
   window.addEventListener('click',event=>{
    if(event.isTrusted){
     const next=event.composedPath().some(node=>node instanceof Element&&node.id==='next');
     gesture={event,next};
    }
   },true);
   window.addEventListener('click',event=>{
    if(event===gesture?.event)gesture=null;
   });
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    if(this.src.startsWith('data:audio/mpeg;base64,')){
     window.__rewardPlays.push({trustedNext:!!gesture?.next&&gesture.event.isTrusted&&gesture.event.eventPhase!==Event.NONE,active:navigator.userActivation.isActive, parent:this.ownerDocument===document,
      visible:!document.getElementById('finish')?.hidden,muted:this.muted});
    }
    return play.call(this);
   };
  });
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  if(await page.locator('#login').evaluate(e=>e.open)){
   await page.locator('#name').fill('Orchestertest');
   await page.locator('#newProfile button').click();
  }
  await context.setOffline(true);
  await page.goto(base+'prototypen/begleiter-memory/index.html');
  await page.waitForFunction(()=>document.body.classList.contains('begleiter-layout'));
  await page.waitForFunction(async()=> (await document.fonts.load('16px Andika','g')).some(font=>font.status==='loaded'));
  assert.match(await page.locator('#setup').evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
  await page.locator('.collection-font-button').click();
  assert(await page.locator('#setup .size-panel').evaluate(e=>e.open));
  await page.locator('#setup .size-panel summary').click();
  const currentFrame=async()=>{
   await page.waitForFunction(()=>typeof document.querySelector('#reward-frame').contentWindow?.zeigeNeuesTier==='function');
   return await (await page.locator('#reward-frame').elementHandle()).contentFrame();
  };
  fs.mkdirSync('/tmp/begleiter-layout',{recursive:true});
  for(let stage=1;stage<=10;stage++){
   const visibility=stage%2?'open':'memory';
   await page.setViewportSize(stage%2?{width:360,height:780}:{width:915,height:412});
   await page.evaluate(({visibility})=>{
    selectPicture('orchester');
    Object.assign(setup,{mode:1,visibility,variant:'mixed',direction:'word',count:4});
    startRound();game.perfect=false;saveRound();
   },{visibility});
   let frame=await currentFrame();
   if(stage===1){
    // Reproduce denial of Web Audio in BOTH realms: the direct native media
    // path must play the new animal without allocating an AudioContext.
    await frame.evaluate(()=>{window.AudioContext=class {constructor(){throw new Error('test: iframe audio creation denied');}};});
    await page.evaluate(()=>{window.__nativeContext=window.AudioContext;window.AudioContext=class {constructor(){throw new Error('test: parent audio creation denied');}};});
    assert.match(await page.locator('#game').evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
    await page.locator('.collection-font-button').click();
    assert(await page.locator('#game .size-panel').evaluate(e=>e.open));
    await page.locator('#game .size-panel summary').click();
   }
   if(visibility==='memory')await page.locator('#ready').tap();
   const playsBefore=await page.evaluate(()=>window.__rewardPlays.length);
   for(let i=0;i<4;i++){
    if(stage===2&&i===3){
     // A reloaded game creates a fresh frame; the final real tap must play there, too.
     await page.reload();await page.locator('#resume').click();
     frame=await currentFrame();
    }
    const answer=await page.evaluate(()=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));
    assert(answer>=0);
    const card=page.locator('#board [data-index="'+answer+'"]');
    if(stage<=2)await card.tap();else await card.click();
    assert.equal(await page.evaluate(()=>game.phase),'hit');
    assert(await page.locator('#begleiter-confirmation').isVisible());
    if(i===3){
     // The earned music must not begin before the child confirms the reading.
     assert.equal(await page.evaluate(()=>window.__rewardPlays.length),stage===2?0:playsBefore);
     await page.waitForTimeout(1800);
     assert.equal(await page.evaluate(()=>game.phase),'hit');
    }
    await page.locator('#next').tap();
    assert.equal(await page.evaluate(()=>game.phase),i===3?'finish':'search');
    if(i===3)assert(await page.locator('#finish-title').isVisible());
   }
   assert.equal(await page.evaluate(()=>progressStage('orchester')),stage);
   assert.equal(await page.evaluate(()=>game.newPart),true);
   assert.deepEqual(await page.evaluate(()=>window.__rewardPlays.at(-1)),{trustedNext:true,active:true,parent:true,visible:true,muted:stage===4});
   assert.equal(await page.evaluate(()=>window.__rewardPlays.length),stage===2?1:playsBefore+1);
   const index=stage-1;
   frame=await currentFrame();
   await page.waitForFunction(i=>{
    const entry=window.begleiterRewardMedia(i),media=entry?.media;
    return media&&!media.paused&&media.currentTime>.1&&media.duration>0&&media.volume>0;
   },index,{timeout:12000});
   assert(await frame.locator('#musikanten .musiker').nth(index).evaluate(e=>e.classList.contains('spielt')));
   assert.equal(await frame.locator('#replay-hint').innerText(),'Tippe auf ein Tier, um es noch einmal spielen zu lassen.');
   assert(await frame.locator('#replay-hint').isVisible());
   assert.equal(await page.evaluate(i=>window.begleiterRewardMedia(i).media.muted,index),stage===4);
   if(stage===3||stage===4){
    // Toggle the actual visible orchestra control during playback. Stage 4
    // must inherit the mute state BEFORE the next media.play() call.
    await frame.locator('#ton').click();
    assert.equal(await page.evaluate(i=>window.begleiterRewardMedia(i).media.muted,index),stage===3);
    assert.equal(await frame.locator('#ton').getAttribute('aria-pressed'),String(stage===4));
   }
   await page.waitForFunction(i=>window.begleiterRewardMedia(i)?.media.ended,index,{timeout:30000});
   await frame.waitForFunction(i=>!soli.has(i),index,{timeout:5000});
   assert(await frame.locator('#replay-hint').isVisible());
   if(stage===1){
    // After native completion the original direct musician tap still works.
    await page.evaluate(()=>{window.AudioContext=window.__nativeContext;});
    await frame.locator('#musikanten .musiker').nth(index).tap();
    await frame.waitForFunction(i=>audio?.state==='running'&&[...soli.get(i)?.quellen||[]].some(q=>q.buffer?.duration>0),index);
    await frame.evaluate(()=>{parent.__testContext=audio;});
    await frame.waitForFunction(i=>!soli.has(i),index,{timeout:30000});
   }
   if(stage===1||stage===2){
    const message=frame.locator('#meldung');
    await frame.evaluate(()=>document.fonts.ready);
    const original=await message.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
    assert.equal(original,16);
    assert.match(await message.evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
    await frame.waitForFunction(async()=> (await document.fonts.load('16px Andika','g')).some(font=>font.status==='loaded'));
    await page.locator('.collection-font-button').click();
    assert(await page.locator('#finish-size').evaluate(e=>e.open));
    for(let i=0;i<10;i++)await page.locator('#finish-size [aria-label="Schriftgröße vergrößern"]').click();
    await frame.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('meldung')).fontSize)===32);
    assert.equal(await frame.locator('#replay-hint').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),32);
    assert(await message.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await page.screenshot({path:'/tmp/begleiter-layout/orchestra-aa-'+visibility+'.png',fullPage:true});
    await page.locator('#finish-size [data-step="0"]').first().click();
    await frame.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('meldung')).fontSize)===16);
    await page.locator('#finish-size summary').click();
   }
   console.log('PASS parent native MP3 play within trusted final Weiter gesture, media time progressed and ended offline:',stage,visibility);
   await page.locator('#back').click();
   assert.equal(await page.evaluate(i=>window.begleiterRewardMedia(i),index),null);
   if(stage===1)await page.waitForFunction(()=>window.__testContext?.state==='closed');
   if(stage===1||stage===2){
    // Use real navigation and the same top-level Aa button in both gallery pictures.
    const progress=page.locator('#progress-toggle');
    for(const [title,id] of [['Das Tierorchester','orchester'],['Die verrückte Maschine','maschine']]){
     if(await progress.getAttribute('aria-expanded')!=='true')await progress.click();
     await page.locator('#view-pictures').click();
     await page.locator('#picture-choices button').filter({hasText:title}).click();
     const gallery=page.locator('#picture-frame');
     await page.waitForFunction(()=>document.querySelector('#picture-frame').contentDocument?.getElementById('meldung'));
     const pic=await (await gallery.elementHandle()).contentFrame();
     await pic.waitForFunction(()=>getComputedStyle(document.getElementById('meldung')).fontFamily.startsWith('Andika'));
     await pic.waitForFunction(async()=> (await document.fonts.load('16px Andika','g')).some(font=>font.status==='loaded'));
     // Title and controls must not fall back to Georgia or system-ui.
     assert.match(await pic.locator('h1').evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
     assert.match(await pic.locator('#ton').evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
     assert(await pic.locator('#ton').evaluate(e=>!e.classList.contains('begleiter-reward-action')));
     const selector=id==='orchester'?'#mehr,#konzert,#stopp':'#start,#film-start,#wieder,#zurueck,#stopp';
     assert(await pic.locator(selector).evaluateAll(es=>es.every(e=>e.classList.contains('begleiter-reward-action')&&getComputedStyle(e,'::after').backgroundImage.startsWith('url('))));
     await page.locator('.collection-font-button').click();
     assert(await page.locator('#picture-size').evaluate(e=>e.open));
     const baseline=await pic.locator('#meldung').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
     assert.equal(baseline,16);
     for(let i=0;i<10;i++)await page.locator('#picture-size [aria-label="Schriftgröße vergrößern"]').click();
     await pic.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('meldung')).fontSize)===32);
     assert(await pic.locator('#meldung').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
     await page.screenshot({path:'/tmp/begleiter-layout/gallery-aa-'+id+'-'+visibility+'.png',fullPage:true});
     await page.locator('#picture-size [data-step="0"]').first().click();
     await pic.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('meldung')).fontSize)===16);
     await page.locator('#picture-size summary').click();
     await page.locator('#close-picture-view').click();
    }
   }
  }
  // Two extra real completed rounds after restarting a finished picture:
  // direct tap of the newly playing musician must stop native media first;
  // leaving the next picture during playback must release it.
  for(let stage=1;stage<=2;stage++){
   await page.evaluate(()=>{
    selectPicture('orchester');
    Object.assign(setup,{mode:1,visibility:'open',variant:'mixed',direction:'word',count:4});
    startRound();game.perfect=false;saveRound();
   });
   const frame=await currentFrame();
   for(let i=0;i<4;i++){
    const answer=await page.evaluate(()=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));
    await page.locator('#board [data-index="'+answer+'"]').tap();
    await page.locator('#next').tap();
   }
   const index=stage-1;
   await page.waitForFunction(i=>window.begleiterRewardMedia(i)?.media.currentTime>.1,index);
   await page.evaluate(i=>{window.__lastNative=window.begleiterRewardMedia(i).media;},index);
   if(stage===1){
    await frame.locator('#musikanten .musiker').nth(index).tap();
    assert(await page.evaluate(()=>window.__lastNative.paused));
    await frame.waitForFunction(i=>audio?.state==='running'&&[...soli.get(i)?.quellen||[]].some(q=>q.buffer?.duration>0),index);
    assert.equal(await page.evaluate(()=>progressStage('orchester')),stage);
   }
   await page.locator('#back').click();
   assert(await page.evaluate(()=>window.__lastNative.paused));
   assert.equal(await page.evaluate(i=>window.begleiterRewardMedia(i),index),null);
   assert.equal(await page.evaluate(()=>progressStage('orchester')),stage);
  }
  console.log('PASS mute before play, no duplicate native play, manual switch and navigation stop, one reward per round.');
  assert.deepEqual(errors,[]);
  console.log('PASS all ten new musicians start and end offline after explicit reading confirmation.');
 }finally{await browser.close();}
 // Run the independent machine regression in the same existing CI step.
 require('node:child_process').execFileSync(process.execPath,[require('node:path').join(__dirname,'begleiter-machine-feedback.cjs')],{stdio:'inherit'});
})().catch(e=>{console.error(e);process.exitCode=1;});
