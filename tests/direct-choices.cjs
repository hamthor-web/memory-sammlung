const {chromium}=require('playwright'), assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const el=id=>page.locator('#'+id),tap=id=>el(id).tap();
  await ctx.addInitScript(()=>localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa',profiles:[{id:'qa',name:'Test',level:1,count:6}]})));
  for(const tree of [false,true]){
   const key=tree?'tree':'puzzle',toggle=tree?'wordTreesToggle':'puzzleToggle',manual=key+(tree?'Choose':'Manual');
   const panel=tree?'treeOptions':'puzzleDialog',gallery=key+'Gallery',resume=key+'Resume';
   async function open(id){
    await tap(id);
    const ok=await el(id).evaluate(b=>{
     const p=document.getElementById(b.getAttribute('aria-controls')),h=p.querySelector('h2,h3');
     const a=b.getBoundingClientRect(),r=p.getBoundingClientRect(),t=h.getBoundingClientRect();
     return {direct:b.nextElementSibling===p,focus:document.activeElement===b,
      only:document.querySelectorAll('[aria-controls="'+p.id+'"][aria-expanded=true]').length,
      top:a.top,gap:r.top-a.bottom,title:t.top,overflow:p.scrollWidth-p.clientWidth};
    });
    assert(ok.direct&&ok.focus&&ok.only===1&&ok.gap>=0&&ok.gap<=16&&ok.title<page.viewportSize().height&&ok.overflow<=1,id+JSON.stringify(ok));
   }
   await page.goto(base+(tree?'wortmemory/index.html':'eigenschaften.html'));
   await tap(toggle);
   assert(await el(resume).isDisabled());
   await open(gallery);await tap(gallery);await el(panel).waitFor({state:'hidden'});
   await page.evaluate(tree=>{
    if(tree){
     const s=WordTreeStore.createStore(localStorage);
     for(let i=0;i<11;i++){const r=s.award('qa','q'+i,i===10?'mond':'herbst');s.seen('qa',r.run);}
     WordTrees.render();
    }else{
     const ids=PROPERTY_PUZZLES.map(p=>p.id),s=PropertyPuzzleStore.createStore(localStorage,ids);
     for(let i=0;i<3;i++)s.award('qa',{id:'test'+i,puzzle:ids[i===2?1:0],level:3,complete:true});
     s.layout('qa',ids[0],Array.from({length:6},()=>({x:0,y:0,placed:true})));
     if(!s.completed(s.load('qa'),ids[0]))throw Error('Missing completed puzzle');
     PropertyPuzzles.refresh();
    }
   },tree);
   assert(await el(resume).isEnabled());
   for(const max of [false,true]){
    if(max){
     await tap('collectionFont');
     if(tree){
      for(let i=0;i<6;i++)await tap('uiZoomIn');
      await el('collectionFontDialog').getByText('Fertig',{exact:true}).click();
     }else{
      for(let i=0;i<10;i++)await page.locator('#start [data-size-control="font"] [data-size-step="1"]').click();
     }
    }
    for(const [width,height] of [[320,640],[390,844],[844,390],[768,1024],[1024,768]]){
     await page.setViewportSize({width,height});
     await open(manual);await open(resume);
     assert.equal(await el(panel).locator(tree?'#treeChoices button':'#puzzleChoices button').count(),1);
     await open(gallery);
     if(process.env.CHOICE_SHOTS)await page.screenshot({path:process.env.CHOICE_SHOTS+'/'+key+width+'-'+max+'.png'});
     await page.goBack();await el(panel).waitFor({state:'hidden'});
     assert(await el(gallery).evaluate(b=>document.activeElement===b));
     await open(manual);await page.keyboard.press('Escape');await el(panel).waitFor({state:'hidden'});
     await open(resume);await tap(key+'Random');await el(panel).waitFor({state:'hidden'});
     console.log('PASS',key,width,height,max?'max':'100%');
    }
   }
   await open(manual);await tap(toggle);await tap(toggle);assert(await el(panel).isHidden());
   await open(gallery);await page.locator(tree?'[data-mode="2"]':'#modeTwo').click();
   assert(await el(toggle).isHidden());assert(await el(panel).isHidden());
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
