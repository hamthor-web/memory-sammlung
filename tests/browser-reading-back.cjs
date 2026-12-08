const {chromium}=require('playwright'),assert=require('node:assert/strict');const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});let context;try{context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]}));});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));async function nav(view,open=false){await page.waitForFunction(({view,open})=>window.history.state?.view===view&&window.history.state.overlay===open,{view,open});}
 await page.goto(base+'wortmemory/index.html');await page.locator('#wordPairsToggle').click();await page.locator('.count[data-count="6"]').click();await page.locator('#startWordMemory').click();await nav('round');let id=await page.locator('#grid .card').first().getAttribute('data-pair');await page.locator('#grid [data-pair="'+id+'"]').nth(0).click();await page.locator('#grid [data-pair="'+id+'"]').nth(1).click();await nav('round',true);await page.goBack();await nav('round');await page.waitForTimeout(850);assert.equal(await page.locator('#modal').evaluate(el=>el.classList.contains('show')),false,'timer must not reopen a dismissed reading window');assert(await page.locator('#collectionContinueReading').isVisible());await page.locator('#collectionFont').click();await nav('round',true);await page.goBack();await nav('round');assert(await page.locator('#collectionContinueReading').isVisible(),'closing text sizing must retain the paused reading task');await page.locator('#collectionContinueReading').click();await nav('round',true);await page.locator('#choices').waitFor();await page.goBack();await nav('round');await page.goBack();await nav('settings');await page.reload();await nav('settings',true);await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();await nav('round',true);assert(await page.locator('#choices').isVisible());assert.equal(await page.evaluate(()=>found),1);assert.deepEqual(errors, [], 'word memory must run without page errors');console.log('PASS word quiz closes without timer resurrection and resumes after settings/reload without losing a hit');
 } finally {
   try {
     if (context) await context.close();
   } finally {
     await browser.close();
   }
 }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
