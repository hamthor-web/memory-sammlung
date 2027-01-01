/* Included only by the generated free edition. No query-string unlocks. */
(()=>{'use strict';
 // Add the confirmed store URL here once the paid app is live.
 const FULL_VERSION_URL='';
 function lock(button){
  if(!button||button.dataset.editionLocked)return;
  button.dataset.editionLocked='true';button.setAttribute('aria-disabled','true');button.setAttribute('aria-pressed','false');
  button.classList.add('edition-locked');button.title='In der Vollversion spielbar';
  const note=document.createElement('small');note.className='edition-lock-note';note.textContent='In der Vollversion';button.append(note);
 }
 function allowedRound(game,s){
  if(!s)return false;
  if(game==='eigenschaften')return !s.duo&&s.level===1&&s.count===6&&s.field?.length===6&&(!s.puzzleRun||s.puzzleRun.puzzle===(typeof PROPERTY_PUZZLES==='undefined'?null:PROPERTY_PUZZLES[0].id));
  if(game==='wortmemory')return s.playerMode===1&&s.desiredCount===3&&s.pairIds?.length===3&&s.deck?.length===6&&(!s.treeRun||s.treeRun.tree==='herbst');
  if(game==='synonymmemory')return s.mode===1&&s.count===3&&s.deck?.length===6&&s.roundReward==='clearing';
  if(game==='begleiter-memory')return s.mode===1&&s.visibility==='memory'&&s.variant==='articles'&&s.direction==='word'&&s.count===4&&s.cards?.length===4&&(!s.picture||s.picture==='maschine');
  return true;
 }
 window.MemoryEdition=Object.freeze({name:'kennenlernen',lock,allowedRound});
 // Keep disabled choices focusable/explainable, but stop their normal handlers.
 document.addEventListener('click',e=>{const b=e.target.closest('[data-edition-locked]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();let d=document.getElementById('editionNotice');if(!d){d=document.createElement('dialog');d.id='editionNotice';d.innerHTML='<h2>Weitere Spielmöglichkeiten</h2><p>Diese Auswahl ist in der Vollversion spielbar.</p><button type="button">Zurück</button>';d.querySelector('button').onclick=()=>d.close();document.body.append(d);}d.showModal();},true);
 function setup(){
  document.documentElement.dataset.edition='kennenlernen';
  const main=document.querySelector('main');if(!main)return;
  const badge=document.createElement('p');badge.className='edition-badge';badge.textContent='Kostenlose Kennenlernversion';main.prepend(badge);
  const selectors=['#modeTwo','[data-mode="2"]','#levelButtons [data-value="2"]','#levelButtons [data-value="3"]','#countButtons [data-value="12"]','#countButtons [data-value="18"]','[data-count]:not([data-count="3"])','#visibility-options [data-value="open"]','#variant-options [data-value="verbs"]','#variant-options [data-value="mixed"]','#direction-options [data-value="partner"]','#count-options [data-value="6"]','#count-options [data-value="8"]','#syn-view-garden'];
  for(const s of selectors)document.querySelectorAll(s).forEach(lock);
  // Source code may set native disabled for unrelated reasons; aria-disabled remains authoritative.
  for(const b of document.querySelectorAll('[data-edition-locked]'))b.disabled=false;
  const adults=document.createElement('section');adults.className='edition-adults';adults.innerHTML='<h2>Informationen für Erwachsene</h2><button type="button">Weitere Lesespiele entdecken</button><dialog><h2>Informationen für Erwachsene</h2><p>Die Kennenlernversion bietet vier Spielideen mit wechselnden Kartenmotiven und je einem vollständig ausbaubaren Belohnungsbild. In der Vollversion können Sie größere Spielfelder, weitere Schwierigkeitsstufen, zusätzliche Belohnungsbilder und das Spielen zu zweit wählen.</p><p class="edition-store-placeholder">Den Link zur Vollversion ergänzen wir, sobald sie im Play Store verfügbar ist.</p><button type="button">Schließen</button></dialog>';
  if(FULL_VERSION_URL){const link=document.createElement('a');link.href=FULL_VERSION_URL;link.textContent='Vollversion entdecken';adults.querySelector('.edition-store-placeholder').replaceChildren(link);}
  adults.querySelector(':scope > button').onclick=()=>adults.querySelector('dialog').showModal();adults.querySelector('dialog button').onclick=()=>adults.querySelector('dialog').close();
  if(/\/index.html$|\/$/.test(location.pathname)&&!location.pathname.includes('/wortmemory/')&&!location.pathname.includes('/synonymmemory/')&&!location.pathname.includes('/prototypen/'))main.append(adults);
 }
 document.addEventListener('DOMContentLoaded',setup,{once:true});
})();
