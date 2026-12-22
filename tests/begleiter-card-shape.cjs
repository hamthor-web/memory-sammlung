const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN});
  try {
    const context = await browser.newContext({viewport:{width:360,height:780}});
    const page = await context.newPage();
    await page.goto(base+'index.html?menu=1');
    await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
    if(await page.locator('#login').evaluate(e=>e.open)){
      await page.locator('#name').fill('Kartentest');
      await page.locator('#newProfile button').click();
    }
    await context.setOffline(true);
    await page.goto(base+'prototypen/begleiter-memory/index.html');
    await page.waitForFunction(()=>document.body.classList.contains('begleiter-layout'));
    await page.locator('#visibility').click();
    assert.equal(await page.locator('#visibility-options [data-value="memory"]').textContent(),'Karten verdeckt spielen');
    assert.equal(await page.locator('#visibility-options [data-value="open"]').textContent(),'Mit offenen Karten spielen');
    await page.locator('#visibility-options [data-value="open"]').click();
    assert.equal(await page.locator('#visibility').textContent(),'Mit offenen Karten spielen');
    await page.locator('#visibility').click();
    await page.locator('#visibility-options [data-value="memory"]').click();
    assert.equal(await page.locator('#visibility').textContent(),'Karten verdeckt spielen');
    let checks=0;
    for(const viewport of [{width:360,height:780},{width:412,height:915},{width:915,height:412},{width:1024,height:768}]) {
      await page.setViewportSize(viewport);
      for(const size of [1,1.5,2]) for(const count of [4,6,8]) {
        for(const variant of ['articles','mixed','verbs']) {
          await page.evaluate(({size,count,variant})=>{
            Object.assign(setup,{mode:1,visibility:'memory',count,variant,direction:'word'});
            startRound();
            const view=document.querySelector('#game');
            view.style.setProperty('--type-size',size);
            view.style.setProperty('--field-size',size);
            document.querySelector('#board').dataset.large=String(size>1.2);
          },{size,count,variant});
          const cards = () => page.locator('#board .card').evaluateAll(nodes=>nodes.map(node=>{
            const r=node.getBoundingClientRect(),style=getComputedStyle(node);
            const label=node.querySelector('.card-word'),pic=node.querySelector('img');
            const t=label.getBoundingClientRect();
            if(Math.abs(r.width-r.height)>1) throw Error('Not square: '+r.width+' x '+r.height);
            if(t.top<r.top-1||t.bottom>r.bottom+1||label.scrollHeight>label.clientHeight+1||label.scrollWidth>label.clientWidth+1) throw Error('Clipped: '+label.textContent);
            if(pic && pic.getBoundingClientRect().bottom>t.top+1) throw Error('Image overlaps label');
            if(style.boxShadow==='none') throw Error('Missing card shadow');
            if(!pic && node.dataset.state!=='covered' && style.backgroundImage==='none') throw Error('Missing parchment');
            return [r.x+scrollX,r.y+scrollY,r.width,r.height];
          }));
          const before=await cards();
          assert.equal(before.length,count);
          await page.locator('#ready').click();
          assert.deepEqual(await cards(),before);
          checks++;
        }
      }
    }
    console.log('PASS square memory cards, parchment, labels and stable positions:',checks);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
