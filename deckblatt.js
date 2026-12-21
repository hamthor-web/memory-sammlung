/* Real app cover: the existing menu/profile/backup stores remain the only data owners. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const cover=$('landing'),menu=$('game-menu'),why=$('eltern-informationen'),video=$('intro-video'),still=$('intro-still'),music=$('intro-music'),choices=$('choices'),tone=$('intro-ton');
 const inMenu=()=>new URLSearchParams(location.search).has('menu');
 let visible=false,wantsSound=true,played=false,playing=false,run=0,audioRun=0,watchdog=0,resumeAudio=false,pending=false,hooks;
 const status=text=>$('intro-status').textContent=text;
 function renderTone(){const audible=!music.paused&&!music.ended;tone.textContent=audible?'Ton aus':'Ton an';tone.setAttribute('aria-pressed',String(audible));}
 function stopMusic(reset=true){audioRun++;music.pause();if(reset)try{music.currentTime=0;}catch{}renderTone();}
 async function startMusic(){
  if(!visible||!wantsSound||document.hidden||!music.paused)return;
  const token=++audioRun;
  try{await music.play();if(token===audioRun){renderTone();if($('intro-status').textContent==='Für den Koshi-Klang tippe auf „Ton an“.')status('');}}
  catch{if(token===audioRun&&visible&&wantsSound){renderTone();status('Für den Koshi-Klang tippe auf „Ton an“.');}}
 }
 function finishIntro(final=true){
  run++;playing=false;clearTimeout(watchdog);video.pause();video.hidden=true;still.hidden=false;still.src=final?'assets/intro/deckblatt-ende.webp':'assets/intro/deckblatt-start.webp';choices.hidden=false;renderTone();
 }
 async function startIntro(){
  if(!visible)return;played=true;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){finishIntro();return;}
  const token=++run;clearTimeout(watchdog);playing=true;choices.hidden=true;still.hidden=true;video.hidden=false;video.muted=true;
  const fallback=()=>{if(token===run&&playing){finishIntro(false);status('Das Intro konnte nicht abgespielt werden. Du kannst trotzdem spielen.');}};
  watchdog=setTimeout(fallback,12000);
  try{video.currentTime=0;await video.play();}catch{fallback();}
 }
 for(const event of ['play','pause','ended','error'])music.addEventListener(event,renderTone);
 video.addEventListener('ended',()=>{if(playing)finishIntro();});
 video.addEventListener('error',()=>{if(playing){finishIntro(false);status('Das Intro konnte nicht abgespielt werden. Du kannst trotzdem spielen.');}});
 tone.onclick=()=>{if(!music.paused){wantsSound=false;stopMusic(false);status('');}else{wantsSound=true;startMusic();}};
 $('intro-repeat').onclick=()=>{if(wantsSound)startMusic();startIntro();};
 function toggleWhy(open,focus=true){why.hidden=!open;$('eltern-button').setAttribute('aria-expanded',String(open));if(focus){if(open){why.querySelector('h2').focus({preventScroll:true});why.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}else $('eltern-button').focus();}}
 $('eltern-button').onclick=()=>toggleWhy(why.hidden);
 $('close-why').onclick=()=>toggleWhy(false);
 function activate(showCover,focus=false){
  visible=showCover;cover.hidden=!visible;menu.hidden=visible;document.body.classList.toggle('cover-visible',visible);toggleWhy(false,false);
  if(!visible){stopMusic();if(playing)finishIntro();status('');if(focus){document.querySelector('.game .play').focus();hooks.onMenu();}}
  else if(focus){$('play').focus();if(wantsSound)startMusic();}
  if(focus)scrollTo(0,0);
 }
 function navigate(showCover){
  const url=new URL(location.href);url.searchParams.delete('kind');if(showCover)url.searchParams.delete('menu');else url.searchParams.set('menu','1');
  history.pushState({memoryCover:showCover},'',url);activate(showCover,true);
 }
 function requestMenu(){if(!hooks.active()){pending=true;hooks.openProfile();return;}navigate(false);}
 $('play').onclick=requestMenu;
 $('back-cover').onclick=()=>navigate(true);
 $('coverProfile').onclick=()=>{pending=false;hooks.openProfile();};
 addEventListener('popstate',()=>{const showCover=!inMenu();if(showCover!==visible){activate(showCover,true);if(!showCover&&!hooks.active())hooks.openProfile();}});
 addEventListener('pagehide',()=>{resumeAudio=false;stopMusic();if(playing)finishIntro();});
 addEventListener('pageshow',event=>{if(event.persisted&&visible&&wantsSound)startMusic();});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resumeAudio=visible&&wantsSound&&!music.paused;stopMusic(false);if(playing)finishIntro();}
  else if(resumeAudio){resumeAudio=false;if(visible&&wantsSound)startMusic();}
 });
 window.CollectionCover={
  init(options){hooks=options;activate(!inMenu()&&!new URLSearchParams(location.search).has('kind'));},
  visible:()=>visible,
  cancelProfile(){pending=false;},
  profileChosen(profile){$('coverProfile').textContent='Profil: '+profile.name;if(!visible)return;if(pending){pending=false;navigate(false);return;}if(wantsSound)startMusic();if(!played)startIntro();},
  onMenu:()=>!visible
 };
})();
