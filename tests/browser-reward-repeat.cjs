const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const offline of [false,true]){
 const ctx=await browser.newContext({viewport:{width:1024,height:768}});
 await ctx.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'repeat',name:'Test',level:1,count:6}],activeId:'repeat'}));});
 await ctx.addInitScript(()=>{window.rewardAudioStarts=0;window.rewardAudioStops=0;const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(...args){window.rewardAudioStarts++;return start.apply(this,args);};AudioBufferSourceNode.prototype.stop=function(...args){window.rewardAudioStops++;return stop.apply(this,args);};});
 await ctx.addInitScript(()=>{window.previewRuns=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){if(this instanceof HTMLAudioElement&&this.src.includes('/assets/intro/koshi-intro.m4a')&&this.id!=='introSound'){const audio=this,run={gesture:navigator.userActivation.isActive,played:false,progress:false,audio};window.previewRuns.push(run);const playing=()=>{run.played=!audio.muted&&audio.volume>0;};const progress=()=>{if(run.played&&audio.currentTime>.05){run.progress=true;audio.removeEventListener('timeupdate',progress);}};audio.addEventListener('playing',playing,{once:true});audio.addEventListener('timeupdate',progress);}return play.apply(this,args);};});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const click=s=>page.locator(s).click(),nav=p=>page.goto(base+p);
 async function naturalLoop(){
  await page.waitForFunction(()=>{const a=previewRuns[0]?.audio;return a&&a.loop&&!a.paused&&a.duration>8&&a.currentTime>a.duration-.6;},null,{timeout:16000});
  await page.waitForFunction(()=>{const a=previewRuns[0].audio;return !a.paused&&a.currentTime<.9;});
  await page.waitForFunction(()=>previewRuns[0].audio.currentTime>.15&&!previewRuns[0].audio.paused);
  assert.equal(await page.evaluate(()=>previewRuns.length),1,'No additional playback or overlapping tracks');
 }
 await nav('index.html?menu=1');
 if(offline){await page.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#offline').textContent.includes('Offline bereit'),null,{timeout:120000});await ctx.setOffline(true);}
 const seed=await page.evaluate(()=>{const ids=Array.from({length:10},(_,i)=>'old'+i);localStorage.setItem('memory-progress-v1:repeat',JSON.stringify({
  wordTrees:{version:1,selected:'rosa',counts:{herbst:10,mond:10,rosa:10,zauber:10},receipts:{},pending:null},
  synonymSuccess:{version:1,selected:'garden',strategy:'choose',garden:{version:1,count:10,roundIds:ids.map(x=>'g'+x)}},
  wonderClearing:{version:1,count:10,roundIds:ids.map(x=>'c'+x)},
  rounds:{'begleiter-memory':{version:1,state:{picture:'maschine',completed:{maschine:ids,orchester:ids.map(x=>'o'+x)},units:{maschine:0,orchester:0}}}}
 }));return true;});
 assert(seed);
 await nav('wortmemory/index.html');
 await click('#wordTreesToggle');
 await click('#treeGallery');await page.locator('#treeChoices button').filter({hasText:'Herbstbaum'}).click();
 await page.locator('#treeClose:enabled').waitFor();
 await page.waitForFunction(()=>previewRuns.length===1&&previewRuns[0].gesture&&previewRuns[0].progress&&previewRuns[0].audio.loop);
 await naturalLoop();
 await click('#treeClose');await page.waitForFunction(()=>previewRuns[0].audio.paused);
 for(const [id,title] of [['herbst','Herbstbaum'],['mond','Mondlichtbaum'],['rosa','Rosa Zauberbaum'],['zauber','Erster Zauberbaum']]){
  await click('#treeChoose');const b=page.locator('#treeChoices button').filter({hasText:title});assert.match(await b.textContent(),/1× fertiggestellt/);await b.click();
  const result=await page.evaluate(id=>{const s=WordTreeStore.createStore(localStorage);const initial=s.count(s.load('repeat'),id);for(let i=0;i<10;i++){let r=s.award('repeat','new-'+id+i,id);if(!r)throw Error('missing receipt');s.seen('repeat',r.run);}const state=s.load('repeat');return [initial,s.count(state,id),s.completions(state,id)];},id);
  assert.deepEqual(result,[0,10,2]);
 }
 await page.reload();await click('#wordTreesToggle');await click('#treeChoose');assert.match(await page.locator('#treeChoices button').filter({hasText:'Rosa Zauberbaum'}).textContent(),/2× fertiggestellt/);
 await page.locator('#treeChoices button').filter({hasText:'Rosa Zauberbaum'}).click();await page.evaluate(()=>{let s=WordTreeStore.createStore(localStorage);const r=s.award('repeat','third-rosa','rosa');s.seen('repeat',r.run);});await page.reload();assert.match(await page.locator('#treeSelected').textContent(),/2× fertiggestellt · 1 von 10/);
 await nav('synonymmemory/index.html');await click('#syn-success-toggle');
 for(const [id,title] of [['garden','Mein verrückter Garten'],['clearing','Meine Wunderwesen-Lichtung']]){
  await click('#syn-success-manual');const b=page.locator('#syn-success-choices button').filter({hasText:title});assert.match(await b.textContent(),/1× fertiggestellt/);assert(await b.isEnabled());await b.click();
  const result=await page.evaluate(id=>{const s=SynonymSuccess.store,initial=s.load('repeat')[id].count;const old=s.award('repeat',{world:id,roundId:(id==='garden'?'g':'c')+'old1',complete:true});for(let i=0;i<10;i++)assertBrowser(s.award('repeat',{world:id,roundId:'new-'+id+i,complete:true}).added);function assertBrowser(v){if(!v)throw Error('missing reward');}const v=s.load('repeat')[id];return [initial,old.added,v.count,SynonymSuccessStore.completions(v)];},id);assert.deepEqual(result,[0,false,10,2]);
 }
 await page.reload();await click('#syn-success-toggle');await click('#syn-success-manual');assert.match(await page.locator('#syn-success-choices button').first().textContent(),/2× fertiggestellt/);
 await nav('eigenschaften.html');
 const puzzle=await page.evaluate(()=>{const p=PROPERTY_PUZZLES[0],id=p.id,profile=JSON.parse(localStorage.getItem('memory-progress-v1:repeat'));profile.propertyPuzzles={version:1,selected:id,pieces:{[id]:6},layouts:{[id]:Array.from({length:6},()=>({x:0,y:0,placed:true}))},receipts:{}};localStorage.setItem('memory-progress-v1:repeat',JSON.stringify(profile));PropertyPuzzles.refresh();return id;});
 if(await page.locator('#puzzleSetup').isHidden())await click('#puzzleToggle');
 await click('#puzzleGallery');await page.locator('#puzzleChoices button:enabled').first().click();
 await page.waitForFunction(()=>previewRuns.length===1&&previewRuns[0].gesture&&previewRuns[0].progress&&previewRuns[0].audio.loop);
 await naturalLoop();
 await click('#puzzleImageClose');await page.waitForFunction(()=>previewRuns[0].audio.paused);
 await click('#puzzleDialogClose');console.log('PASS '+(offline?'OFFLINE':'ONLINE')+': long native Koshi naturally loops across its end and stops for Herbstbaum and puzzle previews');
 await click('#puzzleManual');const pb=page.locator('#puzzleChoices button').first();assert.match(await pb.textContent(),/1× gelöst/);await pb.click();
 const result=await page.evaluate(id=>{const s=PropertyPuzzleStore.createStore(localStorage,PROPERTY_PUZZLES.map(p=>p.id));let before=s.count(s.load('repeat'),id);s.award('repeat',{id:'repeat-puzzle-1',level:3,puzzle:id,complete:true});s.layout('repeat',id,[{x:10,y:15,placed:false}]);const partial=s.load('repeat');s.award('repeat',{id:'repeat-puzzle-2',level:3,puzzle:id,complete:true});const layout=Array.from({length:6},()=>({x:0,y:0,placed:true}));s.layout('repeat',id,layout);s.layout('repeat',id,layout);return [before,partial.layouts[id][0].x,s.count(s.load('repeat'),id),s.completions(s.load('repeat'),id)];},puzzle);assert.deepEqual(result,[0,10,6,2]);
 await page.reload();if(await page.locator('#puzzleSetup').isHidden())await click('#puzzleToggle');await click('#puzzleManual');assert.match(await page.locator('#puzzleChoices button').first().textContent(),/2× gelöst/);
 await page.locator('#puzzleDialogClose').click();await click('#startGame');
 const previousPuzzle=await page.evaluate(()=>{const s=roundSnapshot();restoreRound({...s,perfect:false,found:s.field,correctId:s.field[0],stage:'success'});return {puzzle:puzzleRun.puzzle,id:puzzleRun.id,level,count:field.length};});
 await click('#successReadNext');
 await page.waitForFunction(()=>stage==='reward'&&typeof document.getElementById('rewardVideo').onended==='function');
 await page.evaluate(()=>{document.getElementById('rewardVideo').dispatchEvent(new Event('ended'));});
 await page.waitForFunction(()=>previewRuns.length===1&&previewRuns[0].progress&&previewRuns[0].audio.loop);
 await page.evaluate(()=>PropertyPuzzles.complete(puzzleRun));
 assert.equal(await page.evaluate(()=>previewRuns.length),1,'An already granted reward is silent');

 assert(await page.locator('#again').isVisible());await click('#again');
 const nextPuzzle=await page.evaluate(()=>({puzzle:puzzleRun.puzzle,id:puzzleRun.id,level,count:field.length,found:found.size,stage}));
 assert.equal(await page.evaluate(()=>previewRuns.length),1,'Repeat must not start another reward sound');await page.waitForFunction(()=>previewRuns[0].audio.paused);
 assert.equal(nextPuzzle.puzzle,previousPuzzle.puzzle);assert.notEqual(nextPuzzle.id,previousPuzzle.id);assert.equal(nextPuzzle.level,previousPuzzle.level);assert.equal(nextPuzzle.count,previousPuzzle.count);assert.equal(nextPuzzle.found,0);assert.equal(nextPuzzle.stage,'study');
 await nav('prototypen/begleiter-memory/index.html');await click('#progress-toggle');
 for(const [id,title] of [['maschine','Die verrückte Maschine'],['orchester','Das Tierorchester']]){
  await click('#choose-picture');const b=page.locator('#picture-choices button').filter({hasText:title});assert.match(await b.textContent(),/1× fertiggestellt/);await b.click();
  const result=await page.evaluate(id=>{const state=checkpoint(),before=state.completed[id].length;for(let i=0;i<10;i++){finishProgress(state,{id:'repeat-'+id+i,mode:1,picture:id,points:[4,0],phase:'finish',cards:Array(4).fill({})});}CollectionSession.save(gameKey,state);return [before,state.completed[id].length,pictureCompletions(state,id)];},id);
  assert.deepEqual(result,[0,10,2]);
 }
 await page.reload();await click('#progress-toggle');await click('#choose-picture');assert.match(await page.locator('#picture-choices button').first().textContent(),/2× fertiggestellt/);
 await page.locator('#picture-choices button').first().click();
 await page.evaluate(()=>{setup.count=8;setup.variant='mixed';startRound();game.phase='finish';game.points=[8,0];saveRound();renderFinish();setup.count=4;});
 const last=await page.evaluate(()=>({id:game.id,count:game.count,variant:game.variant,direction:game.direction,picture:game.picture,names:game.names}));
 await click('#again');const next=await page.evaluate(()=>({id:game.id,count:game.count,variant:game.variant,direction:game.direction,picture:game.picture,names:game.names,points:game.points,phase:game.phase}));
 for(const key of ['count','variant','direction','picture','names'])assert.deepEqual(next[key],last[key],key);
 assert.notEqual(next.id,last.id);assert.deepEqual(next.points,[0,0]);assert.equal(next.phase,'study');
 assert.deepEqual(errors,[]);await ctx.close();console.log('PASS '+(offline?'OFFLINE':'ONLINE')+': selection of every completed reward type, reset, second completion, old receipt protection and reload');
 }}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
