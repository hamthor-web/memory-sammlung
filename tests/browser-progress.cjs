const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const profileState={profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}],activeId:'anna'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'});
 await context.addInitScript(state=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify(state));},profileState);
 const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
 fs.mkdirSync('/tmp/issue88',{recursive:true});
 async function snap(name){await page.screenshot({path:'/tmp/issue88/'+name+'-'+page.viewportSize().width+'x'+page.viewportSize().height+'.png',fullPage:true});}
 async function resume(){await snap('resume-'+new URL(page.url()).pathname.replace(/[^a-z]/g,'-'));await page.locator('#collectionDialog').getByRole('button',{name:'Weiterspielen',exact:true}).click();}
 async function ready(){await page.locator('#collectionDialog').getByRole('button',{name:'Ich bin bereit',exact:true}).click();}
 await page.goto(base+'index.html?menu=1');
 await page.goto(base+'eigenschaften.html');await page.locator('#modeTwo').click();await page.locator('#duoName1').fill('Ben');await page.locator('#startGame').click();await snap('properties-prepare');await page.locator('#ready').click();await snap('properties-question-choice');await page.locator('#fan button').last().click();await snap('properties-question');
 let wrong=await page.evaluate(()=>field.find(c=>!E.matches(c,question)).id);await page.locator('#cards [data-id="'+wrong+'"]').click();await snap('properties-wrong');await page.locator('#wrongContinue').click();await snap('properties-handoff');
 assert.match(await page.locator('#collectionDialog').innerText(),/Ben/);await page.reload();await resume();assert.match(await page.locator('#collectionDialog').innerText(),/Ben/);await ready();
 assert.equal(await page.evaluate(()=>turn),1);
 let correct=await page.evaluate(()=>field.find(c=>!found.has(c.id)&&E.matches(c,question)).id);await page.locator('#cards [data-id="'+correct+'"]').click();await snap('properties-reading');await page.locator('#successReadNext').click();await page.locator('#reward').waitFor({state:'visible'});await snap('properties-paperbin');
 await page.reload();await resume();assert.deepEqual(await page.evaluate(()=>({turn,points,found:found.size,stage})),{turn:1,points:[0,1],found:1,stage:'choose'});
 for(let n=0;n<5;n++){await page.locator('#fan button').last().click();const id=await page.evaluate(()=>field.find(c=>!found.has(c.id)&&E.matches(c,question)).id);await page.locator('#cards [data-id="'+id+'"]').click();await page.locator('#successReadNext').click();if(n<4)await page.waitForFunction(()=>stage==='choose');}
 await page.reload();await resume();assert.match(await page.locator('#duoFinish').innerText(),/Ben: 6 Karten/);assert.equal(await page.locator('#finish').isVisible(),true);assert(await page.locator('#puzzleMenu').isVisible(),'properties finish exposes the same Wie spielen? action as other games');
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  await page.setViewportSize(viewport);await snap('properties-result');
  const controls=page.locator('#finish .memory-finish-actions button:visible');
  assert.equal(await controls.count(),2);
  const sizes=await controls.evaluateAll(bs=>bs.map(b=>[b.offsetWidth,b.offsetHeight]));assert.deepEqual(sizes[0],sizes[1],'equal properties finish buttons');
 }
 await page.locator('#puzzleMenu').click();await page.locator('#start').waitFor();
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>CollectionSession.progress.loadRound('anna','eigenschaften')),null);
 console.log('PASS properties handover, interrupted animations, six consecutive hits and interrupted final-result resume');
 await page.goto(base+'wortmemory/index.html');await page.locator('.mode[data-mode="2"]').click();await page.locator('#player2Name').fill('Ben');await page.locator('#wordPairsToggle').click();await page.locator('.count[data-count="6"]').click();await page.locator('#startWordMemory').click();await snap('word-board');
 const cards=await page.locator('#grid .card').evaluateAll(es=>es.map(e=>e.dataset.pair));const other=cards.findIndex(x=>x!==cards[0]);await page.locator('#grid .card').nth(0).click();await page.locator('#grid .card').nth(0).click();assert.equal(await page.locator('#grid .card').nth(0).evaluate(el=>el.classList.contains('flipped')),true,'first card remains open on repeat tap');await page.reload();await resume();assert.equal(await page.locator('#grid .card').nth(0).evaluate(el=>el.classList.contains('flipped')),true,'first card survives reload');await page.locator('#grid .card').nth(other).click();await snap('word-mismatch');await page.locator('#compareTray button').first().click();await page.locator('#compareTray button').first().click();
 assert.match(await page.locator('#collectionDialog').innerText(),/Ben/);await snap('word-handoff');await page.reload();await resume();await ready();assert.equal(await page.evaluate(()=>activePlayer),1);
 async function wordPair(){const id=await page.locator('#grid .card:not(.matched)').first().getAttribute('data-pair');await page.locator('#grid [data-pair="'+id+'"]').nth(0).click();await page.locator('#grid [data-pair="'+id+'"]').nth(1).click();await page.locator('#choices').waitFor();}
 async function wordAnswer(){await page.evaluate(()=>{const question=pendingQuiz.question;document.querySelectorAll('#choices button')[question.answer==='a'?0:1].click();});await page.waitForTimeout(750);}
 await wordPair();await snap('word-quiz');
 await page.evaluate(()=>document.querySelectorAll('#choices button')[pendingQuiz.question.answer==='a'?1:0].click());
 assert.match(await page.locator('#panel #feedback').innerText(),/Schau noch einmal/);
 await snap('word-quiz-wrong');
