/* Portable backups. Replacement stages new progress before atomically switching the profile registry. */
(function(root,factory){const api=factory(root,root.MemoryProgress||(typeof require==='function'?require('./progress-store.js'):null));root.MemoryBackup=api;if(typeof module!=='undefined')module.exports=api;})(globalThis,function(root,Progress){
 'use strict';
 const PROFILE_KEY='fuehlmemory-profiles-v1',JOURNAL='memory-backup-pending-v1',FORMAT='memory-lesespiele-backup',MAX_BYTES=32*1024*1024;
 const games=['eigenschaften','wortmemory','synonymmemory','begleiter-memory'];
 const fail=message=>{throw Error(message||'Die Sicherungsdatei ist ungültig oder beschädigt.');};
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function checkTree(value,depth=0,budget={nodes:0}){
  if(depth>60||++budget.nodes>200000)fail('Die Sicherungsdatei ist zu umfangreich.');
  if(value===null||typeof value==='boolean'||typeof value==='string')return;
  if(typeof value==='number'){if(!Number.isFinite(value))fail();return;}
  if(typeof value!=='object')fail();
  for(const [key,item] of Object.entries(value)){if(['__proto__','prototype','constructor'].includes(key))fail();checkTree(item,depth+1,budget);}
 }
 function canonical(value){if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(object(value))return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';return JSON.stringify(value);}
 async function digest(value){const crypto=root.crypto||(typeof require==='function'?require('node:crypto').webcrypto:null);const bytes=new TextEncoder().encode(canonical(value));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');}
 function read(storage,key,fallback){const raw=storage.getItem(key);if(raw===null)return fallback;try{return JSON.parse(raw);}catch{fail('Gespeicherte Daten sind beschädigt. Die Sicherung wurde nicht verändert.');}}
 function registry(storage){const data=read(storage,PROFILE_KEY,{profiles:[],activeId:null});if(!object(data)||!Array.isArray(data.profiles)||data.profiles.length>1000)fail();const ids=new Set();for(const p of data.profiles){profile(p);if(ids.has(p.id))fail();ids.add(p.id);}if(data.activeId!==null&&!ids.has(data.activeId))fail();return data;}
 function profile(p){if(!object(p)||typeof p.id!=='string'||!p.id||p.id.length>200||typeof p.name!=='string'||!p.name.trim()||p.name.length>32||![1,2,3].includes(p.level)||![6,12,18].includes(p.count))fail();}
 function scores(value){return Array.isArray(value)&&value.length===2&&value.every(n=>Number.isSafeInteger(n)&&n>=0);}
 function names(value){return Array.isArray(value)&&value.length===2&&value.every(n=>typeof n==='string'&&n.length<=64);}
 function progress(value){
  if(!object(value))fail();
  if(value.rounds!==undefined){if(!object(value.rounds))fail();for(const [game,round] of Object.entries(value.rounds)){if(!games.includes(game))continue;if(!object(round)||round.version!==1||!object(round.state))fail();const s=round.state;
   if(game==='begleiter-memory'){
    const pictures=['maschine','orchester'];
    if(s.units!==undefined&&(!object(s.units)||Object.entries(s.units).some(([id,n])=>!pictures.includes(id)||!Number.isSafeInteger(n)||n<0)))fail();
    if(s.round?.misses!==undefined&&![0,1,2].includes(s.round.misses))fail();
    if(s.selectedCount!==undefined&&![4,6,8].includes(s.selectedCount))fail();
    if(s.picture!==undefined&&!pictures.includes(s.picture))fail();
    if(s.pictureCompletions!==undefined&&(!object(s.pictureCompletions)||Object.entries(s.pictureCompletions).some(([id,n])=>!pictures.includes(id)||!Number.isSafeInteger(n)||n<0)))fail();
    if(s.pastCompleted!==undefined&&(!object(s.pastCompleted)||Object.entries(s.pastCompleted).some(([id,ids])=>!pictures.includes(id)||!Array.isArray(ids)||ids.some(v=>typeof v!=='string')||new Set(ids).size!==ids.length)))fail();
    if(s.completed!==undefined&&(!object(s.completed)||Object.entries(s.completed).some(([key,ids])=>!pictures.includes(key)||!Array.isArray(ids)||ids.length>10||ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)))fail();
    const r=s.round;
    if(r!==undefined&&(!object(r)||typeof r.id!=='string'||!['articles','verbs','mixed'].includes(r.variant)||!['word','partner'].includes(r.direction)||![1,2].includes(r.mode)||!names(r.names)||!scores(r.points)||!Array.isArray(r.cards)||![4,6,8].includes(r.cards.length)||r.cards.some(c=>!object(c)||!['noun','verb'].includes(c.kind)||typeof c.word!=='string')))fail();
   }
   if(game==='eigenschaften'&&(!Array.isArray(s.field)||!s.field.length||!Array.isArray(s.found)||!names(s.names)||!scores(s.points)))fail();
   if(game==='wortmemory'&&(!Array.isArray(s.pairIds)||!s.pairIds.length||!Array.isArray(s.deck)||!Array.isArray(s.matched)||!names(s.playerNames)||!scores(s.playerScores)))fail();
   if(game==='wortmemory'){if(s.question!==null&&s.question!==undefined&&(!object(s.question)||typeof s.question.text!=='string'||!['a','b'].includes(s.question.answer)))fail();if(s.collectedPairIds!==undefined&&(!Array.isArray(s.collectedPairIds)||s.collectedPairIds.length!==2||!s.collectedPairIds.every(ids=>Array.isArray(ids)&&ids.every(id=>s.pairIds.includes(id)))))fail();}
   if(game==='synonymmemory'&&(!Array.isArray(s.deck)||!s.deck.length||!Array.isArray(s.found)||!names(s.names)||!scores(s.scores)||!Array.isArray(s.open)))fail();
  }}
 }
 function validate(document){
  checkTree(document);
  if(!object(document)||document.format!==FORMAT||document.version!==1)fail('Diese Datei ist keine unterstützte Memory-&-Lesen-Sicherung.');
  if(typeof document.createdAt!=='string'||!Number.isFinite(Date.parse(document.createdAt))||!Array.isArray(document.profiles)||document.profiles.length>1000)fail();
  const ids=new Set();for(const p of document.profiles){profile(p);if(ids.has(p.id))fail();ids.add(p.id);progress(p.progress);}
  if(document.activeProfileId!==null&&!ids.has(document.activeProfileId))fail();
  if(typeof document.checksum!=='string'||!/^[a-f0-9]{64}$/.test(document.checksum))fail();
 }
 function recover(storage){
  const pending=read(storage,JOURNAL,null);if(!pending)return;
  if(!object(pending)||!Array.isArray(pending.ids)||!pending.ids.every(id=>/^backup-import-[a-f0-9-]{36}$/.test(id)))fail('Eine unterbrochene Wiederherstellung konnte nicht geprüft werden.');
  const retired=pending.retired||[];if(!Array.isArray(retired)||!retired.every(id=>typeof id==='string'&&id.length>0&&id.length<=200))fail('Eine unterbrochene Wiederherstellung konnte nicht geprüft werden.');
  const visible=new Set(registry(storage).profiles.map(p=>p.id));
  for(const id of [...pending.ids,...retired])if(!visible.has(id))storage.removeItem(Progress.PREFIX+id);
  storage.removeItem(JOURNAL);
 }
 // Export and restore only the profile data owned by the four current games.
 function currentProgress(value){
  if(!object(value))fail();
  const result={};
  for(const key of ['propertyPuzzles','wordTrees','synonymSuccess','wonderClearing'])if(Object.hasOwn(value,key))result[key]=value[key];
  if(value.rounds!==undefined){if(!object(value.rounds))fail();result.rounds=Object.fromEntries(Object.entries(value.rounds).filter(([game])=>games.includes(game)));}
  return result;
 }
 function records(storage){
  const list=registry(storage);
  const profiles=list.profiles.map(p=>({...p,progress:currentProgress(read(storage,Progress.PREFIX+p.id,{}))}));
  return {profiles,activeProfileId:list.activeId};
 }
 async function create(storage,now=new Date()){
  recover(storage);const payload={format:FORMAT,version:1,createdAt:now.toISOString(),...records(storage)};
  payload.checksum=await digest(payload);validate(payload);const text=JSON.stringify(payload,null,2);if(new TextEncoder().encode(text).byteLength>MAX_BYTES)fail('Die Sicherung ist größer als 32 MB.');return text;
 }
 async function parse(text){
  if(typeof text!=='string'||text.length>MAX_BYTES||new TextEncoder().encode(text).byteLength>MAX_BYTES)fail('Die Sicherungsdatei darf höchstens 32 MB groß sein.');
  let document;try{document=JSON.parse(text);}catch{fail('Die Datei konnte nicht gelesen werden. Bitte eine JSON-Sicherungsdatei auswählen.');}
  validate(document);const {checksum,...payload}=document;if(await digest(payload)!==checksum)fail('Die Prüfsumme stimmt nicht. Die Datei ist beschädigt oder wurde verändert.');return document;
 }
 function cleanVisuals(value,sanitizeHTML){
  if(Array.isArray(value))return value.map(v=>cleanVisuals(v,sanitizeHTML));if(!object(value))return value;
  const result={};for(const [key,item] of Object.entries(value)){if(key==='html'){if(typeof sanitizeHTML!=='function')fail('Die Bildprüfung ist nicht verfügbar.');result[key]=sanitizeHTML(item);}else if(key==='frames'){if(typeof sanitizeHTML!=='function')fail('Die Bildprüfung ist nicht verfügbar.');result[key]=item.map(sanitizeHTML);}else result[key]=cleanVisuals(item,sanitizeHTML);}return result;
 }
 const nameKey=name=>name.normalize('NFC').trim().toLocaleLowerCase('de');
 function nameFor(name,used){let candidate=name,index=1;while(used.has(nameKey(candidate))){const suffix=index===1?' (Sicherung)':' (Sicherung '+index+')';candidate=name.slice(0,32-suffix.length)+suffix;index++;}used.add(nameKey(candidate));return candidate;}
 async function prepare(storage,document,options={}){
  recover(storage);validate(document);const {checksum,...payload}=document;if(await digest(payload)!==checksum)fail('Die Prüfsumme stimmt nicht.');
  const before=storage.getItem(PROFILE_KEY),current=registry(storage),known=new Set(),existingRaw=new Map();
  const existing={profiles:current.profiles.map(p=>{const raw=storage.getItem(Progress.PREFIX+p.id);existingRaw.set(p.id,raw);const data=raw===null?{}:JSON.parse(raw);if(typeof data.backupImport?.fingerprint==='string')known.add(data.backupImport.fingerprint);return {...p,progress:currentProgress(data)};})};
  for(const p of existing.profiles)known.add(await digest(p));
  const used=new Set(current.profiles.map(p=>nameKey(p.name))),replaceUsed=new Set(used),issued=new Set(),added=[],skipped=[],replaceAdded=[],replaceSkipped=[],conflicts=[];
  const incoming=document.profiles.map(p=>({...p,progress:currentProgress(p.progress)}));
  // An ambiguous name is safe to add, but never silently chooses which existing child to replace.
  const ambiguous=incoming.some(p=>existing.profiles.filter(q=>nameKey(q.name)===nameKey(p.name)).length>1||
   (existing.profiles.some(q=>nameKey(q.name)===nameKey(p.name))&&incoming.filter(q=>nameKey(q.name)===nameKey(p.name)).length>1));
  for(const p of incoming){
   const fingerprint=await digest(p),target=existing.profiles.find(q=>nameKey(q.name)===nameKey(p.name));
   const identical=target&&target.level===p.level&&target.count===p.count&&canonical(target.progress)===canonical(p.progress);
   const add=!known.has(fingerprint)&&!identical,replace=!ambiguous&&!!target&&!identical;
   if(!add)skipped.push(p.name);
   if(target&&!identical)conflicts.push(target.name);
   if(!replace&&!add){replaceSkipped.push(p.name);continue;}
   const id='backup-import-'+(options.makeId||(()=>root.crypto.randomUUID()))();
   if(!/^backup-import-[a-f0-9-]{36}$/.test(id)||issued.has(id)||storage.getItem(Progress.PREFIX+id)!==null||current.profiles.some(q=>q.id===id))fail();
   issued.add(id);known.add(fingerprint);
   const clean=cleanVisuals(p.progress,options.sanitizeHTML);progress(clean);clean.backupImport={fingerprint};
   const item=name=>({sourceId:p.id,sourceName:p.name,profile:{id,name,level:p.level,count:p.count},progress:clean});
   if(add)added.push(item(nameFor(p.name,used)));
   if(replace)replaceAdded.push({...item(target.name),replaceId:target.id,replaceBefore:existingRaw.get(target.id)});
   else if(add&&!target)replaceAdded.push(item(nameFor(p.name,replaceUsed)));
   else replaceSkipped.push(p.name);
  }
  const makePlan=(items,ignored)=>{
   const replacements=new Map(items.filter(p=>p.replaceId).map(p=>[p.replaceId,p.profile]));
   const activeId=replacements.get(current.activeId)?.id||current.activeId||items.find(p=>p.sourceId===document.activeProfileId)?.profile.id||items[0]?.profile.id||null;
   return {before,createdAt:document.createdAt,added:items,skipped:ignored,after:{profiles:[...current.profiles.map(p=>replacements.get(p.id)||p),...items.filter(p=>!p.replaceId).map(p=>p.profile)],activeId}};
  };
  if(storage.getItem(PROFILE_KEY)!==before)fail('Die Profile wurden inzwischen geändert. Bitte die Datei erneut auswählen.');
  const plan=makePlan(added,skipped);
  plan.conflicts=[...new Set(conflicts)];plan.replacement=ambiguous?null:makePlan(replaceAdded,replaceSkipped);
  return plan;
 }
 function apply(storage,plan){
  recover(storage);
  const checkUnchanged=()=>{
   if(storage.getItem(PROFILE_KEY)!==plan.before||plan.added.some(p=>p.replaceId&&storage.getItem(Progress.PREFIX+p.replaceId)!==p.replaceBefore))fail('Die Profile oder Spielstände wurden inzwischen geändert. Bitte die Datei erneut auswählen.');
  };
  checkUnchanged();
  const retired=plan.added.filter(p=>p.replaceId).map(p=>p.replaceId);
  if(!plan.added.length)return {added:0,replaced:0,skipped:plan.skipped.length};
  let committed=false;const ids=plan.added.map(p=>p.profile.id),written=[],journal=JSON.stringify({ids,retired});
  try{
   for(const id of ids)if(storage.getItem(Progress.PREFIX+id)!==null)fail();
   storage.setItem(JOURNAL,journal);
   for(const item of plan.added){storage.setItem(Progress.PREFIX+item.profile.id,JSON.stringify(item.progress));written.push(item.profile.id);}
   checkUnchanged();
   if(storage.getItem(JOURNAL)!==journal||plan.added.some(item=>storage.getItem(Progress.PREFIX+item.profile.id)!==JSON.stringify(item.progress)))fail('Die Wiederherstellung wurde in einem anderen Fenster unterbrochen.');
   storage.setItem(PROFILE_KEY,JSON.stringify(plan.after));committed=true;
  }catch(error){if(!committed){for(const id of written)try{storage.removeItem(Progress.PREFIX+id);}catch{}try{if(storage.getItem(JOURNAL)===journal)storage.removeItem(JOURNAL);}catch{};}throw Error('Die Wiederherstellung konnte nicht gespeichert werden. Vorhandene Profile und Bilder bleiben erhalten. Bitte die Datei erneut auswählen und freien Speicher prüfen.');}
  // The registry is now committed. If cleanup is interrupted, recover() removes only non-visible IDs.
  try{if(storage.getItem(JOURNAL)===journal)recover(storage);}catch{}
  return {added:ids.length-retired.length,replaced:retired.length,skipped:plan.skipped.length};
 }
 // Summary of the portable profile, not just the retired search-game gallery.
 function preview(progress){
  const n=v=>Number.isSafeInteger(v)&&v>0?v:0;
  const sum=values=>values.reduce((a,b)=>a+n(b),0);
  const rounds=progress.rounds||{},p=progress.propertyPuzzles||{},w=progress.wordTrees||{},b=rounds['begleiter-memory']?.state||{};
  const keys=(...objects)=>[...new Set(objects.flatMap(o=>Object.keys(o||{})))];
  const puzzles=keys(p.pieces,p.completions,p.cycleCompleted,p.layouts);
  const trees=['herbst','mond','rosa','zauber'];
  const puzzleDone=id=>n(p.completions?.[id]??Number(p.cycleCompleted?.[id]??(p.pieces?.[id]===6&&p.layouts?.[id]?.filter(x=>x.placed).length===6)));
  const treeDone=id=>n(w.completions?.[id]??Number(w.counts?.[id]===10));
  const parts=(id)=>Array.isArray(b.completed?.[id])?b.completed[id].length:0;
  const begDone=id=>n(b.pictureCompletions?.[id]??Number(parts(id)===10));
  const world=(label,v)=>label+': '+n(v?.count)+' von 10, Abschlüsse: '+n(v?.completions??Number(v?.count===10));
  const line=(label,game,detail,hasRound=!!rounds[game])=>label+': '+(hasRound?'Spielstand vorhanden':'kein laufender Spielstand')+' · '+detail;
  const puzzleImages=puzzles.filter(id=>n(p.pieces?.[id])||puzzleDone(id)).length;
  const treeImages=trees.filter(id=>n(w.counts?.[id])||treeDone(id)).length;
  const result=[
   line('Eigenschaften merken und finden','eigenschaften','Puzzlebilder: '+puzzleImages+', Teile: '+sum(puzzles.map(id=>p.pieces?.[id]))+', Abschlüsse: '+sum(puzzles.map(puzzleDone))),
   line('Ein Wort, zwei Bilder','wortmemory','Bäume: '+treeImages+', Belohnungsschritte: '+sum(trees.map(id=>w.counts?.[id]))+', Abschlüsse: '+sum(trees.map(treeDone))),
   line('Zwei Wörter, eine Sache','synonymmemory',world('Garten',progress.synonymSuccess?.garden)+'; '+world('Lichtung',progress.wonderClearing)),
   line('Wörter und ihre Begleiter','begleiter-memory',['maschine','orchester'].map((id,i)=>(i?'Tierorchester':'Maschine')+': '+parts(id)+' Belohnungsschritte, Abschlüsse: '+begDone(id)).join('; '),!!b.round&&b.round.phase!=='finish')
  ];
  return result;
 }
 return {FORMAT,MAX_BYTES,PROFILE_KEY,JOURNAL,create,parse,prepare,apply,recover,digest,preview};
});
