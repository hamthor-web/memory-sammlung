(()=>{'use strict';const root=document.getElementById('synonym-demo'),$=id=>document.getElementById('syn-'+id),DATA=WORD_PAIRS;
if(!CollectionSession.requireProfile())return;
 const jubelVideo=$('jubel');jubelVideo.preload='auto';jubelVideo.muted=true;jubelVideo.playsInline=true;jubelVideo.controls=false;jubelVideo.setAttribute('webkit-playsinline','');jubelVideo.load();
try{const profile=MemoryProfiles.createStore(localStorage).active();if(profile)$('name1').value=profile.name}catch(error){}

let jubelWatchdog=0;
 let mode=0,count=6,deck=[],open=[],found=new Set(),turn=0,scores=[0,0],names=[],phase='setup',chosenMatch=false,layoutFrame=0,roundId='',roundOwner=null,roundReward='clearing',afterStory=false;
const newRoundId=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2);
let wonderStore;try{wonderStore=WonderClearingStore.createStore(localStorage)}catch{}
const wonderQuestions=['Schau dir an, was auf der Lichtung erscheint. Bist du schon auf das nächste Wesen gespannt?','Wer wartet wohl heute auf deiner Lichtung auf dich?','Ein neues Wunderwesen möchte bei dir einziehen. Möchtest du es kennenlernen?','Auf deiner Lichtung funkelt etwas. Wer könnte sich dahinter verstecken?','Welches Wesen kommt als Nächstes zu deiner Sammlung dazu?'];
let lastQuestion=-1;
function wonderState(){return wonderStore&&roundOwner?wonderStore.load(roundOwner.id):{ok:false};}

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const show=(e,yes)=>{e.hidden=!yes};
const setupToggles = Array.from($('start-options').querySelectorAll('.setting-tile'));
function showSetupPanel(active) {
  for (const toggle of setupToggles) {
    const expanded = toggle === active;
    toggle.setAttribute('aria-expanded', String(expanded));
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = !expanded;
  }
}
for (const toggle of setupToggles) {
  toggle.addEventListener('click', () => {
    showSetupPanel(toggle.getAttribute('aria-expanded') === 'true' ? null : toggle);
  });
}
$('start-options').addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const expanded = setupToggles.find(toggle => toggle.getAttribute('aria-expanded') === 'true');
  if (!expanded) return;
  event.preventDefault();
  showSetupPanel(null);
  expanded.focus();
});
function selection() {
  $('start').disabled = !(mode && count);
  $('start-hint').textContent = mode && count ? 'Bereit? Tippe auf „Spiel starten“.' : 'Wähle den Spielmodus aus.';
  $('selected-pairs').textContent = count + ' Paare';
  pairButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.count) === count)));
  show($('success-options'), mode !== 2);
  show($('view-garden'), mode !== 2);
}
const modeButtons = root.querySelectorAll('[data-mode]');
for (const button of modeButtons) {
  button.addEventListener('click', () => {
    mode = Number(button.dataset.mode);
    modeButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    show($('names'), mode === 2);
    selection();
  });
}
const pairButtons = root.querySelectorAll('[data-count]');
for (const button of pairButtons) {
  button.addEventListener('click', () => {
    count = Number(button.dataset.count);
    selection();
    showSetupPanel(null);
    const target = mode ? $('start') : $('pairs-toggle');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  });
}
for(const i of [2,36,37]){const img=document.createElement('img');img.src=DATA[i].image;img.alt='';$('thumbs').append(img)}
function scheduleLayout(){cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(fitBoard)}
function fitBoard(){if(phase==='setup'||phase==='garden'||phase==='clearing'||!deck.length)return;const board=$('board'),viewportH=window.visualViewport?window.visualViewport.height:innerHeight;const width=$('game').clientWidth;const top=board.getBoundingClientRect().top+window.scrollY;const room=Math.max(150,viewportH-top-10);const gap=6;let best=null;for(let cols=2;cols<=Math.min(12,deck.length);cols++){let rows=Math.ceil(deck.length/cols),cw=(width-gap*(cols-1))/cols,ch=(room-gap*(rows-1))/rows;if(cw<48||ch<40)continue;const empty=cols*rows-deck.length;let penalty=Math.abs(Math.log((cw/ch)/1.35))+.04*empty;if(!best||penalty<best.penalty)best={cols,rows,cw,ch,penalty}}if(!best){const cols=Math.max(2,Math.floor(width/64));best={cols,rows:Math.ceil(deck.length/cols),ch:44}}
const scale=+$('field').value/100;let cols=best.cols,rows=best.rows,h=room,w=100;if(scale>1){cols=Math.max(2,Math.floor(best.cols/scale));rows=Math.ceil(deck.length/cols);h=rows*best.ch*scale+gap*(rows-1)}else if(scale<1){h=room*scale;w=scale*100}// Keep pictures recognizable even in the smallest field setting.
cols=Math.max(2,Math.min(cols,Math.floor((width*w/100+gap)/(74+gap))));rows=Math.ceil(deck.length/cols);
board.style.setProperty('--cols',cols);board.style.setProperty('--rows',rows);board.style.setProperty('--board-width',w+'%');
 // Reserve an identical image + label area in every row before any pair is found.
 // Measure actual wrapping at the current width and font size; on compact screens
 // the board may scroll instead of clipping the picture or moving a found card.
 const cw=(board.clientWidth-gap*(cols-1))/cols;
 const probe=document.createElement('div');probe.className='found-label-probe';
 probe.style.width=Math.max(1,cw-10)+'px';probe.setAttribute('aria-hidden','true');
 for(const word of new Set(deck.map(c=>c.word))){const label=document.createElement('span');label.className='found-label';label.textContent=word;probe.append(label)}
 board.append(probe);
 const labelHeight=Math.max(0,...Array.from(probe.children,label=>label.getBoundingClientRect().height));probe.remove();
 const imageHeight=Math.max(32,Math.min(64,cw*.38));
 const minRow=Math.ceil(labelHeight+imageHeight+15);
 board.style.setProperty('--board-height',Math.max(rows*minRow+gap*(rows-1),h)+'px');
}
for(const id of ['font','field'])$(id).addEventListener('input',e=>{const v=+e.target.value;if(id==='font')root.style.setProperty('--fontzoom',v/100);$(id+'-value').textContent=v+' %';scheduleLayout()});
window.addEventListener('resize',scheduleLayout);window.visualViewport?.addEventListener('resize',scheduleLayout);document.fonts?.ready.then(scheduleLayout);
function status(){$('progress').textContent=found.size+' / '+count+' Paare';$('turn').textContent=mode===2?names[turn]+' ist dran':'Finde die Wortpaare!';$('score').replaceChildren();if(mode===2)names.forEach((name,i)=>{const s=document.createElement('span');s.className='score'+(turn===i?' active':'');s.textContent=name+': '+scores[i];$('score').append(s)})}
function render(){$('size').disabled=phase==='memorizing';const host=$('board');host.replaceChildren();deck.forEach((c,i)=>{const b=document.createElement('button'),done=found.has(c.id),up=open.includes(i);b.className='tile'+(up?' open':'')+(done?' found':'');if(done){
  const img=document.createElement('img');img.className='found-image';img.src=c.image;img.alt='';img.draggable=false;
  const label=document.createElement('span');label.className='found-label';label.textContent=c.word;
  const content=document.createElement('span');content.className='found-content';content.append(img,label);b.append(content);
 }else b.textContent=up?c.word:'';b.setAttribute('aria-label',done?c.word+', gefunden':up?c.word:'Verdeckte Karte '+(i+1));b.disabled=done||up||phase!=='picking';b.addEventListener('click',()=>flip(i));host.append(b)});status();scheduleLayout();checkpoint()}
