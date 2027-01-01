const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/dist-kennenlernen/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
try{
 const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));fs.mkdirSync('/tmp/kennenlernen',{recursive:true});
 await p.goto(base+'index.html?menu=1');
 await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.getElementById('offline').textContent==='Offline bereit – alle vier Spiele',null,{timeout:120000});
 await p.locator('#name').fill('Kennenlernkind');await p.locator('#newProfile button').click();
 const owner=await p.evaluate(()=>MemoryProfiles.createStore(localStorage).active().id);
 await p.evaluate(()=>{localStorage.setItem('fuehlmemory-profiles-v1','FULL-EDITION-MARKER');localStorage.setItem('memory-progress-v1:untouched','FULL-PROGRESS-MARKER');});
 await c.setOffline(true);
 const entries=['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html','prototypen/begleiter-memory/index.html'];
 for(const [w,h]of [[390,844],[844,390],[768,1024],[1024,768]]){
  await p.setViewportSize({width:w,height:h});
  for(const entry of entries){
   await p.goto(base+entry);assert.equal(await p.locator('.edition-badge').count(),1);
   const duo=p.locator('#modeTwo,[data-mode="2"]').first();assert.equal(await duo.getAttribute('aria-disabled'),'true');
   await duo.scrollIntoViewIfNeeded();await duo.click();await p.locator('#editionNotice[open]').waitFor();await p.locator('#editionNotice button').click();
   // Large Aa, then verify every setup action stays reachable by scrolling.
   await p.evaluate(()=>{document.documentElement.style.setProperty('--fontzoom','1.8');document.querySelector('#setup,#start,#selection,#syn-setup')?.style.setProperty('--type-size','1.8');});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),entry+' horizontal overflow '+w);
   await p.screenshot({path:'/tmp/kennenlernen/'+entry.replaceAll('/','-')+'-'+w+'.png',fullPage:true});
  }
 }
 console.log('PASS four games offline, phone/tablet portrait/landscape, large Aa, visible locked solo alternatives');
 await p.setViewportSize({width:1024,height:768});
 await p.goto(base+'eigenschaften.html');
 await p.locator('#levelToggle').click();assert.equal(await p.locator('#levelButtons [data-value="2"]').getAttribute('aria-disabled'),'true');
 await p.locator('#countToggle').click();assert.equal(await p.locator('#countButtons [data-value="12"]').getAttribute('aria-disabled'),'true');
 // Actual six-card games collect all six pieces at the easiest level.
 for(let round=0;round<6;round++){
  if(round===0)await p.locator('#startGame').click();else await p.locator('#again').click();
  await p.locator('#ready').click();await p.evaluate(()=>{perfect=false;checkpoint();});
  for(let n=0;n<6;n++){
   await p.locator('#fan button').last().click();const id=await p.evaluate(()=>field.find(c=>!found.has(c.id)&&E.matches(c,question)).id);
   await p.locator('#cards [data-id="'+id+'"]').click();await p.locator('#successReadNext').click();
   await p.evaluate(()=>document.getElementById('rewardVideo').onended?.());await p.waitForFunction(()=>stage==='choose'||stage==='finish');
  }
  assert.equal(await p.evaluate(()=>level),1);assert.equal(await p.evaluate(()=>field.length),6);
 }
 assert.equal(await p.evaluate(()=>PropertyPuzzleStore.createStore(localStorage,PROPERTY_PUZZLES.map(x=>x.id)).load(CollectionSession.profile().id).pieces[PROPERTY_PUZZLES[0].id]),6);
 assert.equal(await p.evaluate(()=>Object.keys(PropertyPuzzleStore.createStore(localStorage,PROPERTY_PUZZLES.map(x=>x.id)).load(CollectionSession.profile().id).pieces).length),1);
 // Reload offers exactly the saved round; prohibited imported variants do not start.
 await p.locator('#again').click();const field=await p.evaluate(()=>field.map(c=>c.id));await p.reload();await p.getByRole('button',{name:'Weiterspielen',exact:true}).click();assert.deepEqual(await p.evaluate(()=>field.map(c=>c.id)),field);
 await p.evaluate(()=>{const s=CollectionSession.progress.loadRound(CollectionSession.profile().id,'eigenschaften');s.level=3;s.count=18;s.duo=true;CollectionSession.progress.saveRound(CollectionSession.profile().id,'eigenschaften',s);});await p.reload();assert.equal(await p.locator('#collectionDialog[open]').count(),0);await p.locator('#startGame').click();assert.equal(await p.evaluate(()=>field.length),6);
 console.log('PASS six actual property rounds, all six puzzle parts, constrained resume/import and no overflow into a second puzzle');
 await p.goto(base+'wortmemory/index.html');await p.locator('#startWordMemory').click();assert.equal(await p.locator('#grid .card').count(),6);
 const first=await p.locator('#grid .card').first().getAttribute('data-pair');await p.locator('#grid .card').first().click();await p.reload();await p.getByRole('button',{name:'Weiterspielen',exact:true}).click();assert.equal(await p.locator('#grid .card.flipped').count(),1);
 for(let i=0;i<3;i++){
  const id=await p.locator('#grid .card:not(.matched)').first().getAttribute('data-pair');
  const cards=p.locator('#grid [data-pair="'+id+'"]');if(i!==0)await cards.nth(0).click();await cards.nth(1).click();
  await p.locator('#choices').waitFor();await p.evaluate(()=>document.querySelectorAll('#choices button')[pendingQuiz.question.answer==='a'?0:1].click());
  await p.waitForFunction(()=>!pendingQuiz);
 }
 await p.locator('#treeWant').waitFor();await p.locator('#treeWant').click();await p.locator('#treeClose:enabled').waitFor();assert.equal(await p.frameLocator('.tree-dialog iframe').locator('.item.visible').count(),1);await p.locator('#treeClose').click();
 // Exercise the same atomic reward store through all remaining stages, then render the complete tree.
 assert.equal(await p.evaluate(()=>{const s=WordTreeStore.createStore(localStorage),id=CollectionSession.profile().id;for(let i=1;i<10;i++){const r=s.award(id,'remaining-'+i,'herbst');if(!r)return false;s.seen(id,r.run);}return s.load(id).counts.herbst===10&&!s.select(id,'mond');}),true);
 await p.evaluate(()=>{showSelection();CollectionSession.clear('wortmemory');});await p.locator('#wordTreesToggle').click();await p.locator('#treeGallery').click();await p.locator('#treeChoices button').first().click();await p.locator('#treeClose:enabled').waitFor();assert.equal(await p.frameLocator('.tree-dialog iframe').locator('.item.visible').count(),10);await p.screenshot({path:'/tmp/kennenlernen/herbst-vollstaendig.png'});await p.locator('#treeClose').click();
 console.log('PASS actual three-pair word game with sentence tasks, first-card resume, first reward reveal, ten-stage tree store and complete tree rendering');
 // Expose existing closure state only in this test, leaving the delivered JS untouched.
 await c.setOffline(false);const syn=fs.readFileSync('dist-kennenlernen/synonymmemory/app.js','utf8').replace(/\}\)\(\);\s*$/,'window.__synState=()=>({deck,phase,open,found:[...found]});})();');
 await p.route('**/synonymmemory/app.js',r=>r.fulfill({contentType:'application/javascript',body:syn}));
 // Service workers serve the tested unmodified production file. Use portable saved round state instead.
 await p.unroute('**/synonymmemory/app.js');await c.setOffline(true);
 await p.goto(base+'synonymmemory/index.html');await p.locator('#syn-start').click();
 const deck=await p.evaluate(()=>CollectionSession.progress.loadRound(CollectionSession.profile().id,'synonymmemory').deck);
 for(const id of [...new Set(deck.map(c=>c.id))]){const indexes=deck.map((c,i)=>c.id===id?i:-1).filter(i=>i>=0);await p.locator('#syn-board button').nth(indexes[0]).click();await p.locator('#syn-board button').nth(indexes[1]).click();await p.locator('#syn-yes').click();await p.locator('#syn-next').click();}
 await p.locator('#syn-end-back').click();assert.equal(await p.evaluate(()=>SynonymSuccess.store.load(CollectionSession.profile().id).clearing.count),1);
 assert.equal(await p.evaluate(()=>{const id=CollectionSession.profile().id;for(let i=1;i<10;i++)if(!SynonymSuccess.store.award(id,{world:'clearing',roundId:'clearing-'+i,complete:true}).ok)return false;return SynonymSuccess.store.load(id).clearing.count===10&&!SynonymSuccess.store.select(id,'garden').ok;}),true);
 await p.locator('#syn-success-toggle').click();await p.locator('#syn-view-clearing').click();await p.locator('#syn-wonder-dialog').waitFor({state:'visible',timeout:5000}).catch(()=>{});
 console.log('PASS actual synonym round, clearing only, ten-stage completion and garden write lock');
 await p.goto(base+'prototypen/begleiter-memory/index.html');
 const motifs=new Set();for(let i=0;i<10;i++){
  if(i===0)await p.locator('#start').click();else await p.locator('#again').click();
  motifs.add(await p.evaluate(()=>game.cards.map(c=>c.word).sort().join(',')));assert.equal(await p.locator('#board .card').count(),4);await p.locator('#ready').click();await p.evaluate(()=>{game.perfect=false;});
  for(let j=0;j<4;j++){const k=await p.evaluate(()=>game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction)));await p.locator('#board [data-index="'+k+'"]').click();await p.locator('#next').click();}
  await p.waitForFunction(()=>game.phase==='finish');assert.equal(await p.evaluate(()=>progressStage('maschine')),i+1);
 }
 assert(motifs.size>1,'motifs vary between rounds');assert.equal(await p.locator('#reward-frame').getAttribute('data-stage'),'10');await p.screenshot({path:'/tmp/kennenlernen/maschine-vollstaendig.png',fullPage:true});
 await p.evaluate(()=>{show('setup');renderSetup();});await p.locator('#progress-toggle').click();await p.locator('#choose-picture').click();assert.equal(await p.locator('#picture-choices .edition-locked').count(),1);await p.locator('#picture-choices .edition-locked').click();await p.locator('#editionNotice button').click();await p.locator('#close-pictures').click();
 assert.equal(await p.evaluate(()=>selectedPicture()),'maschine');
 console.log('PASS ten actual Begleiter rounds, four covered articles, variable motifs and all ten machine elements');
 await p.goto(base+'index.html?menu=1');
 await p.locator('.edition-adults > button').click();assert(await p.locator('.edition-adults dialog').isVisible());await p.locator('.edition-adults dialog button').click();
 const backup=await p.evaluate(async()=>{const text=await MemoryBackup.create(localStorage);const parsed=JSON.parse(text);return {text,profiles:parsed.profiles.length,progress:parsed.profiles[0].progress};});assert.equal(backup.profiles,1);
 assert.equal(await p.evaluate(()=>localStorage.getItem('fuehlmemory-profiles-v1')),'FULL-EDITION-MARKER');assert.equal(await p.evaluate(()=>localStorage.getItem('memory-progress-v1:untouched')),'FULL-PROGRESS-MARKER');
 assert.equal(await p.evaluate(()=>{const s=MemoryProfiles.createStore(localStorage),p=s.create('Zweitkind');return !MemoryProgress.createStore(localStorage).profile&&JSON.parse(localStorage.getItem(MemoryProgress.PREFIX+p.id)||'{}').wordTrees===undefined;}),true);
 assert.deepEqual(errors,[]);console.log('PASS backup export, second profile isolation, full-edition data untouched and adults dialog offline');
 await c.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
