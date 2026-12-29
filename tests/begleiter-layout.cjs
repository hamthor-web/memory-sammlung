const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const baseUrl = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
const options = {executablePath:process.env.CHROMIUM_PATH};
async function run(browser, width, height, large){
  const page=await browser.newPage({viewport:{width,height}});
  try {
    page.setDefaultTimeout(8500);
    const errors=[];
    page.on('pageerror', e=>errors.push(e.message));
    await page.addInitScript(()=>{let seed=41681;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);});
    await page.goto(baseUrl);
    const l=id=>page.locator('#'+id);
    await l('name').fill('Layout');
    await page.locator('#newProfile button').click();
    await page.locator('.begleiter-link').click();
    await l('introSkip').click();
    await page.waitForURL('**/prototypen/begleiter-memory/index.html');
    await page.waitForFunction(() => typeof checkpoint === 'function');
    const seen=[];
    for(const count of [4,6,8]) for(const variant of ['articles','verbs','mixed']) for(const direction of ['word','partner']){
      await l('count').click();
      await page.locator(`#count-options [data-value="${count}"]`).click();
      const mode = large ? 2 : 1;
      await page.locator(`[data-mode="${mode}"]`).click();
      await l('variant').click();
      await page.locator(`#variant-options [data-value="${variant}"]`).click();
      await l('direction').click();
      await page.locator(`#direction-options [data-value="${direction}"]`).click();
      await l('start').click();
      if(large && !seen.length){
        await page.locator('#game summary').click();
        for(let i=0;i<5;i++) await page.getByRole('button',{name:'Schriftgröße vergrößern',exact:true}).click();
        for(let i=0;i<3;i++) await page.getByRole('button',{name:'Bildschirmgröße vergrößern',exact:true}).click();
        await page.locator('#game summary').click();
      }
      const kinds=[];
      const shot=()=>page.evaluate(()=>{
        window.scrollTo(0,0);
        const keys=game.cards.map(c=>c.kind+'|'+c.word);
        const live=Array.from(document.querySelectorAll('.board .card')).map(node=>{
          const r=node.getBoundingClientRect();
          for(const child of node.children){
            if(getComputedStyle(child).visibility!=='visible') continue;
            const c=child.getBoundingClientRect();
            if(c.left<r.left-1||c.right>r.right+1||c.top<r.top-1||c.bottom>r.bottom+1) throw Error('clipping '+node.textContent);
          }
          const pic=node.querySelector('img'), label=node.querySelector('span');
          if(pic && pic.getBoundingClientRect().bottom>label.getBoundingClientRect().top+1) throw Error('overlap');
          return [r.x+scrollX,r.y+scrollY,r.width,r.height].map(n=>Math.round(n*10)/10);
        });
        return {kind:game.query?.kind,keys,live,stage:progressStage(),done:game.cards.filter(c=>c.done).length};
      });
      const base=await shot();
      const check=async (label,expected)=>{
        const cur=await shot();
        assert.deepEqual(cur.keys,base.keys);
        assert.equal(cur.stage,expected);
        if(label!=='after finish') {
          assert.deepEqual(cur.live,base.live,[width,height,large,variant,direction,label].join('/'));
          if(label==='start search'||label.startsWith('next')) kinds.push(cur.kind);
          assert.equal(cur.live.length,count);
        }
      };
      await l('ready').click();
      await check('start search',base.stage);
      let wrongTried=false;
      for(let i=0;i<count;i++) {
        const {answer, wrong}=await page.evaluate(()=>{
          const board=[...document.querySelectorAll('.board .card')];
          const open=game.cards.map((c,n)=>({c,n})).filter(({c})=>!c.done);
          const answers=open.filter(({c})=>matches(game.query,c,game.direction));
          for(const [n,c] of game.cards.entries()) if(c.done) {
            if(!board[n].disabled||board[n].dataset.state!=='done') throw Error('Found card not disabled');
          }
          if(!answers.length) throw Error('No live answer for '+JSON.stringify(game.query));
          return {answer:answers.at(-1).n,wrong:open.find(({c})=>!matches(game.query,c,game.direction))?.n};
        });
        const card=i=>page.locator(`#board [data-index="${i}"]`);
        let demonstrated = false;
        if(!wrongTried&&wrong!==undefined){
          await card(wrong).click();
          assert.equal(await l('feedback').getAttribute('data-kind'),'miss');
          await check('wrong card',base.stage);
          await page.waitForFunction(()=>game.phase!=='miss');
          if(mode===2) await l('take-turn').click();
          await card(wrong).click();
          assert.equal(await l('feedback').getAttribute('data-kind'),'solution');
          assert.equal(await page.evaluate(()=>matches(game.query,game.cards[game.turned],game.direction)),true);
          assert.equal(await page.locator('#board button:enabled').count(),0);
          await check('shown solution',base.stage);
          demonstrated=true;
          wrongTried=true;
        }
        if(!demonstrated){
          await card(answer).click();
          assert.equal(await l('feedback').getAttribute('data-kind'),'hit');
          await check('hit '+(i+1),base.stage);
        }
        if(demonstrated) await l('next').click();
        else await page.waitForFunction(()=>game.phase!=='hit');
        if(demonstrated && mode===2 && i+1<count) await l('take-turn').click();
        if(i+1<count) await check('next '+(i+1),base.stage);
      }
      assert.equal(await l('finish').isVisible(),true);
      await check('after finish',Math.min(10,base.stage+(mode===1 ? 1 : 0)));
      await l('back').click();
      if(variant==='mixed'&&direction==='partner') assert.equal(new Set(kinds).size,2);
      seen.push({count,mode,variant,direction,kinds});
    }
    assert.deepEqual(errors,[]);
    return {width,height,large,seen};
  } finally { await page.close(); }
}
(async()=>{const browser=await chromium.launch(options);try{
 const results=await Promise.all([[412,915,false],[360,780,false],[915,412,false],[360,780,true],[412,915,true],[915,412,true]].map(([w,h,l])=>run(browser,w,h,l)));
 console.log(JSON.stringify(results));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
