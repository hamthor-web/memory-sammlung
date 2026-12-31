/* Local files only. No upload or automatic sharing. Replacement requires explicit confirmation. */
(function(){
 'use strict';
 const Backup=window.MemoryBackup,host=document.getElementById('appManagement');if(!Backup||!host)return;
 const root=new URL('./',document.currentScript.src);
 const section=document.createElement('section');section.id='backupManagement';section.setAttribute('aria-labelledby','backupTitle');
 section.innerHTML='<h3 id="backupTitle">Sicherung &amp; Wiederherstellung</h3><p>Für Erwachsene: Sichere alle Kinderprofile, laufenden Runden und Fortschrittsbilder in einer Datei.</p><button type="button" id="exportBackup">Sicherung speichern</button><button type="button" id="chooseBackup" aria-describedby="backupFileName">Sicherung auswählen</button><input type="file" id="importBackup" accept=".json,application/json" hidden><p id="backupFileName"></p><p class="backup-note">Die Datei ist unverschlüsselt und enthält Namen und Bilder. Bewahre sie privat auf. Es wird nichts automatisch hochgeladen.</p><p id="backupStatus" role="status" aria-live="polite"></p><a id="backupDownloadLink" hidden>Datei erneut zum Speichern öffnen</a><section id="backupPreview" hidden aria-labelledby="backupPreviewTitle"><h4 id="backupPreviewTitle">Diese Sicherung enthält</h4><p id="backupDate"></p><ul id="backupProfiles"></ul><p id="backupSkipped"></p><p id="backupCleanNotice" hidden></p><p id="backupChoices"></p><button type="button" id="mergeBackup" hidden>Spielfortschritte zusammenführen (empfohlen)</button><section id="mergedPreview" hidden><h4>Ergebnis beim Zusammenführen</h4><ul id="mergedProfiles"></ul></section><button type="button" id="replaceBackup" hidden>Vorhandenes Profil ersetzen</button><button type="button" id="restoreBackup">Als zusätzliches Profil übernehmen</button><button type="button" id="cancelBackup">Abbrechen</button></section><section id="backupResult" hidden><p id="backupResultText"></p><button type="button" id="finishBackup">Zu den Spielen</button></section>';
 const closeButton=Array.from(host.children).find(e=>e.tagName==='BUTTON');host.insertBefore(section,closeButton||null);
 const $=id=>document.getElementById(id),status=$('backupStatus'),input=$('importBackup');let plan=null,generation=0,busy=false,restored=false,removedParts=0,downloadURL=null;
 const withImportLock=action=>navigator.locks?navigator.locks.request('memory-backup-import',action):Promise.resolve().then(action);
 function tell(message,error=false){status.textContent=message;status.setAttribute('role',error?'alert':'status');if(error&&host.open)status.scrollIntoView({block:'nearest',inline:'nearest'});}
 function reset(clearFile=true){generation++;$('backupDownloadLink').hidden=true;if(downloadURL){const old=downloadURL;setTimeout(()=>URL.revokeObjectURL(old),60000);downloadURL=null;}plan=null;removedParts=0;$('backupCleanNotice').hidden=true;$('backupPreview').hidden=true;$('backupProfiles').replaceChildren();$('mergedProfiles').replaceChildren();$('mergedPreview').hidden=true;if(clearFile){input.value='';$('backupFileName').textContent='';}}
 function lock(on){busy=on;$('exportBackup').disabled=on;input.disabled=on;$('chooseBackup').disabled=on;$('restoreBackup').disabled=on;$('replaceBackup').disabled=on;$('mergeBackup').disabled=on;$('cancelBackup').disabled=on;if(closeButton)closeButton.disabled=on;}
 function resource(value){
  const text=String(value).trim();if(/^#[\w:.-]+$/.test(text))return text;
  if(/^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(text))return text;
  let url;try{url=new URL(text,root);}catch{throw Error('Die Datei enthält eine nicht unterstützte Bildadresse.');}
  if(!['http:','https:'].includes(url.protocol))throw Error('Die Datei enthält eine nicht unterstützte Bildadresse.');
  const match=url.pathname.match(/(?:^|\/)assets\/([a-zA-Z0-9_./-]+\.(?:png|webp|jpe?g|gif|svg))$/);
  if(!match||match[1].includes('..'))throw Error('Die Datei enthält eine nicht unterstützte Bildadresse.');
  const local='assets/'+match[1];
  return CollectionSession.resolveAsset(new URL(local,root).href);
 }
 function safeHTML(html){
  if(!window.DOMPurify?.isSupported)throw Error('Die Bildprüfung ist nicht verfügbar. Bitte die App aktualisieren.');
  // Normalize before parsing, so legacy absolute addresses never contact another server.
  const prepared=String(html).replace(/(\b(?:src|href|poster|xlink:href)\s*=\s*)(?:(["'])(.*?)\2|([^\s>]+))/gi,(_,prefix,quote,value,plain)=>prefix+'"'+resource(value??plain).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"').replace(/url\(\s*(['"]?)([^'"\)]+)\1\s*\)/gi,(_,quote,value)=>'url('+resource(value)+')');
  const fragment=DOMPurify.sanitize(prepared,{RETURN_DOM_FRAGMENT:true,USE_PROFILES:{html:true,svg:true,svgFilters:true},FORBID_TAGS:['style','a','form','input','button','video','audio','iframe','object','embed','use','foreignObject','animate','animateMotion','animateTransform','set'],FORBID_ATTR:['srcset','formaction','action','target','name']});
  removedParts+=DOMPurify.removed.length;
  const ids=new Map(),prefix='backup-art-'+crypto.randomUUID()+'-';for(const node of fragment.querySelectorAll('[id]')){const old=node.id,next=prefix+ids.size;ids.set(old,next);node.id=next;}
  const localResource=value=>value.startsWith('#')&&ids.has(value.slice(1))?'#'+ids.get(value.slice(1)):resource(value);
  for(const node of fragment.querySelectorAll('*')){
   for(const attr of Array.from(node.attributes)){
    if(/^(?:src|href|poster|xlink:href)$/i.test(attr.name))node.setAttribute(attr.name,localResource(attr.value));
    else if(/url\(/i.test(attr.value))node.setAttribute(attr.name,attr.value.replace(/url\(\s*(['"]?)([^'"\)]+)\1\s*\)/gi,(_,q,value)=>'url('+localResource(value)+')'));
   }
   if(node.hasAttribute('style')){
    for(const property of Array.from(node.style)){const value=node.style.getPropertyValue(property).replace(/url\([^)]*\)/gi,'url(local)');if(/[\\]|@import|expression\s*\(|image-set\s*\(|behavior\s*:|-moz-binding|https?:|\/\//i.test(value))node.style.removeProperty(property);}
    if(['fixed','sticky'].includes(node.style.position))node.style.removeProperty('position');
   }
  }
  const container=document.createElement('div');container.append(fragment);return container.innerHTML;
 }
 async function download(){
  if(busy||restored)return;reset();lock(true);tell('Die Sicherung wird vorbereitet …');
  try{CollectionSession.flush();const text=await withImportLock(()=>Backup.create(localStorage)),document=await Backup.parse(text);if(!document.profiles.length)throw Error('Es sind noch keine Profile oder Bilder zum Sichern vorhanden.');
   const filename='Memory-Lesen-Sicherung-'+new Date().toLocaleDateString('sv-SE')+'.json';
   if(window.CollectionNative){const result=await CollectionNative.saveBackup(text,filename);tell(result.cancelled?'Speichern abgebrochen. Deine Spieldaten bleiben erhalten.':'Die Sicherungsdatei wurde am gewählten Speicherort gespeichert.');}
   else{const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),link=$('backupDownloadLink');downloadURL=url;link.href=url;link.hidden=false;link.download=filename;link.click();tell('Die Sicherungsdatei wurde zum Speichern geöffnet. Prüfe bitte im Download-Ordner oder im Speicherdialog deines Geräts, ob sie gespeichert wurde.');}
  }catch(error){tell(error.message||'Die Sicherung konnte nicht erstellt werden.',true);}finally{lock(false);}
 }
 $('exportBackup').onclick=()=>{if(window.confirm('Nur für Erwachsene: Ich bin erwachsen und möchte eine unverschlüsselte Sicherungsdatei speichern.'))download();};
 async function inspect(text,name,size){
  if(busy||restored)return;reset(false);$('backupFileName').textContent=name;const run=generation;lock(true);tell('Die Sicherung wird geprüft …');
  try{if(size>Backup.MAX_BYTES)throw Error('Die Sicherungsdatei darf höchstens 32 MB groß sein.');const document=await Backup.parse(text);CollectionSession.flush();const next=await withImportLock(()=>Backup.prepare(localStorage,document,{sanitizeHTML:safeHTML}));if(run!==generation)return;plan=next;
   $('backupDate').textContent='Gesichert am '+new Date(next.createdAt).toLocaleString('de-DE');
   for(const item of next.added){const node=window.document.createElement('li'),name=window.document.createElement('strong'),details=window.document.createElement('ul');
    name.textContent=item.sourceName===item.profile.name?item.profile.name:item.sourceName+' → '+item.profile.name+' (bei zusätzlicher Übernahme)';
    for(const detail of Backup.preview(item.progress)){const row=window.document.createElement('li');row.textContent=detail;details.append(row);}
    node.append(name,details);$('backupProfiles').append(node);
   }
   const shown=new Set(next.added.map(p=>p.sourceId));
   for(const item of next.replacement?.added||[]){if(shown.has(item.sourceId))continue;const node=window.document.createElement('li'),name=window.document.createElement('strong'),details=window.document.createElement('ul');name.textContent=item.sourceName+' – kann ersetzt werden';for(const detail of Backup.preview(item.progress)){const row=window.document.createElement('li');row.textContent=detail;details.append(row);}node.append(name,details);$('backupProfiles').append(node);}
   for(const name of next.skipped){if(next.replacement?.added.some(p=>p.sourceName===name))continue;const node=window.document.createElement('li');node.textContent=name+' – bereits vorhanden';$('backupProfiles').append(node);}
   $('backupSkipped').textContent=next.skipped.length?next.skipped.length+(next.skipped.length===1?' bereits vorhandenes oder bereits wiederhergestelltes Profil wird ausgelassen.':' bereits vorhandene oder bereits wiederhergestellte Profile werden ausgelassen.'):'';
   $('backupCleanNotice').hidden=!removedParts;$('backupCleanNotice').textContent='Nicht unterstützte Bestandteile älterer Bildinhalte wurden entfernt. Prüfe die Bilder nach der Wiederherstellung. Die Original-Sicherungsdatei bleibt unverändert.';
   const replacements=next.replacement?.added.filter(p=>p.replaceId)||[],canReplace=!!replacements.length;
   const merges=next.merging?.added.filter(p=>p.replaceId)||[],canMerge=!!merges.length;
   $('mergeBackup').hidden=!canMerge;
   $('mergedPreview').hidden=!canMerge;
   for(const item of merges){const node=window.document.createElement('li'),name=window.document.createElement('strong'),details=window.document.createElement('ul');name.textContent=item.profile.name;for(const detail of Backup.preview(item.progress)){const row=window.document.createElement('li');row.textContent=detail;details.append(row);}node.append(name,details);$('mergedProfiles').append(node);}
   $('replaceBackup').hidden=!canReplace;$('replaceBackup').textContent=replacements.length===1?'Vorhandenes Profil ersetzen':'Vorhandene Profile ersetzen';
   $('restoreBackup').hidden=!next.added.length;$('restoreBackup').textContent=next.conflicts.length?(next.added.length===1?'Als zusätzliches Profil übernehmen':'Als zusätzliche Profile übernehmen'):'Profile übernehmen';
   $('backupChoices').textContent=canReplace?'Gleiche Namen vorhanden: '+replacements.map(p=>p.profile.name).join(', ')+'. Beim Ersetzen gehen sämtliche bisherigen Spielstände und Belohnungsbilder dieser Profile verloren. Andere Profile bleiben erhalten. Neue Namen werden hinzugefügt.':next.conflicts.length?'Vorhandene Profile bleiben erhalten. Zusätzliche Profile mit gleichem Namen erhalten den Zusatz „Sicherung“.':'Vorhandene Profile und Bilder bleiben erhalten.';
   if(canMerge)$('backupChoices').textContent='Gleiche Namen vorhanden. Beim Zusammenführen bleiben die laufenden Runden dieses Geräts bestehen; fehlende Runden und zusätzliche Belohnungen werden ergänzt. Bei nicht eindeutig unterscheidbaren Wiederholungen zählt der höhere Stand. Beim Ersetzen gehen sämtliche bisherigen Spielstände und Belohnungsbilder dieser Profile verloren.';
   else if(canReplace)$('backupChoices').textContent+=' Beim Zusammenführen gibt es keine eindeutig ergänzbaren Fortschritte oder die Zuordnung ist nicht sicher.';
   if(canReplace){$('backupSkipped').textContent=next.skipped.length?'Bereits übernommene Profile werden beim zusätzlichen Import ausgelassen. Beim Ersetzen wird der gesicherte Stand wiederhergestellt.':'';}
   $('backupPreview').hidden=false;$('backupPreviewTitle').tabIndex=-1;$('backupPreviewTitle').focus();tell(next.added.length||canReplace?'Die Datei ist geprüft. Wähle, wie du die Spielstände übernehmen möchtest.':'Diese Sicherung ist bereits vorhanden. Es wurde nichts verändert.');
  }catch(error){tell(error.message||'Die Datei konnte nicht geprüft werden.',true);input.value='';}finally{lock(false);}

 }
 $('chooseBackup').onclick=async()=>{
  if(!window.confirm('Nur für Erwachsene: Ich bin erwachsen und möchte eine Sicherungsdatei auswählen.'))return;
  if(!window.CollectionNative){input.click();return;}
  if(busy||restored)return;reset();lock(true);tell('Bitte eine Sicherungsdatei auswählen …');
  let selected;
  try{selected=await CollectionNative.openBackup();}catch(error){tell(error.message||'Die Datei konnte nicht geöffnet werden.',true);return;}finally{lock(false);}
  if(selected.cancelled){tell('Dateiauswahl abgebrochen. Es wurde nichts verändert.');return;}
  await inspect(selected.text,selected.name,new TextEncoder().encode(selected.text).byteLength);
 };
 input.onchange=async()=>{
  if(busy||restored)return;const file=input.files[0];if(!file)return;
  if(file.size>Backup.MAX_BYTES){reset();tell('Die Sicherungsdatei darf höchstens 32 MB groß sein.',true);return;}
  try{await inspect(await file.text(),file.name,file.size);}catch(error){tell('Die Datei konnte nicht gelesen werden.',true);}
 };
 $('cancelBackup').onclick=()=>{reset();tell('Wiederherstellung abgebrochen. Es wurde nichts verändert.');};
 async function restore(mode){
  const replace=mode==='replace',merge=mode==='merge';
  if(busy||!plan||restored)return;
  const chosen=merge?plan.merging:replace?plan.replacement:plan;if(!chosen?.added.length)return;
  const names=chosen.added.filter(p=>p.replaceId).map(p=>p.profile.name);
  const warning=merge?'Nur für Erwachsene: Möchtest du die Fortschritte von '+names.join(', ')+' zusammenführen? Die laufenden Runden auf diesem Gerät bleiben bei Konflikten erhalten. Eindeutige zusätzliche Erfolge werden ergänzt.':replace?'Nur für Erwachsene: Möchtest du die bisherigen Spielstände und Belohnungsbilder von '+names.join(', ')+' endgültig durch die Sicherung ersetzen? Die bisherigen Daten dieser Profile gehen verloren.':'Nur für Erwachsene: Ich bin erwachsen und möchte die gesicherten Profile zusätzlich übernehmen. Vorhandene Spielstände bleiben erhalten.';
  if(!window.confirm(warning))return;lock(true);tell('Die Spielstände werden übernommen …');
  try{const apply=()=>Backup.apply(localStorage,chosen),result=await withImportLock(apply);restored=true;$('backupPreview').hidden=true;$('backupResult').hidden=false;
   const messages=[];if(result.replaced)messages.push(result.replaced+(merge?(result.replaced===1?' Profil wurde zusammengeführt.':' Profile wurden zusammengeführt.'):(result.replaced===1?' Profil wurde ersetzt.':' Profile wurden ersetzt.')));if(result.added)messages.push(result.added+(result.added===1?' Profil wurde hinzugefügt.':' Profile wurden hinzugefügt.'));messages.push(result.replaced?'Alle anderen Profile sind erhalten geblieben.':'Vorhandene Daten sind erhalten geblieben.');$('backupResultText').textContent=messages.join(' ');tell('Wiederherstellung erfolgreich. Öffne jetzt die Spielauswahl.');$('finishBackup').focus();
  }catch(error){reset();tell(error.message||'Die Wiederherstellung konnte nicht abgeschlossen werden.',true);}finally{lock(false);if(restored){$('exportBackup').disabled=true;input.disabled=true;$('chooseBackup').disabled=true;}}
 }
 $('restoreBackup').onclick=()=>restore('add');
 $('replaceBackup').onclick=()=>restore('replace');
 $('mergeBackup').onclick=()=>restore('merge');
 $('finishBackup').onclick=()=>location.replace(new URL('index.html?menu=1',root).href);
 host.addEventListener('cancel',event=>{if(busy){event.preventDefault();event.stopImmediatePropagation();}});
 host.addEventListener('close',()=>{if(restored)location.replace(new URL('index.html?menu=1',root).href);else if(!busy){reset();tell('');}});
 withImportLock(()=>Backup.recover(localStorage)).catch(()=>tell('Eine unterbrochene Wiederherstellung konnte noch nicht bereinigt werden. Bitte freien Speicher und den Zugriff auf lokale Daten prüfen.',true));
})();
