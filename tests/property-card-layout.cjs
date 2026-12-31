const checkPlayModeLabel=require('./play-mode-label.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const views=[[320,640],[390,844],[844,390],[768,1024],[1024,768]];
const shots=process.env.PROPERTY_LAYOUT_SCREENSHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]}));});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'index.html?menu=1');
 await page.waitForFunction(()=>document.querySelector('#offline')?.textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
 await context.setOffline(true);
 async function fonts(selectors){
  await page.evaluate(()=>Promise.all([document.fonts.load('400 24px Andika'),document.fonts.load('700 24px Andika')]));
  assert(await page.evaluate(()=>document.fonts.check('700 24px Andika')));
  const result=await page.evaluate(sels=>sels.map(s=>[s,getComputedStyle(document.querySelector(s)).fontFamily]),selectors);
  assert(result.every(([,f])=>/^Andika/.test(f)),JSON.stringify(result));
 }
 async function size(view,zoom){
  const panel=page.locator('#'+view+' .property-size');
  await panel.locator('summary').click();
  await panel.locator('[data-size-control="font"] [data-size-step="0"]').click();
  if(zoom===200)await panel.locator('[data-size-control="font"] [data-size-step="1"]').evaluate(b=>{for(let i=0;i<10;i++)b.click()});
  assert.equal(await panel.locator('[data-size-control="font"] [data-size-step="0"]').innerText(),zoom+' %');
  await panel.locator('summary').click();
 }
 async function board(){
  const stats=await page.locator('#cards .card').evaluateAll(cards=>cards.map(b=>{
   const r=b.getBoundingClientRect(),f=b.querySelector('.front img'),k=b.querySelector('.back img');
   return {id:b.dataset.id,w:r.width,h:r.height,fit:getComputedStyle(f).objectFit,backFit:getComputedStyle(k).objectFit,fw:f.naturalWidth,fh:f.naturalHeight,bw:k.naturalWidth,bh:k.naturalHeight};
  }));
  assert.equal(stats.length,6);
  assert(stats.every(c=>Math.abs(c.w-c.h*4/3)<1.5&&Math.abs(c.w-stats[0].w)<1&&c.fit==='contain'&&c.backFit==='contain'&&c.fw===1448&&c.fh===1086&&c.bw===1448&&c.bh===1086),JSON.stringify(stats));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
 }
 for(const [w,h] of views)for(const zoom of [100,200]){
  await page.setViewportSize({width:w,height:h});
  await page.goto(base+'eigenschaften.html');
  if(await page.locator('#collectionDialog[open]').isVisible())await page.locator('#collectionDialog').getByRole('button',{name:'Neue Runde',exact:true}).click();
  await size('start',zoom);
  await fonts(['body','#collectionFont','#collectionGameNav a','.collection-profile','#modeSolo','#startGame','#levelToggle','.play-instructions summary','#puzzleImageDialog']);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'setup overflow '+w+' '+zoom);
  await page.locator('#startGame').click();
  await size('game',zoom);
  await page.evaluate(async()=>Promise.all([...document.querySelectorAll('#cards img')].map(i=>i.decode())));
  await board();
  await checkPlayModeLabel(page,'#collectionGameNav',shots,w+'x'+h+'-'+zoom);
  assert.equal(await page.locator('#game .study-help:visible').count(),0);
  assert.match(await page.locator('#message').innerText(),/in Ruhe an und merke dir, wo sie liegen/);
  assert.match(await page.locator('#message').innerText(),/groß zu lesen/);
  if(shots)await page.screenshot({path:shots+'/'+w+'x'+h+'-'+zoom+'-instructions.png',fullPage:true});

  if(shots)await page.locator('#cards').screenshot({path:shots+'/'+w+'x'+h+'-'+zoom+'-board.png'});
  await page.locator('#cards .card').first().click();
  await page.locator('#cardPreview[open]').waitFor();
  await page.locator('#previewImage').evaluate(i=>i.decode());
  assert(await page.locator('#cardPreview').evaluate(d=>{
    const i=d.querySelector('#previewImage'), b=d.querySelector('#previewClose'), r=i.getBoundingClientRect(), br=b.getBoundingClientRect(), dr=d.getBoundingClientRect();
    return d.scrollWidth<=d.clientWidth+1&&br.top>=dr.top-1&&br.bottom<=dr.bottom+1&&br.top>=r.top&&
     (innerWidth<=innerHeight||innerHeight>520||r.top>=dr.top-1&&r.bottom<=dr.bottom+1);
  }),'enlarged card: close visible, no horizontal overflow, landscape image in view');

  if(shots)await page.screenshot({path:shots+'/'+w+'x'+h+'-'+zoom+'-card-preview.png'});
  await fonts(['#cardPreview','#previewTitle','#previewClose','#previewDescription']);
  // All original images through the production preview implementation (no substitution).
  const images=await page.evaluate(async()=>{
    const result=[];
    for(const c of MEMORY_CARDS){
      previewCard(c);
      const img=document.getElementById('previewImage');await img.decode();
      const r=img.getBoundingClientRect();
      result.push({id:c.id,w:r.width,h:r.height,nw:img.naturalWidth,nh:img.naturalHeight,fit:getComputedStyle(img).objectFit});
    }
    return result;
  });
  assert.equal(new Set(images.map(i=>i.id)).size,30);
  assert(images.every(i=>i.nw===1448&&i.nh===1086&&i.fit==='contain'&&Math.abs(i.w-i.h*4/3)<2),JSON.stringify(images));
  await page.locator('#previewClose').click();
  await page.waitForFunction(()=>window.history.state?.view==='round'&&!window.history.state.overlay);
  await page.locator('#ready').click();assert.equal(await page.locator('#fanLabel').isVisible(),false);assert.match(await page.locator('#message').innerText(),/Fragekarte/);await page.locator('#fan button').last().click();
  await fonts(['#question','#message','#progress','#phase']);
  const wrong=await page.evaluate(()=>field.find(c=>!E.matches(c,question))?.id);
  if(wrong){await page.locator('#cards [data-id="'+wrong+'"]').click();assert.equal(await page.locator('#game').getAttribute('data-stage'),'wrong');assert(await page.locator('#wrongContinue').isVisible());assert.match(await page.locator('#message').innerText(),/passt noch nicht/);await page.locator('#wrongContinue').click();assert.equal(await page.locator('#game').getAttribute('data-stage'),'answer');}
  const correct=await page.evaluate(()=>field.find(c=>E.matches(c,question)).id);
  await page.locator('#cards [data-id="'+correct+'"]').click();
  await page.locator('#successReading[open]').waitFor();
  await page.locator('#successReadImage').evaluate(i=>i.decode());
  await fonts(['#successReading','#successReadTitle','#successReadHint','#successReadNext']);
  const dialog=await page.evaluate(()=>{
   const d=document.getElementById('successReading'),i=document.getElementById('successReadImage'),b=document.getElementById('successReadNext'),l=b.querySelector('.banner-label'),r=i.getBoundingClientRect(),lr=l.getBoundingClientRect(),br=b.getBoundingClientRect(),dr=d.getBoundingClientRect(),tr=document.getElementById('successReadTitle').getBoundingClientRect();
   return {fit:getComputedStyle(i).objectFit,nw:i.naturalWidth,nh:i.naturalHeight,w:r.width,h:r.height,scroll:d.scrollWidth,client:d.clientWidth,labelLeft:lr.left,labelRight:lr.right,buttonLeft:br.left,buttonRight:br.right,scrollTop:d.scrollTop,dialogTop:dr.top,dialogBottom:dr.bottom,titleTop:tr.top,imageTop:r.top,imageBottom:r.bottom,labelTop:lr.top,labelBottom:lr.bottom,buttonTop:br.top,buttonBottom:br.bottom,scrollable:d.scrollHeight>d.clientHeight+3};
  });
  assert(dialog.fit==='contain'&&dialog.nw===1448&&dialog.nh===1086&&dialog.w>0&&dialog.h>0&&dialog.scroll<=dialog.client+3&&dialog.labelLeft>=dialog.buttonLeft-1&&dialog.labelRight<=dialog.buttonRight+1&&dialog.labelTop>=dialog.buttonTop-1&&dialog.labelBottom<=dialog.buttonBottom+1&&dialog.scrollTop<=1&&dialog.titleTop>=dialog.dialogTop&&dialog.imageTop>=dialog.dialogTop&&dialog.imageBottom<=dialog.dialogBottom+1,JSON.stringify(dialog));
  if(w>h && h<=520){
   assert(await page.locator('#successReadNext').evaluate(b=>{
    const d=b.closest('dialog'),r=b.getBoundingClientRect(),dr=d.getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    return r.top>=dr.top-1&&r.bottom<=dr.bottom+1&&r.top>=0&&r.bottom<=innerHeight+1&&b.contains(hit)&&d.scrollTop<=1;
   }),'Weiter must be visible and tappable without dialog scrolling '+w+' '+zoom);
  }
  if(shots)await page.locator('#successReading').screenshot({path:shots+'/'+w+'x'+h+'-'+zoom+'-reading.png'});
  if(dialog.scrollable){
   await page.locator('#successReadNext').scrollIntoViewIfNeeded();
   const accessible=await page.locator('#successReadNext').evaluate(b=>{
    const d=b.closest('dialog'),r=b.getBoundingClientRect(),dr=d.getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    return r.top>=dr.top-1&&r.bottom<=dr.bottom+1&&b.contains(hit);
   });
   assert(accessible,'scroll to Weiter '+w+' '+zoom);
   if(shots)await page.locator('#successReading').screenshot({path:shots+'/'+w+'x'+h+'-'+zoom+'-reading-scroll.png'});
  }
  // Reload the actual saved success state, then confirm the found card is still recognizable and disabled.
  await page.evaluate(()=>CollectionSession.flush());
  await page.reload();await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();
  const foundCard=page.locator('#cards [data-id="'+correct+'"]');
  assert(await foundCard.isDisabled());
  assert.match(await foundCard.getAttribute('aria-label'),/gefunden/);
  const props=await foundCard.locator('.front').evaluate(e=>({opacity:Number(getComputedStyle(e).opacity),filter:getComputedStyle(e).filter}));
  assert(props.opacity>=.7&&props.opacity<1&&props.filter.includes('grayscale'),JSON.stringify(props));
  assert(await foundCard.locator('.front img').evaluate(async img=>{await img.decode();return img.naturalWidth>0&&getComputedStyle(img).objectFit==='contain';}));
  if(shots)await page.screenshot({path:shots+'/'+w+'x'+h+'-'+zoom+'-found.png',fullPage:true});

  await page.locator('#reset').click();await page.locator('#start').waitFor();
  console.log('PASS offline properties: all 30 originals, 4:3 cards/back, Andika, Aa, preview, feedback, found card and saved round:',w+'x'+h,zoom+'%');
 }
 assert.deepEqual(errors,[]);
 await context.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

