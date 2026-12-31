const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/';
const motifs=['pot0','snail','flower','mole','frog','house','headstand','gnomes','kite','wurst'];
const hits=['hit0','snail-hit','flower-hit','mole-hit','frog-hit','house-hit','headstand-hit','gnome-hit-roof','kite-hit','wurst-hit'];
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768},serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(()=>{if(!localStorage.getItem('fuehlmemory-profiles-v1'))localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}],activeId:'anna'}));});
 const garden=(n,fresh=false)=>base+'synonymmemory/verrueckter-garten/index.html?integrated=1&count='+n+(fresh?'&new=1':'');
 const check=async (target,n)=>{await target.locator('#garden[data-stage="'+n+'"][data-busy="false"]').waitFor({timeout:35000});for(let i=0;i<motifs.length;i++){assert.equal(await target.locator('#'+motifs[i]).evaluate((e,i)=>e.classList.contains(i===0?'grown':'visible'),i),i<n,motifs[i]+' stage '+n);assert.equal(await target.locator('#'+hits[i]).evaluate(e=>e.hidden),i>=n,'hit '+hits[i]+' stage '+n);}
  assert.equal(await target.locator('#hint').innerText(),n?'Tippe auf die schon gefundenen Dinge, um sie wieder zum Leben zu erwecken.':'Hier wächst dein verrückter Garten.');
  for(const id of ['unlock','next','reset'])assert(await target.locator('#'+id).evaluate(e=>e.hidden),'prototype control '+id);};
 for(let n=0;n<=10;n++){await page.goto(garden(n));await check(page,n);}
 // Standalone preview must not reveal the names of the next locked motifs either.
 await page.goto(base+'synonymmemory/verrueckter-garten/index.html');
 for(let n=0;n<=10;n++){
  await page.evaluate(n=>{stage=n;busy=false;sync();},n);
  assert.equal(await page.locator('#hint').innerText(),n?'Tippe auf die schon gefundenen Dinge, um sie wieder zum Leben zu erwecken.':'Tippe auf den Garten.');
 }
 await page.goto(garden(10));await check(page,10);
 const fontBefore=await page.locator('#hint').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
 await page.goto(garden(10)+'&font=1.8');await check(page,10);
 assert(await page.locator('#hint').evaluate(async e=>{await document.fonts.load('400 20px Andika');return getComputedStyle(e).fontFamily.startsWith('Andika')&&document.fonts.check('400 20px Andika')}));
 assert(await page.locator('#hint').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))>fontBefore*1.7);
 await page.goto(garden(10));await check(page,10);
 // Exact hit only; free field and the hidden demo controls cannot unlock a motif.
 await page.locator('#garden').click({position:{x:10,y:10}});assert.equal(await page.locator('#garden').getAttribute('data-stage'),'10');
 await page.goto(garden(6));await check(page,6);await page.locator('#next').evaluate(e=>e.click());await check(page,6);
 // Check the changed order through real animation as well as static counts.
 await page.goto(garden(7,true));await page.locator('#headstand-show.visible').waitFor();await check(page,7);
 // The real game awards a single motif after a completed six-pair round, not before.
 await page.goto(base+'synonymmemory/index.html');await page.locator('#syn-success-toggle').click();await page.locator('#syn-success-manual').click();assert(await page.getByRole('button',{name:'Mein verrückter Garten 0 von 10'}).isVisible());assert(await page.getByRole('button',{name:'Meine Wunderwesen-Lichtung 0 von 10'}).isVisible());assert.equal(await page.getByText('Mein Märchenhaus',{exact:false}).count(),0);
 await page.getByRole('button',{name:'Mein verrückter Garten 0 von 10'}).click();
 const count=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('memory-progress-v1:anna')||'{}').synonymSuccess?.garden?.count||0);
 await page.evaluate(()=>MemoryProgress.createStore(localStorage).saveRound('anna','synonymmemory',{roundId:'garden-browser-round',roundReward:'garden',ownerId:'anna',mode:1,count:6,deck:WORD_PAIRS.slice(0,6).flatMap((p,id)=>p.words.map(word=>({id,word}))),open:[10],found:[0,1,2,3,4],turn:0,scores:[5,0],names:['Anna','Ben'],phase:'preview',chosenMatch:false,font:'100',field:'100'}));
 await page.reload();await page.getByRole('button',{name:'Weiterspielen',exact:true}).click();
 assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false,'No intermediate dialog after first card');assert.equal(await page.locator('#syn-board button.open').count(),1);await page.getByRole('button',{name:'Verdeckte Karte 12',exact:true}).click();await page.locator('#syn-yes').click();await page.locator('#syn-next').click();await page.locator('#syn-skip-jubel').click();
 assert.equal(await count(),0);await page.locator('#syn-wonder-see').click();assert.equal(await count(),1);
 let frame=page.frameLocator('#syn-garden-frame');await frame.locator('#garden[data-busy="true"]').waitFor();await frame.locator('#garden-audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+5000;function check(){if(gardenSound&&!gardenSound.paused&&gardenSound.currentTime>.05&&gardenSound.currentSrc.endsWith('/koshi-garten-12430.m4a'))return resolve();if(Date.now()>end)return reject(Error('Koshi did not play on fresh garden arrival'));setTimeout(check,50)}check()}));await check(frame,1);assert(await frame.locator('#garden-audio').evaluate(()=>gardenSound&&!gardenSound.paused),'Koshi fades after animation');await frame.locator('#garden-audio').evaluate(()=>new Promise((resolve,reject)=>{const end=Date.now()+4000;function check(){if(gardenSound.ended)return resolve();if(Date.now()>end)return reject(Error('Koshi did not end naturally'));setTimeout(check,40)}check()}));await page.locator('#syn-garden-close').click();await page.locator('#syn-wonder-see').click();assert.equal(await count(),1);await check(frame,1);
 await page.locator('#syn-garden-close').click();await page.locator('#syn-again').click();assert.equal(await page.locator('#syn-board button').count(),12);assert.equal(await count(),1);for(let n=0;n<6;n++){const pos=await page.evaluate(()=>{const s=MemoryProgress.createStore(localStorage).loadRound('anna','synonymmemory'),id=s.deck.find(c=>!s.found.includes(c.id)).id;return s.deck.map((c,i)=>c.id===id?i:-1).filter(i=>i>=0);});await page.locator('#syn-board button').nth(pos[0]).click();assert.equal(await page.locator('#syn-modal').evaluate(d=>d.open),false,'No intermediate dialog after first card');assert.equal(await page.locator('#syn-board button.open').count(),1);await page.locator('#syn-board button').nth(pos[1]).click();await page.locator('#syn-yes').click();await page.locator('#syn-next').click();}
 if(await page.locator('#syn-celebration').isVisible())await page.locator('#syn-skip-jubel').click();
 await page.locator('#syn-again').click();assert.equal(await count(),2,'direct repeat saves unseen reward');assert.equal(await page.locator('#syn-board button').count(),12);
 await page.reload();await page.getByRole('button',{name:'Neue Runde',exact:true}).click();await page.locator('#syn-success-toggle').click();await page.locator('#syn-view-garden').click();await check(frame,2);
 // Responsive fit for all four common phone/tablet orientations.
 for(const viewport of [{width:393,height:852},{width:852,height:393},{width:768,height:1024},{width:1024,height:768}]){
  await page.setViewportSize(viewport);await page.waitForTimeout(100);
  assert(await page.locator('#syn-garden-frame').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1));
  assert(await frame.locator('#garden').evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}));
 }
 await page.locator('#syn-garden-close').click();
 await page.goto(garden(10));await check(page,10);require('node:fs').mkdirSync('/tmp/issue88',{recursive:true});await page.screenshot({path:'/tmp/issue88/garden-complete.png',fullPage:true});await page.locator('#wurst-hit').click();await page.locator('#wurst-show.visible').waitFor();await page.locator('#wurst-show').evaluate(e=>new Promise(resolve=>{if(!e.classList.contains("visible"))return resolve();const observer=new MutationObserver(()=>{if(!e.classList.contains('visible')){observer.disconnect();resolve();}});observer.observe(e,{attributes:true});}));await check(page,10);
 assert.deepEqual(errors,[]);console.log('PASS: all ten stages in corrected order, real reward, no duplicate, complete garden, responsive layouts and targeted replay.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});