const quiz=await page.locator('.quiztext').innerText();await page.reload();await resume();assert.equal(await page.locator('.quiztext').innerText(),quiz);assert.deepEqual(await page.evaluate(()=>playerScores),[0,1]);await wordAnswer();assert.equal(await page.evaluate(()=>activePlayer),1);
 for(let i=0;i<5;i++){await wordPair();await wordAnswer();}
 await page.getByText('Super! Alle Wortpaare sind gefunden.',{exact:true}).waitFor();assert.deepEqual(await page.evaluate(()=>playerScores),[0,6]);assert.equal(await page.evaluate(()=>CollectionSession.progress.loadRound('anna','wortmemory')),null);
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(viewport);await snap('word-result');
 const controls=page.locator('#panel :is(.finish-actions,.collection-actions)>button');
 const sizes=await controls.evaluateAll(bs=>bs.map(b=>[b.offsetWidth,b.offsetHeight]));
 assert.equal(sizes.length,4);assert(sizes.every(x=>Math.abs(x[0]-sizes[0][0])<=1),'all word result actions have the same width');
 for(const button of await controls.all()){
  await button.scrollIntoViewIfNeeded();
  assert(await button.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'word result action is reachable');
 }}
 await page.setViewportSize({width:390,height:844});
 await page.locator('#showCollection1').click();
 await snap('word-collected-pairs');
 await page.locator('#galleryBack').click();
 console.log('PASS word mismatch handover, exact quiz resume, no duplicate scores, six consecutive hits and result');
 await page.route('**/synonymmemory/app.js',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(path.join(__dirname,'../synonymmemory/app.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.__synState=()=>({deck,phase,open,turn,scores,found:[...found]});})();')}));
 await page.goto(base+'synonymmemory/index.html');await page.locator('[data-mode="2"]').click();await page.locator('#syn-name2').fill('Ben');await page.locator('#syn-pairs-toggle').click();await page.locator('[data-count="6"]').click();await page.locator('#syn-start').click();await snap('synonym-board');
 const synOther=await page.evaluate(()=>__synState().deck.findIndex(c=>c.id!==__synState().deck[0].id));await page.locator('#syn-board button').nth(0).click();assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false,'No intermediate dialog after first card');await page.locator('#syn-board button').nth(synOther).click();await snap('synonym-decision');await page.locator('#syn-yes').click();await snap('synonym-wrong');assert.match(await page.locator('#syn-feedback').innerText(),/verschiedene/);await page.locator('#syn-no').click();await snap('synonym-comparison');await page.locator('#syn-next').click();
 await page.reload();await resume();await ready();assert.equal(await page.evaluate(()=>__synState().turn),1);
 for(let n=0;n<6;n++){const positions=await page.evaluate(()=>{const s=__synState(),id=s.deck.find(c=>!s.found.includes(c.id)).id;return s.deck.map((c,i)=>c.id===id?i:-1).filter(i=>i>=0);});await page.locator('#syn-board button').nth(positions[0]).click();assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false,'No intermediate dialog after first card');await page.locator('#syn-board button').nth(positions[1]).click();if(n===0){await page.reload();await resume();await page.locator('#syn-no').click();assert.match(await page.locator('#syn-feedback').innerText(),/dieselbe/);}await page.locator('#syn-yes').click();await page.locator('#syn-next').click();}
 assert.match(await page.locator('#syn-end').innerText(),/Ben/);assert(await page.locator('#syn-wonder-see').isHidden());for(const viewport of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(viewport);await snap('synonym-result');const sizes=await page.locator('.syn-end-actions button:visible').evaluateAll(bs=>bs.map(b=>[b.offsetWidth,b.offsetHeight]));assert.deepEqual(sizes[0],sizes[1],'equal synonym finish buttons');}assert.deepEqual(await page.evaluate(()=>__synState().scores),[0,6]);
 console.log('PASS synonyms correction without point penalty, handover resume, decision resume and end result');
 assert.deepEqual(errors,[]);
 await context.close();
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

