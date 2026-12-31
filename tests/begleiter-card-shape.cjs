const checkPlayModeLabel=require('./play-mode-label.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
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
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='Andika'&&f.status==='loaded')));
    for(const selector of ['.page-title','.collection-profile','.begleiter-navigation a','#start','#search-example']) {
      assert.match(await page.locator(selector).first().evaluate(e=>getComputedStyle(e).fontFamily),/^Andika/i);
    }
    await page.locator('.collection-font-button').click();
    assert(await page.locator('#setup .size-panel').evaluate(e=>e.open));
    await page.locator('#setup [aria-label="Schriftgröße vergrößern"]').click();
    assert.equal(await page.locator('#setup').evaluate(e=>e.style.getPropertyValue('--type-size')),'1.1');
    await page.locator('#setup [data-step="0"]').first().click();
    await page.locator('#setup .size-panel summary').click();
    for(const [variant,expected] of Object.entries({articles:['der → Baum','Baum → der'],verbs:['wir → spielen','spielen → wir'],mixed:['der → Baum oder du → liest','Baum → der oder liest → du']})) {
      await page.locator('#variant').click();
      await page.locator('#variant-options [data-value="'+variant+'"]').click();
      for(const [i,direction] of ['word','partner'].entries()) {
        await page.locator('#direction').click();
        await page.locator('#direction-options [data-value="'+direction+'"]').click();
        assert.equal(await page.locator('#search-example').textContent(),expected[i]);
        assert(await page.evaluate(()=>document.querySelector('#direction').nextElementSibling===document.querySelector('#search-example')));
      }
    }
    await page.locator('#visibility').click();
    assert.equal(await page.locator('#visibility-options [data-value="memory"]').textContent(),'Karten verdeckt spielen');
    assert.equal(await page.locator('#visibility-options [data-value="open"]').textContent(),'Mit offenen Karten spielen');
    await page.locator('#visibility-options [data-value="open"]').click();
    assert.equal(await page.locator('#visibility').textContent(),'Mit offenen Karten spielen');
    await page.locator('#visibility').click();
    await page.locator('#visibility-options [data-value="memory"]').click();
    assert.equal(await page.locator('#visibility').textContent(),'Karten verdeckt spielen');
    fs.mkdirSync('/tmp/begleiter-layout',{recursive:true});
    let checks=0, openChecks=0;
    const cards = () => page.locator('#board .card').evaluateAll(nodes=>nodes.map(node=>{
      const r=node.getBoundingClientRect(),style=getComputedStyle(node);
      const label=node.querySelector('.card-word'),pic=node.querySelector('img');
      const t=label.getBoundingClientRect();
      if(Math.abs(r.width-r.height)>1) throw Error('Not square: '+r.width+' x '+r.height);
      if(t.top<r.top-1||t.bottom>r.bottom+1||label.scrollHeight>label.clientHeight+1||label.scrollWidth>label.clientWidth+1) throw Error('Clipped: '+label.textContent);
      if(!getComputedStyle(label).fontFamily.startsWith('Andika')) throw Error('Wrong reading font');
      if(pic && (pic.getBoundingClientRect().bottom>t.top+1 || getComputedStyle(pic).objectFit!=='contain')) throw Error('Image overlaps label or is cropped');
      if(style.boxShadow==='none') throw Error('Missing card shadow');
      if(!pic && node.dataset.state!=='covered' && style.backgroundImage==='none') throw Error('Missing parchment');
      return [r.x+scrollX,r.y+scrollY,r.width,r.height];
    }));
    for(const viewport of [{width:360,height:780},{width:412,height:915},{width:915,height:412},{width:1024,height:768}]) {
      await page.setViewportSize(viewport);
      await page.evaluate(()=>{renderSetup();});
      if(await page.locator('#setup').isVisible()) {
        await page.screenshot({path:'/tmp/begleiter-layout/setup-'+viewport.width+'.png',fullPage:true});
        await page.evaluate(()=>{const e=document.querySelector('#setup');e.style.setProperty('--type-size',2);e.style.setProperty('--field-size',2);});
        await page.locator('#setup .mode-picker button,#setup #resume,#setup #start').evaluateAll(nodes=>{
          for(const node of nodes) {
            if(!node.getClientRects().length) continue;
            const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
            for(let text=walker.nextNode();text;text=walker.nextNode()) {
              for(const m of text.textContent.matchAll(/\S+/g)) {
                const range=document.createRange();range.setStart(text,m.index);range.setEnd(text,m.index+m[0].length);
                if(range.getClientRects().length>1) throw Error('Split button word at large Aa: '+m[0]);
              }
            }
          }
        });
        await page.screenshot({path:'/tmp/begleiter-layout/setup-large-'+viewport.width+'.png',fullPage:true});
        await page.evaluate(()=>{const e=document.querySelector('#setup');e.style.setProperty('--type-size',1);e.style.setProperty('--field-size',1);});
      }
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
          if(count===4&&variant==='articles'&&size!==1.5)await checkPlayModeLabel(page,'.begleiter-navigation','/tmp/begleiter-layout',viewport.width+'x'+viewport.height+'-Aa'+size*100);
          const before=await cards();
          assert.equal(before.length,count);
          if(size===1 && count===8 && variant==='articles') await page.screenshot({path:'/tmp/begleiter-layout/covered-'+viewport.width+'.png',fullPage:true});
          await page.locator('#ready').click();
          assert.deepEqual(await cards(),before);
          checks++;
        }
      }
      for(const size of [1,2]) for(const variant of ['articles','mixed','verbs']) for(const direction of ['word','partner']) {
        await page.evaluate(({size,variant,direction})=>{
          Object.assign(setup,{mode:1,visibility:'open',count:8,variant,direction});
          startRound();
          const view=document.querySelector('#game');
          view.style.setProperty('--type-size',size);
          view.style.setProperty('--field-size',size);
          document.querySelector('#board').dataset.large=String(size>1.2);
        },{size,variant,direction});
        const before=await cards();
        assert.equal(before.length,4);
        assert.equal(await page.locator('#board [data-state="covered"]').count(),0);
        assert(await page.locator('#ready').isHidden());
        if(variant==='articles'&&direction==='word') await page.screenshot({path:'/tmp/begleiter-layout/open-'+viewport.width+'-'+size+'.png',fullPage:true});
        const right=await page.evaluate(()=>game.cards.findIndex(c=>matches(game.query,c,game.direction)));
        assert(right>=0);
        await page.locator('#board [data-index="'+right+'"]').click();
        assert.deepEqual(await cards(),before);
        openChecks++;
      }
      // A pending reading confirmation must leave the visible navigation
      // reachable even after scrolling back up, including Aa 200%.
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.waitForFunction(()=>{
        const back=document.querySelector('#back'),r=back.getBoundingClientRect();
        return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#back')===back;
      });
      const hitTargets=await page.evaluate(()=>[...document.querySelectorAll('.collection-profile a,.collection-profile button,.begleiter-navigation a,.begleiter-navigation button')].filter(el=>el.getClientRects().length).map(el=>{
       const r=el.getBoundingClientRect();return {text:el.textContent,reachable:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
      }));
      assert(hitTargets.every(t=>t.reachable),JSON.stringify({viewport,hitTargets}));
      await page.screenshot({path:'/tmp/begleiter-layout/audit-feedback-navigation-'+viewport.width+'.png'});
      await page.locator('#back').click();
    }
    console.log('PASS open four-card rounds, both directions, all variants:',openChecks);
    console.log('PASS square memory cards, parchment, labels and stable positions:',checks);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});

