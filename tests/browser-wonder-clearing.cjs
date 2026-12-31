const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});await ctx.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}],activeId:'anna'}));});
// Instrument native media calls only in the same-origin clearing iframe.
await ctx.addInitScript(()=>{if(window===top||!location.pathname.endsWith('/synonymmemory/wonder-clearing.html'))return;const write=(event,el)=>{if((el.currentSrc||el.src).includes('/wonder-assets/koshi-lichtung-'))(top.__wonderAudio??=[]).push(event);};const play=HTMLMediaElement.prototype.play,pause=HTMLMediaElement.prototype.pause;HTMLMediaElement.prototype.play=function(){write('play',this);return play.apply(this,arguments)};HTMLMediaElement.prototype.pause=function(){write('pause',this);return pause.apply(this,arguments)};});
const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('**/synonymmemory/app.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(path.join(__dirname,'../synonymmemory/app.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.__synState=()=>({deck,phase,open,turn,scores,found:[...found],roundId});})();')}));
async function round(mode=1,alreadyStarted=false){if(!alreadyStarted){await page.locator('[data-mode="'+mode+'"]').click();await page.locator('#syn-pairs-toggle').click();await page.locator('[data-count="6"]').click();await page.locator('#syn-start').click();}for(let n=0;n<6;n++){const positions=await page.evaluate(()=>{const s=__synState(),id=s.deck.find(c=>!s.found.includes(c.id)).id;return s.deck.map((c,i)=>c.id===id?i:-1).filter(i=>i>=0)});await page.locator('#syn-board button').nth(positions[0]).click();assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false,'No intermediate dialog after first card');assert.equal(await page.locator('#syn-board button.open').count(),1);await page.locator('#syn-board button').nth(positions[1]).click();await page.locator('#syn-yes').click();await page.locator('#syn-next').click();}if(await page.locator('#syn-celebration').isVisible())await page.locator('#syn-skip-jubel').click();await page.locator('#syn-end').waitFor({state:'visible'});}
async function resume(){await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();}
const count=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('memory-progress-v1:anna')||'{}').wonderClearing?.count||0);
await page.goto(base+'synonymmemory/index.html');
const pairTile=page.locator('#syn-pairs-toggle'),pictureTile=page.locator('#syn-success-toggle');
for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768]]){
 await page.setViewportSize({width,height});
 assert.equal(await page.locator('.setting-panel:visible').count(),0);
 await page.locator('.setting-tile img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
 assert.equal((await pairTile.boundingBox()).y,(await pictureTile.boundingBox()).y);
 assert.equal((await pairTile.boundingBox()).width,(await pictureTile.boundingBox()).width);
 await pairTile.press('Enter');
 assert.equal(await page.locator('#syn-pairs-setup button:visible').count(),4);
 await pictureTile.click();
 assert.equal(await pairTile.getAttribute('aria-expanded'),'false');
 await page.keyboard.press('Escape');
 assert.equal(await pictureTile.getAttribute('aria-expanded'),'false');
}
await page.setViewportSize({width:393,height:852});
await pictureTile.click();
await page.locator('#syn-success-manual').click();
for(const preview of await page.locator('#syn-success-choices button').all()){
 assert.equal(await preview.evaluate(button=>getComputedStyle(button,'::before').content),'none');
 assert.equal(await preview.evaluate(button=>getComputedStyle(button).backgroundColor),'rgba(0, 0, 0, 0)');
 await preview.locator('img').evaluate(image=>image.decode());
 assert((await preview.locator('strong').boundingBox()).y>(await preview.locator('img').boundingBox()).y);
}
await page.getByRole('button',{name:'Meine Wunderwesen-Lichtung 0 von 10',exact:true}).click();await round();assert.equal(await count(),0,'only claim grants a creature');assert(await page.locator('#syn-wonder-see').isVisible());await page.reload();await resume();assert(await page.locator('#syn-wonder-see').isVisible());await page.locator('#syn-wonder-see').click();assert.equal(await count(),1);let frame=page.frameLocator('#syn-wonder-frame');await frame.locator('.creature').waitFor();await frame.locator('#audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+5000;function check(){if(koshiMusic&&!koshiMusic.paused&&koshiMusic.currentTime>.05)return resolve();if(Date.now()>end)return reject(Error('Koshi did not play on fresh clearing arrival'));setTimeout(check,50)}check()}));assert.equal(await frame.locator('#caption').isVisible(),false);assert.equal(await frame.locator('#message').innerText(),'Tippe ein Wunderwesen an, um es wieder zum Leben zu erwecken.');assert.equal(await frame.locator('.creature').count(),1);await frame.locator('.creature:not(.arriving)').waitFor();assert.equal(await frame.locator('.arriving').count(),0,'short arrival ended');await frame.locator('#audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+10000;function check(){if(active&&performance.now()-active.start>=defs[active.i][3]-450&&!koshiMusic.paused&&koshiMusic.currentTime>7)return resolve();if(Date.now()>end)return reject(Error('Koshi ended before the new creature animation'));setTimeout(check,40)}check()}));await frame.locator('.creature:not(.greeting):not(.arriving)').first().waitFor();assert(await frame.locator('#audio').evaluate(()=>!koshiMusic.paused&&playingMusic===koshiMusic&&koshiMusic.currentSrc.endsWith('/koshi-lichtung-8800.m4a')),'Koshi fades after the figure returns');await frame.locator('#audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+4000;function check(){if(playingMusic===null&&koshiMusic.paused&&koshiMusic.currentTime===0)return resolve();if(Date.now()>end)return reject(Error('Koshi fade did not finish'));setTimeout(check,40)}check()}));await frame.locator('.creature').first().click({force:true});assert.equal(await count(),1);assert.equal(await frame.locator('.arriving').count(),0,'touch repeats only local greeting');
await page.reload();await resume();frame=page.frameLocator('#syn-wonder-frame');await frame.locator('.creature').waitFor();assert.equal(await frame.locator('.arriving').count(),0,'saved creatures appear immediately');assert.equal(await count(),1);await page.locator('#syn-wonder-close').click();await page.locator('#syn-wonder-see').click();assert.equal(await count(),1,'same completed round cannot grant twice');await page.locator('#syn-wonder-close').click();await page.locator('#syn-again').click();assert.equal(await page.locator('#syn-board button').count(),12);assert.equal(await page.evaluate(()=>__synState().found.length),0);await round(1,true);await page.locator('#syn-wonder-see').click();assert.equal(await count(),2);await frame.locator('#audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+5000;function check(){if(koshiMusic&&!koshiMusic.paused&&koshiMusic.currentTime>.05)return resolve();if(Date.now()>end)return reject(Error('Koshi did not start before leaving clearing'));setTimeout(check,30)}check()}));
const playCount=await page.evaluate(()=>__wonderAudio.filter(e=>e==='play').length);const beforeClose=await page.evaluate(()=>__wonderAudio.length);
await page.locator('#syn-wonder-close').click();assert(await page.evaluate(before=>__wonderAudio.slice(before).includes('pause'),beforeClose),'Weiter immediately pauses the old clearing audio');
await page.locator('#syn-again').click();await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>__wonderAudio.filter(e=>e==='play').length),playCount,'repeat never starts a hidden clearing cue');assert.equal(await page.locator('#syn-board button').count(),12);
await page.locator('#syn-back').click();await page.evaluate(()=>CollectionSession.clear('synonymmemory'));await round(2);assert.equal(await page.locator('#syn-wonder-invitation').isVisible(),false);assert.match(await page.locator('#syn-end-text').innerText(),/6 Paare/);assert.equal(await count(),2,'duo keeps pair scores only');
await page.goto(base+'index.html?menu=1');await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1'));p.activeId='ben';localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(p))});await page.goto(base+'synonymmemory/index.html');await page.locator('#syn-success-toggle').click();await page.locator('#syn-view-clearing').click();frame=page.frameLocator('#syn-wonder-frame');await frame.locator('#count').waitFor();assert.equal(await frame.locator('.creature').count(),0,'Ben has a separate empty clearing');assert.equal(await count(),2);
// Ten saved creatures, two independent zooms and four screen formats.
await page.locator('#syn-wonder-close').click();await page.evaluate(()=>{const state=JSON.parse(localStorage.getItem('memory-progress-v1:ben')||'{}');state.wonderClearing={version:1,count:10,roundIds:Array.from({length:10},(_,i)=>'test-'+i)};localStorage.setItem('memory-progress-v1:ben',JSON.stringify(state))});await page.locator('#syn-success-toggle').click();await page.locator('#syn-view-clearing').click();frame=page.frameLocator('#syn-wonder-frame');await frame.locator('.creature').last().waitFor();assert.equal(await frame.locator('.creature').count(),10);
for(const viewport of [{width:393,height:852},{width:852,height:393},{width:768,height:1024},{width:1024,height:768}]){await page.setViewportSize(viewport);await page.waitForTimeout(150);fs.mkdirSync('/tmp/issue88',{recursive:true});await page.screenshot({path:'/tmp/issue88/clearing-'+viewport.width+'x'+viewport.height+'.png'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));const before=await frame.locator('#scene').evaluate(e=>e.getBoundingClientRect().width);await frame.locator('#fontZoom').evaluate(e=>{e.value='150';e.dispatchEvent(new Event('input',{bubbles:true}))});const after=await frame.locator('#scene').evaluate(e=>e.getBoundingClientRect().width);assert(Math.abs(before-after)<1,'text zoom keeps picture width');const font=await frame.locator('#message').evaluate(e=>getComputedStyle(e).fontSize);await frame.locator('#boardZoom').evaluate(e=>{e.value='170';e.dispatchEvent(new Event('input',{bubbles:true}))});assert.equal(await frame.locator('#message').evaluate(e=>getComputedStyle(e).fontSize),font);assert(await frame.locator('#scene').evaluate(e=>e.getBoundingClientRect().width)>before*1.6);await frame.locator('#boardZoom').evaluate(e=>{e.value='100';e.dispatchEvent(new Event('input',{bubbles:true}))});await frame.locator('#fontZoom').evaluate(e=>{e.value='100';e.dispatchEvent(new Event('input',{bubbles:true}))});await page.screenshot({path:'/tmp/wonder-'+viewport.width+'x'+viewport.height+'.png',fullPage:true});}
// Physical pointer events, not forced DOM events. The coordinate hit test must identify
// every creature on all four formats, regardless of overlapping transparent rectangles.
const touch=await browser.newContext({hasTouch:true,viewport:{width:393,height:852},serviceWorkers:'block'});
const clearing=await touch.newPage();clearing.on('pageerror',e=>errors.push(e.message));
await clearing.goto(base+'synonymmemory/wonder-clearing.html?count=10');
await clearing.waitForFunction(()=>loaded);
for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768]]){
 await clearing.setViewportSize({width,height});await clearing.waitForTimeout(100);
 for(let i=0;i<10;i++){
  const creature=clearing.locator('.creature').nth(i);
  await creature.scrollIntoViewIfNeeded();
  const b=await creature.boundingBox();await clearing.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
  assert.equal(await clearing.evaluate(()=>active?.i),i,'tap selects correct creature '+i+' at '+width+'x'+height);
  assert(await creature.evaluate(e=>e.classList.contains('greeting')));
  await clearing.evaluate(()=>stop());
 }
}
await clearing.locator('.creature').nth(9).focus();await clearing.keyboard.press('Enter');
assert.equal(await clearing.evaluate(()=>active?.i),9,'keyboard replays Flirr');
await clearing.evaluate(()=>stop());
await clearing.goto(base+'synonymmemory/wonder-clearing.html?count=3');await clearing.waitForFunction(()=>loaded);
assert.equal(await clearing.locator('.creature').count(),3,'locked creatures are not interactive');
assert.equal(await clearing.evaluate(()=>hitAt(boxes[9].x,boxes[9].y)),-1);
await touch.close();
assert.deepEqual(errors,[]);console.log('PASS actual six-pair solo rounds, completed-round resume, one-second single arrival, no duplicate awards, duo, child isolation and four-format independent zooms');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});

