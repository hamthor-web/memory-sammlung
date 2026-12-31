const checkPlayModeLabel=require('./play-mode-label.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const views=[[320,640],[390,844],[844,390],[768,1024],[1024,768]];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]}));});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>document.querySelector('#offline')?.textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  await context.setOffline(true);
  await page.goto(base+'wortmemory/index.html');
  await page.locator('.mode[data-mode="2"]').click();
  await page.locator('#player2Name').fill('Ben');
  await page.locator('#startWordMemory').click();
  const original=await page.evaluate(()=>{CollectionSession.flush();return CollectionSession.progress.loadRound('anna','wortmemory');});
  assert.equal(original.deck.length,12);
  for(const [width,height] of views)for(const zoom of [100,160]){
   await page.setViewportSize({width,height});
   await page.goto(base+'index.html?menu=1');
   await page.evaluate(({original,zoom})=>{if(!MemoryProgress.createStore(localStorage).saveRound('anna','wortmemory',{...original,controlZoom:zoom/100}))throw Error('fixture not persisted');},{original,zoom});
   await page.goto(base+'wortmemory/index.html');
   await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();
   await page.evaluate(()=>Promise.all([document.fonts.load('400 24px Andika'),document.fonts.load('700 24px Andika')]));
   assert(await page.evaluate(()=>document.fonts.check('700 24px Andika')));
   const fonts=await page.evaluate(()=>['body','#collectionFont','#startWordMemory','#collectionFontDialog'].map(sel=>getComputedStyle(document.querySelector(sel)).fontFamily));
   for(const font of fonts)assert.match(font,/^Andika/);
   await checkPlayModeLabel(page,'#collectionGameNav',process.env.WORD_LAYOUT_SCREENSHOTS,width+'x'+height+'-Aa'+zoom);
   const ids=await page.locator('#grid .card').evaluateAll(cards=>cards.map(c=>c.dataset.pair));
   const cards=page.locator('#grid .card');
   await cards.nth(0).click();
   await cards.nth(ids.findIndex(id=>id!==ids[0])).click();
   await page.locator('.compare-card').nth(1).waitFor();
   await page.waitForTimeout(300);
   async function allMotifs(selector,outerSelector){
    const data=await page.evaluate(async({selector,outerSelector})=>{
     const imgs=[...document.querySelectorAll(selector)].slice(0,2);
     const old=imgs.map(i=>i.getAttribute('src')), bad=[], seen=new Set();
     const close=(a,b)=>Math.abs(a-b)<1.1;
     try {
      const pairs=PAIRS.map(p=>[p.a,p.b]);
      for(const pair of pairs){
       for(let j=0;j<2;j++){imgs[j].src=pair[j].img;seen.add(pair[j].img);}
       await Promise.all(imgs.map(i=>i.decode()));
       const results=imgs.map(i=>{const r=i.getBoundingClientRect(),o=i.closest(outerSelector).getBoundingClientRect();return {w:r.width,h:r.height,ow:o.width,oh:o.height,fit:getComputedStyle(i).objectFit,nw:i.naturalWidth,nh:i.naturalHeight};});
       if(results.some(r=>r.fit!=='contain'||r.nw!==r.nh||r.nw<=0||!close(r.w,r.h)||!close(r.ow,r.oh))||!close(results[0].w,results[1].w))bad.push({pair,results});
      }
     }finally{imgs.forEach((i,j)=>i.src=old[j]);await Promise.all(imgs.map(i=>i.decode()));}
     return {bad,count:seen.size};
    },{selector,outerSelector});
    assert.equal(data.count,40);
    assert.deepEqual(data.bad,[]);
   }
   await allMotifs('.compare-card img','.compare-card');
   // Both comparison buttons must be fully in view, even on a short landscape phone.
   for(const b of await page.locator('.compare-card').all()){
    const r=await b.boundingBox();assert(r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,JSON.stringify(r));
   }
   if(process.env.WORD_LAYOUT_SCREENSHOTS){fs.mkdirSync(process.env.WORD_LAYOUT_SCREENSHOTS,{recursive:true});await page.screenshot({path:process.env.WORD_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa'+zoom+'-compare.png'});}
   await page.locator('.compare-card').first().click();await page.locator('.compare-card').first().click();
   await page.locator('#collectionDialog').getByRole('button',{name:'Ich bin bereit',exact:true}).click();
   const pair=page.locator('#grid [data-pair="'+ids[0]+'"]');
   await pair.nth(0).click();await pair.nth(1).click();
   await page.locator('#choices').waitFor();
   await allMotifs('.choice img','.choice');
   const quiz=await page.locator('.quiztext').evaluate(el=>({font:getComputedStyle(el).fontFamily,size:parseFloat(getComputedStyle(el).fontSize),sw:el.scrollWidth,cw:el.clientWidth}));
   assert.match(quiz.font,/^Andika/);assert(quiz.size>=17*zoom/100&&quiz.sw<=quiz.cw+1);
   const panel=await page.locator('#panel').evaluate(el=>({sw:el.scrollWidth,cw:el.clientWidth}));assert(panel.sw<=panel.cw+1);
   if(width>height&&height<=520){
    const bounds=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return {sentenceRight:r('.quiztext').right,choiceLeft:r('.choices').left};});
    assert(bounds.sentenceRight<=bounds.choiceLeft+1,'short landscape must place sentence beside pictures');
   }
   if(process.env.WORD_LAYOUT_SCREENSHOTS)await page.screenshot({path:process.env.WORD_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa'+zoom+'-quiz.png'});
   const answer=await page.evaluate(()=>pendingQuiz.question.answer);
   await page.locator('.choice').nth(answer==='a'?1:0).click();
   assert.match(await page.locator('#feedback').innerText(),/Schau noch einmal/);
   await page.locator('.choice').nth(answer==='a'?0:1).click();
   await page.locator('#modal').waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>found),1);
   const finished=await page.locator('#grid .card.matched').evaluateAll(async cards=>{
    await Promise.all(cards.map(c=>c.querySelector('.front img').decode()));
    return cards.map(c=>({filter:getComputedStyle(c.querySelector('.front')).filter,fit:getComputedStyle(c.querySelector('.front img')).objectFit,flipped:c.classList.contains('flipped'),loaded:c.querySelector('.front img').naturalWidth>0}));
   });
   assert.equal(finished.length,2);assert(finished.every(c=>c.filter.includes('grayscale(1)')&&c.fit==='contain'&&c.flipped&&c.loaded),JSON.stringify(finished));
   if(process.env.WORD_LAYOUT_SCREENSHOTS)await page.screenshot({path:process.env.WORD_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa'+zoom+'-found.png',fullPage:true});

   const board=await page.locator('#grid .card').evaluateAll(cards=>cards.map(c=>{const r=c.getBoundingClientRect();return {w:r.width,h:r.height,front:getComputedStyle(c.querySelector('.front img')).objectFit,back:getComputedStyle(c.querySelector('.back img')).objectFit};}));
   assert(board.every(c=>Math.abs(c.w-c.h)<1.1&&c.front==='contain'&&c.back==='contain'));
   console.log('PASS offline word comparison and sentence choice, all 40 motives, square board, Andika, correction and handoff: '+width+'x'+height+' Aa '+zoom+'%');
  }
  // Resume a predictable two-player deck through the regular menu.
  const labels=['In dieses Tor fliegt beim Fußball der Ball.','Die Krone ist der obere Teil eines Baumes mit vielen Ästen und Blättern.'];
  const questions=[
   ['bad',2,'Heute ist es warm. Die Kinder gehen ins Bad schwimmen.'],
   ['bad',3,'Am Wochenende schwimmen die Kinder im Bad um die Wette.'],
   ['fluegel',3,'Im Saal steht ein großer schwarzer Flügel.']
  ];
  const pairIds=['tor','krone','bad','fluegel','hahn','birne'];
  const deck=pairIds.flatMap(pairId=>['a','b'].map(side=>({pairId,side})));
  for(const [width,height] of [[390,844],[844,390]])for(const zoom of [100,160]){
   await page.setViewportSize({width,height});
   await page.goto(base+'index.html?menu=1');
   await page.evaluate(round=>{if(!MemoryProgress.createStore(localStorage).saveRound('anna','wortmemory',round))throw Error('round missing');},{...original,pairIds,deck,controlZoom:zoom/100});
   await page.locator('a[href="wortmemory/index.html"]').click();
   await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();
   const read=selector=>page.locator(selector+' .word-captioned svg').evaluateAll(nodes=>nodes.map(el=>el.textContent.trim().replace(/\s+/g,' ')));
   assert.deepEqual(await read('#grid'),labels);
   for(const i of [0,3])await page.locator('#grid .card').nth(i).click();
   await page.locator('.compare-card').nth(1).waitFor();
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(300);
   assert.deepEqual(await read('#compareTray'),labels);
   const shot=async name=>{if(process.env.WORD_LAYOUT_SCREENSHOTS)await page.screenshot({path:process.env.WORD_LAYOUT_SCREENSHOTS+'/'+width+'-'+zoom+'-'+name+'.png'});};
   await shot('captions');
   for(let i=0;i<2;i++)await page.locator('.compare-card').first().click();
   await page.getByRole('button',{name:'Ich bin bereit',exact:true}).click();
   for(const [id,index,text] of questions){
    await page.evaluate(({id,index})=>{
     const pair=PAIRS.find(p=>p.id===id);
     pendingQuiz={pair,entries:[],question:pair.questions[index]};
     showQuiz(pair);
    },{id,index});
    assert.equal(await page.locator('.quiztext').innerText(),text);
    assert.equal(await page.evaluate(()=>pendingQuiz.question.answer),'b');
    assert(await page.locator('.quiztext').evaluate(e=>getComputedStyle(e).fontFamily.startsWith('Andika')&&e.scrollWidth<=e.clientWidth+1));
    await shot(id+index);
    await page.locator('.choice').first().click();
    assert.match(await page.locator('#feedback').innerText(),/Schau noch einmal/);
    await page.locator('.choice').last().click();
    assert.match(await page.locator('#feedback').innerText(),/Richtig/);
    await page.locator('#modal').waitFor({state:'hidden'});
   }
   console.log('PASS offline Tor/Krone, Bad 3/4 and Flügel 4',width,height,zoom);
  }
  assert.deepEqual(errors,[]);
  await context.close();
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
