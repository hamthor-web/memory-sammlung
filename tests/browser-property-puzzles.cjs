const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block'});
 await context.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}],activeId:'anna'}));});
 await context.addInitScript(()=>{window.rewardAudioStarts=0;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.rewardAudioStarts++;return start.apply(this,args);};});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(()=>{window.previewRuns=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){if(this instanceof HTMLAudioElement&&this.src.includes('/assets/intro/koshi-intro.m4a')&&this.id!=='introSound'){const audio=this,run={gesture:navigator.userActivation.isActive,played:false,progress:false,audio};window.previewRuns.push(run);const playing=()=>{run.played=!audio.muted&&audio.volume>0;};const progress=()=>{if(run.played&&audio.currentTime>.05){run.progress=true;audio.removeEventListener('timeupdate',progress);}};audio.addEventListener('playing',playing,{once:true});audio.addEventListener('timeupdate',progress);}return play.apply(this,args);};});
 await page.goto('http://127.0.0.1:8765/eigenschaften.html');
 async function openSettings(id) {
  const tile=page.locator('#'+id+'Toggle');
  if(await tile.getAttribute('aria-expanded')==='false')await tile.click();
 }
 const menuSizing=page.locator('#start .property-size'),gameSizing=page.locator('#game .property-size');
 const row=(panel,kind)=>panel.locator(`[data-size-control="${kind}"]`);
 const adjust=(panel,kind,step)=>row(panel,kind).locator(`button[data-size-step="${step}"]`).click();
 const value=(panel,kind)=>row(panel,kind).locator('[data-size-step="0"]').innerText();
 for(const [width,height]of [[393,852],[852,393],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});
  await menuSizing.locator('summary').click();
  const tile=page.locator('#levelToggle'),start=page.locator('#startGame');
  const before=await tile.boundingBox(),beforeStart=await start.boundingBox();
  const fontBefore=await start.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  await adjust(menuSizing,'font',1);
  await adjust(menuSizing,'field',1);
  assert.equal(await value(menuSizing,'font'),'110 %');
  assert.equal(await value(menuSizing,'field'),'110 %');
  assert.equal(await value(gameSizing,'field'),'100 %','menu size must not change the playing field');
  assert((await tile.boundingBox()).width>before.width);
  assert((await start.boundingBox()).width>beforeStart.width);
  assert(await start.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>fontBefore);
  const panelBox=await menuSizing.boundingBox(),tileBox=await tile.boundingBox();
  assert(panelBox.y+panelBox.height<tileBox.y,'the controls push the content down rather than covering it');
  assert.equal(await page.locator('dialog[open]').count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await adjust(menuSizing,'font',0);
  await adjust(menuSizing,'field',0);
  await menuSizing.locator('summary').click();
 }
 await page.setViewportSize({width:393,height:852});
 assert.equal(await page.locator('.setting-panel:visible').count(),0);
 assert(await page.locator('.setting-tile img').evaluateAll(imgs=>imgs.length===3&&imgs.every(img=>img.complete&&img.naturalWidth>0)));
 await page.locator('#levelToggle').press('Enter');
 assert(await page.locator('#levelSetup').isVisible());
 await page.locator('#levelButtons button[data-value="3"]').click();
 await openSettings('count');
 assert(await page.locator('#levelSetup').isHidden());
 assert(await page.locator('#countButtons button[data-value="18"]').isDisabled());
 assert(await page.locator('#cardCountHint').isVisible());
 await page.locator('#countButtons button[data-value="12"]').click();
 assert.equal(await page.locator('#selectedCount').innerText(),'12 Karten');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('.setting-panel:visible').count(),0);
 assert(await page.locator('#countToggle').evaluate(button=>button===document.activeElement));
 await openSettings('count');
 await page.locator('#countButtons button[data-value="6"]').click();
 assert(await page.locator('#puzzleResume').isDisabled());
 await openSettings('puzzle');await page.locator('#puzzleManual').click();assert.equal(await page.locator('#puzzleChoices button').count(),8);await page.locator('#puzzleChoices button').first().click();
 const id=await page.evaluate(()=>CollectionSession.progress&&JSON.parse(localStorage.getItem('memory-progress-v1:anna')).propertyPuzzles.selected);
 async function complete(level){
  await openSettings('level');await page.locator(`#levelButtons button[data-value="${level}"]`).click();await page.locator('#startGame').click();await page.locator('#ready').click();await page.evaluate(()=>{perfect=false;checkpoint();});
  while(await page.evaluate(()=>found.size<field.length)){
   await page.locator('#fan button').last().click();const correct=await page.evaluate(()=>field.find(c=>!found.has(c.id)&&E.matches(c,question)).id);
   await page.locator(`#cards [data-id="${correct}"]`).click();await page.locator('#successReadNext').click();await page.evaluate(()=>{if(stage==='reward')document.getElementById('rewardVideo').onended?.();});
   await page.waitForFunction(()=>stage==='choose'||stage==='finish');
  }
  await page.locator('#finish').waitFor({state:'visible'});console.log('PASS complete level',level,'duo',await page.evaluate(()=>duo));
 }
 await complete(1);await page.waitForFunction(()=>previewRuns.some(r=>r.progress));await page.waitForTimeout(1700);await page.screenshot({path:`${process.env.PUZZLE_SCREENSHOTS||'/tmp'}/puzzle-reward.png`,fullPage:true});assert.match(await page.locator('#puzzleReward').innerText(),/1 von 6/);assert.equal(await page.locator('#puzzleReward .puzzle-new').count(),1);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('memory-progress-v1:anna')).propertyPuzzles.pieces[PROPERTY_PUZZLES[0].id]),1);
 await page.locator('#puzzleMenu').click();assert(await page.locator('#puzzleResume').isEnabled());
 await page.locator('#startGame').click();await page.reload();await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('memory-progress-v1:anna')).propertyPuzzles.pieces[PROPERTY_PUZZLES[0].id]),1,'aborted round adds nothing');
 await page.evaluate(()=>reset());await complete(2);assert.equal(await page.locator('#puzzleReward .puzzle-new').count(),2);await page.locator('#puzzleMenu').click();
 await complete(3);assert.equal(await page.locator('#puzzleReward .puzzle-new').count(),3);await page.locator('#puzzleMenu').click();
 await openSettings('puzzle');await page.locator('#puzzleGallery').click();assert.equal(await page.locator('#puzzleChoices button:enabled').count(),1);await page.locator('#puzzleChoices button:enabled').click();await page.locator('#puzzleImageDialog').waitFor({state:'visible'});await page.locator('#puzzleImageClose').click();await page.locator('#puzzleDialogClose').click();
 // A persisted last-card checkpoint finishes exactly once after a reload.
 await openSettings('puzzle');await page.locator('#puzzleRandom').click();await page.locator('#startGame').click();await page.locator('#ready').click();
 await page.evaluate(()=>{perfect=false;found=new Set(field.map(c=>c.id));correctId=field.at(-1).id;stage='success';checkpoint();});await page.reload();await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();assert.equal(await page.locator('#puzzleReward .puzzle-picture').count(),0,'last reading interruption earns nothing');await page.locator('#successReadNext').click();await page.evaluate(()=>document.getElementById('rewardVideo').onended?.());await page.locator('#puzzleReward .puzzle-picture').waitFor();
 const completed=await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('memory-progress-v1:anna')).propertyPuzzles.receipts).length);await page.reload();assert.equal(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('memory-progress-v1:anna')).propertyPuzzles.receipts).length),completed);
 await page.locator('#modeTwo').click();assert(await page.locator('#puzzleToggle').isHidden());await complete(1);assert.match(await page.locator('#duoFinish').innerText(),/Anna: 6 Karten/);assert.equal(await page.locator('#puzzleReward .puzzle-picture').count(),0);assert.equal(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('memory-progress-v1:anna')).propertyPuzzles.receipts).length),completed);
 await page.evaluate(()=>{CollectionSession.flush();const p=MemoryProfiles.createStore(localStorage).select('ben');applyProfile(p);});assert(await page.locator('#puzzleResume').isDisabled());await page.locator('#modeSolo').click();assert(await page.locator('#puzzleResume').isDisabled());
 await page.screenshot({path:`${process.env.PUZZLE_SCREENSHOTS||'/tmp'}/puzzle-menu.png`,fullPage:true});
 await page.locator('#startGame').click();
 const initialWidth=(await page.locator('#cards .card').first().boundingBox()).width;
 await page.locator('#collectionFont').click();
 assert(await gameSizing.evaluate(panel=>panel.open));
 await adjust(gameSizing,'field',1);
 const enlargedWidth=(await page.locator('#cards .card').first().boundingBox()).width;assert(enlargedWidth>initialWidth+1,'field zoom enlarges cards');
 await adjust(gameSizing,'font',1);
 assert(Math.abs((await page.locator('#cards .card').first().boundingBox()).width-enlargedWidth)<1,'font zoom preserves card size');
 assert.equal(await value(menuSizing,'field'),'100 %','playing field size must not change the menu');
 const gamePanelBox=await gameSizing.boundingBox(),cardBox=await page.locator('#cards .card').first().boundingBox();
 assert(gamePanelBox.y+gamePanelBox.height<cardBox.y,'game size controls remain above the cards');
 assert.equal(await page.locator('dialog[open]').count(),0);
 await page.locator('#reset').click();

 for(const [width,height]of [[393,852],[852,393],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});await page.evaluate(()=>{document.getElementById('start').style.setProperty('--button-zoom','2');});
  await openSettings('puzzle');await page.locator('#puzzleManual').click();await page.screenshot({path:`${process.env.PUZZLE_SCREENSHOTS||'/tmp'}/puzzle-qa-${width}.png`,fullPage:true});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`no page overflow ${width}`);
  assert(await page.evaluate(()=>[...document.querySelectorAll('#puzzleChoices button')].every(b=>b.getBoundingClientRect().width>=44)));
  await page.locator('#puzzleDialogClose').click();
 }
 await page.setViewportSize({width:393,height:852});await page.evaluate(()=>document.getElementById('start').style.setProperty('--button-zoom','1'));
 await openSettings('puzzle');await page.locator('#puzzleManual').click();await page.locator('#puzzleChoices button').filter({hasText:'Knurpsel'}).click();
 await complete(3);assert.match(await page.locator('#puzzleReward').innerText(),/Knurpsel.*3 von 6/);
 await page.waitForTimeout(1700);await page.locator('#puzzleReward').screenshot({path:`${process.env.PUZZLE_SCREENSHOTS||'/tmp'}/puzzle-knurpsel.png`});
 await page.locator('#puzzleMenu').click();await complete(3);assert.match(await page.locator('#puzzleReward').innerText(),/Knurpsel.*6 von 6/);
 // Open each of the eight earned picture previews using real browser gestures.
 await page.locator('#puzzleMenu').click();
 await page.evaluate(()=>{const ids=PROPERTY_PUZZLES.map(p=>p.id),s=PropertyPuzzleStore.createStore(localStorage,ids);for(const id of ids){if(!s.count(s.load(CollectionSession.profile().id),id))s.award(CollectionSession.profile().id,{id:'preview-qa-'+id,puzzle:id,level:1,complete:true,duo:false});}});
 await page.evaluate(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined;});
 await openSettings('puzzle');await page.locator('#puzzleGallery').click();
 assert.equal(await page.locator('#puzzleChoices button:enabled').count(),8);
 for(let i=0;i<8;i++){
  const before=await page.evaluate(()=>previewRuns.length);
  await page.locator('#puzzleChoices button').nth(i).click();
  await page.locator('#puzzleImageDialog').waitFor({state:'visible'});
  await page.waitForFunction(n=>previewRuns.length===n+1&&previewRuns[n].gesture&&previewRuns[n].progress&&previewRuns[n].audio.loop,before);
  await page.locator('#puzzleImageClose').click();await page.waitForFunction(n=>previewRuns[n].audio.paused,before);
 }
 await page.locator('#puzzleDialogClose').click();
 console.log('PASS all eight puzzle previews play real Koshi media with advancing position independently of WebAudio');
 assert.deepEqual(errors,[]);console.log('PASS complete solo levels 1/2/3, interruption/resume, final checkpoint, gallery, profile switch, duo scoring, four formats at enlarged text');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
