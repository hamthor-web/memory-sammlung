const assert=require('node:assert/strict'),Success=require('../synonymmemory/success-store'),Backup=require('../backup-store'),Progress=require('../progress-store');
(async()=>{const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
storage.setItem('fuehlmemory-profiles-v1',JSON.stringify({profiles:[{id:'a',name:'Anna',level:1,count:6},{id:'b',name:'Ben',level:1,count:6}],activeId:'a'}));
const oldHouse={version:1,count:1,roundIds:['old-house'],introduced:true};
storage.setItem('memory-progress-v1:a',JSON.stringify({synonymSuccess:{version:1,selected:'house',strategy:'choose',house:oldHouse}}));
const store=Success.createStore(storage),progress=Progress.createStore(storage);
assert.equal(store.begin('a').world,'garden');assert.equal(store.load('a').garden.count,0);
assert.deepEqual(JSON.parse(storage.getItem('memory-progress-v1:a')).synonymSuccess.house,oldHouse);
assert(!store.award('a',{world:'house',roundId:'retired',complete:true}).ok);
progress.saveRound('a','synonymmemory',{roundId:'r1',roundReward:'garden',deck:[{id:0,word:'Sofa'}],found:[],open:[],names:['Anna','Ben'],scores:[0,0]});
assert(!store.award('a',{world:'garden',roundId:'r1',complete:false}).ok);assert.equal(store.load('a').garden.count,0);
assert(store.award('a',{world:'garden',roundId:'r1',complete:true}).added);assert.equal(store.load('b').garden.count,0);
assert(!store.award('a',{world:'garden',roundId:'r1',complete:true}).added);assert(!store.award('a',{world:'clearing',roundId:'r1',complete:true}).added);
assert(!store.award('a',{world:'garden',roundId:'old-house',complete:true}).added);
store.select('a','clearing');assert.equal(store.begin('a').world,'clearing');assert(store.award('a',{world:'clearing',roundId:'r2',complete:true}).added);
for(let i=2;i<=10;i++)assert(store.award('a',{world:'garden',roundId:'g'+i,complete:true}).added);
assert.equal(store.load('a').garden.count,10);assert.equal(store.load('a').clearing.count,1);assert(!store.award('a',{world:'garden',roundId:'extra',complete:true}).added);store.select('a','garden','random');assert.equal(store.begin('a').world,'clearing');
const backup=await Backup.parse(await Backup.create(storage));assert.equal(backup.profiles.find(p=>p.id==='a').progress.synonymSuccess.garden.count,10);assert.equal(progress.loadRound('a','synonymmemory').roundReward,'garden');
const before=data.get('memory-progress-v1:b'),blocked=Success.createStore({getItem:storage.getItem,setItem(){throw Error('quota')}});assert(!blocked.award('b',{world:'garden',roundId:'x',complete:true}).ok);assert.equal(data.get('memory-progress-v1:b'),before);
storage.setItem('memory-progress-v1:b','broken');assert(!store.load('b').ok);assert(!store.select('b','garden').ok);assert.equal(storage.getItem('memory-progress-v1:b'),'broken');
console.log('PASS garden and clearing; legacy house retained, fresh garden, completion-only, duplicate prevention, profile isolation, cap, checkpoint and backup');})().catch(e=>{console.error(e);process.exit(1)});
{
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},s=Success.createStore(storage);
 for(const world of ['garden','clearing']){
  for(let i=0;i<10;i++)assert(s.award('a',{world,roundId:world+i,complete:true}).added);
  assert.equal(Success.completions(s.load('a')[world]),1);
  assert(s.select('a',world).ok);assert.equal(s.begin('a').world,world);
  assert.equal(s.load('a')[world].count,0);
  assert(!s.award('a',{world,roundId:world+0,complete:true}).added);
  for(let i=0;i<10;i++)assert(s.award('a',{world,roundId:world+'2-'+i,complete:true}).added);
  assert.equal(Success.completions(s.load('a')[world]),2);
 }
}
