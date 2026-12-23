'use strict';
let storage;try{storage=localStorage;}catch{storage={getItem(){throw Error();},setItem(){throw Error();}};}
const store=MemoryProfiles.createStore(storage),dialog=document.getElementById('login');
function choose(profile){CollectionSession.setOwner(profile);document.getElementById('greeting').textContent='Hallo '+profile.name+'!';document.getElementById('changeProfile').textContent='Kind wechseln';document.getElementById('storageNote').textContent=store.isPersistent()?'':'Dein Name bleibt hier nur für diese Sitzung erhalten.';if(dialog.open)dialog.close();CollectionCover.profileChosen(profile);if(!CollectionCover.visible()){document.querySelector('.game .play').focus();setTimeout(()=>{if(!dialog.open)CollectionSession.offerLegacy();},0);}}
function show(){const list=document.getElementById('profiles');list.replaceChildren();for(const profile of store.list()){const button=document.createElement('button');button.textContent=profile.name;button.onclick=()=>choose(store.select(profile.id));list.append(button);}document.getElementById('error').textContent='';const close=document.getElementById('closeLogin');close.hidden=!store.active()&&!CollectionCover.visible();close.textContent=CollectionCover.visible()?'Schließen':'Alle Spiele';if(!dialog.open)dialog.showModal();}
document.getElementById('newProfile').onsubmit=event=>{event.preventDefault();try{choose(store.create(document.getElementById('name').value));}catch(error){document.getElementById('error').textContent=error.message;}};
document.getElementById('changeProfile').onclick=show;document.getElementById('closeLogin').onclick=()=>{CollectionCover.cancelProfile();dialog.close();};dialog.addEventListener('cancel',event=>{if(!store.active()&&!CollectionCover.visible())event.preventDefault();else CollectionCover.cancelProfile();});
CollectionCover.init({active:()=>store.active(),openProfile:show,onMenu:()=>setTimeout(()=>{if(!dialog.open)CollectionSession.offerLegacy();},0)});
if(store.active())choose(store.active());if((!store.active()&&!CollectionCover.visible())||new URLSearchParams(location.search).has('kind'))show();
// Die App-Verwaltung gehoert in den Profil-Dialog und funktioniert auch ohne Profil.
const installButton=document.getElementById('install');
const updateButton=document.getElementById('update');
const updateStatus=document.getElementById('updateStatus');
const coverUpdate=document.getElementById('coverUpdate'),coverStatus=document.getElementById('coverUpdateStatus'),coverRecovery=document.getElementById('coverUpdateRecovery');
if(window.CollectionNative)coverUpdate.hidden=true;
let installPrompt=null,updating=false;
const status=text=>{updateStatus.textContent=text;};
let coverCheck=false;
function mirrorUpdateStatus(){
 if(!coverCheck)return;
 const text=updateStatus.textContent;
 coverStatus.hidden=false;coverStatus.textContent=text;
 coverRecovery.hidden=!/nicht möglich|antwortet nicht|unvollständig|konnte nicht geladen|unterbrochen/i.test(text);
}
new MutationObserver(mirrorUpdateStatus).observe(updateStatus,{childList:true,characterData:true,subtree:true});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
installButton.onclick=async()=>{
 coverCheck=false;
 if(installPrompt){
  try{await installPrompt.prompt();status('Beachte die Installationshinweise deines Gerätes.');}
  catch{status('Installation über das Browsermenü versuchen.');}
 }else{
  status(/iPhone|iPad/i.test(navigator.userAgent)?'iPhone/iPad: Öffne Safari, tippe auf Teilen und dann auf „Zum Home-Bildschirm“.':'Öffne das Browsermenü und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.');
 }
};
async function checkUpdate(fromCover){
 if(updating)return;
 coverCheck=fromCover;
 if(fromCover){coverStatus.hidden=false;coverRecovery.hidden=true;}
 status('Suche nach Updates …');
 if(!window.CollectionOffline){status('Offline-Dienst noch nicht bereit. Bitte kurz warten.');return;}
 updating=true;updateButton.disabled=coverUpdate.disabled=true;
 let timer;try{await Promise.race([CollectionOffline.checkForUpdate(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),15000);})]);}catch{status('Die Aktualisierung antwortet nicht. Öffne „Aktualisierung erneut starten“.');}finally{clearTimeout(timer);updating=false;updateButton.disabled=coverUpdate.disabled=false;}
}
updateButton.onclick=()=>checkUpdate(false);
coverUpdate.onclick=()=>checkUpdate(true);

