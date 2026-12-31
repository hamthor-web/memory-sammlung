const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROME_BIN});
 try {
  const context = await browser.newContext({viewport:{width:360,height:780}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  if(await page.locator('#login').evaluate(e=>e.open)){
   await page.locator('#name').fill('Rückmeldungstest');
   await page.locator('#newProfile button').click();
  }
  await context.setOffline(true);
  await page.goto(base+'prototypen/begleiter-memory/index.html');
  await page.waitForFunction(()=>document.body.classList.contains('begleiter-layout'));
  fs.mkdirSync('/tmp/begleiter-layout',{recursive:true});
  const phase=()=>page.evaluate(()=>game.phase);
  const card=i=>page.locator('#board [data-index="'+i+'"]');
  const index=right=>page.evaluate(right=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)===right),right);
  const done=()=>page.evaluate(()=>game.cards.filter(c=>c.done).length);
  const advance=()=>page.locator('#next').click();
  const retry=()=>page.waitForFunction(()=>game.phase!=='miss',null,{timeout:5000});
  async function begin(visibility,variant,direction,mode=1){
   await page.evaluate(({visibility,variant,direction,mode})=>{
    Object.assign(setup,{mode,visibility,variant,direction,count:4});
    startRound();
   },{visibility,variant,direction,mode});
   if(visibility==='memory')await page.locator('#ready').click();
   assert.equal(await phase(),'search');
   // The existing generator may pick a valid cue matching every card.
   // Select an actual mixed-match cue from this deck, not a random one.
   const mixed=await page.evaluate(()=>{
    const candidates=game.cards.flatMap(c=>[...queryWords(c,game.direction)].map(word=>({kind:c.kind,word})));
    const chosen=candidates.find(q=>game.cards.some(c=>matches(q,c,game.direction))&&game.cards.some(c=>!matches(q,c,game.direction)));
    if(!chosen)return false;game.query=chosen;updateGame();return true;
   });
   assert(mixed,'test deck must contain an actually incorrect choice');
  }
  let checks=0;
  for(const visibility of ['open','memory']){
   await page.setViewportSize(visibility==='open'?{width:360,height:780}:{width:915,height:412});
   for(const variant of ['articles','mixed','verbs'])for(const direction of ['word','partner']){
    await begin(visibility,variant,direction);
    const wrong=await index(false);
    assert(wrong>=0);
    await card(wrong).click();
    assert.equal(await phase(),'miss');
    assert(await card(wrong).evaluate(e=>e.classList.contains('begleiter-wrong-shake')));
    assert.equal(await done(),0);
    assert.match(await page.locator('#feedback').textContent(),/Versuch es noch einmal/);
    assert(await page.locator('#part-hint').isHidden());
    await retry(); // No additional tap is required.
    assert.equal(await phase(),'search');
    const before=await page.evaluate(()=>({query:game.query,points:game.points.slice(),id:game.id}));
    const right=await index(true);
    await card(right).click();
    assert.equal(await phase(),'hit');
    assert.match(await page.locator('#feedback').textContent(),/^Richtig!/);
    assert(await page.locator('#next').isVisible());
    assert(await page.locator('#begleiter-confirmation').isVisible());
    assert.equal(await page.locator('#board button:enabled').count(),0);
    assert.equal(await done(),0);
    assert.deepEqual(await page.evaluate(()=>readRound().points),before.points);
    if(variant==='articles'&&direction==='word'){
     await page.screenshot({path:'/tmp/begleiter-layout/feedback-'+visibility+'.png',fullPage:true});
     await page.waitForTimeout(1800);
     assert.equal(await phase(),'hit');
    }
    await advance();
    assert(await page.locator('#begleiter-confirmation').isHidden());
    assert.equal(await done(),1);
    assert.equal(await page.evaluate(()=>game.points[0]),1);
    assert.equal(await page.evaluate(()=>readRound().points[0]),1);
    assert.equal(await phase(),'search');
    checks++;
   }
  }
  // At both Aa settings the two content rows stay together and the button
  // is visible even on short landscape screens and a scrolled tablet.
  for(const viewport of [{width:320,height:640},{width:390,height:844},{width:844,height:390},{width:768,height:1024},{width:1180,height:820}]){
   for(const size of [1,2]){
    await page.setViewportSize(viewport);
    await begin('open','verbs','partner');
    await page.evaluate(size=>{document.getElementById('game').style.setProperty('--type-size',size);},size);
    await card(await index(true)).click();
    const geometry=await page.evaluate(()=>{
     const panel=document.querySelector('#begleiter-confirmation'),feedback=document.querySelector('#feedback'),next=document.querySelector('#next');
     const p=panel.getBoundingClientRect(),f=feedback.getBoundingClientRect(),n=next.getBoundingClientRect(),b=document.getElementById('board').getBoundingClientRect();
     return {panel:[p.left,p.top,p.right,p.bottom],signal:[f.top,f.bottom],button:[n.left,n.top,n.right,n.bottom],
      board:[b.top,b.bottom],height:innerHeight,width:innerWidth,sign:getComputedStyle(next,'::after').backgroundImage.startsWith('url('),
      font:getComputedStyle(feedback).fontFamily,overflow:feedback.scrollWidth>feedback.clientWidth+1};
    });
    assert(geometry.panel[0]>=0&&geometry.panel[1]>=0&&geometry.panel[2]<=geometry.width+1&&geometry.panel[3]<=geometry.height+1,JSON.stringify(geometry));
    assert(geometry.button[1]>=geometry.signal[1]&&geometry.button[3]<=geometry.panel[3]+1,JSON.stringify(geometry));
    assert(geometry.panel[1]<geometry.board[1]&&geometry.panel[3]>geometry.board[0],JSON.stringify(geometry));
    assert(geometry.sign&&!geometry.overflow&&/^Andika/i.test(geometry.font));
    await page.screenshot({path:'/tmp/begleiter-layout/confirmation-'+viewport.width+'x'+viewport.height+'-'+size+'.png'});
    await advance();
   }
  }
  // Compare an actual found picture + word (not the text-only verb variant)
  // with the other three games at identical comparison viewports.
  for(const viewport of [{width:320,height:640},{width:390,height:844},{width:844,height:390},{width:768,height:1024},{width:1024,height:768}])for(const size of [1,2]){
   await page.setViewportSize(viewport);
   await begin('memory','articles','word');
   await page.evaluate(size=>{document.getElementById('game').style.setProperty('--type-size',size);},size);
   await card(await index(true)).click();await advance();
   const matched=page.locator('#board .card[data-state="done"]');
   assert.equal(await matched.count(),1);
   const appearance=await matched.evaluate(async c=>{
    const i=c.querySelector('img'),l=c.querySelector('.card-word');await i.decode();
    return {disabled:c.disabled,filter:getComputedStyle(c).filter,opacity:Number(getComputedStyle(c).opacity),visible:i.naturalWidth>0&&i.getBoundingClientRect().height>0,word:l.textContent};
   });
   assert(appearance.disabled&&appearance.filter.includes('grayscale(1)')&&appearance.opacity<1&&appearance.visible&&appearance.word,JSON.stringify(appearance));
   await page.screenshot({path:'/tmp/begleiter-layout/'+viewport.width+'x'+viewport.height+'-Aa'+size*100+'-found.png',fullPage:true});
  }
  await page.evaluate(()=>document.getElementById('game').style.setProperty('--type-size',1));
  // Wrong twice still reveals the solution, without awarding a self-found point.
  await begin('open','articles','partner');
  const wrong=await index(false);
  await card(wrong).click();await retry();await card(wrong).click();
  assert.equal(await phase(),'solution');
  assert(await card(wrong).evaluate(e=>e.classList.contains('begleiter-wrong-shake')));
  assert(await page.locator('#next').isVisible());
  await page.waitForTimeout(1700);
  assert.equal(await phase(),'solution');
  await page.locator('#next').click();
  assert(await page.locator('#begleiter-confirmation').isHidden());
    assert.equal(await done(),1);
  assert.equal(await page.evaluate(()=>game.points[0]),0);
  // Leaving during feedback keeps the pending hit rather than charging it twice.
  await begin('memory','mixed','word');
  await card(await index(true)).click();
  await page.evaluate(()=>document.getElementById('back').click());
  await page.waitForTimeout(1700);
  assert.equal(await page.evaluate(()=>readRound().phase),'hit');
  await page.reload();
  await page.locator('#resume').click();
  assert.equal(await phase(),'hit');
  assert(await page.locator('#next').isVisible());
    assert(await page.locator('#begleiter-confirmation').isVisible());
  await advance();
  assert(await page.locator('#begleiter-confirmation').isHidden());
    assert.equal(await done(),1);
  assert.equal(await page.evaluate(()=>game.points[0]),1);
  for(let i=1;i<4;i++){await card(await index(true)).click();await advance();}
  assert.equal(await phase(),'finish');await page.screenshot({path:'/tmp/begleiter-layout/audit-finish.png',fullPage:true});
  assert.equal(await page.evaluate(()=>game.points[0]),4);
  const finished=await page.evaluate(()=>checkpoint());
  await page.waitForTimeout(1700);
  assert.deepEqual(await page.evaluate(()=>checkpoint()),finished);
  // Two players: an incorrect attempt continues to hand over, a correct one advances.
  await begin('memory','verbs','partner',2);
  const bad=await index(false);await card(bad).click();await retry();
  assert.equal(await phase(),'handover');
  require('node:fs').mkdirSync('/tmp/issue88',{recursive:true});
  await page.screenshot({path:'/tmp/issue88/begleiter-handoff.png',fullPage:true});
  assert.equal(await page.evaluate(()=>game.player),1);
  await page.locator('#take-turn').click();
  await card(await index(true)).click();await advance();
  assert.deepEqual(await page.evaluate(()=>game.points),[0,1]);
  assert.equal(await page.evaluate(()=>game.player),1);
  // Respect reduced-motion preference without changing scoring or the error state.
  await page.emulateMedia({reducedMotion:'reduce'});
  await begin('open','articles','word');
  const badReduced=await index(false);await card(badReduced).click();
  assert.equal(await card(badReduced).evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await phase(),'miss');
  await page.screenshot({path:'/tmp/issue88/begleiter-wrong.png',fullPage:true});
  await retry();assert.equal(await phase(),'search');
  assert.deepEqual(errors,[]);
  console.log('PASS persistent reading confirmation in',checks,'offline combinations; retries, solution, resume, finish, two-player and reduced motion.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

