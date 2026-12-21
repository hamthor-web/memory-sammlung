/* Eingangsvideos – nur auf dem gemeinsamen Auswahlbildschirm.
   Video vollständig, Schlussbild für zwei Sekunden, dann Navigation. */
(function(){
 'use strict';
 const clips={
  'prototypen/begleiter-memory/index.html':'assets/intro/begleiter-memory.mp4',
  'synonymmemory/index.html':'assets/intro/synonymmemory.mp4',
  'eigenschaften.html':'assets/intro/fuehlmemory.mp4',
  'wortmemory/index.html':'assets/intro/wortmemory.mp4',
  'wortmemory/test-zweispieler-2026-11-06.html':'assets/intro/wortmemory.mp4'
 };
 const sounds={normal:'assets/intro/koshi-intro.m4a',short:'assets/intro/koshi-intro-kurz.m4a'};
 const soundFor=link=>link.getAttribute('href').startsWith('wortmemory/')?sounds.short:sounds.normal;
 const links=[...document.querySelectorAll('.games a[href]')].filter(a=>clips[a.getAttribute('href')]);
 if(!links.length)return;
 const overlay=document.createElement('div');overlay.id='introOverlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-label','Eingangsanimation');
 overlay.innerHTML='<div class="intro-inner"><video id="introVideo" playsinline muted preload="auto" aria-label="Eingangsanimation"></video><audio id="introSound" preload="auto" hidden aria-hidden="true"></audio><button id="introSkip" type="button" aria-label="Animation überspringen">Überspringen</button></div>';
 document.body.append(overlay);
 const video=overlay.querySelector('#introVideo');
 const sound=overlay.querySelector('#introSound');
 const skip=overlay.querySelector('#introSkip');
 let target='',busy=false,holdTimer=0,watchdog=0;
 function warm(link){if(busy)return;const src=clips[link.getAttribute('href')];if(video.getAttribute('src')!==src){video.preload='auto';video.src=src;video.load();}const audioSrc=soundFor(link);if(sound.getAttribute('src')!==audioSrc){sound.src=audioSrc;sound.load();}}
 function stopSound(){
  sound.pause();try{sound.currentTime=0;}catch(_){}
 }
 function clean(){
  stopSound();
  clearTimeout(holdTimer);clearTimeout(watchdog);
  video.onended=null;video.onerror=null;video.onstalled=null;video.onplaying=null;
 }
 function go(){
  if(!busy)return;
  clean();busy=false;overlay.hidden=true;video.pause();video.style.visibility='';location.assign(target);
 }
 function finish(){
  if(!busy)return;
  video.pause();
  // Das Schlussbild bleibt sichtbar, auch in Browsern, die bei 'ended'
  // automatisch zum ersten Bild zurückspringen.
  try {
   if(Number.isFinite(video.duration)&&video.duration>.05)
    video.currentTime=Math.max(0,video.duration-.04);
  }catch(_){}
  clearTimeout(watchdog);
  holdTimer=setTimeout(go,2000);
 }
 function play(link){
  if(busy)return;
  warm(link);busy=true;target=link.href;
  overlay.hidden=false;
  video.muted=true;video.playsInline=true;video.autoplay=false;
  warm(link);video.style.visibility='hidden';video.controls=false;video.setAttribute('webkit-playsinline','');video.onplaying=()=>{if(busy)video.style.visibility='visible';};
  video.onended=finish;
  video.onerror=go; // Falls das Videopaket noch nicht hochgeladen ist
  video.onstalled=()=>{if(video.readyState===0)go();};
  skip.onclick=go;
  skip.focus({preventScroll:true});
  watchdog=setTimeout(go,18000); // Keine Endlossperre bei Videoproblemen
  // Beide Medien werden unmittelbar durch denselben Spiel-Klick gestartet.
  // Tonprobleme dürfen weder das Video noch den Spieleinstieg blockieren.
  try{sound.currentTime=0;const audioPlay=sound.play();if(audioPlay&&typeof audioPlay.catch==='function')audioPlay.catch(()=>{});}catch(_){}
  const p=video.play();
  if(p&&typeof p.catch==='function')p.catch(go);
 }
 // Beim Zurueckwischen liefert der Browser die Menue-Seite oft aus dem
 // Back-Forward-Cache. Der alte Videolayer darf nicht wieder erscheinen.
 function resetOnReturn(){
  clean();busy=false;target='';
  video.pause();video.removeAttribute('src');sound.removeAttribute('src');video.style.visibility='';overlay.hidden=true;
 }
 addEventListener('pagehide',resetOnReturn);
 addEventListener('pageshow',event=>{if(event.persisted)resetOnReturn();});
 links.forEach(a=>{
  for(const type of ['pointerenter','pointerdown','focus'])a.addEventListener(type,()=>warm(a),{passive:true});
  a.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();play(a);
  });
 });
})();
