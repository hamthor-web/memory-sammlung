(function(root){
 const KEY='fuehlmemory-profiles-v1',PENDING='memory-profile-delete-pending-v1',ASSIGNMENT='memory-legacy-rewards-owner-v1',LEGACY='verrueckt-gesucht-rewards-v1';
 function registered(storage,id){try{const raw=storage.getItem(KEY);return raw===null||JSON.parse(raw).profiles.some(p=>p.id===id);}catch{return false;}}
 function recoverDeletion(storage){const id=storage.getItem(PENDING);if(!id)return;const registry=JSON.parse(storage.getItem(KEY)||'null');if(!registry||!Array.isArray(registry.profiles))throw Error('Profilverwaltung nicht verfügbar.');if(!registry.profiles.some(p=>p.id===id)){storage.removeItem('memory-progress-v1:'+id);if(JSON.parse(storage.getItem(ASSIGNMENT)||'null')?.ownerId===id){storage.removeItem(LEGACY);storage.removeItem(ASSIGNMENT);}}storage.removeItem(PENDING);}
 function createStore(storage,makeId=()=>globalThis.crypto.randomUUID()){
  let persistent=true,observedRaw,state={profiles:[],activeId:null};
  // A second window may have restored profiles since this store was created.
  // Refresh only changed storage: failed writes must retain the in-memory profile.
  function refresh(){try{
   const raw=storage.getItem(KEY);if(raw===observedRaw)return;
   const parsed=JSON.parse(raw||'null'),next={profiles:[],activeId:null};
   if(parsed&&Array.isArray(parsed.profiles)){const ids=new Set();next.profiles=parsed.profiles.filter(p=>p&&typeof p.id==='string'&&p.id&&typeof p.name==='string'&&p.name.trim()&&!ids.has(p.id)&&ids.add(p.id)).map(p=>({id:p.id,name:p.name.trim().slice(0,32),level:[1,2,3].includes(p.level)?p.level:1,count:[6,12,18].includes(p.count)?p.count:6}));next.activeId=next.profiles.some(p=>p.id===parsed.activeId)?parsed.activeId:null;}
   state=next;observedRaw=raw;
  }catch{persistent=false;}}
  try{if(typeof storage.removeItem==='function')recoverDeletion(storage);}catch{persistent=false;}
  refresh();
  function save(){try{const raw=JSON.stringify(state);storage.setItem(KEY,raw);observedRaw=raw;persistent=true;}catch{persistent=false;}}
  function remove(id){
   if(!persistent)throw Error('Der lokale Speicher ist nicht verfügbar.');
   recoverDeletion(storage);refresh();const raw=storage.getItem(KEY),registry=JSON.parse(raw||'null');
   if(!registry||!Array.isArray(registry.profiles)||!registry.profiles.some(p=>p.id===id))throw Error('Dieses Profil ist nicht mehr vorhanden.');
   const next={...registry,profiles:registry.profiles.filter(p=>p.id!==id),activeId:registry.activeId===id?null:registry.activeId};
   storage.setItem(PENDING,id);storage.setItem(KEY,JSON.stringify(next));refresh();recoverDeletion(storage);return {activeDeleted:registry.activeId===id};
  }
  function list(){refresh();return state.profiles.map(p=>({...p}));}
  function active(){return list().find(p=>p.id===state.activeId)||null;}
  function select(id){refresh();if(!state.profiles.some(p=>p.id===id))throw Error('Dieses Profil ist nicht mehr vorhanden.');state.activeId=id;save();return active();}
  function create(value){refresh();const name=String(value||'').normalize('NFC').trim().slice(0,32);if(!name)throw Error('Bitte einen Namen eingeben.');if(state.profiles.some(p=>p.name.normalize('NFC').toLocaleLowerCase('de')===name.toLocaleLowerCase('de')))throw Error('Diesen Namen gibt es schon. Wähle das vorhandene Profil.');const p={id:makeId(),name,level:1,count:6};state.profiles.push(p);return select(p.id);}
  function settings(level,count){const expectedId=state.activeId;refresh();if(state.activeId!==expectedId)return;const p=state.profiles.find(p=>p.id===state.activeId);if(!p)return;if(![1,2,3].includes(level)||![6,12,18].includes(count))throw Error('Ungültige Spieleinstellung.');p.level=level;p.count=count;save();}
  return {list,active,select,create,settings,remove,isPersistent:()=>persistent};
 }
 const api={createStore,KEY,registered,recoverDeletion};root.MemoryProfiles=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
