const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:320,height:568},serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'index.html?menu=1');await page.locator('#appInfoFromLogin').click();await page.locator('#appInfo').waitFor({state:'visible'});assert(await page.locator('#login').isVisible());
 require('node:fs').mkdirSync('/tmp/issue88',{recursive:true});
 async function pictures(dialog,label){
  const original=page.viewportSize();
  for(const [width,height] of [[320,568],[844,390],[768,1024],[1024,768]]){
   await page.setViewportSize({width,height});
   await dialog.evaluate(d=>d.scrollTop=0);
   await page.screenshot({path:'/tmp/issue88/'+label+'-'+width+'x'+height+'-top.png'});
   await dialog.evaluate(d=>d.scrollTop=d.scrollHeight);
   await page.screenshot({path:'/tmp/issue88/'+label+'-'+width+'x'+height+'-bottom.png'});
  }
  await page.setViewportSize(original);await dialog.evaluate(d=>d.scrollTop=0);
 }
 await pictures(page.locator('#appInfo'),'adult-info');

 assert.equal(await page.locator('#memoryPrivacy').count(),1);await page.locator('#memoryPrivacy > summary').click();assert.match(await page.locator('#memoryPrivacy').innerText(),/unverschlüsselte JSON-Sicherung/);assert.match(await page.locator('#memoryPrivacy').innerText(),/Profile zusätzlich übernommen oder, soweit möglich, Spielfortschritte zusammengeführt/);assert.match(await page.locator('#memoryPrivacy').innerText(),/nur nach ausdrücklicher Warnung und Bestätigung ersetzt; dabei gehen ihre bisherigen Spielstände und Belohnungsbilder verloren/);assert.doesNotMatch(await page.locator('#memoryPrivacy').innerText(),/überschreibt sie nicht/);assert.equal(await page.locator('#softwareLicenses').count(),1);await pictures(page.locator('#appInfo'),'privacy-info');await page.locator('#memoryPrivacy > summary').click();
 const links=await page.locator('#appInfo a').evaluateAll(nodes=>nodes.map(a=>({href:a.href,target:a.target,rel:a.rel})));assert.deepEqual(links.map(l=>l.href),['https://lesespiele.heike-amthor.de/datenschutz','https://lesespiele.heike-amthor.de/impressum','mailto:lesespiele.heike.amthor@gmx.de','https://lesespiele.heike-amthor.de/','https://play.google.com/store/apps/developer?id=Heike+Amthor',base+'assets/intro/andika-lizenz.html']);assert(links.filter(l=>l.href.startsWith('https:')).every(l=>l.target==='_blank'&&l.rel.includes('noopener')));
 let popups=0;page.on('popup',()=>popups++);page.once('dialog',d=>d.dismiss());await page.locator('#appInfo a[href$="/datenschutz"]').click();assert.equal(popups,0);assert(await page.locator('#appInfo').isVisible());
 await page.goBack();await page.locator('#appInfo').waitFor({state:'hidden'});assert(await page.locator('#login').isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1')),null);
 await page.goForward();await page.locator('#appInfo').waitFor({state:'visible'});await page.reload();await page.locator('#appInfo').waitFor({state:'visible'});await page.locator('#appInfoClose').click();await page.locator('#appInfo').waitFor({state:'hidden'});assert(await page.locator('#login').isVisible());
 await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6}]}));});
 for(const path of ['index.html?menu=1']){
  await page.goto(base+path);const before=await page.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1'));const rect=await page.locator('#appInfoButton').boundingBox();assert(rect&&rect.width>=44&&rect.height>=44&&rect.x>=0&&rect.x+rect.width<=320,path+' touch target');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' no overflow');await page.locator('#appInfoButton').click();await page.locator('#appInfo').waitFor({state:'visible'});
  const panel=await page.locator('#appInfo').boundingBox();assert(panel.x>=0&&panel.x+panel.width<=320,path+' readable dialog');await page.goBack();await page.locator('#appInfo').waitFor({state:'hidden'});assert(page.url().includes(path.split('?')[0]),path+' Back only closes information');assert.equal(await page.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1')),before);await page.locator('#appInfoButton').click();await page.keyboard.press('Escape');await page.locator('#appInfo').waitFor({state:'hidden'});await page.waitForFunction(()=>!history.state?.collectionInfo&&!history.state?.overlay);
 }
 for(const path of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html']){
  await page.goto(base+path);
  const before=await page.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1'));
  assert.equal(await page.locator('#appInfoButton,#appInfo,#appInfoFromLogin').count(),0,path+' no duplicate adults info');
  assert.equal(await page.locator('summary').filter({hasText:'So wird gespielt'}).count(),1,path+' game instructions retained');
  if(path==='eigenschaften.html')assert.equal(await page.locator('#install').count(),0,'no duplicate install button');
  await page.locator('.collection-return').click();await page.waitForURL('**/index.html?menu=1');
  await page.locator('#appInfoButton').click();await page.locator('#appInfo').waitFor({state:'visible'});
  assert.equal(await page.locator('#appInfo a[href$="/datenschutz"]').count(),1);
  await page.locator('#appInfoClose').click();await page.locator('#appInfo').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1')),before);
 }
 await page.goto(base+'prototypen/begleiter-memory/index.html');assert.equal(await page.locator('summary').filter({hasText:'So wird gespielt'}).count(),1);

 // The adult management flow must remove only the chosen profile, including when it is active.
 await page.goto(base+'index.html?menu=1');
 await page.evaluate(()=>{localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}]}));localStorage.setItem('memory-progress-v1:anna','{}');localStorage.setItem('memory-progress-v1:ben','{}');});await page.reload();
 await page.locator('#manageApp').click();await pictures(page.locator('#appManagement'),'app-management');await page.locator('#deleteProfileSelect').selectOption('ben');
 page.once('dialog',d=>d.dismiss());await page.locator('#deleteProfile').click();assert.equal(await page.evaluate(()=>localStorage.getItem('memory-progress-v1:ben')),'{}');
 const accept=d=>d.accept();page.on('dialog',accept);await page.locator('#deleteProfile').click();await page.locator('#deleteProfileStatus').filter({hasText:'Das Profil wurde gelöscht'}).waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('memory-progress-v1:ben')),null);assert.equal(await page.evaluate(()=>localStorage.getItem('memory-progress-v1:anna')),'{}');
 await page.locator('#deleteProfileSelect').selectOption('anna');await page.locator('#deleteProfile').click();await page.waitForURL('**/index.html?menu=1&kind=1');await page.locator('#login').waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1')).profiles.length),0);assert.equal(await page.evaluate(()=>localStorage.getItem('memory-progress-v1:anna')),null);page.off('dialog',accept);
 assert.deepEqual(errors,[]);console.log('PASS central legal/contact info before login and via game menu; no duplicate info/install buttons; all four game instructions retained; Back/Escape and unchanged profiles');await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
