/* Shared legal/contact links; opening this dialog never sends a message. */
(function(){
 'use strict';
 function start(){
  const nav=document.getElementById('collectionGameNav'),header=document.querySelector('main > header');
  if(!nav&&!header)return;
  const panel=document.createElement('dialog');panel.id='appInfo';panel.setAttribute('aria-labelledby','appInfoTitle');
  panel.innerHTML='<h2 id="appInfoTitle">Informationen &amp; Kontakt</h2><p>Lesen mit Memories · Heike Amthor</p><nav class="app-info-links" aria-label="Informationen zur App"><a href="https://lesespiele.heike-amthor.de/impressum" target="_blank" rel="noopener noreferrer">Impressum <span>(Website)</span></a><a href="https://lesespiele.heike-amthor.de/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutz <span>(Website)</span></a><a href="https://lesespiele.heike-amthor.de/" target="_blank" rel="noopener noreferrer">Website der Entwicklerin</a><a href="mailto:lesespiele.heike.amthor@gmx.de">Nachricht an die Entwicklerin</a></nav><p class="app-info-email">lesespiele.heike.amthor@gmx.de</p><p class="app-info-note">Die Website-Links benötigen Internet und öffnen eine neue Seite. Für eine Nachricht öffnet sich deine E-Mail-App. Eine Nachricht wird erst verschickt, wenn du sie dort selbst sendest.</p><button type="button" id="appInfoClose">Schließen</button>';
  const cover=document.getElementById('landing');
  if(cover){
   panel.querySelector('h2').textContent='Informationen für Erwachsene';
   const details=document.createElement('div');details.innerHTML='<details><summary>Die vier Spiele</summary><p>Mit den vier Memory-Spielen können Kinder Wörter lesen und verstehen, Bilder zuordnen und Zusammenhänge entdecken. Es geht um Freude am Lesen und Spielen, nicht um Schnelligkeit.</p><ul><li><b>Eigenschaften merken und finden:</b> Wörter mit Bildeigenschaften verbinden.</li><li><b>Ein Wort, zwei Bilder:</b> verschiedene Bedeutungen desselben Wortes entdecken.</li><li><b>Zwei Wörter, eine Sache:</b> Wörter mit gleicher Bedeutung finden.</li><li><b>Wörter und ihre Begleiter:</b> passende Artikel und Personalpronomen zuordnen.</li></ul></details><details><summary>Profile und Spielstände</summary><p>Jedes Kind hat ein eigenes lokales Profil. Laufende Runden und Fortschrittsbilder werden getrennt gespeichert. Es ist kein Benutzerkonto nötig. Verwende gern einen Spitznamen.</p><p>Unter „App verwalten“ kannst du die Profile und Spielstände sichern und wiederherstellen. Eine Sicherungsdatei enthält Namen und Bilder; bewahre sie privat auf. Es wird nichts automatisch hochgeladen.</p></details><details><summary>Offline spielen</summary><p>Die Memory-App funktioniert ohne Internet, sobald das vollständige Offline-Paket bereitsteht. In der installierten Android-App sind die Spiele auf dem Gerät gespeichert. Für Website-Links ist Internet nötig.</p><p>Installation, Aktualisierung und Sicherung findest du unter „App verwalten“.</p></details><h3>Datenschutz und rechtliche Informationen</h3>';
   panel.querySelector('nav').before(details);
   const more=document.createElement('div');more.innerHTML='<h3>Weitere Informationen und Spiele</h3><nav class="app-info-links" aria-label="Weitere Angebote der Entwicklerin"><a href="https://play.google.com/store/apps/developer?id=Heike+Amthor" target="_blank" rel="noopener noreferrer">Google-Play-Entwicklerprofil – Heike Amthor</a></nav><details><summary>Schriftlizenz</summary><p><a href="assets/intro/andika-lizenz.html" target="_blank" rel="noopener">Andika – SIL Open Font License</a></p></details>';
   const website=panel.querySelector('a[href="https://lesespiele.heike-amthor.de/"]');more.querySelector('nav').prepend(website);
   const legal=panel.querySelector('nav');legal.prepend(legal.querySelector('a[href$="/datenschutz"]'));
   panel.querySelector('.app-info-email').before(more);
  }
  document.body.append(panel);
  const menu=!nav;
  function open(){if(panel.open)return;if(menu)history.pushState({...history.state,collectionInfo:true},'');panel.showModal();}
  function close(){if(menu&&history.state?.collectionInfo)history.back();else panel.close();}
  panel.querySelector('#appInfoClose').onclick=close;
  if(menu){addEventListener('popstate',()=>{if(history.state?.collectionInfo){if(!panel.open)panel.showModal();}else if(panel.open)panel.close();});panel.addEventListener('cancel',event=>{if(history.state?.collectionInfo){event.preventDefault();close();}});}
  const button=document.createElement('button');button.type='button';button.id='appInfoButton';button.className='app-info-button';button.setAttribute('aria-label','Informationen, Impressum und Kontakt');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',panel.id);button.title='Informationen & Kontakt';button.innerHTML='<span aria-hidden="true">i</span>';button.onclick=open;
  (nav||header).append(button);if(!nav&&header)header.classList.add('has-app-info');
  if(cover){const coverButton=document.getElementById("coverInfo");coverButton.setAttribute("aria-haspopup","dialog");coverButton.setAttribute("aria-controls",panel.id);coverButton.onclick=open;}
  if(menu&&history.state?.collectionInfo)panel.showModal();
  const login=document.getElementById('login');if(login){const fromLogin=document.createElement('button');fromLogin.type='button';fromLogin.id='appInfoFromLogin';fromLogin.textContent=cover?'Informationen & Datenschutz':'Informationen & Kontakt';fromLogin.onclick=open;if(cover)login.querySelector('.profiles').before(fromLogin);else login.append(fromLogin);}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
