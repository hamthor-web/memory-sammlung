const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=document-user-activation-required']});
 try{
  const c=await browser.newContext({viewport:{width:1180,height:820},hasTouch:true}),page=await c.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   if(window!==window.top)return;
   window.starAudioPlays=[];window.starFades=[];window.starStops=[];
   const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop,ramp=AudioParam.prototype.linearRampToValueAtTime;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop)starAudioPlays.push({loop:this.loop,state:this.context.state,at:performance.now(),duration:this.buffer?.duration});
    return start.apply(this,args);
   };
   AudioBufferSourceNode.prototype.stop=function(...args){if(this.loop)starStops.push(args[0]-this.context.currentTime);return stop.apply(this,args);};
   AudioParam.prototype.linearRampToValueAtTime=function(...args){starFades.push(args);return ramp.apply(this,args);};
  });
  fs.mkdirSync('/tmp/stars',{recursive:true});
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  if(await page.locator('#login').evaluate(e=>e.open)){await page.locator('#name').fill('Sterntest');await page.locator('#newProfile button').click();}
  await c.setOffline(process.env.STAR_ONLINE!=='1');
  await page.goto(base+'prototypen/begleiter-memory/index.html');
  await page.waitForFunction(()=>document.body.classList.contains('begleiter-layout'));
  const panel=page.locator('.star-celebration'),still=page.locator('.star-still'),skip=page.locator('.star-skip');
  const starClip=()=>panel.locator('video').evaluate(v=>({src:v.src,muted:v.muted,loop:v.loop,played:v.currentTime}));
  async function begin(picture,visibility){
   await page.evaluate(({picture,visibility})=>{selectPicture(picture);Object.assign(setup,{mode:1,visibility,variant:'mixed',direction:'word',count:4});startRound();},{picture,visibility});
   if(visibility==='memory')await page.locator('#ready').click();
   assert.equal(await page.evaluate(()=>game.perfect),true);
  }
  async function solve(n=4){
   for(let i=0;i<n;i++){
    const answer=await page.evaluate(()=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));
    assert(answer>=0);
    await page.locator('#board [data-index="'+answer+'"]').click();await page.locator('#next').click();
   }
  }
   const fit=()=>panel.evaluate(e=>{
    const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
    const b=e.querySelector('button'),v=e.querySelector('video'),t=e.querySelector('p'),r=rect(b);
    return {panel:rect(e),button:r,video:rect(v),title:rect(t),width:innerWidth,height:innerHeight,
     hit:b.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)),scroll:e.scrollHeight-e.clientHeight,aa:getComputedStyle(t).fontSize};
   });
   const checkFit=g=>{
    for(const r of [g.panel,g.button,g.title,g.video])assert(r.left>=-1&&r.top>=-1&&r.right<=g.width+1&&r.bottom<=g.height+1,JSON.stringify(g));
    assert(g.hit&&g.scroll<=1&&g.video.height>0&&g.button.height>=44,JSON.stringify(g));
    assert(g.button.top>=g.video.bottom-1&&g.video.top>=g.title.bottom-1,JSON.stringify(g));
   };
  for(let i=1;i<=7;i++){
   const id=i%2?'orchester':'maschine',visibility=i%2?'open':'memory';
   await page.setViewportSize([{width:1180,height:820},{width:768,height:1024},{width:390,height:844},{width:844,height:390},{width:320,height:640},{width:667,height:375},{width:1024,height:768}][i-1]);
   await begin(id,visibility);
   const before=await page.evaluate(id=>progressStage(id),id);
   if(i===2){await solve(1);await page.reload();await page.locator('#resume').click();assert.equal(await page.evaluate(()=>game.perfect),true);}
   await page.evaluate(i=>{window.originalRandom=Math.random;Math.random=()=>0;},i);
   const audioBefore=await page.evaluate(()=>starAudioPlays.length);
   await solve(i===2?3:4);
   await page.evaluate(()=>{Math.random=window.originalRandom;});
   assert.equal(await panel.isHidden(),true,'previous reward scene is shown before the star');
   assert.equal(await page.locator('#reward-frame').getAttribute('data-stage'),String(before));
   await panel.waitFor({state:'visible'});
   assert.equal(await page.evaluate(id=>progressStage(id),id),before+1,'regular award already persisted exactly once');
   assert.equal(await page.locator('#reward-frame').getAttribute('data-stage'),String(before),'only previously earned scene displayed');
   assert.equal(await still.count(),Math.floor((i-1)/2),'only prior stars visible before Weiter');
   assert.equal(await page.locator('#again').isDisabled(),true);
   assert.equal(await page.locator('#reward-note').isHidden(),true);
   assert.equal(await panel.locator('p').innerText(),'Super! Alles auf Anhieb richtig!');
   assert.match(await panel.locator('p').evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
   assert.equal(await page.evaluate(()=>starAudioPlays.length),audioBefore+1);
   assert.equal(await page.evaluate(()=>starAudioPlays.at(-1)?.loop),true);
   assert.equal(await page.evaluate(()=>starAudioPlays.at(-1)?.state),'running');
   await page.waitForFunction(()=>document.querySelector('.star-celebration video').currentTime>.15);
   const clip=await starClip();assert(clip.src.endsWith('stern-'+i+'.mp4'));assert(clip.muted&&!clip.loop);
   if(id==='orchester')assert.equal(await page.evaluate(n=>window.begleiterRewardMedia(n),before),null,'no animal sound before star');
   if(i===2||i===4||i===6||i===7)await page.evaluate(()=>document.getElementById('finish').style.setProperty('--type-size','2'));
   await page.evaluate(()=>document.fonts.ready);
   checkFit(await fit());
   await page.screenshot({path:'/tmp/stars/star-'+i+'.png'});
   if(i===7){await page.setViewportSize({width:1180,height:820});checkFit(await fit());await page.setViewportSize({width:844,height:390});checkFit(await fit());await page.screenshot({path:'/tmp/stars/rotate-large.png'});}
   if(i===1){await page.waitForFunction(()=>document.querySelector('.star-celebration video').ended,null,{timeout:16000});assert(await panel.isVisible(),'end of video must not continue automatically');await page.waitForTimeout(1700);assert(await panel.isVisible());}
   const stops=await page.evaluate(()=>starStops.length);
   await skip.click();assert(await panel.isHidden());
   assert(await page.evaluate(n=>starStops.slice(n).some(t=>t>.3&&t<.7),stops),'Koshi fades instead of stopping immediately');
   assert.equal(await still.count(),Math.ceil(i/2));assert(await still.last().isVisible());assert.match(await still.last().locator('img').getAttribute('src'),new RegExp('stern-'+i+'\\.webp$'));
   assert.equal(await page.locator('#reward-frame').getAttribute('data-stage'),String(before+1));
   assert.equal(await page.locator('#again').isEnabled(),true);
   if(id==='orchester'){
    await page.waitForFunction(n=>window.begleiterRewardMedia(n)?.media.currentTime>.1,before,{timeout:15000});
    await page.waitForFunction(n=>window.begleiterRewardMedia(n)?.media.ended||window.begleiterRewardMedia(n)?.media.paused,before,{timeout:20000});
   }
   if(i===1){
    const checkpointBefore=await page.evaluate(()=>checkpoint());await still.first().click();await panel.waitFor({state:'visible'});await skip.click();
    assert.deepEqual(await page.evaluate(()=>checkpoint()),checkpointBefore,'star replay cannot award anything again');
   }
   await page.locator('#back').click();
   assert.equal(await panel.count(),0,'navigation releases the optional animation');
  }
  // An actual wrong card stays disqualifying after reload; the ordinary award remains.
  await begin('orchester','open');
  await page.evaluate(()=>{const q=game.cards.flatMap(c=>[...queryWords(c,game.direction)].map(word=>({kind:c.kind,word}))).find(q=>game.cards.some(c=>matches(q,c,game.direction))&&game.cards.some(c=>!matches(q,c,game.direction)));if(!q)throw Error('No mixed cue');game.query=q;updateGame();});
  const bad=await page.evaluate(()=>game.cards.findIndex(c=>!matches(game.query,c,game.direction)));await page.locator('#board [data-index="'+bad+'"]').click();await page.waitForFunction(()=>game.phase==='search');await page.reload();await page.locator('#resume').click();
  assert.equal(await page.evaluate(()=>game.perfect),false);const beforeMistake=await page.evaluate(()=>progressStage('orchester'));await solve();
  assert(await panel.isHidden());assert.equal(await still.count(),4);assert.equal(await page.evaluate(()=>progressStage('orchester')),beforeMistake+1);
  // A true preview-based properties round, with its normal reading and prior
  // reward videos completed by the existing end event as other tests do.
  await page.goto(base+'eigenschaften.html');
  const round=async(wrong=false)=>{
   await page.locator('#startGame').click();await page.locator('#ready').click();
   for(let i=0;i<6;i++){
    await page.locator('#fan button').last().click();
    if(wrong&&i===0){
     const bad=await page.evaluate(()=>field.find(c=>!E.matches(c,question)).id);
     await page.locator('#cards [data-id="'+bad+'"]').click();await page.locator('#wrongContinue').click();assert.equal(await page.evaluate(()=>perfect),false);
    }
    const good=await page.evaluate(()=>field.find(c=>!found.has(c.id)&&E.matches(c,question)).id);
    await page.locator('#cards [data-id="'+good+'"]').click();await page.locator('#successReadNext').click();
    await page.evaluate(()=>document.getElementById('rewardVideo').onended?.());
    await page.waitForFunction(()=>stage==='choose'||stage==='finish');
   }
  };
  await page.setViewportSize({width:768,height:1024});await round();
  await panel.waitFor({state:'visible'});assert.equal(await page.locator('#puzzleReward .puzzle-new').count(),0);assert.equal(await page.evaluate(()=>CollectionSession.progress.loadStars(CollectionSession.profile().id,'eigenschaften')[0].cycle),1);
  assert.equal(await page.locator('#again').isDisabled(),true);
  await page.waitForFunction(()=>document.querySelector('.star-celebration video').currentTime>.15);
  assert.equal(await page.evaluate(()=>starAudioPlays.at(-1)?.state),'running');
  await page.evaluate(()=>document.getElementById('finish').style.setProperty('--button-zoom','2'));
  await page.setViewportSize({width:844,height:390});await page.evaluate(()=>document.fonts.ready);checkFit(await fit());
  await page.screenshot({path:'/tmp/stars/property-star.png'});await skip.click();
  await page.setViewportSize({width:768,height:1024});
  assert(await still.isVisible());assert.equal(await page.locator('#puzzleReward .puzzle-new').count(),1);
  await page.locator('#puzzleMenu').click();await round();await panel.waitFor({state:'visible'});assert.equal(await still.count(),1);await skip.click();assert.equal(await still.count(),2);assert.equal(await page.evaluate(()=>new Set(CollectionSession.progress.loadStars(CollectionSession.profile().id,'eigenschaften').map(e=>e.index)).size),2);await page.locator('#puzzleMenu').click();await round(true);assert(await panel.isHidden());assert.equal(await still.count(),2);assert.equal(await page.locator('#puzzleReward .puzzle-new').count(),1);
  await page.reload();assert.equal(await page.evaluate(()=>CollectionSession.progress.loadStars(CollectionSession.profile().id,'eigenschaften').length),2);
  await round(true);assert.equal(await still.count(),2);assert(await panel.isHidden());
  // The other two games have no prior card-position preview.
  for(const entry of ['wortmemory/index.html','synonymmemory/index.html']){await page.goto(base+entry);assert.equal(await panel.count(),0);}
  assert.deepEqual(errors,[]);await c.close();
  console.log('PASS seven actual silent reward clips, global deck renewal and fully visible Weiter; old scene -> star -> regular award and sound, replay, skip, Aa, resume, wrong/card-preview eligibility, progress exactly once, ordinary rewards retained.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
