/* Profile IDs, never names, own progress. */
(function(root){
 'use strict';
 const PREFIX='memory-progress-v1:',STAR_COUNT=7;
 const STAR_WORLDS=['eigenschaften','maschine','orchester'];
 const clone=value=>JSON.parse(JSON.stringify(value));
 function createStore(storage,onError=()=>{}){
  function read(key,fallback){try{const value=storage.getItem(key);return value?JSON.parse(value):fallback;}catch(error){onError(error);return fallback;}}
  function write(key,value){try{const id=key.startsWith(PREFIX)?key.slice(PREFIX.length):null;if(id&&root.MemoryProfiles&&!root.MemoryProfiles.registered(storage,id))throw Error("Dieses Profil wurde gelöscht.");storage.setItem(key,JSON.stringify(value));return true;}catch(error){onError(error);return false;}}
  function profile(id){if(!id)throw Error('Bitte zuerst ein Kind auswählen.');const value=read(PREFIX+id,{});return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}
  function loadRound(id,game){const value=profile(id).rounds?.[game];return value?.version===1?clone(value.state):null;}
  function saveRound(id,game,value){const state=profile(id);state.rounds=state.rounds||{};state.rounds[game]={version:1,state:clone(value)};return write(PREFIX+id,state);}
  function clearRound(id,game){const state=profile(id);if(state.rounds)delete state.rounds[game];return write(PREFIX+id,state);}
  function loadStars(id,world){if(!id)return [];const entries=profile(id).stars?.[world];return Array.isArray(entries)?clone(entries):[];}
  function awardStar(id,world,round,choose=available=>available[Math.floor(Math.random()*available.length)]){
   if(!id||!STAR_WORLDS.includes(world)||typeof round!=='string'||!round)return null;
   const state=profile(id);state.stars??={};const entries=state.stars[world]??=[];
   const existing=entries.find(e=>e.round===round);if(existing)return {...existing,fresh:false};
   // The deck belongs to the child, not to an individual reward world.
   // Legacy receipts (without a cycle) are credited in cycle zero. A merged
   // backup may contain duplicate historical receipts, but no earned star is lost.
   const all=STAR_WORLDS.flatMap(w=>state.stars[w]||[]);
   let cycle=all.reduce((max,e)=>Math.max(max,e.cycle||0),0);
   const used=new Set(all.filter(e=>(e.cycle||0)===cycle).map(e=>e.index));
   const indices=Array.from({length:STAR_COUNT},(_,i)=>i+1);
   let available=indices.filter(i=>!used.has(i));
   if(!available.length){cycle++;available=indices;}
   const index=choose(available.slice());if(!available.includes(index))return null;
   const receipt={round,index,...(cycle?{cycle}:{})};
   entries.push(receipt);return write(PREFIX+id,state)?{...receipt,fresh:true}:null;
  }
  return {loadRound,saveRound,clearRound,loadStars,awardStar};
 }
 const api={createStore,PREFIX,STAR_COUNT};root.MemoryProgress=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
