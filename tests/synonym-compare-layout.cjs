const checkPlayModeLabel=require('./play-mode-label.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const views=[[320,640],[390,844],[844,390],[768,1024],[1024,768]];
const profile={activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]};
const cases=[['Schaufel','Zündholz'],['Gummistiefel','Zündholz']];
const near=(a,b,message)=>assert(Math.abs(a-b)<1.1,message+': '+a+' / '+b);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(state=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(state));},profile);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Populate the actual production cache; subsequent navigation uses only cached files.
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>document.querySelector('#offline')?.textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  await context.setOffline(true);
  await page.goto(base+'synonymmemory/index.html');
  // Create a valid round through the real setup and persist its actual snapshot.
  await page.locator('[data-mode="2"]').click();
  await page.locator('#syn-name2').fill('Ben');
  await page.locator('#syn-start').click();
  const original=await page.evaluate(()=>{CollectionSession.flush();return CollectionSession.progress.loadRound('anna','synonymmemory');});
  assert.equal(original.deck.length,12);
  for(const [width,height] of views){
   await page.setViewportSize({width,height});
   for(const zoom of [100,180]){
    const words=zoom===100?cases[0]:cases[1];
    // Stable comparison of real cards via the existing resume mechanism.
    // The test does not modify the source images, stylesheet, or game logic.
    const fixture=await page.evaluate(({original,words})=>{
     const indices=words.map(w=>WORD_PAIRS.findIndex(p=>p.words.includes(w)));
     const ids=[...indices,...WORD_PAIRS.map((_,i)=>i).filter(i=>!indices.includes(i)).slice(0,4)];
     const selected=indices.map((id,i)=>({id,word:words[i]}));
     const others=ids.flatMap(id=>WORD_PAIRS[id].words.map(word=>({id,word}))).filter(c=>!selected.some(s=>s.id===c.id&&s.word===c.word));
     return {...original,deck:[...selected,...others],open:[],found:[],phase:'picking',turn:0,scores:[0,0],font:'100'};
    },{original,words});
    // Leaving the old round flushes its snapshot. Save from the menu only
    // after that flush, so the round cannot overwrite the fixture on pagehide.
    await page.goto(base+'index.html?menu=1');
    await page.evaluate(fixture=>{if(!MemoryProgress.createStore(localStorage).saveRound('anna','synonymmemory',fixture))throw Error('Round fixture not persisted');},fixture);
    await page.goto(base+'synonymmemory/index.html');
    await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();
    await page.locator('#collectionFont').click();
    await page.locator('#syn-font').fill(String(zoom));
    await page.locator('#syn-settings-done').click();
    await checkPlayModeLabel(page,'#collectionGameNav',process.env.SYN_LAYOUT_SCREENSHOTS,width+'x'+height+'-Aa'+zoom);
    await page.locator('#syn-board button').nth(0).click();
    await page.locator('#syn-board button').nth(1).click();
    await page.locator('#syn-no').click();
    await page.locator('#syn-reveal').waitFor();
    const m=await page.evaluate(async()=>{
     await Promise.all([...document.querySelectorAll('#syn-images img')].map(img=>img.decode()));
     await Promise.all([document.fonts.load('400 24px Andika'),document.fonts.load('700 24px Andika')]);
     await document.fonts.ready;
     const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
     const cards=[...document.querySelectorAll('#syn-images figure')].map(f=>{
      const i=f.querySelector('img'),c=f.querySelector('figcaption');
      return {figure:rect(f),image:rect(i),caption:rect(c),word:c.textContent,fit:getComputedStyle(i).objectFit,
       natural:[i.naturalWidth,i.naturalHeight],font:getComputedStyle(c).fontFamily,size:parseFloat(getComputedStyle(c).fontSize),
       scrollWidth:c.scrollWidth,clientWidth:c.clientWidth,scrollHeight:c.scrollHeight,clientHeight:c.clientHeight};
     });
     const dialog=document.querySelector('#syn-modal');
     return {cards,fontFaces:[...document.fonts].filter(f=>f.family==='Andika').map(f=>f.status),
      navFont:getComputedStyle(document.querySelector('#collectionFont')).fontFamily,
      nextFont:getComputedStyle(document.querySelector('#syn-next')).fontFamily,
      dialogFont:getComputedStyle(dialog).fontFamily,dialog:rect(dialog),dialogScrollWidth:dialog.scrollWidth,dialogClientWidth:dialog.clientWidth,
      viewport:innerWidth,zoom:getComputedStyle(document.querySelector('#synonym-demo')).getPropertyValue('--fontzoom')};
    });
    if(process.env.SYN_LAYOUT_SCREENSHOTS){
     fs.mkdirSync(process.env.SYN_LAYOUT_SCREENSHOTS,{recursive:true});
     await page.screenshot({path:process.env.SYN_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa'+zoom+'.png'});
    }
    const [a,b]=m.cards;
    assert.deepEqual(m.cards.map(c=>c.word),words);
    assert.deepEqual(b.natural,[840,388],'new match illustration');
    if(zoom===100)assert.deepEqual(a.natural,[840,388],'new shovel illustration');
    assert(m.fontFaces.length>=2&&m.fontFaces.every(status=>status==='loaded'),'Andika must really load offline');
    assert.equal(Number(m.zoom),zoom/100);
    for(const c of m.cards){
     near(c.image.w*194/420,c.image.h,'landscape image box');
     near(c.natural[0]*194/420,c.natural[1],'landscape source image');
     assert(c.figure.h>=c.figure.w-1,'card must be at least square');
     if(zoom===100)near(c.figure.w,c.figure.h,'square outer card');
     assert.equal(c.fit,'contain');
     assert(c.natural.every(n=>n>0));
     assert.match(c.font,/^Andika/);
     assert(c.size>=20*zoom/100);
     assert(c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1,'caption must not clip: '+JSON.stringify(c));
     assert(c.figure.x>=m.dialog.x&&c.figure.right<=m.dialog.right+1,'card must stay in dialog');
    }
    for(const k of ['w','h','y'])near(a.figure[k],b.figure[k],'equal cards '+k);
    for(const k of ['w','h','y'])near(a.image[k],b.image[k],'equal image fields '+k);
    for(const k of ['w','h','y'])near(a.caption[k],b.caption[k],'equal caption areas '+k);
    for(const font of [m.navFont,m.nextFont,m.dialogFont])assert.match(font,/^Andika/);
    assert(m.dialog.x>=0&&m.dialog.right<=m.viewport+1);
    assert(m.dialogScrollWidth<=m.dialogClientWidth+1,'no horizontal dialog overflow');
    // Exercise every original illustration and both labels in the real,
    // already-open comparison layout. Keep the actual game state unchanged
    // and restore the original revealed pair before the normal Next action.
    const all=await page.evaluate(async normal=>{
     const figs=[...document.querySelectorAll('#syn-images figure')];
     const nodes=figs.map(f=>({img:f.querySelector('img'),cap:f.querySelector('figcaption')}));
     const old=nodes.map(n=>({src:n.img.src,word:n.cap.textContent}));
     const bad=[],seen=new Set();
     const close=(a,b)=>Math.abs(a-b)<1.1;
     try {
      for(let i=0;i<WORD_PAIRS.length;i++){
       const pairs=[WORD_PAIRS[i],WORD_PAIRS[(i+Math.floor(WORD_PAIRS.length/2))%WORD_PAIRS.length]];
       for(let j=0;j<2;j++){
        nodes[j].img.src=pairs[j].image;
        nodes[j].cap.textContent=pairs[j].words[j];
        seen.add(pairs[j].words[j]);
       }
       await Promise.all(nodes.map(n=>n.img.decode()));
       const [a,b]=nodes.map((n,j)=>({i:n.img.getBoundingClientRect(),c:n.cap.getBoundingClientRect(),f:figs[j].getBoundingClientRect(),node:n}));
       if(![a,b].every(x=>close(x.i.width*194/420,x.i.height)&&close(x.node.img.naturalWidth*194/420,x.node.img.naturalHeight)&&x.f.height>=x.f.width-1&&x.node.img.naturalWidth>0&&getComputedStyle(x.node.img).objectFit==='contain'&&
        x.node.cap.scrollWidth<=x.node.cap.clientWidth+1&&x.node.cap.scrollHeight<=x.node.cap.clientHeight+1&&
        x.i.top>=x.f.top&&x.c.bottom<=x.f.bottom+1)&&!bad.length)bad.push(pairs.map((p,j)=>p.words[j]).join(' / ')+': clipping or image sizing');
       if(normal && ![a,b].every(x=>close(x.f.width,x.f.height)))bad.push(nodes.map(n=>n.cap.textContent).join(' / ')+': not square '+a.f.width+'x'+a.f.height);
       if(!close(a.i.width,b.i.width)||!close(a.i.top,b.i.top)||!close(a.c.top,b.c.top)||!close(a.c.height,b.c.height)||!close(a.f.height,b.f.height))bad.push(pairs.map((p,j)=>p.words[j]).join(' / ')+': unequal cards');
      }
     } finally {
      nodes.forEach((n,j)=>{n.img.src=old[j].src;n.cap.textContent=old[j].word;});
      await Promise.all(nodes.map(n=>n.img.decode()));
     }
     return {bad,labels:seen.size,expected:new Set(WORD_PAIRS.flatMap(p=>p.words)).size};
    },zoom===100);
    assert.deepEqual(all.bad,[],'all original images and words use the same layout');
    assert.equal(all.labels,all.expected,'all original words must be exercised');
    if(width>height && height<=520){
     assert(await page.locator('#syn-next').evaluate(b=>{
      const r=b.getBoundingClientRect(),d=b.closest('dialog'),dr=d.getBoundingClientRect(),hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
      return r.top>=dr.top-1&&r.bottom<=dr.bottom+1&&r.top>=0&&r.bottom<=innerHeight+1&&b.contains(hit)&&d.scrollTop<=1;
     }),'Weiter must be visible and tappable without dialog scrolling '+width+' '+zoom);
    }
    await page.locator('#syn-next').click();
    await page.locator('#collectionDialog').getByRole('button',{name:'Ich bin bereit',exact:true}).click();
    assert.match(await page.locator('#syn-turn').innerText(),/Ben/);
    // A real correct pair must stay face-up, muted and inert in its original
    // positions, also after offline reload/resume.
    const positions=fixture.deck.map((c,i)=>c.id===fixture.deck[0].id?i:-1).filter(i=>i>=0);
    const tiles=page.locator('#syn-board button');
    const cardGeometry=()=>tiles.evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect(),board=b.parentElement.getBoundingClientRect();return [Math.round(r.x-board.x),Math.round(r.y-board.y),Math.round(r.width),Math.round(r.height)];}));
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await settle();
    const before=await cardGeometry();
    assert.equal(await page.locator('#syn-board img').count(),0,'no image clue before matching');
    await tiles.nth(positions[0]).click();
    const openSize=await tiles.nth(positions[0]).evaluate(b=>getComputedStyle(b).fontSize);
    assert.equal(await page.locator('#syn-board img').count(),0,'open words do not reveal pictures');
    await tiles.nth(positions[1]).click();
    await page.locator('#syn-yes').click();
    await page.locator('#syn-next').click();
    async function checkFound(){
     await page.locator('#syn-board .tile.found').first().waitFor();
     await settle();
     const found=await tiles.evaluateAll(async bs=>{
      await Promise.all(bs.filter(b=>b.classList.contains('found')).map(b=>b.querySelector('img').decode()));
      return bs.flatMap((b,i)=>{
       if(!b.classList.contains('found'))return [];
       const c=getComputedStyle(b),image=b.querySelector('img'),label=b.querySelector('.found-label'),is=getComputedStyle(image),r=b.getBoundingClientRect(),ir=image.getBoundingClientRect(),lr=label.getBoundingClientRect();
       return [{i,word:label.textContent,disabled:b.disabled,bg:c.backgroundColor,color:c.color,fill:c.webkitTextFillColor,back:c.backgroundImage,size:c.fontSize,
        label:b.getAttribute('aria-label'),image:image.getAttribute('src')===WORD_PAIRS.find(p=>p.words.includes(label.textContent)).image,
        filter:is.filter,opacity:Number(is.opacity),fit:is.objectFit,decoded:image.naturalWidth>0,
        unclipped:ir.height>=30&&ir.width>0&&ir.top>=r.top&&ir.bottom<=lr.top+1&&lr.bottom<=r.bottom&&label.scrollHeight<=label.clientHeight+1&&label.scrollWidth<=label.clientWidth+1}];
      });
     });
     if(found.some(c=>!c.unclipped)){
      const details=await tiles.evaluateAll(bs=>bs.filter(b=>b.classList.contains('found')).map(b=>{
       const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,scrollH:e.scrollHeight,clientH:e.clientHeight,scrollW:e.scrollWidth,clientW:e.clientWidth}};
       return {card:rect(b),content:rect(b.querySelector('.found-content')),image:rect(b.querySelector('img')),label:rect(b.querySelector('.found-label')),board:rect(b.parentElement)};
      }));
      if(process.env.SYN_LAYOUT_SCREENSHOTS)await page.screenshot({path:process.env.SYN_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa'+zoom+'-failed-found.png',fullPage:true});
      assert.fail('Found image and caption need separate visible space '+JSON.stringify({width,height,zoom,details}));
     }
     assert.deepEqual(found,positions.map(i=>({i,word:fixture.deck[i].word,disabled:true,
      bg:'rgb(229, 229, 224)',color:'rgb(93, 100, 94)',fill:'rgb(93, 100, 94)',back:'none',size:openSize,
      label:fixture.deck[i].word+', gefunden',image:true,filter:'grayscale(1)',opacity:.72,fit:'contain',decoded:true,unclipped:true})));
     assert.deepEqual(await cardGeometry(),before,'every card stays in place after finding a pair');
     assert.equal(await page.locator('#syn-board img').count(),2,'pictures only on found cards');
     assert.equal(await page.locator('#syn-progress').innerText(),'1 / 6 Paare');
     assert.equal(await tiles.nth(positions[0]).evaluate(b=>{b.click();return b.disabled;}),true);
     assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false);
     assert.equal(await page.locator('#syn-board .tile.open').count(),0);
    }
    await checkFound();
    if(process.env.SYN_LAYOUT_SCREENSHOTS)await page.screenshot({path:process.env.SYN_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa'+zoom+'-found.png',fullPage:true});
    await page.reload();
    await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();
    await checkFound();

    console.log('PASS offline landscape image comparison, Andika, square cards and equal text, all images/labels, Next + handoff: '+width+'x'+height+', Aa '+zoom+'%');
   }
  }
  // The maximum 24-card board, minimum field size and longest labels must
  // still reserve visible picture space before matching and after resuming.
  for(const [width,height] of [[320,640],[844,390]])for(const count of [6,8,10,12]){
   await page.setViewportSize({width,height});
   const fixture=await page.evaluate(({original,count})=>{
    const longest=WORD_PAIRS.findIndex(p=>p.words.includes('Gummistiefel'));
    const ids=[longest,...WORD_PAIRS.map((_,i)=>i).filter(i=>i!==longest).slice(0,count-1)];
    return {...original,count,deck:ids.flatMap(id=>WORD_PAIRS[id].words.map(word=>({id,word}))),found:[longest],open:[],scores:[1,0],phase:'picking',font:'180',field:'80'};
   },{original,count});
   await page.goto(base+'index.html?menu=1');
   await page.evaluate(f=>MemoryProgress.createStore(localStorage).saveRound('anna','synonymmemory',f),fixture);
   await page.goto(base+'synonymmemory/index.html');
   await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const stats=await page.locator('#syn-board .tile.found').evaluateAll(async bs=>{
    await Promise.all(bs.map(b=>b.querySelector('img').decode()));
    return bs.map(b=>{const r=b.getBoundingClientRect(),i=b.querySelector('img').getBoundingClientRect(),l=b.querySelector('.found-label');return {h:i.height,bottom:l.getBoundingClientRect().bottom,cardBottom:r.bottom,scroll:l.scrollHeight,client:l.clientHeight,width:l.scrollWidth,clientWidth:l.clientWidth};});
   });
   assert.equal(stats.length,2);
   assert(stats.every(x=>x.h>=30&&x.bottom<=x.cardBottom&&x.scroll<=x.client+1&&x.width<=x.clientWidth+1),JSON.stringify({width,height,count,stats}));
   assert.equal(await page.locator('#syn-board .tile').count(),count*2);
   if(process.env.SYN_LAYOUT_SCREENSHOTS&&count===12)await page.screenshot({path:process.env.SYN_LAYOUT_SCREENSHOTS+'/'+width+'x'+height+'-Aa180-field80-max-found.png',fullPage:true});
  }
  assert.deepEqual(errors,[]);
  await context.close();
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