function modalSection(which,title){for(const id of ['decision','reveal','celebration','end'])show($(id),id===which);$('modal-title').textContent=title;if(!$('modal').open&&!window.CollectionNavigation?.isPausedOverlay('syn-modal'))$('modal').showModal();$('modal').scrollTop=0}
function start(repeat){if(!mode||!count)return false;if(mode===1){const chosen=SynonymSuccess.store.begin(CollectionSession.profile().id,repeat?.world);if(!chosen.ok){$(repeat?'wonder-error':'start-hint').textContent='Dein Erfolgsbild konnte nicht gespeichert werden. Bitte lass dir helfen.';return false;}roundReward=chosen.world;}else roundReward='clearing';afterStory=false;roundId=newRoundId();roundOwner=CollectionSession.profile();const pairs=shuffle([...DATA.slice(-2),...shuffle(DATA.slice(0,-2)).slice(0,count-2)]);deck=shuffle(pairs.flatMap(p=>p.words.map(word=>({id:DATA.indexOf(p),word,image:p.image}))));open=[];found=new Set();turn=0;scores=[0,0];names=repeat?.names||[$('name1').value.trim()||'Spieler 1',$('name2').value.trim()||'Spieler 2'];phase='picking';root.classList.add('playing');show($('setup'),false);show($('game'),true);$('instruction').textContent='Decke eine Karte auf.';if($('modal').open)$('modal').close();window.scrollTo(0,0);render();return true}
function flip(i){if(phase!=='picking'||open.includes(i)||found.has(deck[i].id))return;open.push(i);if(open.length===1){$('instruction').textContent='Decke eine zweite Karte auf.';render();$('board').querySelector('button:not(:disabled)')?.focus({preventScroll:true})}else{phase='deciding';$('largecards').classList.toggle('long-words',open.some(pos=>deck[pos].word.length>6));$('selected').classList.toggle('long-words',open.some(pos=>deck[pos].word.length>9));$('largecards').replaceChildren();for(const pos of open){const e=document.createElement('div');e.className='large-word';e.textContent=deck[pos].word;$('largecards').append(e)}$('word1').textContent=deck[open[0]].word;$('word2').textContent=deck[open[1]].word;$('feedback').textContent='';modalSection('decision','Lies beide Wörter.');render();$('yes').focus({preventScroll:true})}}
function answer(yes){if(phase!=='deciding')return;const a=deck[open[0]],b=deck[open[1]];chosenMatch=a.id===b.id;if(yes!==chosenMatch){$('feedback').textContent=chosenMatch?'Diese Wörter können dieselbe Sache meinen. Lies noch einmal.':'Diese Wörter meinen verschiedene Sachen. Lies noch einmal.';return}phase='revealing';$('images').replaceChildren();for(const c of [a,b]){const fig=document.createElement('figure'),im=document.createElement('img'),cap=document.createElement('figcaption');im.src=c.image;im.alt='Bild zu „'+c.word+'“';cap.textContent=c.word;fig.append(im,cap);$('images').append(fig)}modalSection('reveal',chosenMatch?'Richtig! Dieselbe Sache.':'Richtig! Verschiedene Sachen.');render();$('next').focus({preventScroll:true})}
function openHandoff(){CollectionSession.handoff('Jetzt ist '+names[1-turn]+' dran.',()=>{finishTurn()});}
function next(){if(phase!=='revealing')return;$('modal').close();if(!chosenMatch&&mode===2){phase='handoff';render();openHandoff();return}finishTurn()}
function finishTurn(){if(chosenMatch){found.add(deck[open[0]].id);scores[turn]++}else if(mode===2)turn=1-turn;open=[];phase='picking';$('instruction').textContent=chosenMatch&&mode===2?'Richtig! '+names[turn]+' darf noch einmal.':'Decke eine Karte auf.';render();if(found.size===count){showCelebration()}else $('board').querySelector('button:not(:disabled)')?.focus({preventScroll:true})}

