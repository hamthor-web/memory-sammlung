const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || process.env.CHROME_BIN});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const click = selector => page.locator(selector).click();
    const phase = () => page.evaluate(() => game.phase);
    const snapshot = () => page.evaluate(() => checkpoint());
    const resume = async () => {
      await page.reload();
      await click('#resume');
    };
    async function choose(right) {
      const index = await page.evaluate(right => game.cards.findIndex(card =>
        !card.done && matches(game.query, card, game.direction) === right), right);
      assert(index >= 0);
      await click('#board [data-index="' + index + '"]');
      return index;
    }
    async function replace(count) {
      await click('#back');
      await click('#count');
      await click('#count-options [data-value="' + count + '"]');
      await click('#start');
      await click('#replace-round');
      await click('#ready');
    }

    await page.goto(base);
    await page.locator('#name').fill('Prüfkind');
    await click('#newProfile button');
    await page.waitForFunction(() => navigator.serviceWorker.controller &&
      document.querySelector('#offline').textContent.includes('Offline bereit'), null, {timeout:120000});
    await context.setOffline(true);
    await click('.begleiter-link');
    await click('#introSkip');
    await page.waitForURL('**/prototypen/begleiter-memory/index.html');
    await click('#start');
    await click('#ready');
    const wrong = await choose(false);
    const prompt = (await snapshot()).round.query;
    await resume();
    assert.equal(await phase(),'miss');
    await click('#board [data-index="' + wrong + '"]');
    await choose(false);
    assert.equal(await phase(),'solution');
    const solution = await snapshot();
    assert.deepEqual(solution.round.query,prompt);
    assert.equal(solution.round.misses,2);
    assert.equal(await page.evaluate(() => matches(game.query,game.cards[game.turned],game.direction)),true);

    // Export and restore the actual offline checkpoint in a fresh profile store.
    await click('#back');
    await click('#collection-home');
    await page.waitForFunction(() => typeof MemoryBackup !== 'undefined');
    const backup = await page.evaluate(() => MemoryBackup.create(localStorage));
    const fresh = await browser.newPage();
    await fresh.goto(base);
    const restored = await fresh.evaluate(async text => {
      const doc = await MemoryBackup.parse(text);
      const plan = await MemoryBackup.prepare(localStorage,doc);
      MemoryBackup.apply(localStorage,plan);
      const id = MemoryProfiles.createStore(localStorage).active().id;
      return MemoryProgress.createStore(localStorage).loadRound(id,'begleiter-memory');
    }, backup);
    assert.deepEqual(restored,solution);
    await fresh.close();
    await click('.begleiter-link');
    await click('#introSkip');
    await click('#resume');
    await click('#next');
    assert.deepEqual((await snapshot()).round.points,[0,0]);
    assert.equal(await page.evaluate(() => game.cards.filter(c=>c.done).length),1);
    assert.equal(await page.evaluate(() => pendingUnits(checkpoint(),'maschine')),0);

    await choose(true);
    // Replace even before pressing Weiter: the self-found card still counts once.
    await replace(6);
    assert.equal((await snapshot()).units.maschine,6);
    assert.equal(await page.evaluate(() => progressStage()),0);
    await choose(true);
    await page.waitForFunction(()=>game.phase!=='hit');
    await replace(8);
    assert.equal((await snapshot()).units.maschine,10);
    assert.equal(await page.evaluate(() => progressStage()),0);
    for(let i=0;i<8;i++){
      await choose(true);
      assert.equal(await page.evaluate(() => progressStage()),0);
      await page.waitForFunction(()=>game.phase!=='hit');
    }
    assert.equal(await phase(),'finish');
    const finished = await snapshot();
    assert.equal(finished.completed.maschine.length,1);
    assert.equal(finished.units.maschine,22);
    assert.equal(finished.units.orchester || 0,0);
    await page.reload();
    assert.deepEqual(await snapshot(),finished);
    await click('#progress-toggle');
    await click('#choose-picture');
    await page.locator('#picture-choices').getByRole('button',{name:/Das Tierorchester/}).click();
    await click('#start');
    await click('#ready');
    let own = 0;
    for (let i=0;i<8;i++) {
      const canMiss = await page.evaluate(() => game.cards.some(card => !card.done && !matches(game.query,card,game.direction)));
      if (canMiss) {
        const index = await choose(false);
        await click('#board [data-index="' + index + '"]');
        await choose(false);
      } else {
        await choose(true);
        own++;
      }
      if(await phase()==='solution') await click('#next');
      else await page.waitForFunction(()=>game.phase!=='hit');
    }
    // An eight-card article field contains at most three nouns of one article.
    assert(own > 0 && own < 4);
    const partial = await snapshot();
    assert.equal(partial.units.orchester,own*3);
    assert.equal(partial.completed.orchester.length,0);
    assert.equal(partial.units.maschine,22);
    assert.deepEqual(partial.completed.maschine,finished.completed.maschine);
    assert.match(await page.locator('#reward-note').textContent(),/Noch .* richtige Zuordnung.*Orchester/);
    await page.reload();
    assert.deepEqual(await snapshot(),partial);
    assert.deepEqual(errors,[]);
    console.log('PASS offline second miss, restored shown solution, 4→6→8 with 6+4 carried units, one element and 22 units left; orchestra isolated.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
