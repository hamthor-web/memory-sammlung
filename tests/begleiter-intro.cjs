const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const mode of ['play', 'skip', 'error', 'timeout']) {
      const context = await browser.newContext({serviceWorkers:'block'});
      const page = await context.newPage();
      await page.goto(base);
      await page.locator('#name').fill('Prüfkind');
      await page.locator('#newProfile button').click();
      if (mode === 'error') await page.route('**/intro/begleiter-memory.mp4', route => route.abort());
      await page.evaluate(mode => {
        const video = document.querySelector('#introVideo');
        for (const event of ['playing','ended','error']) {
          video.addEventListener(event, () => sessionStorage.setItem(event,'1'));
        }
        if (mode === 'timeout') {
          video.play = () => new Promise(() => {});
        }
      }, mode);
      await page.locator('.begleiter-link').click();
      if (mode === 'skip') await page.locator('#introSkip').click();
      await page.waitForURL('**/prototypen/begleiter-memory/index.html');
      assert.equal(await page.locator('#collectionProfile span').textContent(),'Du spielst als Prüfkind');
      const events = await page.evaluate(() => Object.keys(sessionStorage));
      if (mode === 'play') assert(events.includes('playing') && events.includes('ended'),JSON.stringify(events));
      if (mode === 'error') assert(events.includes('error'));
      console.log('PASS intro',mode,events);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