// Management is reachable without mixing system actions into game choices.
let management=document.getElementById('appManagement');
if(!management){management=document.createElement('dialog');management.id='appManagement';management.setAttribute('aria-labelledby','managementTitle');const title=document.createElement('h2');title.id='managementTitle';title.textContent='App verwalten';management.append(title);const actions=document.querySelector('.profile-system-actions');if(actions){actions.querySelector('h3')?.remove();management.append(actions);}const close=document.createElement('button');close.type='button';close.textContent='Schließen';close.onclick=()=>management.close();management.append(close);document.body.append(management);}
let manageButton=document.getElementById('manageApp');if(!manageButton){manageButton=document.createElement('button');manageButton.id='manageApp';manageButton.type='button';manageButton.textContent='App verwalten';document.querySelector('header').append(manageButton);}manageButton.onclick=()=>openManagement();
const manageFromLogin=document.createElement('button');manageFromLogin.id='manageAppFromLogin';manageFromLogin.type='button';manageFromLogin.textContent='App verwalten';manageFromLogin.onclick=()=>openManagement();dialog.append(manageFromLogin);
const retryLink=document.createElement('a');retryLink.href='aktualisierung-retten.html';retryLink.textContent='Aktualisierung erneut starten';retryLink.id='updateRecovery';if(!window.CollectionNative)management.append(retryLink);

// Route clicks on the tile through its existing game link and intro controller.
for (const tile of document.querySelectorAll('.games .game')) {
 const link = tile.querySelector('a[href]');
 tile.addEventListener('click', event => {
  if (event.target.closest('a, button, input, select, textarea')) return;
  link.click();
 });
}

// Deletion is an adult action, separate from the child picker and the games.
const deletion=document.createElement('section');deletion.id='profileDeletion';deletion.className='profile-system-actions';
deletion.innerHTML='<h3>Kinderprofile verwalten</h3><label for="deleteProfileSelect">Profil auswählen</label><select id="deleteProfileSelect"></select><button type="button" id="deleteProfile">Kinderprofil löschen</button><p id="deleteProfileStatus" role="status" aria-live="polite"></p>';
management.insertBefore(deletion,Array.from(management.children).find(e=>e.tagName==='BUTTON')||null);
const deleteSelect=document.getElementById('deleteProfileSelect'),deleteButton=document.getElementById('deleteProfile'),deleteStatus=document.getElementById('deleteProfileStatus');
function refreshDeletion(){deleteSelect.replaceChildren(new Option('Bitte ein Profil auswählen',''));for(const p of store.list())deleteSelect.add(new Option(p.name,p.id));deleteButton.disabled=true;}
function openManagement(){refreshDeletion();deleteStatus.textContent='';management.showModal();}
deleteSelect.onchange=()=>{deleteButton.disabled=!deleteSelect.value;};
deleteButton.onclick=async()=>{
 const p=store.list().find(p=>p.id===deleteSelect.value);if(!p)return;
 if(!confirm('Nur für Erwachsene: Möchtest du ein Kinderprofil verwalten?'))return;
 if(!confirm('Profil „'+p.name+'“ und alle zugehörigen Spielstände und Fortschrittsbilder endgültig löschen? Bereits exportierte Sicherungen bleiben erhalten.'))return;
 deleteButton.disabled=true;
 try{
  const remove=()=>{CollectionSession.flush();window.MemoryBackup?.recover(storage);return store.remove(p.id);};
  const result=navigator.locks?await navigator.locks.request('memory-backup-import',remove):remove();
  if(result.activeDeleted){location.replace(new URL('index.html?menu=1&kind=1',location.href));return;}
  refreshDeletion();deleteStatus.textContent='Das Profil wurde gelöscht. Die anderen Profile bleiben erhalten.';
  if(dialog.open)show();
 }catch(error){refreshDeletion();deleteStatus.textContent='Die Löschung konnte nicht vollständig abgeschlossen werden. Bitte öffne die App erneut und prüfe die Profile.';}
};