function showFinalResult(){if(phase!=='celebrating')return;clearTimeout(jubelWatchdog);const video=$('jubel');video.pause();video.onplaying=null;video.style.visibility='hidden';if(video.readyState>0)video.currentTime=0;showEnd();}
const gardenQuestions=['Das hast du großartig gemacht! Möchtest du deinen verrückten Garten besuchen?','Alle Paare gefunden – prima! Was wächst wohl als Nächstes in deinem Garten?','Klasse gespielt! In deinem Garten wartet eine neue Überraschung. Willst du sie sehen?','Das ist dir toll gelungen! Bist du neugierig auf dein neues Gartenmotiv?','Geschafft! Möchtest du deinen Garten besuchen?'];
function showEnd(){phase='done';$('end-text').textContent=mode===1?'Du hast alle '+count+' Paare gefunden!':names.map((name,i)=>name+': '+scores[i]+' Paare').join(' · ');show($('wonder-invitation'),mode===1);show($('wonder-see'),mode===1);$('wonder-error').textContent='';$('again').textContent=afterStory?'Jetzt neues Spiel starten!':'Noch einmal spielen';
 if(mode===1){if(afterStory){$('wonder-question').textContent=roundReward==='garden'?'Bist du neugierig auf das nächste Gartenmotiv? Spiele eine weitere Runde!':'Bist du neugierig auf das nächste Wunderwesen? Spiele eine weitere Runde!';$('wonder-see').textContent=roundReward==='garden'?'Meinen Garten noch einmal ansehen':'Meine Lichtung noch einmal ansehen';}
 else if(roundReward==='garden'){const v=SynonymSuccess.store.load(roundOwner.id);const earned=v.ok&&v.garden.roundIds.includes(roundId),full=v.ok&&v.garden.count===10;let n;do{n=Math.floor(Math.random()*gardenQuestions.length)}while(n===lastQuestion);lastQuestion=n;$('wonder-question').textContent=full?'Dein verrückter Garten ist vollständig! Möchtest du ihn besuchen?':earned?'Deine Überraschung ist schon freigeschaltet. Möchtest du sie ansehen?':gardenQuestions[n];$('wonder-see').textContent='Will ich sehen';}
 else{const result=wonderState();const full=result.ok&&result.state.count===10,earned=result.ok&&result.state.roundIds.includes(roundId);if(full){$('wonder-question').textContent='Deine Lichtung ist vollständig! Möchtest du deine zehn Wunderwesen besuchen?';$('wonder-see').textContent='Meine Lichtung ansehen';}else if(earned){$('wonder-question').textContent='Dein neues Wunderwesen ist auf deiner Lichtung angekommen. Möchtest du es noch einmal besuchen?';$('wonder-see').textContent='Meine Lichtung ansehen';}else{let n;do{n=Math.floor(Math.random()*wonderQuestions.length)}while(n===lastQuestion);lastQuestion=n;$('wonder-question').textContent=wonderQuestions[n];$('wonder-see').textContent='Will ich sehen';}}}
 modalSection('end',afterStory?'Noch eine Runde?':'Alle Paare gefunden!');render();(mode===1?$('wonder-see'):$('again')).focus({preventScroll:true});}
