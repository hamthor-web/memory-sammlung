const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=document-user-activation-required']});
 try{
  const c=await browser.newContext({viewport:{width:360,height:780},hasTouch:true}),page=await c.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Observe the parent context allocation and scheduled nodes, not audible output.
  await page.addInitScript(()=>{
   if(window!==window.top||!window.AudioContext)return;
   let gesture=null;
   window.__machineStarts=[];window.__machineContexts=[];
   addEventListener('click',event=>{if(event.isTrusted)gesture=event;},true);
   addEventListener('click',event=>{if(event===gesture)gesture=null;});
   const Original=window.AudioContext;
   window.AudioContext=class extends Original{
    constructor(...args){super(...args);window.__machineContexts.push({active:navigator.userActivation.isActive,trusted:!!gesture?.isTrusted,context:this});}
    createOscillator(){const oscillator=super.createOscillator(),start=oscillator.start;
     oscillator.start=(...args)=>{window.__machineStarts.push({state:this.state,time:args[0]});return start.apply(oscillator,args);};return oscillator;}
    createBufferSource(){const node=super.createBufferSource(),start=node.start;
     node.start=(...args)=>{window.__machineStarts.push({state:this.state,time:args[0]});return start.apply(node,args);};return node;}
   };
  });
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  if(await page.locator('#login').evaluate(e=>e.open)){await page.locator('#name').fill('Maschinentest');await page.locator('#newProfile button').click();}
  await c.setOffline(true);
  await page.goto(base+'prototypen/begleiter-memory/index.html');
  await page.waitForFunction(()=>document.body.classList.contains('begleiter-layout'));
  for(const visibility of ['open','memory']){
   await page.setViewportSize(visibility==='open'?{width:360,height:780}:{width:915,height:412});
   await page.evaluate(visibility=>{selectPicture('maschine');Object.assign(setup,{mode:1,visibility,variant:'mixed',direction:'word',count:4});startRound();game.perfect=false;saveRound();},visibility);
   if(visibility==='memory')await page.locator('#ready').tap();
   const before=await page.evaluate(()=>window.__machineStarts.length);
   for(let i=0;i<4;i++){
    const answer=await page.evaluate(()=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));
    assert(answer>=0);
    await page.locator('#board [data-index="'+answer+'"]').tap();
    assert.equal(await page.evaluate(()=>game.phase),'hit');
    assert(await page.locator('#begleiter-confirmation').isVisible());
    await page.locator('#next').tap();
    if(i===3){
     const result=await page.evaluate(()=>{const e=window.__machineContexts.at(-1);return {active:e?.active,trusted:e?.trusted,existing:!!window.begleiterMachineAudio()};});
     assert.deepEqual(result,{active:true,trusted:true,existing:true});
    }
    assert.notEqual(await page.evaluate(()=>game.phase),'hit');
   }
   assert.equal(await page.evaluate(()=>game.phase),'finish');
   assert.equal(await page.evaluate(()=>game.newPart),true);
   assert(!/Noch .*Zuordnung/.test(await page.locator('#reward-note').textContent()));
   await page.waitForFunction(()=>document.querySelector('#reward-frame').contentDocument?.getElementById('meldung'));
   const frame=await (await page.locator('#reward-frame').elementHandle()).contentFrame();
   await frame.waitForFunction(()=>context===window.parent.begleiterMachineAudio()&&context?.state==='running',null,{timeout:15000});
   await page.waitForFunction(before=>window.__machineStarts.slice(before).some(e=>e.state==='running'),before,{timeout:15000});
   await frame.waitForFunction(()=>phase==='bereit',null,{timeout:30000});
   assert(await frame.locator('#start').evaluate(e=>e.classList.contains('begleiter-reward-action')&&getComputedStyle(e,'::after').backgroundImage.startsWith('url(')));
   await frame.locator('#start').tap();
   await frame.waitForFunction(()=>phase==='animation',null,{timeout:5000});
   await frame.waitForFunction(()=>phase==='bereit',null,{timeout:30000});
   await page.locator('#back').click();
   assert.equal(await page.evaluate(()=>window.begleiterMachineAudio()),null);
   console.log('PASS machine auto-start uses audio context created in trusted final Weiter tap, existing replay and teardown:',visibility);
  }
  assert.deepEqual(errors,[]);
  await c.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
