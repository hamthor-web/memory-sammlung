const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = process.env.TEST_BASE || 'http://127.0.0.1:8765/';
const entry = 'prototypen/begleiter-memory/index.html';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
 try {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'index.html?menu=1');
  await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
  await page.locator('#name').fill('Vorschautest');
  await page.locator('#newProfile button').click();
  await context.setOffline(true);
  await page.goto(base+entry);
  const pictures={maschine:'Die verrückte Maschine',orchester:'Das Tierorchester'};
  const l=id=>page.locator('#'+id);
  async function check(id) {
   await page.waitForFunction(({id,title})=>{
    const img=document.getElementById('begleiter-progress-preview');
    return img?.complete&&img.naturalWidth>0&&img.src.endsWith('/assets/vorschau-'+id+'.webp')&&document.getElementById('progress-toggle').textContent===title;
   },{id,title:pictures[id]});
   assert.equal(await page.evaluate(()=>selectedPicture()),id);
   assert.equal(await page.locator('.begleiter-navigation a').textContent(),'← Alle Memories');
   assert(await l('begleiter-progress-preview').evaluate(img=>{const r=img.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(img).objectFit==='contain'}));
  }
  async function choose(id){
   if(await l('progress-toggle').getAttribute('aria-expanded')!=='true')await l('progress-toggle').click();
   await l('choose-picture').click();
   await l('picture-choices').getByRole('button',{name:new RegExp(pictures[id])}).click();
   await check(id);
   if(await l('progress-toggle').getAttribute('aria-expanded')==='true')await l('progress-toggle').click();
  }
  await check('maschine');
  await choose('orchester');
  await page.reload();await check('orchester');
  fs.mkdirSync('/tmp/begleiter-layout',{recursive:true});
  for(const [width,height] of [[390,844],[844,390],[768,1024],[1024,768]]) {
   await page.setViewportSize({width,height});
   for(const size of [1,2]) {
    await page.evaluate(size=>{const e=document.getElementById('setup');e.style.setProperty('--type-size',size);e.style.setProperty('--field-size',size);},size);
    await check('orchester');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'menu horizontal overflow');
    await page.screenshot({path:'/tmp/begleiter-layout/preview-'+width+'-'+size+'.png',fullPage:true});
   }
  }
  await page.evaluate(()=>{const e=document.getElementById('setup');e.style.setProperty('--type-size',1);e.style.setProperty('--field-size',1);});
  await choose('maschine');
  await page.reload();await check('maschine');
  for(const id of Object.keys(pictures)){
   if(await l('progress-toggle').getAttribute('aria-expanded')!=='true')await l('progress-toggle').click();
   await l('view-pictures').click();
   await l('picture-choices').getByRole('button',{name:new RegExp(pictures[id])}).click();
   const frame=page.frameLocator('#picture-frame');
   await frame.locator('#meldung').waitFor();
   assert.equal(await l('view-title').textContent(),pictures[id]);
   assert.equal(await frame.locator('h1').isVisible(),false);
   assert(await frame.locator('#ton').isVisible());
   await frame.locator('#ton').click();assert.equal(await frame.locator('#ton').textContent(),'Ton an');
   await frame.locator('#ton').click();assert.equal(await frame.locator('#ton').textContent(),'Ton aus');
   await l('close-picture-view').click();
  }
  if(await l('progress-toggle').getAttribute('aria-expanded')==='true')await l('progress-toggle').click();
  await l('start').click();assert.equal(await l('back').textContent(),'Alle Begleiterspiele');
  await l('back').click();await check('maschine');
  await page.locator('.begleiter-navigation a').click();
  await page.waitForURL('**/index.html?menu=1');
  for(const path of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html']){
   await page.goto(base+path);
   assert.equal(await l('collectionGameNav').locator('a').textContent(),'← Alle Memories');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS initial and saved reward thumbnails, offline switching/reload, 4 views with Aa 100/200%, unique gallery title, sound button and navigation in all 4 games');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