function showGarden(state,fresh,fromResult){$('modal').close();show($('setup'),false);show($('game'),false);phase='garden';root.classList.add('playing');SynonymGarden.open(state,{fresh,ownerName:CollectionSession.profile().name,onClose:()=>{if(fromResult){afterStory=true;show($('game'),true);showEnd();}else back();}});checkpoint();}
function showClearing(state,fresh,fromResult){$('modal').close();show($('setup'),false);show($('game'),false);phase='clearing';root.classList.add('playing');SynonymWonder.open(state,{fresh,ownerName:CollectionSession.profile().name,onClose:()=>{if(fromResult){afterStory=true;show($('game'),true);showEnd();}else back();}});checkpoint();}
function saveWonder(){if(phase!=='done'||mode!==1)return;$('wonder-error').textContent='';if(!wonderStore||!roundOwner||roundOwner.id!==CollectionSession.profile()?.id){$('wonder-error').textContent='Bitte wähle dein Kindprofil erneut aus.';return;}const receipt=SynonymSuccess.store.award(roundOwner.id,{world:roundReward,roundId,complete:found.size===count&&count>0});const result={...receipt,state:roundReward==='garden'?receipt.garden:receipt.clearing};if(!result.ok){$('wonder-error').textContent='Dein Erfolgsbild konnte nicht gespeichert werden. Bitte halte das Spiel geöffnet und versuche es noch einmal.';return;}return result;}
function claimWonder(){const result=saveWonder();if(!result)return;if(roundReward==='garden')showGarden(result.state,result.added,true);else showClearing(result.state,result.added,true);}
function repeatRound(){if(phase!=='done')return;if(mode===1&&!saveWonder())return;SynonymWonder.stop();start({names:[...names],world:roundReward});}
$('wonder-see').addEventListener('click',claimWonder);
$('view-garden').addEventListener('click',()=>{const v=SynonymSuccess.store.load(CollectionSession.profile().id);if(!v.ok){$('success-message').textContent='Dein Garten konnte nicht gelesen werden.';return;}if(!v.garden.count&&!SynonymSuccessStore.completions(v.garden)){$('success-message').textContent='Spiele eine Runde mit dem verrückten Garten als Erfolgsbild. Dann erscheint dein erstes Gartenmotiv.';return;}roundOwner=CollectionSession.profile();showGarden(SynonymSuccessStore.completions(v.garden)?{...v.garden,count:10}:v.garden,false,false);});
$('view-clearing').addEventListener('click',()=>{const owner=CollectionSession.profile(),result=wonderStore?.load(owner.id);if(result?.ok)showClearing(SynonymSuccessStore.completions(result.state)?{...result.state,count:10}:result.state,false,false);else $('success-message').textContent='Deine Lichtung konnte nicht gelesen werden. Bitte lass dir helfen.';});
function showCelebration(){phase='celebrating';render();modalSection('celebration','Geschafft!');const video=$('jubel');video.pause();if(video.readyState>0)video.currentTime=0;video.loop=false;video.style.visibility='hidden';video.controls=false;clearTimeout(jubelWatchdog);jubelWatchdog=setTimeout(showFinalResult,20000);video.onplaying=()=>{if(phase!=='celebrating')return;video.style.visibility='visible';clearTimeout(jubelWatchdog);const d=video.duration;jubelWatchdog=setTimeout(showFinalResult,Number.isFinite(d)&&d>0?d*1000+5000:20000);};if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){showFinalResult();return}const promise=video.play();if(promise&&typeof promise.catch==='function')promise.catch(()=>{if(phase==='celebrating')showFinalResult()})}
$('jubel').addEventListener('ended',showFinalResult);
$('jubel').addEventListener('error',()=>{if(phase==='celebrating')showFinalResult()});
$('skip-jubel').addEventListener('click',showFinalResult);
function back(){$('success-message').textContent='';checkpoint();SynonymWonder.stop();SynonymGarden.stop();SynonymSuccess.refresh();if(count&&found.size===count)CollectionSession.clear('synonymmemory');roundId='';if(phase==='celebrating'){$('jubel').pause();clearTimeout(jubelWatchdog);$('jubel').onplaying=null;$('jubel').style.visibility='hidden';}if($('modal').open)$('modal').close();phase='setup';mode=0;root.classList.remove('playing');show($('setup'),true);show($('game'),false);show($('names'),false);showSetupPanel(null);root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed','false'));selection();window.scrollTo(0,0)}
$('modal').addEventListener('cancel',e=>{e.preventDefault()});
function settings(){$('settings').showModal()}$('settings').addEventListener('close',scheduleLayout);
$('start').addEventListener('click',()=>{if(CollectionSession.offerResume('synonymmemory',restore))return;CollectionSession.clear('synonymmemory');start()});$('yes').addEventListener('click',()=>answer(true));$('no').addEventListener('click',()=>answer(false));$('next').addEventListener('click',next);$('back').addEventListener('click',back);$('again').addEventListener('click',repeatRound);$('end-back').addEventListener('click',()=>{if(mode===1&&!saveWonder())return;back();});$('size').addEventListener('click',settings);$('setup-size').addEventListener('click',settings);$('settings-done').addEventListener('click',()=>{$('settings').close();scheduleLayout()});

function snapshot(){if(phase==='setup'||!deck.length||!roundId||(mode===2&&phase==='done'))return null;return {roundId,roundReward,afterStory,ownerId:roundOwner?.id,mode,count,deck:deck.map(c=>({id:c.id,word:c.word})),open,found:[...found],turn,scores,names,phase,chosenMatch,font:$('font').value,field:$('field').value};}
function checkpoint(){const state=snapshot();if(state)CollectionSession.save('synonymmemory',state);else if(mode===2&&phase==='done')CollectionSession.clear('synonymmemory');}
function restore(s){
 roundReward=s.roundReward==='house'?'garden':['garden','clearing'].includes(s.roundReward)?s.roundReward:'clearing';afterStory=!!s.afterStory;roundId=s.roundId||newRoundId();roundOwner=CollectionSession.profile();mode=s.mode;count=s.count;deck=s.deck.map(c=>({...c,image:DATA[c.id].image}));found=new Set(s.found);turn=s.turn;scores=s.scores;names=s.names;chosenMatch=s.chosenMatch;open=[];phase='picking';root.classList.add('playing');show($('setup'),false);show($('game'),true);
 for(const id of ['font','field']){$(id).value=s[id];$(id).dispatchEvent(new Event('input'));}
 render();
 if(found.size===count){showEnd();if(mode===1&&s.phase==='garden'){const v=SynonymSuccess.store.load(roundOwner.id);if(v.ok)showGarden(v.garden,false,true);}if(mode===1&&s.phase==='clearing'){const result=wonderState();if(result.ok)showClearing(result.state,false,true);}return;}
 if(s.phase==='handoff'){open=s.open;phase='handoff';render();openHandoff();}
 else if(s.open.length){flip(s.open[0]);if(s.open.length===2){flip(s.open[1]);if(s.phase==='revealing')answer(s.chosenMatch);}}
}
window.CollectionGameNavigation={isSetup:()=>phase==='setup',settings:back,canReopen:id=>id==='syn-modal'&&['deciding','revealing','celebrating','done'].includes(phase)};
selection();
CollectionSession.track('synonymmemory',snapshot);
CollectionSession.offerResume('synonymmemory',restore);
})();
