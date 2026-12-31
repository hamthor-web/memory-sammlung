const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),Backup=require('../backup-store.js');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const registry={activeId:'anna',profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}]};
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const source=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});await source.addInitScript(data=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(data));},registry);
 fs.mkdirSync('/tmp/issue88',{recursive:true});
 async function audit(page,label) {
  const prior=page.viewportSize();
  for(const [width,height] of [[390,844],[844,390],[768,1024],[1024,768]]){
   await page.setViewportSize({width,height});
   await page.screenshot({path:'/tmp/issue88/'+label+'-'+width+'x'+height+'.png'});
  }
  await page.setViewportSize(prior);
 }
 const p=await source.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'eigenschaften.html');await p.locator('#startGame').click();await p.locator('#ready').click();await p.evaluate(()=>{
  CollectionSession.flush();const ids=PROPERTY_PUZZLES.map(p=>p.id),s=PropertyPuzzleStore.createStore(localStorage,ids);
  for(let i=0;i<2;i++)s.award('anna',{id:'backup-puzzle-'+i,puzzle:ids[0],level:3,complete:true});
  s.layout('anna',ids[0],Array.from({length:6},()=>({x:0,y:0,placed:true})));
  s.select('anna',ids[0]);s.award('anna',{id:'backup-puzzle-repeat',puzzle:ids[0],level:2,complete:true});
  s.layout('anna',ids[0],[{x:10,y:15,placed:false}],PROPERTY_PUZZLES[0].layoutVersion||1);
 });
 await p.goto(base+'wortmemory/index.html');await p.locator('.mode[data-mode="2"]').click();await p.locator('#wordPairsToggle').click();await p.locator('.count[data-count="6"]').click();await p.locator('#startWordMemory').click();const pair=await p.locator('#grid .card').first().getAttribute('data-pair');await p.locator('#grid [data-pair="'+pair+'"]').nth(0).click();await p.locator('#grid [data-pair="'+pair+'"]').nth(1).click();await p.locator('#choices').waitFor({state:'visible'});const side=await p.evaluate(()=>pendingQuiz.question.answer);await p.locator('#choices .choice').nth(side==='a'?0:1).click();await p.waitForFunction(()=>pendingQuiz===null);await p.locator('#grid .card:not(.matched)').first().click();await p.evaluate(()=>{
  CollectionSession.flush();const s=WordTreeStore.createStore(localStorage);
  for(const tree of WordTreeStore.ids){const total=tree==='rosa'?10:2;for(let i=0;i<total;i++){const r=s.award('anna','backup-tree-'+tree+i,tree);s.seen('anna',r.run);}}
  s.select('anna','rosa');const r=s.award('anna','backup-tree-repeat','rosa');s.seen('anna',r.run);
 });
 await p.goto(base+'synonymmemory/index.html');await p.locator('[data-mode="1"]').click();await p.locator('#syn-pairs-toggle').click();await p.locator('[data-count="6"]').click();await p.locator('#syn-start').click();await p.locator('#syn-board button').first().click();await p.evaluate(()=>{
  CollectionSession.flush();const s=SynonymSuccess.store;
  for(let i=0;i<10;i++)s.award('anna',{world:'garden',roundId:'backup-garden-'+i,complete:true});
  s.select('anna','garden');s.award('anna',{world:'garden',roundId:'backup-garden-repeat',complete:true});
  for(let i=0;i<3;i++)s.award('anna',{world:'clearing',roundId:'backup-clearing-'+i,complete:true});
 }); 
 // Genuine earned Begleiter parts: play two complete machine rounds and one orchestra round.
 await p.goto(base+'prototypen/begleiter-memory/index.html');await p.locator('#count').click();await p.locator('#count-options [data-value="6"]').click();
 const beginBegleiter=async()=>{await p.locator('#start').click();await p.locator('#ready').click();};
 const solveBegleiter=async()=>{
  for(let i=0;i<6;i++){
   const answer=await p.evaluate(()=>game.cards.findIndex(card=>!card.done&&matches(game.query,card,game.direction)));
   assert.ok(answer>=0);await p.locator('#board [data-index="'+answer+'"]').click();await p.locator('#next').click();
  }
  await p.locator('#finish').waitFor({state:'visible'});await p.locator('#back').click();
 };
 await beginBegleiter();await solveBegleiter();await beginBegleiter();await solveBegleiter();
 assert.equal(await p.evaluate(()=>progressStage('maschine')),2);
 // Generate historical orchestra completions through the production reward logic with real card data.
 await p.evaluate(()=>{
  const state=checkpoint(),played=readRound();
  for(let repeat=0;repeat<2;repeat++){
   for(let i=0;i<10;i++)finishProgress(state,{...played,id:makeId(),picture:'orchester',mode:1,phase:'finish',points:[played.cards.length,0]});
   restartPicture(state,'orchester');
  }
  CollectionSession.save(gameKey,state);
 });
 await p.locator('#progress-toggle').click();await p.locator('#choose-picture').click();await p.locator('#picture-choices').getByRole('button',{name:/Das Tierorchester/}).click();
 await beginBegleiter();await solveBegleiter();await beginBegleiter();await p.evaluate(()=>CollectionSession.flush());
 await p.goto(base+'index.html?menu=1');
 const rewardData=await p.evaluate(()=>{
   const profile=JSON.parse(localStorage.getItem(MemoryProgress.PREFIX+'anna')),b=profile.rounds['begleiter-memory'].state;
   if(!b.round||b.round.phase!=='search')throw Error('Begleiter round missing');
   return {propertyPuzzles:profile.propertyPuzzles,wordTrees:profile.wordTrees,synonymSuccess:profile.synonymSuccess,wonderClearing:profile.wonderClearing,begleiter:b};
 });
 assert.equal(rewardData.begleiter.completed.maschine.length,2);
 assert.equal(rewardData.begleiter.completed.orchester.length,1);
 assert.equal(rewardData.begleiter.pictureCompletions.orchester,2);
 assert.equal(rewardData.propertyPuzzles.completions[rewardData.propertyPuzzles.selected],1);
 assert.equal(rewardData.wordTrees.completions.rosa,1);
 assert.equal(rewardData.synonymSuccess.garden.completions,1);
 assert.equal(rewardData.wonderClearing.count,3);
 await p.goto(base+'index.html?menu=1');await p.locator('#manageApp').click();const sourceBefore=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));p.once('dialog',d=>d.dismiss());await p.locator('#exportBackup').click();assert.equal(await p.locator('#backupDownloadLink').isHidden(),true);p.on('dialog',d=>d.accept());const downloaded=p.waitForEvent('download');await p.locator('#exportBackup').click();const download=await downloaded;assert.match(download.suggestedFilename(),/^Memory-Lesen-Sicherung-\d{4}-\d{2}-\d{2}\.json$/);const text=fs.readFileSync(await download.path(),'utf8'),document=await Backup.parse(text);assert.equal(document.profiles.length,2);
 const exported=document.profiles.find(p=>p.id==='anna').progress;
 for(const key of ['propertyPuzzles','wordTrees','synonymSuccess','wonderClearing'])assert.deepEqual(exported[key],rewardData[key],key);
 assert.deepEqual(exported.rounds['begleiter-memory'].state,rewardData.begleiter);
 assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),sourceBefore);
 const target=await browser.newContext({viewport:{width:320,height:568},serviceWorkers:'block',reducedMotion:'reduce'});await target.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1')){localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'original',profiles:[{id:'original',name:'Anna',level:3,count:12}]}));localStorage.setItem('memory-progress-v1:original',JSON.stringify({rounds:{},sentinel:'keep-original'}));}});
 const q=await target.newPage();q.on('pageerror',e=>errors.push(e.message));let external=0;q.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external++;});await q.goto(base+'index.html?menu=1');await q.locator('#manageApp').click();const targetBefore=await q.evaluate(()=>{window.backupOlderProfileStore=MemoryProfiles.createStore(localStorage);return Object.fromEntries(Object.entries(localStorage));});
 q.on('dialog',d=>d.accept());const select=async data=>{const choosing=q.waitForEvent('filechooser');await q.locator('#chooseBackup').click();await (await choosing).setFiles({name:'Memory-Sicherung.json',mimeType:'application/json',buffer:Buffer.from(data)});await q.locator('#backupPreview').waitFor({state:'visible'});};
 await select(text);await audit(q,'backup-preview');const preview=await q.locator('#backupProfiles').innerText();assert.match(preview,/Anna → Anna \(Sicherung\)/);
 for(const label of ['Eigenschaften merken und finden: Spielstand vorhanden · Puzzlebilder: 1, Teile: 2, Abschlüsse: 1','Ein Wort, zwei Bilder: Spielstand vorhanden · Bäume: 4, Belohnungsschritte: 7, Abschlüsse: 1','Garten: 1 von 10, Abschlüsse: 1; Lichtung: 3 von 10, Abschlüsse: 0','Maschine: 2 Belohnungsschritte, Abschlüsse: 0; Tierorchester: 1 Belohnungsschritte, Abschlüsse: 2'])assert.ok(preview.includes(label),label+' missing: '+preview);assert.deepEqual(await q.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),targetBefore);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await q.locator('#cancelBackup').click();assert.deepEqual(await q.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),targetBefore);
 await select(text);await q.locator('#restoreBackup').click();await q.locator('#backupResult').waitFor({state:'visible'});await q.evaluate(()=>window.backupOlderProfileStore.settings(3,12));const imported=await q.evaluate(()=>JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1')));assert.equal(imported.profiles.length,3);assert.equal(imported.activeId,'original');assert.equal(await q.evaluate(()=>localStorage.getItem('memory-progress-v1:original')),targetBefore['memory-progress-v1:original']);let anna=imported.profiles.find(p=>p.name==='Anna (Sicherung)'),ben=imported.profiles.find(p=>p.name==='Ben');
 for(const original of document.profiles){const actual=original.id==='anna'?anna:ben;const state=await q.evaluate(id=>JSON.parse(localStorage.getItem('memory-progress-v1:'+id)),actual.id);assert.deepEqual(state.rounds,original.progress.rounds);if(original.id==='anna'){for(const key of ['propertyPuzzles','wordTrees','synonymSuccess','wonderClearing'])assert.deepEqual(state[key],original.progress[key],key);}}
 await q.locator('#finishBackup').click();await q.waitForURL(url=>url.searchParams.get('menu')==='1');await q.locator('#manageApp').click();await select(text);assert(await q.locator('#restoreBackup').isHidden());assert(await q.locator('#replaceBackup').isVisible());assert.match(await q.locator('#backupChoices').innerText(),/sämtliche bisherigen Spielstände/);await audit(q,'backup-replace-options');
 // Explicitly refuse replacement once, then replace only the original Anna. The previously added copy survives.
 const beforeReplace=await q.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 q.removeAllListeners('dialog');let warning='';q.once('dialog',d=>{warning=d.message();return d.dismiss();});await q.locator('#replaceBackup').click();assert.match(warning,/endgültig.*ersetzen/);assert.deepEqual(await q.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),beforeReplace);
 q.on('dialog',d=>d.accept());await q.setViewportSize({width:844,height:390});await q.locator('#replaceBackup').scrollIntoViewIfNeeded();assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await q.locator('#replaceBackup').click();await q.locator('#backupResult').waitFor({state:'visible'});assert.match(await q.locator('#backupResultText').innerText(),/1 Profil wurde ersetzt/);await audit(q,'backup-replace-result');
 const replaced=await q.evaluate(()=>JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1')));assert.equal(replaced.profiles.length,3);assert.equal(replaced.profiles.find(p=>p.name==='Anna (Sicherung)').id,anna.id);assert.equal(await q.evaluate(id=>localStorage.getItem('memory-progress-v1:'+id),anna.id),beforeReplace['memory-progress-v1:'+anna.id]);anna=replaced.profiles.find(p=>p.name==='Anna');assert.equal(replaced.activeId,anna.id);assert.equal(await q.evaluate(()=>localStorage.getItem('memory-progress-v1:original')),null);
 const replacedState=await q.evaluate(id=>JSON.parse(localStorage.getItem('memory-progress-v1:'+id)),anna.id);delete replacedState.backupImport;assert.deepEqual(replacedState,exported);
 await q.locator('#finishBackup').click();await q.waitForURL(url=>url.searchParams.get('menu')==='1');await q.setViewportSize({width:320,height:568});await q.locator('#manageApp').click();await select(text);assert(await q.locator('#replaceBackup').isHidden());assert(await q.locator('#restoreBackup').isHidden());await q.locator('#cancelBackup').click();
 const corrupt=JSON.parse(text);corrupt.profiles[0].name='Kaputt';await q.setViewportSize({width:844,height:390});await q.locator('#chooseBackup').scrollIntoViewIfNeeded();await q.locator('#importBackup').setInputFiles({name:'kaputt.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(corrupt))});await q.waitForFunction(()=>document.getElementById('backupStatus').textContent.includes('Prüfsumme'));assert(await q.locator('#backupPreview').isHidden());assert(await q.locator('#backupStatus').evaluate(e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog').getBoundingClientRect();return r.top>=d.top-1&&r.bottom<=Math.min(d.bottom,innerHeight)+1;}),'file error is brought into view in short landscape');await q.screenshot({path:'/tmp/issue88/backup-integrity-error-visible-844x390.png'});await q.setViewportSize({width:390,height:844});await audit(q,'backup-integrity-error');assert.equal((await q.evaluate(()=>JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1')))).profiles.length,3);
 // Restore and resume on each current game. 
 await q.evaluate(id=>{const p=JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1'));p.activeId=id;localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(p));},anna.id);
 for(const entry of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html']){await q.goto(base+entry);await q.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();if(entry==='eigenschaften.html'){assert.equal(await q.locator('#fan .question-card').count()>0,true);assert.deepEqual(await q.evaluate(()=>PropertyPuzzleStore.createStore(localStorage,PROPERTY_PUZZLES.map(p=>p.id)).load(CollectionSession.profile().id)),rewardData.propertyPuzzles);}if(entry.startsWith('wortmemory')){assert.deepEqual(await q.evaluate(()=>WordTreeStore.createStore(localStorage).load(CollectionSession.profile().id)),rewardData.wordTrees);assert.equal(await q.locator('#grid .card.flipped').count(),3);assert.deepEqual(await q.evaluate(()=>collectedPairs.map(pairs=>pairs.map(pair=>pair.id))),document.profiles[0].progress.rounds.wortmemory.state.collectedPairIds);}if(entry.startsWith('synonymmemory')){assert.equal(await q.locator('#syn-board .tile.open').count(),1);const restored=await q.evaluate(()=>SynonymSuccess.store.load(CollectionSession.profile().id));assert.deepEqual(restored.garden,rewardData.synonymSuccess.garden);assert.deepEqual(restored.clearing,rewardData.wonderClearing);}}
 await q.goto(base+'prototypen/begleiter-memory/index.html');await q.locator('#resume').click();
 assert.equal(await q.locator('#board .card').count(),6);
 assert.deepEqual(await q.evaluate(()=>[progressStage('maschine'),progressStage('orchester')]),[2,1]);
 assert.deepEqual(await q.evaluate(()=>checkpoint().pictureCompletions),rewardData.begleiter.pictureCompletions);
 // Verify the actual rendered reward pictures, not just stored progress counters.
 await q.locator('#back').click();await q.locator('#progress-toggle').click();
 for(const [title,selector,expected] of [
  ['Die verrückte Maschine','#bauteile > g:visible',2],
  ['Das Tierorchester','#musikanten .musiker:not([hidden])',10]
 ]){
  await q.locator('#view-pictures').click();await q.locator('#picture-choices button').filter({hasText:title}).click();
  await q.locator('#picture-view').waitFor({state:'visible'});
  const art=q.frameLocator('#picture-frame');
  await art.locator(selector).last().waitFor({state:'visible'});
  assert.equal(await art.locator(selector).count(),expected,title+' rendered stage');
  if(title.includes('Maschine')){
   await art.locator('#start:enabled').waitFor({state:'attached'});
   assert.equal(await art.locator('#stufenstand').textContent(),'2 von 10');
   assert(await art.locator('#bauteile > g:visible image').first().evaluate(e=>e.getBBox().width>0));
  }else{
   assert.equal(await art.locator('#zaehler').textContent(),'10 von 10 Tieren');
   await art.locator('#musikanten .musiker:not([hidden]) img').last().evaluate(img=>img.decode());
   assert(await art.locator('#musikanten .musiker:not([hidden]) img').last().evaluate(img=>img.naturalWidth>0));
  }
  await q.locator('#close-picture-view').click();
 }
 // Resume was checked above; discard only these isolated test rounds to access setup galleries.
 async function gallerySetup(entry){
  await q.goto(base+entry);
  const fresh=q.getByRole('button',{name:'Neue Runde',exact:true});if(await fresh.isVisible())await fresh.click();
 }
 await gallerySetup('eigenschaften.html');
 if(await q.locator('#puzzleSetup').isHidden())await q.locator('#puzzleToggle').click();
 await q.locator('#puzzleGallery').click();const puzzleChoice=q.locator('#puzzleChoices button:enabled').first();
 assert.match(await puzzleChoice.textContent(),/1× gelöst/);await puzzleChoice.click();
 await q.locator('#puzzleImageDialog').waitFor({state:'visible'});
 const pieces=q.locator('#puzzleImageMount .puzzle-piece');await pieces.first().waitFor();
 assert.equal(await pieces.count(),2);await audit(q,'puzzle-gallery-detail');
 await q.waitForFunction(()=>document.querySelector('#puzzleImageMount .puzzle-piece')?.hasAttribute('transform'));
 assert.deepEqual(await pieces.first().evaluate(e=>{const b=e.querySelector('path').getBBox(),m=e.transform.baseVal.getItem(0).matrix;return [Math.round(b.x+m.e),Math.round(b.y+m.f)];}),[10,15],'saved puzzle position');
 assert(await pieces.first().locator('image').evaluate(async e=>{const image=new Image();image.src=e.getAttribute('href');await image.decode();return image.naturalWidth>0;}));
 await q.locator('#puzzleImageClose').click();await q.locator('#puzzleDialogClose').click();
 await gallerySetup('wortmemory/index.html');
 await q.locator('#wordTreesToggle').click();
 for(const [title,selector,expected] of [['Herbstbaum','.item.visible',2],['Mondlichtbaum','.item.visible',2],['Rosa Zauberbaum','.item.visible',10],['Erster Zauberbaum','.reward.shown',2]]){
  await q.locator('#treeGallery').click();await q.locator('#treeChoices button').filter({hasText:title}).click();
  await q.locator('#treeClose:enabled').waitFor();
  const art=q.frameLocator('.tree-dialog iframe');
  assert.equal(await art.locator(selector).count(),expected,title+' rendered stage');
  await q.locator('#treeClose').click();
 }
 await gallerySetup('synonymmemory/index.html');
 await q.locator('#syn-success-toggle').click();await q.locator('#syn-view-garden').click();
 const garden=q.frameLocator('#syn-garden-frame');await garden.locator('#garden[data-stage="10"][data-busy="false"]').waitFor({timeout:35000});
 const motifs=['pot0','snail','flower','mole','frog','house','headstand','gnomes','kite','wurst'];
 for(let i=0;i<motifs.length;i++)assert(await garden.locator('#'+motifs[i]).evaluate((e,i)=>e.classList.contains(i===0?'grown':'visible'),i),motifs[i]+' rendered');
 await audit(q,'synonym-garden-gallery');await q.locator('#syn-garden-close').click();await q.locator('#syn-success-toggle').click();await q.locator('#syn-view-clearing').click();
 const clearing=q.frameLocator('#syn-wonder-frame');await clearing.locator('.creature').last().waitFor();
 assert.equal(await clearing.locator('.creature').count(),3,'restored clearing creatures');
 await q.locator('#syn-wonder-close').click();
 console.log('PASS imported reward galleries rendered: 2 puzzle pieces with saved layout, all four trees, complete garden, 3 clearing creatures, 2 machine parts, full orchestra from prior completions');
 await q.goto(base+'index.html?menu=1');await q.locator('#manageApp').click();
 const safeAttack=JSON.parse(text);safeAttack.profiles[0].progress.rounds.wortmemory.state.pendingPair=safeAttack.profiles[0].progress.rounds.wortmemory.state.pairIds[0];safeAttack.profiles[0].progress.rounds.wortmemory.state.question={text:'<img src=x onerror=window.backupPwned=1>',answer:'a'};safeAttack.profiles[0].progress.rounds.wortmemory.state.playerNames[0]='<img src=x onerror=alert(1)>';delete safeAttack.checksum;safeAttack.checksum=await Backup.digest(safeAttack);await select(JSON.stringify(safeAttack));await q.locator('#restoreBackup').click();await q.locator('#backupResult').waitFor({state:'visible'});assert.equal(await q.evaluate(()=>window.backupPwned),undefined);assert.equal(external,0);assert.deepEqual(errors,[]);
 await q.locator('#finishBackup').click();await q.waitForURL(url=>url.searchParams.get('menu')==='1');await q.evaluate(()=>{const p=JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1'));p.activeId=p.profiles.find(p=>p.name==='Anna (Sicherung 2)').id;localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(p));});await q.goto(base+'wortmemory/index.html');await q.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();assert.equal(await q.locator('#panel .quiztext').innerText(),'<img src=x onerror=window.backupPwned=1>');assert.equal(await q.locator('#panel .quiztext img').count(),0);await q.evaluate(()=>showCollectedPairs(0));assert.equal(await q.locator('#panel h2 img').count(),0);assert.equal(await q.evaluate(()=>window.backupPwned),undefined);assert.equal(external,0);assert.deepEqual(errors,[]);
 // Independent device with both older shared and newer distinct progress.
 const local=JSON.parse(JSON.stringify(exported)),puzzleId=local.propertyPuzzles.selected;
 local.propertyPuzzles.pieces[puzzleId]=4;local.wordTrees.counts.mond=6;
 local.wonderClearing.roundIds=['backup-clearing-0','local-creature-1','local-creature-2','local-creature-3','local-creature-4'];local.wonderClearing.count=5;
 local.rounds['begleiter-memory'].state.completed.maschine=[local.rounds['begleiter-memory'].state.completed.maschine[0],'local-machine'];
 const device=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 await device.addInitScript(data=>{if(!localStorage.getItem('fuehlmemory-profiles-v1')){localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'device',profiles:[{id:'device',name:'Anna',level:1,count:6}]}));localStorage.setItem('memory-progress-v1:device',JSON.stringify(data));}},local);
 const m=await device.newPage();m.on('pageerror',e=>errors.push(e.message));m.on('dialog',d=>d.accept());await m.goto(base+'index.html?menu=1');await m.locator('#manageApp').click();
 async function selectMerge(){const chooser=m.waitForEvent('filechooser');await m.locator('#chooseBackup').click();await (await chooser).setFiles({name:'aeltere-sicherung.json',mimeType:'application/json',buffer:Buffer.from(text)});await m.locator('#backupPreview').waitFor({state:'visible'});}
 await selectMerge();assert(await m.locator('#mergeBackup').isVisible());assert.match(await m.locator('#mergedProfiles').innerText(),/Lichtung: 7 von 10/);await m.setViewportSize({width:844,height:390});assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await m.locator('#mergeBackup').click();await m.locator('#backupResult').waitFor({state:'visible'});assert.match(await m.locator('#backupResultText').innerText(),/1 Profil wurde zusammengeführt/);
 const saved=await m.evaluate(()=>{const reg=JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1'));return {reg,progress:JSON.parse(localStorage.getItem('memory-progress-v1:'+reg.activeId))};});assert.equal(saved.reg.profiles.length,2);assert.equal(saved.progress.propertyPuzzles.pieces[puzzleId],4);assert.equal(saved.progress.wordTrees.counts.mond,6);assert.equal(saved.progress.wonderClearing.count,7);assert.equal(saved.progress.rounds['begleiter-memory'].state.completed.maschine.length,3);for(const game of ['eigenschaften','wortmemory','synonymmemory'])assert.deepEqual(saved.progress.rounds[game],local.rounds[game]);
 await m.locator('#finishBackup').click();await m.waitForURL(url=>url.searchParams.get('menu')==='1');await m.locator('#manageApp').click();await selectMerge();assert(await m.locator('#mergeBackup').isHidden(),'same import cannot add another award');await m.locator('#cancelBackup').click();
 async function mergedGallery(entry){await m.goto(base+entry);const fresh=m.getByRole('button',{name:'Neue Runde',exact:true});if(await fresh.isVisible())await fresh.click();}
 await mergedGallery('eigenschaften.html');if(await m.locator('#puzzleSetup').isHidden())await m.locator('#puzzleToggle').click();await m.locator('#puzzleGallery').click();await m.locator('#puzzleChoices button:enabled').first().click();await m.locator('#puzzleImageDialog').waitFor({state:'visible'});await m.locator('#puzzleImageMount .puzzle-piece').first().waitFor();assert.equal(await m.locator('#puzzleImageMount .puzzle-piece').count(),4);
 await mergedGallery('wortmemory/index.html');await m.locator('#wordTreesToggle').click();await m.locator('#treeGallery').click();await m.locator('#treeChoices button').filter({hasText:'Mondlichtbaum'}).click();await m.locator('#treeClose:enabled').waitFor();assert.equal(await m.frameLocator('.tree-dialog iframe').locator('.item.visible').count(),6);
 await mergedGallery('synonymmemory/index.html');await m.locator('#syn-success-toggle').click();await m.locator('#syn-view-clearing').click();await m.frameLocator('#syn-wonder-frame').locator('.creature').last().waitFor();assert.equal(await m.frameLocator('#syn-wonder-frame').locator('.creature').count(),7);
 await m.goto(base+'prototypen/begleiter-memory/index.html');assert.equal(await m.evaluate(()=>progressStage('maschine')),3);await m.locator('#progress-toggle').click();await m.locator('#view-pictures').click();await m.locator('#picture-choices button').filter({hasText:'Die verrückte Maschine'}).click();await m.locator('#picture-view').waitFor({state:'visible'});await m.frameLocator('#picture-frame').locator('#bauteile > g:visible').last().waitFor();assert.equal(await m.frameLocator('#picture-frame').locator('#bauteile > g:visible').count(),3);
 await device.close();console.log('PASS real merge dialog, same-file deduplication, local checkpoints and merged reward pictures of all four games');
 await target.close();await source.close();console.log('PASS real download/file preview/cancel, additive and replacement restore, duplicates/corruption, four exact round resumes and all current reward records, malicious active round text protection');
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exitCode=1;});
