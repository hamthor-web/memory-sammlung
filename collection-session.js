/* Shared profile identity, safe checkpoints and deliberate two-player handovers. */
(function(){
 'use strict';
 const assetAliases=/* BEGIN_ASSET_ALIASES */{"assets/backs/memory-boy.png":"assets/backs/memory-boy.webp","assets/backs/question-mark.png":"assets/backs/question-mark.webp","assets/buttons/eigenschaften-efeu.png":"assets/buttons/eigenschaften-efeu.webp","assets/buttons/memory-ohne-deko.png":"assets/buttons/memory-ohne-deko.webp","assets/buttons/synonymmemory-paper.png":"assets/buttons/synonymmemory-paper.webp","assets/cards/01_Kuscheldecke.png":"assets/cards/01_Kuscheldecke.webp","assets/cards/02_Wollsocken.png":"assets/cards/02_Wollsocken.webp","assets/cards/03_Plueschtier.png":"assets/cards/03_Plueschtier.webp","assets/cards/04_Feder.png":"assets/cards/04_Feder.webp","assets/cards/05_Wattebausch.png":"assets/cards/05_Wattebausch.webp","assets/cards/06_Schwamm.png":"assets/cards/06_Schwamm.webp","assets/cards/07_Eiswuerfel.png":"assets/cards/07_Eiswuerfel.webp","assets/cards/08_Schneeball.png":"assets/cards/08_Schneeball.webp","assets/cards/09_Pfuetze.png":"assets/cards/09_Pfuetze.webp","assets/cards/10_Stein.png":"assets/cards/10_Stein.webp","assets/cards/11_Igel.png":"assets/cards/11_Igel.webp","assets/cards/12_Kaktus.png":"assets/cards/12_Kaktus.webp","assets/cards/13_Luftballon.png":"assets/cards/13_Luftballon.webp","assets/cards/14_Rucksack.png":"assets/cards/14_Rucksack.webp","assets/cards/15_Gummibaerchen.png":"assets/cards/15_Gummibaerchen.webp","assets/cards/16_Lutscher.png":"assets/cards/16_Lutscher.webp","assets/cards/17_Bonbon.png":"assets/cards/17_Bonbon.webp","assets/cards/18_Speiseeis.png":"assets/cards/18_Speiseeis.webp","assets/cards/19_Fensterscheibe.png":"assets/cards/19_Fensterscheibe.webp","assets/cards/20_Fliese.png":"assets/cards/20_Fliese.webp","assets/cards/21_Muetze.png":"assets/cards/21_Muetze.webp","assets/cards/22_Schal.png":"assets/cards/22_Schal.webp","assets/cards/23_Koffer.png":"assets/cards/23_Koffer.webp","assets/cards/24_Kastanienschale.png":"assets/cards/24_Kastanienschale.webp","assets/cards/25_Nadelzweig.png":"assets/cards/25_Nadelzweig.webp","assets/cards/26_Naehnadel.png":"assets/cards/26_Naehnadel.webp","assets/cards/27_Bernhardiner.png":"assets/cards/27_Bernhardiner.webp","assets/cards/28_Bleistift.png":"assets/cards/28_Bleistift.webp","assets/cards/29_Berggipfel.png":"assets/cards/29_Berggipfel.webp","assets/cards/30_Holzjunge.png":"assets/cards/30_Holzjunge.webp","verrueckt-gesucht/assets/084e23df98ede4b175ad2453.png":"verrueckt-gesucht/assets/084e23df98ede4b175ad2453.webp","verrueckt-gesucht/assets/0f497aa67fa1058c5e486e7b.png":"verrueckt-gesucht/assets/0f497aa67fa1058c5e486e7b.webp","verrueckt-gesucht/assets/11f22bda933312bcbb0c0fd1.png":"verrueckt-gesucht/assets/11f22bda933312bcbb0c0fd1.webp","verrueckt-gesucht/assets/25f297f4cd11bab845733a97.png":"verrueckt-gesucht/assets/25f297f4cd11bab845733a97.webp","verrueckt-gesucht/assets/3875228c5682026697ccfdbb.png":"verrueckt-gesucht/assets/3875228c5682026697ccfdbb.webp","verrueckt-gesucht/assets/41cb81c6c6ffd5b5d7b8efdc.png":"verrueckt-gesucht/assets/41cb81c6c6ffd5b5d7b8efdc.webp","verrueckt-gesucht/assets/4a263bca84150afb4d0781f8.png":"verrueckt-gesucht/assets/4a263bca84150afb4d0781f8.webp","verrueckt-gesucht/assets/649ebeea4187859d33549b25.png":"verrueckt-gesucht/assets/649ebeea4187859d33549b25.webp","verrueckt-gesucht/assets/6df39098398223a13800442e.png":"verrueckt-gesucht/assets/6df39098398223a13800442e.webp","verrueckt-gesucht/assets/71a174f35f82c25e87207d49.png":"verrueckt-gesucht/assets/71a174f35f82c25e87207d49.webp","verrueckt-gesucht/assets/787d25b0b04eff0ea166a45c.png":"verrueckt-gesucht/assets/787d25b0b04eff0ea166a45c.webp","verrueckt-gesucht/assets/7dd9d0650e1a7cfe1692c21f.png":"verrueckt-gesucht/assets/7dd9d0650e1a7cfe1692c21f.webp","verrueckt-gesucht/assets/878dceea680c2eb0c44b68b3.png":"verrueckt-gesucht/assets/878dceea680c2eb0c44b68b3.webp","verrueckt-gesucht/assets/8aafa03214a7aeb6b644f8e7.png":"verrueckt-gesucht/assets/8aafa03214a7aeb6b644f8e7.webp","verrueckt-gesucht/assets/a11f2215137d2bda74ea2068.png":"verrueckt-gesucht/assets/a11f2215137d2bda74ea2068.webp","verrueckt-gesucht/assets/a3f01b12a8ec9231ebd65045.png":"verrueckt-gesucht/assets/a3f01b12a8ec9231ebd65045.webp","verrueckt-gesucht/assets/a6efc9c350c8ae967ae29c46.png":"verrueckt-gesucht/assets/a6efc9c350c8ae967ae29c46.webp","verrueckt-gesucht/assets/a7baf0a097e04d8e971ad714.png":"verrueckt-gesucht/assets/a7baf0a097e04d8e971ad714.webp","verrueckt-gesucht/assets/b6006eaf9c2a460df55d2c85.png":"verrueckt-gesucht/assets/b6006eaf9c2a460df55d2c85.webp","verrueckt-gesucht/assets/da1dc60bbdcc06c96e82456e.png":"verrueckt-gesucht/assets/da1dc60bbdcc06c96e82456e.webp","verrueckt-gesucht/assets/e6e207afe9554d825c5517b4.png":"verrueckt-gesucht/assets/e6e207afe9554d825c5517b4.webp","verrueckt-gesucht/assets/ebae75449b11bfd1640b410a.png":"verrueckt-gesucht/assets/ebae75449b11bfd1640b410a.webp","verrueckt-gesucht/assets/knurpsel/stufe-00.png":"verrueckt-gesucht/assets/knurpsel/stufe-00.webp","verrueckt-gesucht/assets/knurpsel/stufe-01.png":"verrueckt-gesucht/assets/knurpsel/stufe-01.webp","verrueckt-gesucht/assets/knurpsel/stufe-02.png":"verrueckt-gesucht/assets/knurpsel/stufe-02.webp","verrueckt-gesucht/assets/knurpsel/stufe-03.png":"verrueckt-gesucht/assets/knurpsel/stufe-03.webp","verrueckt-gesucht/assets/knurpsel/stufe-04.png":"verrueckt-gesucht/assets/knurpsel/stufe-04.webp","verrueckt-gesucht/assets/knurpsel/stufe-05.png":"verrueckt-gesucht/assets/knurpsel/stufe-05.webp","verrueckt-gesucht/assets/knurpsel/stufe-06.png":"verrueckt-gesucht/assets/knurpsel/stufe-06.webp","verrueckt-gesucht/assets/knurpsel/stufe-07.png":"verrueckt-gesucht/assets/knurpsel/stufe-07.webp","verrueckt-gesucht/assets/knurpsel/stufe-08.png":"verrueckt-gesucht/assets/knurpsel/stufe-08.webp","verrueckt-gesucht/assets/knurpsel/stufe-09.png":"verrueckt-gesucht/assets/knurpsel/stufe-09.webp","verrueckt-gesucht/assets/knurpsel/stufe-10.png":"verrueckt-gesucht/assets/knurpsel/stufe-10.webp","verrueckt-gesucht/assets/rakete/rakete-01.png":"verrueckt-gesucht/assets/rakete/rakete-01.webp","verrueckt-gesucht/assets/rakete/rakete-02.png":"verrueckt-gesucht/assets/rakete/rakete-02.webp","verrueckt-gesucht/assets/rakete/rakete-03.png":"verrueckt-gesucht/assets/rakete/rakete-03.webp","verrueckt-gesucht/assets/rakete/rakete-04.png":"verrueckt-gesucht/assets/rakete/rakete-04.webp","verrueckt-gesucht/assets/rakete/rakete-05.png":"verrueckt-gesucht/assets/rakete/rakete-05.webp","verrueckt-gesucht/assets/rakete/rakete-06.png":"verrueckt-gesucht/assets/rakete/rakete-06.webp","verrueckt-gesucht/assets/rakete/rakete-07.png":"verrueckt-gesucht/assets/rakete/rakete-07.webp","verrueckt-gesucht/assets/rakete/rakete-08.png":"verrueckt-gesucht/assets/rakete/rakete-08.webp","verrueckt-gesucht/assets/rakete/rakete-09.png":"verrueckt-gesucht/assets/rakete/rakete-09.webp","verrueckt-gesucht/assets/rakete/rakete-10.png":"verrueckt-gesucht/assets/rakete/rakete-10.webp","wortmemory/birne-obst.png":"wortmemory/birne-obst.webp","wortmemory/linse-fernrohr.png":"wortmemory/linse-fernrohr.webp"}/* END_ASSET_ALIASES */;
 const assetRoot=new URL('./',document.currentScript.src);
 // Prepare audio during a real tap; asynchronous reward animations can then
 // play the decoded, locally cached clip without a second gesture.
 window.CollectionRewardSound=(()=>{
  let context=null,buffer=null,source=null,preview=null,sequence=0,resumePromise=null;
  const clip=new URL('assets/intro/koshi-intro.m4a',assetRoot).href;
  function unlock(){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   try{
    context??=new Audio();
    if(context.state!=='running')resumePromise=context.resume().catch(()=>{});
    if(!buffer)buffer=fetch(clip)
     .then(r=>{if(!r.ok)throw Error('Klang fehlt');return r.arrayBuffer();})
     .then(data=>context.decodeAudioData(data)).catch(()=>{buffer=null;return null;});
   }catch{}
  }
  function stop(){
   sequence++;if(source){try{source.stop();}catch{}source=null;}
   if(preview){preview.pause();try{preview.currentTime=0;}catch{}}
  }
  // The actual preview is opened by a trusted tap. Use the same native media
  // path as the working game intro; do not defer play() until a frame message
  // or Web Audio decoding/resume completes. Repeat the longer existing clip
  // until the preview/reward is dismissed. No overlapping media instances.
  function playPreview(){
   stop();if(document.hidden)return;
   try{
    if(!preview){preview=new Audio(clip);preview.preload='auto';preview.loop=true;}
    preview.muted=false;preview.volume=1;try{preview.currentTime=0;}catch{}
    const token=sequence;
    const result=preview.play();
    if(result&&typeof result.catch==='function')result.catch(()=>{if(token===sequence)play();});
   }catch{play();}
  }
  function replayPreview(){
   if(document.hidden)return;
   if(preview&&!preview.paused){try{preview.currentTime=0;return;}catch{}}
   playPreview();
  }
  async function play(){
   stop();const token=sequence;unlock();const decoded=await buffer;
   if(resumePromise)await resumePromise;
   if(token!==sequence||!decoded||context?.state!=='running'||document.hidden)return;
   try{
    const node=context.createBufferSource(),gain=context.createGain(),now=context.currentTime;
    node.buffer=decoded;node.loop=true;node.connect(gain);gain.connect(context.destination);
    gain.gain.setValueAtTime(1,now);
    source=node;node.onended=()=>{node.disconnect();gain.disconnect();if(source===node)source=null;};node.start();
   }catch{}
  }
  addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  return {unlock,play,playPreview,replayPreview,stop};
 })();
 // The bonus is persisted by round ID, independently of ordinary rewards.
 // Prepare the existing Koshi clip in a real tap, then start the loop at
 // the video's playing event. The child alone decides when to continue.
 window.CollectionStar=(()=>{
  const clip=new URL('assets/intro/koshi-intro.m4a',assetRoot).href;
  const url=(index,ext)=>new URL('assets/stars/stern-'+index+'.'+ext,assetRoot).href;
  let active=null,context=null,decoded=null,buffer=null,sounding=null;
  function prepare(){
   try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve();
    context??=new C();if(context.state!=='running')context.resume().catch(()=>{});
    decoded??=fetch(clip).then(r=>{if(!r.ok)throw Error('Koshi fehlt');return r.arrayBuffer();}).then(b=>context.decodeAudioData(b)).then(b=>buffer=b).catch(()=>{decoded=null;return null;});
    return decoded;
   }catch{return Promise.resolve();}
  }
  function stopCue(fade=false){
   const playing=sounding;sounding=null;if(!playing)return;
   try{
    const now=context.currentTime;
    if(fade){playing.gain.gain.cancelScheduledValues(now);playing.gain.gain.setValueAtTime(playing.gain.gain.value,now);playing.gain.gain.linearRampToValueAtTime(0,now+.45);playing.node.stop(now+.46);}
    else playing.node.stop();
   }catch{}
  }
  function cue(){
   stopCue();if(!buffer||context?.state!=='running'||document.hidden)return;
   try{
    const node=context.createBufferSource(),gain=context.createGain();
    node.buffer=buffer;node.loop=true;node.connect(gain);gain.connect(context.destination);
    gain.gain.value=.85;sounding={node,gain};node.onended=()=>{node.disconnect();gain.disconnect();if(sounding?.node===node)sounding=null;};node.start();
   }catch{}
  }
  function clear(){
   const state=active;active=null;stopCue();if(!state)return;
   clearTimeout(state.timer);state.video.pause();state.video.removeAttribute('src');state.video.load();
   state.panel.remove();state.row.remove();state.host.classList.remove('star-celebration-host');
   state.lock.forEach(e=>{e.inert=false;});state.controls.forEach(e=>{e.disabled=false;});
  }
  function show({host,world,round=null,lock=[],controls=[],sound=true,onReveal=()=>{},canReplay=()=>true,onReplay=()=>{}}){
   clear();if(!host){onReveal(null);return;}
   const owner=CollectionSession.profile()?.id;
   const prior=owner?CollectionSession.progress.loadStars(owner,world):[];
   const earned=round&&owner?CollectionSession.progress.awardStar(owner,world,round):null;
   const fresh=earned?.fresh===true,entries=owner?CollectionSession.progress.loadStars(owner,world):prior;
   if(!fresh&&!entries.length){onReveal(null);return;}
   const panel=document.createElement('div'),title=document.createElement('p'),video=document.createElement('video'),skip=document.createElement('button'),row=document.createElement('div');
   panel.className='star-celebration';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','Zusatzbelohnung');
   title.textContent='Super! Alles auf Anhieb richtig!';title.setAttribute('role','status');
   video.muted=true;video.playsInline=true;video.preload='auto';video.setAttribute('webkit-playsinline','');
   skip.type='button';skip.className='primary star-skip';skip.textContent='Weiter';
   row.className='star-collection';row.setAttribute('aria-label','Deine Sterne');
   panel.append(title,video,skip);host.classList.add('star-celebration-host');host.prepend(row);host.append(panel);
   const state={host,panel,video,row,lock,controls,timer:null,first:fresh,playing:false,started:false,index:null,sound};active=state;
   function renderStars(){
    row.replaceChildren();
    for(const entry of entries){
     if(state.first&&entry.round===round)continue;
     const still=document.createElement('button'),image=document.createElement('img');
     still.type='button';still.className='star-still';still.setAttribute('aria-label','Sternchen noch einmal ansehen');
     image.alt='';image.src=url(entry.index,'webp');still.append(image);still.onclick=()=>play(entry.index,false);row.append(still);
    }
    row.hidden=!row.children.length;
   }
   function unlock(){lock.forEach(e=>{e.inert=false;});controls.forEach(e=>{e.disabled=false;});row.inert=false;}
   function lockScene(){lock.forEach(e=>{e.inert=true;});controls.forEach(e=>{e.disabled=true;});row.inert=true;}
   function done(){
    if(active!==state||!state.playing)return;state.playing=false;clearTimeout(state.timer);
    video.pause();video.onplaying=null;video.onerror=null;stopCue(true);panel.hidden=true;unlock();
    if(state.first){state.first=false;renderStars();onReveal(null);}
   }
   function play(index,first){
    if(active!==state||state.playing)return;
    if(!first){if(!canReplay())return;onReplay();if(sound)prepare();}
    state.playing=true;state.started=false;state.index=index;lockScene();
    video.src=url(index,'mp4');video.poster=url(index,'webp');
    // Keep the last frame and Koshi audible after the video ends.
    const start=()=>{if(active!==state||!state.playing||state.started||document.hidden)return;
     state.started=true;clearTimeout(state.timer);if(sound)cue();panel.hidden=false;};
    video.onplaying=start;video.onerror=start;
    state.timer=setTimeout(start,2500);
    const attempt=()=>{if(active!==state||!state.playing)return;try{video.play()?.catch(start);}catch{start();}};
    if(sound)Promise.resolve(prepare()).then(attempt,attempt);else attempt();
   }
   skip.onclick=done;renderStars();
   if(fresh){lockScene();if(sound)prepare();state.start=()=>{if(active===state&&!document.hidden)play(earned.index,true);};state.timer=setTimeout(state.start,800);}
   else onReveal(null);
  }
  addEventListener('pagehide',clear);
  // Pre-decode early in the two eligible games, and resume again at every
  // real tap, including the final confirmation and resumed round.
  document.addEventListener('click',event=>{if(event.isTrusted&&event.target.closest('button')&&/\/(eigenschaften\.html|prototypen\/begleiter-memory\/(index\.html)?)$/.test(location.pathname))prepare();},true);
  document.addEventListener('visibilitychange',()=>{
   const state=active;if(!state)return;
   if(document.hidden){clearTimeout(state.timer);state.video.pause();stopCue();}
   else if(state.playing){state.started=false;state.video.onplaying=()=>{if(active===state&&state.playing&&!state.started){state.started=true;if(state.sound)cue();state.panel.hidden=false;}};if(state.video.ended){state.video.onplaying=null;if(state.sound)cue();state.panel.hidden=false;}else state.video.play().catch(()=>{state.panel.hidden=false;});}
   else if(state.first)state.timer=setTimeout(state.start,800);
  });
  return {show,clear,prepare};
 })();
 function resolveAsset(value){try{const url=new URL(value,location.href);if(url.origin!==assetRoot.origin||!url.pathname.startsWith(assetRoot.pathname))return value;const relative=decodeURIComponent(url.pathname.slice(assetRoot.pathname.length)),target=assetAliases[relative];return target?new URL(target,assetRoot).href:value;}catch{return value;}}
 function rewriteAssetMarkup(html){return String(html).replace(/(\b(?:src|href|poster|xlink:href)\s*=\s*)(["'])(.*?)\2/g,(_,prefix,quote,value)=>prefix+quote+resolveAsset(value)+quote).replace(/url\(\s*(['"]?)([^'"\)]+)\1\s*\)/g,(_,quote,value)=>'url('+quote+resolveAsset(value)+quote+')');}
 function rewriteAssets(node){for(const image of node.querySelectorAll('img[src],video[poster],image[href]'))for(const attribute of ['src','poster','href'])if(image.hasAttribute(attribute)){const old=image.getAttribute(attribute),next=resolveAsset(old);if(next!==old)image.setAttribute(attribute,next);}}

 let storage;try{storage=localStorage;}catch{storage={getItem(){throw Error('Speicher gesperrt');},setItem(){throw Error('Speicher gesperrt');}};}
 function warn(){let note=document.getElementById('collectionSaveWarning');if(!note){note=document.createElement('p');note.id='collectionSaveWarning';note.className='collection-save-warning';note.setAttribute('role','alert');document.body.append(note);}note.textContent='Dein Fortschritt konnte nicht gespeichert werden. Bitte lass dir helfen und halte das Spiel geöffnet.';}
 const profiles=MemoryProfiles.createStore(storage),progress=MemoryProgress.createStore(storage,warn);
 let owner=profiles.active(),tracked=null,paused=false,modal=null;
 const home=new URL('index.html?menu=1',assetRoot);
 function save(game,state){return !paused&&owner&&MemoryProfiles.registered(storage,owner.id)&&progress.saveRound(owner.id,game,state);}
 function clear(game){return owner&&MemoryProfiles.registered(storage,owner.id)&&progress.clearRound(owner.id,game);}
 function flush(){if(!owner||!tracked||paused)return;const state=tracked.capture();if(state)save(tracked.game,state);}
 function dialog(title,kind='notice'){if(modal){modal.close();modal.remove();}const d=document.createElement('dialog');d.className='collection-dialog';d.id='collectionDialog';d.dataset.kind=kind;const h=document.createElement('h2');h.id='collectionDialogTitle';h.textContent=title;d.setAttribute('aria-labelledby',h.id);d.append(h);d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);modal=d;return d;}
 function button(d,label,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{b.disabled=true;action();};d.append(b);return b;}
 function close(d){d.close();d.remove();if(modal===d)modal=null;}
 function offerResume(game,restore){if(!owner)return false;const state=progress.loadRound(owner.id,game);if(!state)return false;paused=true;const d=dialog(owner.name+', möchtest du weiterspielen?','resume');button(d,'Weiterspielen',()=>{close(d);try{restore(state);paused=false;flush();}catch(error){paused=false;warn();}});button(d,'Neue Runde',()=>{clear(game);paused=false;close(d);});d.showModal();return true;}
 function handoff(title,ready){const d=dialog(title,'handoff');button(d,'Ich bin bereit',()=>{close(d);ready();flush();});d.showModal();}
 function badge(){if(!owner)return;let bar=document.getElementById('collectionProfile');if(!bar){bar=document.createElement('div');bar.id='collectionProfile';bar.className='collection-profile';document.body.prepend(bar);}bar.replaceChildren();const label=document.createElement('span');label.textContent='Du spielst als '+owner.name;const a=document.createElement('a');const choice=new URL(home);choice.searchParams.set('kind','1');a.href=choice.href;a.textContent='Kind wechseln';bar.append(label,a);}
 function setOwner(profile){flush();owner=profile;paused=false;badge();}
 window.CollectionSession={resolveAsset,rewriteAssetMarkup,rewriteAssets,dismissResume(){if(modal?.dataset.kind==='resume'){paused=false;close(modal);}},progress,profile:()=>owner,save,clear,flush,setOwner,offerResume,handoff,
  track(game,capture){tracked={game,capture};},
  requireProfile(){if(owner)return true;location.replace(home.href);return false;},
  escape:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};
 addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();});
 addEventListener('pageshow',()=>{const active=MemoryProfiles.createStore(storage).active();if(active?.id!==owner?.id){flush();location.reload();}});
 addEventListener('storage',event=>{if(event.key===MemoryProfiles.KEY){const active=MemoryProfiles.createStore(storage).active();if(active?.id!==owner?.id){flush();location.reload();}}});
 document.addEventListener('click',event=>{if(event.target.closest('a[href]'))flush();},true);
 function withOrchestraReplayHint(source){
  return source
   .replace('<p id="meldung" role="status"></p>','<p id="meldung" role="status"></p><p id="replay-hint" hidden>Tippe auf ein Tier, um es noch einmal spielen zu lassen.</p>')
   .replace("  $('zaehler').textContent = stufe + ' von ' + anzahl + ' Tieren';","  $('zaehler').textContent = stufe + ' von ' + anzahl + ' Tieren';\n  $('replay-hint').hidden = stufe === 0;")
   .replace("'Tippe auf ein Tier und höre sein Instrument.'","''");
 }
 function begleiterTogether(){return setup.mode===2;}
 function forceBegleiterMemory(){if(begleiterTogether())setup.visibility='memory';}
 function alignBegleiter(){
  const homeLink=document.getElementById('collection-home'),setup=document.getElementById('setup');
  if(!homeLink||!setup)return;
  // Read the original two layers before the new layout overrides them.
  const source=document.getElementById('visibility');
  const visibilityOptions=document.getElementById('visibility-options');
  const visibilityNames={memory:'Karten verdeckt spielen',open:'Mit offenen Karten spielen'};
  for(const option of visibilityOptions.querySelectorAll('[data-value]')){
   option.textContent=visibilityNames[option.dataset.value];
   if(option.getAttribute('aria-pressed')==='true')source.textContent=option.textContent;
  }
  for(const paragraph of setup.querySelectorAll('.instructions p')){
   paragraph.textContent=paragraph.textContent.replace('Bei „Offene Karten“','Nur allein: Bei „Offene Karten“').replace('„Offene Karten“','„Mit offenen Karten spielen“').replace('„Karten merken“','„Karten verdeckt spielen“').replace('Zu zweit darfst du','Zu zweit spielt ihr immer mit verdeckten Karten. Merkt euch die Karten gemeinsam. Du darfst');
  }
  // The multiplayer rule is enforced in the menu AND when starting a round.
  // Leave the selected field size and all stored progress untouched.
  const openOption=visibilityOptions.querySelector('[data-value="open"]');
  const originalRenderSetup=renderSetup;
  renderSetup=function(){
   const together=begleiterTogether();
   if(together)forceBegleiterMemory();
   source.disabled=together;
   openOption.disabled=together;
   openOption.hidden=together;
   if(together)setDropdown(source,false);
   originalRenderSetup();
  };
  const paper=getComputedStyle(source,'::before').backgroundImage;
  const figures=getComputedStyle(source,'::after').backgroundImage;
  document.body.classList.add('begleiter-layout');
  // Use the existing paper-and-figure sign for the primary start action.
  document.getElementById('start').classList.add('sign-button');
  const nav=document.createElement('nav');nav.className='begleiter-navigation';nav.setAttribute('aria-label','Spielnavigation');
  homeLink.textContent='← Alle Memories';nav.append(homeLink);
  const back=document.getElementById('back');back.classList.remove('sign-button');back.textContent='Wie spielen?';nav.append(back);
  // Keep the existing navigation handler, but place the same control beside
  // repeat on the finish page. Restore it to the toolbar on other pages.
  const finishPage=document.getElementById('finish'),finishActions=finishPage.querySelector('.actions');
  finishActions.classList.add('memory-finish-actions');
  const placeBack=()=>{
   const atFinish=!finishPage.hidden;
   back.classList.toggle('sign-button',atFinish);
   back.classList.toggle('begleiter-action',atFinish);
   if(atFinish&&back.parentElement!==finishActions)finishActions.append(back);
   if(!atFinish&&back.parentElement!==nav)nav.append(back);
  };
  new MutationObserver(placeBack).observe(finishPage,{attributes:true,attributeFilter:['hidden']});
  placeBack();
  const profile=document.getElementById('collectionProfile');(profile||document.body.querySelector('main')).before(nav);
  if(profile){
   profile.after(nav);
   const font=document.createElement('button');font.type='button';font.className='collection-font-button';font.textContent='Aa';font.setAttribute('aria-label','Schriftgröße');
   font.onclick=()=>{const panel=document.querySelector('#picture-view:not([hidden]) .size-panel, main:not([hidden])>section:not([hidden]) .size-panel');if(panel){panel.open=true;panel.querySelector('summary').focus();panel.scrollIntoView({block:'nearest'});}};
   profile.append(font);
  }
  const options=setup.querySelector('.setup-options');
  function tile(wrapper,trigger,label,panel){
   wrapper.classList.add('begleiter-tile');
   const art=document.createElement('div');art.className='begleiter-tile-art';art.style.backgroundImage=paper;
   const picture=document.createElement('span');picture.className='begleiter-figures';picture.style.backgroundImage=figures;picture.setAttribute('aria-hidden','true');
   art.append(picture,label);wrapper.prepend(art);
   // The whole illustrated surface operates the existing accessible button.
   art.addEventListener('click',()=>trigger.click());
   options.append(panel);
  }
  for(const wrapper of [...options.querySelectorAll('.setup-dropdown')]){
   const trigger=wrapper.querySelector('button'),label=wrapper.querySelector('span');
   tile(wrapper,trigger,label,document.getElementById(trigger.getAttribute('aria-controls')));
  }
  const progress=document.getElementById('progress-toggle'),wrapper=document.createElement('div'),label=document.createElement('span');
  label.textContent='Fortschritts\u00adbilder';label.id='begleiter-progress-label';
  progress.setAttribute('aria-labelledby',label.id+' '+progress.id);
  wrapper.append(progress);options.insertBefore(wrapper,options.querySelector('#search-example'));
  // The existing dedicated click handler already opens this dropdown; do not
  // invoke the delegated settings click handler a second time.
  progress.addEventListener('click',event=>event.stopPropagation());
  tile(wrapper,progress,label,document.getElementById('progress-options'));
  const preview=document.createElement('img');
  preview.id='begleiter-progress-preview';preview.className='begleiter-figures';preview.alt='';
  wrapper.querySelector('.begleiter-figures').replaceWith(preview);
  const thumbnails={
   maschine:'prototypen/begleiter-memory/assets/vorschau-maschine.webp',
   orchester:'prototypen/begleiter-memory/assets/vorschau-orchester.webp'
  };
  const originalRenderPictureOptions=renderPictureOptions;
  renderPictureOptions=function(){
   originalRenderPictureOptions();
   const chosen=selectedPicture();
   document.getElementById('chosen-picture').textContent=pictures[chosen].title+' · '+pictureLabel(chosen);
   const id=chosen,src=new URL(thumbnails[id],assetRoot).href;
   progress.textContent=pictures[id].title;
   if(preview.src!==src)preview.src=src;
  };
  renderSetup();
  // Only the standalone gallery already has the title in its parent header.
  // Provide the reading font before the document is painted, without touching
  // any audio, progress or embedded reward-frame logic.
  const originalGalleryOpen=openPicture;
  openPicture=function(frame,id,stage,embedded=false,newPart=false,still=false){
   frame.dataset.stage=String(stage);
   if(frame.id!=='picture-frame')return originalGalleryOpen(frame,id,stage,embedded,newPart);
   const params=new URLSearchParams({stufe:stage});
   frame.title=pictures[id].title;
   frame.dataset.picture=id;
   const source=id==='maschine'?machineDocument:withOrchestraReplayHint(orchestraDocument);
   const font=new URL('andika.css',assetRoot).href;
   frame.srcdoc=source.replace('<html lang="de">','<html lang="de" data-params="'+String(params)+'">')
    .replace('</head>','<link rel="stylesheet" href="'+font+'"><style>:root,body,h1,button,input,label,summary{font-family:Andika,sans-serif} header h1{display:none} header{justify-content:flex-end} header:has(p){justify-content:space-between}</style></head>');
  };
  // The example describes the search direction, not the reward selection.
  document.getElementById('direction').after(document.getElementById('search-example'));

  // Insert the expanded panel directly after the opener's visual row.
  // Compute rows without the panel itself so reopening/reflow cannot shift
  // a panel to the wrong row. Each tile has a fixed flex basis; only the
  // width, menu zoom and hidden tiles determine the rows.
  let lastOpen=null;
  function placeDropdown(){
   const tiles=[...options.children].filter(el=>el.classList.contains('begleiter-tile')&&el.getClientRects().length);
   const opener=tiles.map(el=>el.querySelector('button[aria-expanded=true]:not([hidden])')).find(button=>button&&!document.getElementById(button.getAttribute('aria-controls')).hidden);
   if(!opener){
    // After committing a choice, retain the original opener in view.
    if(lastOpen&&document.activeElement===lastOpen)lastOpen.scrollIntoView({block:'nearest'});
    lastOpen=null;
    return;
   }
   const panel=document.getElementById(opener.getAttribute('aria-controls'));
   const containerStyle=getComputedStyle(options);
   const width=options.getBoundingClientRect().width-
    ['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((sum,key)=>sum+(parseFloat(containerStyle[key])||0),0);
   const gap=parseFloat(containerStyle.columnGap)||0;
   let row=[],used=0,anchor=null;
   for(const tile of tiles){
    const w=tile.getBoundingClientRect().width;
    if(row.length&&used+gap+w>width+.5){
     if(row.includes(opener.closest('.begleiter-tile'))){anchor=row.at(-1);break;}
     row=[];used=0;
    }
    used+=(row.length?gap:0)+w;row.push(tile);
   }
   anchor=anchor||row.at(-1);
   if(!anchor)return;
   // Do not move an already correctly placed panel (especially if an
   // option inside it currently has keyboard focus).
   if(anchor.nextElementSibling!==panel){
    const focused=panel.contains(document.activeElement)?document.activeElement:null;
    anchor.after(panel);
    if(focused)focused.focus({preventScroll:true});
   }
   if(lastOpen!==opener){
    lastOpen=opener;
    // Reveal the beginning of the choices if they fall below the fold,
    // without jumping the whole menu up to the top of the screen.
    requestAnimationFrame(()=>{
     if(lastOpen!==opener||panel.hidden)return;
     const first=panel.querySelector('button:not([disabled]):not([hidden])')||panel;
     const viewport=window.visualViewport;
     const bottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight;
     const overflow=first.getBoundingClientRect().bottom+12-bottom;
     if(overflow>0)window.scrollBy({top:overflow,behavior:'auto'});
    });
   }
  }
  new MutationObserver(placeDropdown).observe(options,{subtree:true,attributes:true,attributeFilter:['aria-expanded','hidden']});
  new MutationObserver(placeDropdown).observe(setup,{attributes:true,attributeFilter:['style','hidden']});
  if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(placeDropdown);
   observer.observe(options);
   for(const el of options.querySelectorAll('.begleiter-tile'))observer.observe(el);
  }
  placeDropdown();
 }
 // Keep the existing settlement handler as the single source of truth.
 // A saved hit remains a hit until that handler settles it, including on resume.
 function alignBegleiterFeedback(){
  const view=document.getElementById('game'),next=document.getElementById('next'),
   actions=document.getElementById('round-actions'),board=document.getElementById('board');
  if(!view||!next||!board||typeof renderGame!=='function'||typeof chooseCard!=='function')return;
  let timer=null,pending=null;
  // The new animal's original MP3 is played by the visible top-level
  // document in the actual final card gesture. A running Web Audio context
  // in a hidden frame was not sufficient on a real Android device.
  let orchestraAudio=null,machineAudio=null,rewardMedia=null,recordings=null,soundOn=true;
  // Retain the orchestra's existing sound switch across reward-frame rebuilds.
  // Assign mute before play(), including when a new frame is still loading.
  window.begleiterRewardSound=value=>{
   if(typeof value==='boolean'){
    soundOn=value;
    if(rewardMedia)rewardMedia.media.muted=!soundOn;
   }
   return soundOn;
  };
  function stopRewardMedia(){
   if(!rewardMedia)return;
   const {media}=rewardMedia;rewardMedia=null;
   media.pause();media.removeAttribute('src');media.load();
  }
  function releaseOrchestraAudio(){
   stopRewardMedia();
   const context=orchestraAudio;orchestraAudio=null;
   if(context&&context.state!=='closed')context.close().catch(()=>{});
  }
  function acquireOrchestraAudio(){
   const AudioContext=window.AudioContext||window.webkitAudioContext;
   if(!AudioContext)return;
   if(!orchestraAudio||orchestraAudio.state==='closed')orchestraAudio=new AudioContext();
   if(orchestraAudio.state!=='running'&&orchestraAudio.state!=='closed')orchestraAudio.resume().catch(()=>{});
   return orchestraAudio;
  }
  function releaseMachineAudio(){
   const context=machineAudio;machineAudio=null;
   if(context&&context.state!=='closed')context.close().catch(()=>{});
  }
  function primeMachineAudio(event){
   // The reward iframe is decoded after a real card gesture. Unlock a
   // parent context now, and keep the original synthesized sound cues.
   if(!event.isTrusted||view.hidden||game?.mode!==1||game.picture!=='maschine'||!['hit','solution'].includes(game.phase))return;
   if(game.cards.some((card,i)=>!card.done&&i!==game.turned))return;
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
    if(!machineAudio||machineAudio.state==='closed')machineAudio=new Audio();
    if(machineAudio.state!=='running')machineAudio.resume().catch(()=>{});
   }catch{}
  }
  window.begleiterMachineAudio=()=>machineAudio;
  window.begleiterRewardAudio=acquireOrchestraAudio;
  window.begleiterRewardMedia=index=>rewardMedia?.index===index?rewardMedia:null;
  function playRewardMedia(stage,prepared=null){
   stopRewardMedia();
   // The existing, offline embedded recordings are unchanged. Extract only
   // the ten musician MP3 fields, never the later concert recording.
   recordings??=Array.from(orchestraDocument.matchAll(/aufnahme: '([A-Za-z0-9+/=]+)'/g),match=>match[1]).slice(0,10);
   const recording=recordings[stage-1];
   if(!recording)return;
   const media=prepared||new Audio();
   media.src='data:audio/mpeg;base64,'+recording;
   media.volume=.75;
   media.muted=!soundOn;
   let started;
   try{started=Promise.resolve(media.play());}catch(error){started=Promise.reject(error);}
   // A slow frame can attach after play() has settled; avoid unhandled rejection.
   started.catch(()=>{});
   rewardMedia={index:stage-1,media,started};
  }
  const originalShowRoundPicture=showRoundPicture;
  let starredRound=null,starPending=false;
  function revealPicture(id,stage,media=null){
   starPending=false;
   if(id==='orchester'&&game.newPart)playRewardMedia(stage,media);
   else if(media){media.removeAttribute('src');media.load();}
   originalShowRoundPicture(id,stage);
   document.getElementById('reward-frame').dataset.stage=String(stage);
   const note=document.getElementById('reward-note');
   note.hidden=!note.textContent.trim();
  }
  showRoundPicture=function(id,stage){
   const eligible=game.mode===1&&game.perfect===true&&game.points[0]===game.cards.length&&game.cards.every(card=>card.done&&!card.shownFor)&&starredRound!==game.id;
   const options={host:document.getElementById('reward'),world:id,lock:[document.getElementById('reward-frame')],controls:[document.getElementById('again')],sound:soundOn,
    onReveal:media=>{if(game.phase==='finish'&&!document.getElementById('finish').hidden)revealPicture(id,stage,media);},
    canReplay:()=>{const doc=document.getElementById('reward-frame').contentDocument;return (!rewardMedia||rewardMedia.media.paused||rewardMedia.media.ended)&&!doc?.querySelector('.spielt')&&(doc?.getElementById('stopp')?.hidden!==false);},
    onReplay:()=>CollectionRewardSound.stop()};
   if(!eligible||CollectionSession.progress.loadStars(CollectionSession.profile()?.id,id).some(s=>s.round===game.id)){
    CollectionStar.show(options);return;
   }
   starredRound=game.id;starPending=true;
   const round=game,frame=document.getElementById('reward-frame'),oldStage=stage-Number(!!game.newPart);
   const previousReady=frame.dataset.picture===id&&frame.dataset.stage===String(oldStage)&&frame.hasAttribute('srcdoc');
   if(!previousReady)openPicture(frame,id,oldStage,true,false,true);
   const note=document.getElementById('reward-note');
   note.hidden=true;
   CollectionStar.show({...options,round:round.id});
  };
  const originalPrepare=prepareRoundPicture;
  prepareRoundPicture=function(){
   if(game.mode===1&&game.picture==='maschine')openPicture(document.getElementById('reward-frame'),'maschine',progressStage('maschine'),true,false,true);
   else originalPrepare();
  };
  const originalStart=startRound;
  startRound=function(){forceBegleiterMemory();originalStart();if(game&&game.phase!=='finish'){game.perfect=true;saveRound();}};
  // Do not infer a perfect round from an old save without an error history.

  const originalOpenPicture=openPicture;
  openPicture=function(frame,id,stage,embedded=false,newPart=false,still=false){
   frame.dataset.stage=String(stage);
   if(frame.id==='reward-frame'&&id==='maschine'&&embedded){
    releaseOrchestraAudio();
    const params=new URLSearchParams({stufe:stage,eingebettet:'1'});
    if(newPart)params.set('neu','1');
    if(still)params.set('still','1');
    frame.title=pictures[id].title;frame.dataset.picture=id;
    frame.srcdoc=machineDocument
     .replace("const autoStart = params.get('eingebettet') === '1';","const autoStart = params.get('eingebettet') === '1' && !params.has('still');")
     .replace('let context;','let context; let triedSharedAudio=false;')
     .replace('if (!context) {\n    context = new Audio();','if (!context || context.state === \'closed\' || (triedSharedAudio && context === window.parent.begleiterMachineAudio() && context.state !== \'running\')) {\n    context = (!triedSharedAudio && window.parent.begleiterMachineAudio()) || new Audio();\n    triedSharedAudio = true;')
     .replace('<html lang="de">','<html lang="de" data-params="'+String(params).replaceAll('&','&amp;')+'">');
    return;
   }
   if(frame.id!=='reward-frame'||id!=='orchester'||!embedded){
    if(frame.id==='reward-frame')releaseOrchestraAudio();
    return originalOpenPicture(frame,id,stage,embedded,newPart);
   }
   if(!newPart)releaseOrchestraAudio();
   const params=new URLSearchParams({stufe:stage,eingebettet:'1'});
   if(newPart)params.set('neu','1');
   frame.title=pictures[id].title;
   frame.dataset.picture=id;
   const source=withOrchestraReplayHint(orchestraDocument)
    .replace("if (!audio) {\n    audio = new AudioContext();","if (!audio || audio.state === 'closed') {\n    audio = new AudioContext();")
    .replace('audio = new AudioContext();','audio = window.parent.begleiterRewardAudio() || new AudioContext();')
    .replace("if (audio.state === 'suspended') audio.resume().catch(() => {});",
     "if (audio.state !== 'running' && audio.state !== 'closed') audio.resume().catch(() => {});")
    .replace("  audioStarten();\n  if (!audio) {",
     "  const reward = neuHinzugekommen && window.parent.begleiterRewardMedia(index);\n  if (!reward) audioStarten();\n  if (!reward && !audio) {")
    .replace("  soli.set(index, lauf);\n  aufnahmeLaden(figur)",
     `  soli.set(index, lauf);
  if (reward) {
    const {media,started}=reward;
    media.muted=!tonAn;
    const finish=()=>beenden(lauf,true);
    lauf.quellen.add({stop(){media.removeEventListener('ended',finish);media.pause();}});
    media.addEventListener('ended',finish,{once:true});
    started.then(()=>{
      if(lauf.ende)return;
      if(media.ended){finish();return;}
      anzeige(figur.tier+' spielt '+figur.instrument+'.');
      lauf.aktiv=new Set([index]);
      markierungen();
    }).catch(()=>{
      if(lauf.ende||window.parent.begleiterRewardMedia(index)!==reward)return;
      beenden(lauf);
      solo(index); // Existing Web Audio path as a fallback, never duplicate playback.
    });
    return;
  }
  aufnahmeLaden(figur)`)
    .replace("let tonAn = true;","let tonAn = window.parent.begleiterRewardSound();")
    .replace("  tonAn = !tonAn;","  tonAn = !tonAn;\n  window.parent.begleiterRewardSound(tonAn);")
    .replace("setzeStufe(stufe);","$('ton').textContent = tonAn ? 'Ton aus' : 'Ton an';\n$('ton').setAttribute('aria-pressed', String(tonAn));\nsetzeStufe(stufe);");
   frame.srcdoc=source.replace('<html lang="de">','<html lang="de" data-params="'+String(params).replaceAll('&','&amp;')+'">');
  };
  // The confirmation is the final real user gesture, including on iOS.
  // Keep the existing native orchestra play in showRoundPicture and unlock
  // the existing machine context before the normal next handler settles.
  next.addEventListener('click',primeMachineAudio,true);
  window.addEventListener('pagehide',releaseOrchestraAudio);
  window.addEventListener('pagehide',releaseMachineAudio);
  // The gallery is outside main and its independent srcdoc does not inherit
  // the game's font. Share the existing finish text control with the gallery.
  const rewardFrame=document.getElementById('reward-frame'),finish=document.getElementById('finish');
  const gallery=document.getElementById('picture-view'),galleryFrame=document.getElementById('picture-frame');
  const finishPanel=document.getElementById('finish-size'),galleryPanel=finishPanel.cloneNode(true);
  galleryPanel.id='picture-size';
  galleryPanel.open=false;
  galleryPanel.setAttribute('data-text-only','');
  galleryPanel.querySelector('summary').textContent='Schriftgröße';
  galleryFrame.before(galleryPanel);
  const originalKeys=[...finishPanel.querySelector('.size-row').querySelectorAll('button')];
  const galleryKeys=[...galleryPanel.querySelector('.size-row').querySelectorAll('button')];
  function syncGalleryControls(){
   gallery.style.setProperty('--type-size',finish.style.getPropertyValue('--type-size')||'1');
   galleryKeys.forEach((key,i)=>{
    const original=originalKeys[i];
    key.textContent=original.textContent;
    key.disabled=original.disabled;
    key.setAttribute('aria-label',original.getAttribute('aria-label'));
   });
  }
  galleryKeys.forEach((key,i)=>key.addEventListener('click',()=>{
   originalKeys[i].click();
   syncGalleryControls();
  }));
  new MutationObserver(syncGalleryControls).observe(finish,{attributes:true,attributeFilter:['style']});
  syncGalleryControls();

  // Reuse the exact original parchment and figures, including inside the
  // isolated picture documents. Do not skin the mute, step or artwork controls.
  const startSign=document.getElementById('start');
  const paper=getComputedStyle(startSign,'::before').backgroundImage;
  const figures=getComputedStyle(startSign,'::after').backgroundImage;
  for(const id of ['start','resume','ready','next','take-turn','again','replace-round','close-preview','close-picture-view','close-pictures','keep-round']){
   document.getElementById(id)?.classList.add('begleiter-action');
  }
  const rewardActionCSS=`
   button.begleiter-reward-action {
    --art-width:clamp(28px,8vw,48px);
    position:relative;isolation:isolate;box-sizing:border-box;
    background:transparent!important;color:#152f48!important;border:0!important;
    box-shadow:none;max-width:100%;min-width:0;min-height:44px;
    padding:.55em .7em .55em calc(var(--art-width) + .4rem)!important;
    font:750 calc(1rem * var(--reward-type-size,1))/1.2 Andika,sans-serif;
    overflow-wrap:anywhere;white-space:normal;
   }
   button.begleiter-reward-action::before,button.begleiter-reward-action::after{
    content:"";position:absolute;pointer-events:none;z-index:-1;
   }
   button.begleiter-reward-action::before {
    inset:2px 0 2px .4rem;border:1.5px solid #61a1bd;border-radius:12px;
    background:#f5efd9 ${paper} center repeat;
   }
   button.begleiter-reward-action::after{
    left:0;top:50%;width:var(--art-width);height:100%;
    transform:translateY(-50%);background:${figures} center/contain no-repeat;
   }
   button.begleiter-reward-action:focus-visible{outline:3px solid #a34a10;outline-offset:2px}
   .aktionen,.film-tasten{flex-wrap:wrap;max-width:100%}
   .film-tasten{left:8px;justify-content:flex-end}
   .steuerung{flex-wrap:wrap}
   @media(max-width:420px){button.begleiter-reward-action{--art-width:28px}}
  `;
  // Both reward documents have independent styles, including system-ui and
  // Georgia overrides. Load the real local reading font in each document,
  // and scale the status/description without scaling the picture itself.
  function connectRewardText(frame,section,embedded){
   let currentDoc=null,observer=null;
   function fitMessage(){
    if(!embedded||!currentDoc)return;
    const main=currentDoc.querySelector('main');
    if(!main)return;
    // The picture width is independent of iframe height when embedded.
    // Fit the whole actual content, also at enlarged text and wrapped buttons.
    const height=Math.ceil(main.getBoundingClientRect().height+2);
    if(height>0&&frame.style.getPropertyValue('--reward-content-height')!==height+'px')
     frame.style.setProperty('--reward-content-height',height+'px');
   }
   function sync(){
    if(!['orchester','maschine'].includes(frame.dataset.picture))return;
    const doc=frame.contentDocument,message=doc?.getElementById('meldung');
    if(!message)return;
    if(currentDoc!==doc){
     observer?.disconnect();
     currentDoc=doc;
     const link=doc.createElement('link');
     link.rel='stylesheet';link.href=new URL('../../andika.css',document.baseURI).href;
     link.addEventListener('load',()=>doc.fonts?.ready.then(fitMessage),{once:true});
     doc.head.append(link);
     const style=doc.createElement('style');
     style.textContent=':root, body, h1, button, input, label, summary, #meldung, #replay-hint {font-family:Andika,sans-serif} #meldung, #replay-hint {font-size:calc(1rem * var(--reward-type-size,1));overflow-wrap:anywhere} #meldung:empty{display:none} #replay-hint {margin:6px 0 0;color:#5e4d60} header p {font-size:calc(1rem * var(--reward-type-size,1))} #zaehler {font-size:calc(.88rem * var(--reward-type-size,1));white-space:normal} .stand-zeile {flex-wrap:wrap}';
     style.textContent+=rewardActionCSS;
     doc.head.append(style);
     const ids=frame.dataset.picture==='maschine'
      ?['start','stopp','film-start','wieder','zurueck']:['mehr','konzert','stopp'];
     for(const id of ids)doc.getElementById(id)?.classList.add('begleiter-reward-action');
     if(embedded&&typeof ResizeObserver==='function'){
      observer=new ResizeObserver(fitMessage);
      observer.observe(doc.querySelector("main"));
     }
    }
    const size=Math.max(.8,Math.min(2,Number(section.style.getPropertyValue('--type-size'))||1));
    doc.documentElement.style.setProperty('--reward-type-size',size);
    fitMessage();
   }
   frame.addEventListener('load',()=>{
    observer?.disconnect();currentDoc=null;
    frame.style.removeProperty('--reward-content-height');
    sync();
   });
   new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['style','hidden']});
   sync();
  }
  connectRewardText(rewardFrame,finish,true);
  connectRewardText(galleryFrame,gallery,false);
  // A persistent, large reading confirmation over the visible part of the
  // cards; the same existing Next button and settlement handler are reused.
  const confirmation=document.createElement('div');
  confirmation.id='begleiter-confirmation';
  confirmation.hidden=true;
  confirmation.setAttribute('role','group');
  confirmation.setAttribute('aria-label','Richtige Zuordnung');
  view.append(confirmation);
  const feedback=document.getElementById('feedback');
  function placeConfirmation(){
   if(confirmation.hidden)return;
   const viewport=window.visualViewport;
   const top=viewport?.offsetTop||0,height=viewport?.height||window.innerHeight;
   const bottom=top+height,rect=board.getBoundingClientRect();
   // A reading confirmation belongs over the board, never over the profile
   // switch or the navigation when the child scrolls up to leave the round.
   let contentTop=top;
   for(const chrome of document.querySelectorAll('.collection-profile,.begleiter-navigation')){
    const bounds=chrome.getBoundingClientRect();
    if(bounds.height>0&&bounds.bottom>top&&bounds.top<bottom)contentTop=Math.max(contentTop,bounds.bottom);
   }
   const available=Math.max(1,bottom-contentTop-16);
   confirmation.style.setProperty('--confirmation-room',available+'px');
   const visibleTop=Math.max(contentTop,rect.top),visibleBottom=Math.min(bottom,rect.bottom);
   const midpoint=visibleBottom>visibleTop?(visibleTop+visibleBottom)/2:(contentTop+bottom)/2;
   const half=Math.min(confirmation.offsetHeight/2+8,(bottom-contentTop)/2);
   confirmation.style.setProperty('--confirmation-center',Math.max(contentTop+half,Math.min(bottom-half,midpoint))+'px');
  }
  function showConfirmation(show){
   if(show){
    const wasHidden=confirmation.hidden;
    if(wasHidden)confirmation.append(feedback,next);
    confirmation.hidden=false;
    actions.hidden=true;
    placeConfirmation();
    if(wasHidden)next.focus({preventScroll:true});
   }else if(!confirmation.hidden){
    confirmation.hidden=true;
    board.after(feedback);
    actions.insertBefore(next,document.getElementById('take-turn'));
   }
  }
  window.addEventListener('resize',placeConfirmation);
  window.addEventListener('scroll',placeConfirmation,{passive:true});
  window.visualViewport?.addEventListener('resize',placeConfirmation);
  window.visualViewport?.addEventListener('scroll',placeConfirmation);
  if(typeof ResizeObserver==='function'){
   const observer=new ResizeObserver(placeConfirmation);
   observer.observe(board);observer.observe(confirmation);
  }
  function cancel(){
   if(timer!==null)clearTimeout(timer);
   timer=null;pending=null;
  }
  function schedule(){
   if(view.hidden||document.visibilityState==='hidden'||!game||game.phase!=='miss'){cancel();return;}
   if(pending?.round===game&&pending.index===game.turned&&pending.phase===game.phase)return;
   cancel();
   const token={round:game,index:game.turned,phase:game.phase};pending=token;
   timer=setTimeout(()=>{
    if(pending!==token)return;
    cancel();
    if(!view.hidden&&document.visibilityState!=='hidden'&&game===token.round&&game.phase===token.phase&&game.turned===token.index){
     originalChoose(token.index);
    }
   },550);
  }
  const originalRender=renderGame;
  renderGame=function(){
   // An interrupted round from an earlier version may have permanently
   // open cards. Convert visibility only, before drawing the board. Preserve
   // the exact card order, prompt, score, turn, pending feedback and reward
   // state; never discard or restart the child's round.
   if(game.mode===2&&game.visibility!=='memory'){
    game.visibility='memory';
    setup.visibility='memory';
    saveRound();
   }
   originalRender();
   document.getElementById('part-hint').hidden=true;
   showConfirmation(game.phase==='hit');
   if(game.phase==='miss'){
    document.getElementById('feedback').textContent=game.mode===1?'Fast! Versuch es noch einmal.':'Fast!';
    schedule();
   }else cancel();
  };
  const originalShow=show;
  show=function(viewName){cancel();if(viewName!=='finish'){CollectionStar.clear();starPending=false;}if(viewName!=='game')showConfirmation(false);if(viewName==='setup')releaseOrchestraAudio();if(viewName!=='finish')releaseMachineAudio();originalShow(viewName);};
  const originalFinish=renderFinish;
  renderFinish=function(){
   originalFinish();
   const note=document.getElementById('reward-note'),id=game.picture||'maschine',stage=progressStage(id);
   const fresh=id==='maschine'?'Ein neues Teil für deine Maschine!':'Ein neues Tier spielt mit!';
   note.textContent=(game.newPart?fresh+' '+stage+' von 10.':'')+(stage===10?' '+pictures[id].title+' ist fertig.':'');
   note.hidden=starPending||!note.textContent.trim();
  };
  const originalChoose=chooseCard;
  chooseCard=function(index){
   if(game?.phase==='miss')return; // do not require or accept a second tap to dismiss the miss
   const incorrect=game?.phase==='search'&&!game.cards[index]?.done&&
    game.cards[index]&&!matches(game.query,game.cards[index],game.direction);
   if(incorrect)game.perfect=false;
   originalChoose(index);
   if(incorrect){
    const card=board.querySelector('.card[data-index="'+index+'"]');
    card?.classList.add('begleiter-wrong-shake');
   }
  };
  document.addEventListener('visibilitychange',()=>{
   if(document.visibilityState==='hidden')cancel();
   else if(!view.hidden&&game?.phase==='miss')schedule();
  });
  window.addEventListener('pagehide',cancel);
  window.addEventListener('pageshow',()=>{if(!view.hidden&&game?.phase==='miss')schedule();});
 }
 function ready(){rewriteAssets(document);badge();alignBegleiter();
  // Begleiter's existing click starts immediately; restore the finished round's
  // exact settings first, including count when a persisted round was resumed.
  if(/\/prototypen\/begleiter-memory\/(?:index\.html)?$/.test(location.pathname)){
   alignBegleiterFeedback();
   document.getElementById('again')?.addEventListener('click',()=>{
    if(typeof game==='undefined'||game?.phase!=='finish')return;
    Object.assign(setup,{mode:game.mode,visibility:game.visibility||'memory',variant:game.variant,direction:game.direction,count:game.count});
    document.getElementById('first-name').value=game.names[0];
    document.getElementById('second-name').value=game.names[1];
   },true);
   document.getElementById('again')?.addEventListener('click',()=>{if(game&&game.phase!=='finish'){game.perfect=true;saveRound();}});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();

/* Visual classification only. No storage, game state, history, media or
   click handlers are touched. Dynamic result/dialog buttons retain identity. */
(function(){
 'use strict';
 // Keep the new visual layer after the existing styles. Resolve the file
 // against the shared script, not against one game's URL.
 const sharedScript=document.currentScript;
 if(sharedScript){const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('collection-consistency.css',sharedScript.src).href;document.head.append(style);}
 function start(){
  const body=document.body;
  const selectors=[
   '#modeSolo','#modeTwo','#startGame','#ready','#wrongContinue','#readContinue','#successReadNext','#again','#puzzleMenu','#previewClose','#playVideo','#puzzleDialogClose','#puzzleImageClose',
   '#selection .mode-picker button','#startWordMemory','#skipWordJubel','#back','#galleryBack','#treeWant','#treeClose',
   '#syn-setup .row.mode button','#syn-start','#syn-yes','#syn-no','#syn-next','#syn-skip-jubel','#syn-wonder-see','#syn-again','#syn-end-back','#syn-success-close','#syn-garden-close','#syn-wonder-close',
   '.begleiter-layout #setup .mode-picker button','.begleiter-layout #setup button#start','.begleiter-layout #resume','.begleiter-layout #next','.begleiter-layout #take-turn','.begleiter-layout #replace-round','.begleiter-layout #keep-round','.begleiter-layout #close-preview','.begleiter-layout #close-pictures','.begleiter-layout #close-picture-view',
   '.star-skip','.memory-finish-actions > button','.finish-actions > button','.syn-end-actions > button'
  ].join(',');
  function render(){
   const game=body.dataset.collectionGame;
   const begleiter=body.classList.contains('begleiter-layout');
   if(!['properties','word','synonyms'].includes(game)&&!begleiter)return;
   body.id='memory-consistency';
   for(const button of body.querySelectorAll(selectors)){
    if(button.tagName!=='BUTTON'||button.closest('.collection-game-nav,.begleiter-navigation'))continue;
    button.classList.add('memory-primary');
   }
   for(const button of body.querySelectorAll('.collection-game-nav .memory-primary,.begleiter-navigation .memory-primary'))button.classList.remove('memory-primary');
   if(game==='properties'||begleiter){
    const picker=body.querySelector(game==='properties'?'#start .mode-picker':'#setup .mode-picker');
    if(picker&&!picker.previousElementSibling?.classList.contains('memory-mode-title')){
     const heading=document.createElement('h2');heading.className='memory-mode-title';heading.textContent='Wie möchtest du spielen?';picker.before(heading);
    }
   }
  }
  let pending=false;
  function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;render();});}
  render();
  new MutationObserver(schedule).observe(body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','data-collection-game']});
  // Begleiter initializes its class during DOMContentLoaded; all scripts
  // finish first, then the observer sees the original controls.
  queueMicrotask(render);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
