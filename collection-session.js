/* Shared profile identity, safe checkpoints and deliberate two-player handovers. */
(function(){
 'use strict';
 const assetAliases=/* BEGIN_ASSET_ALIASES */{"assets/backs/memory-boy.png":"assets/backs/memory-boy.webp","assets/backs/question-mark.png":"assets/backs/question-mark.webp","assets/buttons/eigenschaften-efeu.png":"assets/buttons/eigenschaften-efeu.webp","assets/buttons/memory-ohne-deko.png":"assets/buttons/memory-ohne-deko.webp","assets/buttons/synonymmemory-paper.png":"assets/buttons/synonymmemory-paper.webp","assets/cards/01_Kuscheldecke.png":"assets/cards/01_Kuscheldecke.webp","assets/cards/02_Wollsocken.png":"assets/cards/02_Wollsocken.webp","assets/cards/03_Plueschtier.png":"assets/cards/03_Plueschtier.webp","assets/cards/04_Feder.png":"assets/cards/04_Feder.webp","assets/cards/05_Wattebausch.png":"assets/cards/05_Wattebausch.webp","assets/cards/06_Schwamm.png":"assets/cards/06_Schwamm.webp","assets/cards/07_Eiswuerfel.png":"assets/cards/07_Eiswuerfel.webp","assets/cards/08_Schneeball.png":"assets/cards/08_Schneeball.webp","assets/cards/09_Pfuetze.png":"assets/cards/09_Pfuetze.webp","assets/cards/10_Stein.png":"assets/cards/10_Stein.webp","assets/cards/11_Igel.png":"assets/cards/11_Igel.webp","assets/cards/12_Kaktus.png":"assets/cards/12_Kaktus.webp","assets/cards/13_Luftballon.png":"assets/cards/13_Luftballon.webp","assets/cards/14_Rucksack.png":"assets/cards/14_Rucksack.webp","assets/cards/15_Gummibaerchen.png":"assets/cards/15_Gummibaerchen.webp","assets/cards/16_Lutscher.png":"assets/cards/16_Lutscher.webp","assets/cards/17_Bonbon.png":"assets/cards/17_Bonbon.webp","assets/cards/18_Speiseeis.png":"assets/cards/18_Speiseeis.webp","assets/cards/19_Fensterscheibe.png":"assets/cards/19_Fensterscheibe.webp","assets/cards/20_Fliese.png":"assets/cards/20_Fliese.webp","assets/cards/21_Muetze.png":"assets/cards/21_Muetze.webp","assets/cards/22_Schal.png":"assets/cards/22_Schal.webp","assets/cards/23_Koffer.png":"assets/cards/23_Koffer.webp","assets/cards/24_Kastanienschale.png":"assets/cards/24_Kastanienschale.webp","assets/cards/25_Nadelzweig.png":"assets/cards/25_Nadelzweig.webp","assets/cards/26_Naehnadel.png":"assets/cards/26_Naehnadel.webp","assets/cards/27_Bernhardiner.png":"assets/cards/27_Bernhardiner.webp","assets/cards/28_Bleistift.png":"assets/cards/28_Bleistift.webp","assets/cards/29_Berggipfel.png":"assets/cards/29_Berggipfel.webp","assets/cards/30_Holzjunge.png":"assets/cards/30_Holzjunge.webp","verrueckt-gesucht/assets/084e23df98ede4b175ad2453.png":"verrueckt-gesucht/assets/084e23df98ede4b175ad2453.webp","verrueckt-gesucht/assets/0f497aa67fa1058c5e486e7b.png":"verrueckt-gesucht/assets/0f497aa67fa1058c5e486e7b.webp","verrueckt-gesucht/assets/11f22bda933312bcbb0c0fd1.png":"verrueckt-gesucht/assets/11f22bda933312bcbb0c0fd1.webp","verrueckt-gesucht/assets/25f297f4cd11bab845733a97.png":"verrueckt-gesucht/assets/25f297f4cd11bab845733a97.webp","verrueckt-gesucht/assets/3875228c5682026697ccfdbb.png":"verrueckt-gesucht/assets/3875228c5682026697ccfdbb.webp","verrueckt-gesucht/assets/41cb81c6c6ffd5b5d7b8efdc.png":"verrueckt-gesucht/assets/41cb81c6c6ffd5b5d7b8efdc.webp","verrueckt-gesucht/assets/4a263bca84150afb4d0781f8.png":"verrueckt-gesucht/assets/4a263bca84150afb4d0781f8.webp","verrueckt-gesucht/assets/649ebeea4187859d33549b25.png":"verrueckt-gesucht/assets/649ebeea4187859d33549b25.webp","verrueckt-gesucht/assets/6df39098398223a13800442e.png":"verrueckt-gesucht/assets/6df39098398223a13800442e.webp","verrueckt-gesucht/assets/71a174f35f82c25e87207d49.png":"verrueckt-gesucht/assets/71a174f35f82c25e87207d49.webp","verrueckt-gesucht/assets/787d25b0b04eff0ea166a45c.png":"verrueckt-gesucht/assets/787d25b0b04eff0ea166a45c.webp","verrueckt-gesucht/assets/7dd9d0650e1a7cfe1692c21f.png":"verrueckt-gesucht/assets/7dd9d0650e1a7cfe1692c21f.webp","verrueckt-gesucht/assets/878dceea680c2eb0c44b68b3.png":"verrueckt-gesucht/assets/878dceea680c2eb0c44b68b3.webp","verrueckt-gesucht/assets/8aafa03214a7aeb6b644f8e7.png":"verrueckt-gesucht/assets/8aafa03214a7aeb6b644f8e7.webp","verrueckt-gesucht/assets/a11f2215137d2bda74ea2068.png":"verrueckt-gesucht/assets/a11f2215137d2bda74ea2068.webp","verrueckt-gesucht/assets/a3f01b12a8ec9231ebd65045.png":"verrueckt-gesucht/assets/a3f01b12a8ec9231ebd65045.webp","verrueckt-gesucht/assets/a6efc9c350c8ae967ae29c46.png":"verrueckt-gesucht/assets/a6efc9c350c8ae967ae29c46.webp","verrueckt-gesucht/assets/a7baf0a097e04d8e971ad714.png":"verrueckt-gesucht/assets/a7baf0a097e04d8e971ad714.webp","verrueckt-gesucht/assets/b6006eaf9c2a460df55d2c85.png":"verrueckt-gesucht/assets/b6006eaf9c2a460df55d2c85.webp","verrueckt-gesucht/assets/da1dc60bbdcc06c96e82456e.png":"verrueckt-gesucht/assets/da1dc60bbdcc06c96e82456e.webp","verrueckt-gesucht/assets/e6e207afe9554d825c5517b4.png":"verrueckt-gesucht/assets/e6e207afe9554d825c5517b4.webp","verrueckt-gesucht/assets/ebae75449b11bfd1640b410a.png":"verrueckt-gesucht/assets/ebae75449b11bfd1640b410a.webp","verrueckt-gesucht/assets/knurpsel/stufe-00.png":"verrueckt-gesucht/assets/knurpsel/stufe-00.webp","verrueckt-gesucht/assets/knurpsel/stufe-01.png":"verrueckt-gesucht/assets/knurpsel/stufe-01.webp","verrueckt-gesucht/assets/knurpsel/stufe-02.png":"verrueckt-gesucht/assets/knurpsel/stufe-02.webp","verrueckt-gesucht/assets/knurpsel/stufe-03.png":"verrueckt-gesucht/assets/knurpsel/stufe-03.webp","verrueckt-gesucht/assets/knurpsel/stufe-04.png":"verrueckt-gesucht/assets/knurpsel/stufe-04.webp","verrueckt-gesucht/assets/knurpsel/stufe-05.png":"verrueckt-gesucht/assets/knurpsel/stufe-05.webp","verrueckt-gesucht/assets/knurpsel/stufe-06.png":"verrueckt-gesucht/assets/knurpsel/stufe-06.webp","verrueckt-gesucht/assets/knurpsel/stufe-07.png":"verrueckt-gesucht/assets/knurpsel/stufe-07.webp","verrueckt-gesucht/assets/knurpsel/stufe-08.png":"verrueckt-gesucht/assets/knurpsel/stufe-08.webp","verrueckt-gesucht/assets/knurpsel/stufe-09.png":"verrueckt-gesucht/assets/knurpsel/stufe-09.webp","verrueckt-gesucht/assets/knurpsel/stufe-10.png":"verrueckt-gesucht/assets/knurpsel/stufe-10.webp","verrueckt-gesucht/assets/rakete/rakete-01.png":"verrueckt-gesucht/assets/rakete/rakete-01.webp","verrueckt-gesucht/assets/rakete/rakete-02.png":"verrueckt-gesucht/assets/rakete/rakete-02.webp","verrueckt-gesucht/assets/rakete/rakete-03.png":"verrueckt-gesucht/assets/rakete/rakete-03.webp","verrueckt-gesucht/assets/rakete/rakete-04.png":"verrueckt-gesucht/assets/rakete/rakete-04.webp","verrueckt-gesucht/assets/rakete/rakete-05.png":"verrueckt-gesucht/assets/rakete/rakete-05.webp","verrueckt-gesucht/assets/rakete/rakete-06.png":"verrueckt-gesucht/assets/rakete/rakete-06.webp","verrueckt-gesucht/assets/rakete/rakete-07.png":"verrueckt-gesucht/assets/rakete/rakete-07.webp","verrueckt-gesucht/assets/rakete/rakete-08.png":"verrueckt-gesucht/assets/rakete/rakete-08.webp","verrueckt-gesucht/assets/rakete/rakete-09.png":"verrueckt-gesucht/assets/rakete/rakete-09.webp","verrueckt-gesucht/assets/rakete/rakete-10.png":"verrueckt-gesucht/assets/rakete/rakete-10.webp","wortmemory/birne-obst.png":"wortmemory/birne-obst.webp","wortmemory/linse-fernrohr.png":"wortmemory/linse-fernrohr.webp"}/* END_ASSET_ALIASES */;
 const assetRoot=new URL('./',document.currentScript.src);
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
 function legacyAssigned(){document.dispatchEvent(new CustomEvent('collection:legacy-assigned'));}
 function offerLegacy(){if(!progress.legacyPending()||modal)return;const d=dialog('Wem gehören die bisherigen Bilder?');const p=document.createElement('p');p.textContent='Diese Bilder wurden bisher gemeinsam gespeichert. Wähle mit einer erwachsenen Person das Kind aus, dem sie gehören. Es wird nichts gelöscht.';d.append(p);const select=document.createElement('select');select.setAttribute('aria-label','Kind für bisherige Fortschrittsbilder');select.id='legacyOwner';const placeholder=new Option('Bitte ein Kind auswählen','');select.add(placeholder);for(const child of MemoryProfiles.createStore(storage).list())select.add(new Option(child.name,child.id));d.append(select);const assign=button(d,'Bilder diesem Kind zuordnen',()=>{if(!select.value||!progress.assignLegacy(select.value)){assign.disabled=!select.value;return;}close(d);legacyAssigned();});assign.disabled=true;select.onchange=()=>{assign.disabled=!select.value;};button(d,'Später entscheiden',()=>close(d));d.showModal();}
 window.CollectionSession={resolveAsset,rewriteAssetMarkup,rewriteAssets,dismissResume(){if(modal?.dataset.kind==='resume'){paused=false;close(modal);}},progress,profile:()=>owner,save,clear,flush,setOwner,offerResume,handoff,offerLegacy,
  track(game,capture){tracked={game,capture};},
  requireProfile(){if(owner)return true;location.replace(home.href);return false;},
  rewards:()=>owner?progress.rewards(owner.id):{used:[],finished:{}},
  saveRewards:value=>owner&&MemoryProfiles.registered(storage,owner.id)&&progress.saveRewards(owner.id,value),
  completeReward:(story,completion)=>owner&&MemoryProfiles.registered(storage,owner.id)&&progress.completeReward(owner.id,story,completion),
  escape:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};
 addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();});
 addEventListener('pageshow',()=>{const active=MemoryProfiles.createStore(storage).active();if(active?.id!==owner?.id){flush();location.reload();}});
 addEventListener('storage',event=>{if(event.key===MemoryProfiles.KEY){const active=MemoryProfiles.createStore(storage).active();if(active?.id!==owner?.id){flush();location.reload();}}});
 document.addEventListener('click',event=>{if(event.target.closest('a[href]'))flush();},true);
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
   paragraph.textContent=paragraph.textContent.replace('„Offene Karten“','„Mit offenen Karten spielen“').replace('„Karten merken“','„Karten verdeckt spielen“');
  }
  const paper=getComputedStyle(source,'::before').backgroundImage;
  const figures=getComputedStyle(source,'::after').backgroundImage;
  document.body.classList.add('begleiter-layout');
  const nav=document.createElement('nav');nav.className='begleiter-navigation';nav.setAttribute('aria-label','Spielnavigation');
  homeLink.textContent='← Alle Spiele';nav.append(homeLink);
  const back=document.getElementById('back');back.classList.remove('sign-button');back.textContent='Einstellungen';nav.append(back);
  const profile=document.getElementById('collectionProfile');(profile||document.body.querySelector('main')).before(nav);
  if(profile){
   profile.after(nav);
   const font=document.createElement('button');font.type='button';font.className='collection-font-button';font.textContent='Aa';font.setAttribute('aria-label','Schriftgröße');
   font.onclick=()=>{const panel=document.querySelector('main>section:not([hidden]) .size-panel');if(panel){panel.open=true;panel.querySelector('summary').focus();panel.scrollIntoView({block:'nearest'});}};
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
  label.textContent='Fortschrittsbilder';label.id='begleiter-progress-label';
  progress.setAttribute('aria-labelledby',label.id);progress.textContent='Auswählen';
  wrapper.append(progress);options.insertBefore(wrapper,options.querySelector('#search-example'));
  // The existing dedicated click handler already opens this dropdown; do not
  // invoke the delegated settings click handler a second time.
  progress.addEventListener('click',event=>event.stopPropagation());
  tile(wrapper,progress,label,document.getElementById('progress-options'));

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
 // Begleiter's standalone page embeds its existing picture artwork. Keep that
 // large document untouched; extend the classic game entry points after it initializes.
 function installBegleiterReplay(){
  if(!document.getElementById('reward-frame')||typeof finishProgress!=='function'||typeof pictureIds==='undefined')return;
  const get=id=>document.getElementById(id);
  const completed=(state,id)=>state.completions?.[id]??Number((state.completed?.[id]?.length||0)===10);
  function restart(id){
   const state=checkpoint(),n=progressStage(id);
   if(!pictureIds.includes(id))return false;
   if(n>0&&n<10&&!confirm('Dieses Bild ist schon angefangen. Möchtest du es wirklich von vorne entdecken?'))return false;
   (state.completions??={})[id]=completed(state,id);
   (state.completed??={})[id]=[];(state.units??={})[id]=0;state.picture=id;
   return CollectionSession.save(gameKey,state);
  }
  const settle=finishProgress;
  finishProgress=function(state,round){
   const id=round.picture||'maschine',before=state.completed?.[id]?.length||0,total=completed(state,id);
   settle(state,round);
   if(round.mode===1&&before<10&&state.completed?.[id]?.length===10)(state.completions??={})[id]=total+1;
  };
  const options=renderPictureOptions;
  renderPictureOptions=function(){options();get('choose-picture').disabled=false;get('random-picture').disabled=false;const total=completed(checkpoint(),selectedPicture());if(total)get('chosen-picture').textContent+=' · '+total+'x gelöst';};
  get('random-picture').addEventListener('click',event=>{if(unfinishedPictures().length)return;event.stopImmediatePropagation();const id=pictureIds[Math.floor(Math.random()*pictureIds.length)];if(restart(id))renderPictureOptions();},true);
  const launch=startRound;
  startRound=function(){if(setup.mode===1&&progressStage(selectedPicture())===10&&!restart(selectedPicture()))return;launch();};
  const again=get('again'),other=document.createElement('button');
  other.type='button';other.id='other-picture';other.className='sign-button';other.textContent='Ein anderes Bild entdecken';other.hidden=true;again.after(other);
  again.removeEventListener('click',launch);
  again.addEventListener('click',()=>{const id=game.picture||'maschine';if(game.mode===1&&progressStage(id)===10&&!restart(id))return;startRound();});
  other.addEventListener('click',()=>{const id=pictureIds.find(p=>p!==(game.picture||'maschine'));if(restart(id))startRound();});
  const result=renderFinish;
  renderFinish=function(){result();const full=game.mode===1&&progressStage(game.picture||'maschine')===10;again.textContent=full?'Dieses Bild noch einmal':'Noch einmal spielen';other.hidden=!full;};
  get('view-pictures').textContent='Meine Erfolgsbilder';
  // The selected search-direction label already describes the next task.
  get('search-example').hidden=true;get('search-example').setAttribute('aria-hidden','true');get('direction').removeAttribute('aria-describedby');
  showPictureGallery=function(id){
   const n=completed(checkpoint(),id)?10:progressStage(id);
   const total=completed(checkpoint(),id);get('view-title').textContent=pictures[id].title+(total?' · '+total+'x gelöst':'');openPicture(get('picture-frame'),id,n);
   document.querySelector('main').hidden=true;get('picture-view').hidden=false;window.scrollTo(0,0);get('close-picture-view').focus();
  };
  openPictureChoices=function(kind){
   const titles={choose:'Fortschrittsbild wählen',continue:'Fortschrittsbild fortführen',view:'Meine Erfolgsbilder'};
   const buttons=pictureIds.map(id=>{
    const button=document.createElement('button'),status=document.createElement('small'),n=progressStage(id),total=completed(checkpoint(),id);
    button.type='button';button.className='sign-button';
    button.textContent=pictures[id].title+(total?' ('+total+')':'');
    status.textContent=(total?total+'x gelöst · ':'')+(n===10?(kind==='view'?'Fertig':'Noch einmal spielen'):n+' von 10');
    if(kind==='continue'){button.disabled=n===0&&!total;if(n===0&&!total)status.textContent+=' · Noch nicht begonnen';}
    button.append(status);button.addEventListener('click',()=>{get('picture-dialog').close();if(kind==='view')showPictureGallery(id);else if(n===10){if(restart(id))renderPictureOptions();}else selectPicture(id);});return button;
   });
   get('picture-title').textContent=titles[kind];get('picture-choices').replaceChildren(...buttons);get('picture-dialog').showModal();
  };
  renderPictureOptions();
 }
 function ready(){installBegleiterReplay();rewriteAssets(document);badge();alignBegleiter();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
