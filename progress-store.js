/* Profile IDs, never names, own progress. */
(function(root){
 'use strict';
 const PREFIX='memory-progress-v1:';
 const clone=value=>JSON.parse(JSON.stringify(value));
 function createStore(storage,onError=()=>{}){
  function read(key,fallback){try{const value=storage.getItem(key);return value?JSON.parse(value):fallback;}catch(error){onError(error);return fallback;}}
  function write(key,value){try{const id=key.startsWith(PREFIX)?key.slice(PREFIX.length):null;if(id&&root.MemoryProfiles&&!root.MemoryProfiles.registered(storage,id))throw Error("Dieses Profil wurde gelöscht.");storage.setItem(key,JSON.stringify(value));return true;}catch(error){onError(error);return false;}}
  function profile(id){if(!id)throw Error('Bitte zuerst ein Kind auswählen.');const value=read(PREFIX+id,{});return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}
  function loadRound(id,game){const value=profile(id).rounds?.[game];return value?.version===1?clone(value.state):null;}
  function saveRound(id,game,value){const state=profile(id);state.rounds=state.rounds||{};state.rounds[game]={version:1,state:clone(value)};return write(PREFIX+id,state);}
  function clearRound(id,game){const state=profile(id);if(state.rounds)delete state.rounds[game];return write(PREFIX+id,state);}
  function loadStars(id,world){if(!id)return [];const entries=profile(id).stars?.[world];return Array.isArray(entries)?clone(entries):[];}
  function awardStar(id,world,round,choose){
   if(!id||!['eigenschaften','maschine','orchester'].includes(world)||typeof round!=='string'||!round)return null;
   const state=profile(id);state.stars??={};const entries=state.stars[world]??=[];
   const existing=entries.find(e=>e.round===round);if(existing)return {...existing,fresh:false};
   const index=choose();if(!Number.isInteger(index)||index<1||index>5)return null;
   entries.push({round,index});return write(PREFIX+id,state)?{round,index,fresh:true}:null;
  }
  return {loadRound,saveRound,clearRound,loadStars,awardStar};
 }
 const api={createStore,PREFIX};root.MemoryProgress=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
