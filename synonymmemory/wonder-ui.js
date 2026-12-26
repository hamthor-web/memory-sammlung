/* Parent owns the saved progress; the approved animation page only displays it. */
(function(){
 'use strict';
 const section=document.getElementById('syn-clearing'),frame=document.getElementById('syn-wonder-frame');let close=()=>{},active=false;
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!=='syn-wonder-height')return;const height=e.data.height;if(Number.isFinite(height)&&height>0&&height<15000)frame.style.height=height+'px';});
 function stop(){
  // Same-origin child: stop its audio immediately rather than waiting for its
  // navigation/pagehide. This also catches a media promise that is still pending.
  try{frame.contentWindow?.SynonymWonderLifecycle?.close()}catch(_){}
  const wasActive=active;active=false;section.hidden=true;
  if(wasActive)frame.contentWindow.location.replace('about:blank');
 }
 document.getElementById('syn-wonder-close').onclick=()=>{if(!active)return;const done=close;close=()=>{};stop();done();};
 window.SynonymWonder={open(state,{fresh=false,ownerName='',onClose=()=>{}}={}){if(active)stop();close=onClose;active=true;section.hidden=false;document.getElementById('syn-wonder-owner').textContent='Lichtung von '+ownerName;frame.style.height='850px';frame.contentWindow.location.replace('wonder-clearing.html?count='+state.count+(fresh?'&new=1':''));document.getElementById('syn-wonder-close').focus({preventScroll:true});scrollTo(0,0);},stop};
})();
