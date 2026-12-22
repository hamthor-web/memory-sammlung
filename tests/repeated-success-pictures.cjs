const assert=require('node:assert/strict');
const Trees=require('../wortmemory/tree-store'),Syn=require('../synonymmemory/success-store'),Puzzles=require('../puzzle-store'),Backup=require('../backup-store');
(async()=>{
const db=new Map(),storage={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const key='memory-progress-v1:anna',ids=Array.from({length:10},(_,i)=>'old'+i);
const layout=Array.from({length:6},(_,i)=>({x:i*20,y:10,placed:true}));
storage.setItem(Backup.PROFILE_KEY,JSON.stringify({profiles:[{id:'anna',name:'Anna',level:1,count:6},{id:'ben',name:'Ben',level:1,count:6}],activeId:'anna'}));
storage.setItem(key,JSON.stringify({wordTrees:{version:1,selected:'rosa',counts:{rosa:10},receipts:{},pending:null},synonymSuccess:{version:1,selected:'garden',strategy:'choose',garden:{version:1,count:10,roundIds:ids}},wonderClearing:{version:1,count:10,roundIds:ids.map(x=>'c'+x)},propertyPuzzles:{version:1,selected:'a',pieces:{a:6},receipts:{},layouts:{a:layout}},rounds:{'begleiter-memory':{version:1,state:{completed:{maschine:[]},completions:{maschine:2},units:{maschine:0},picture:'maschine'}}}}));
const t=Trees.createStore(storage),s=Syn.createStore(storage),p=Puzzles.createStore(storage,['a','b']);
assert.equal(t.completed(t.load('anna'),'rosa'),1);assert(t.restart('anna','rosa'));assert.equal(t.count(t.load('anna'),'rosa'),0);
for(let n=0;n<10;n++){const r=t.award('anna','tree'+n,'rosa');assert.equal(r.after,n+1);t.seen('anna',r.run);}
assert.equal(t.completed(t.load('anna'),'rosa'),2);t.award('anna','tree9','rosa');assert.equal(t.completed(t.load('anna'),'rosa'),2);assert(t.restart('anna','rosa'));assert.equal(t.completed(t.load('anna'),'rosa'),2);assert.equal(t.completed(t.load('ben'),'rosa'),0);
for(const world of ['garden','clearing']){assert.equal(s.finished(s.load('anna')[world]),1);assert(s.restart('anna',world).ok);assert.equal(s.load('anna').counts[world],0);
assert(!s.award('anna',{world,roundId:world==='garden'?'old9':'cold9',complete:true}).added);
for(let n=0;n<10;n++)assert(s.award('anna',{world,roundId:world+n,complete:true}).added);
assert.equal(s.finished(s.load('anna')[world]),2);assert(!s.award('anna',{world,roundId:world+9,complete:true}).added);assert(s.restart('anna',world).ok);assert.equal(s.finished(s.load('anna')[world]),2);assert.equal(s.finished(s.load('ben')[world]),0);}
assert.equal(p.completed(p.load('anna'),'a'),1);assert(p.restart('anna','a'));assert.equal(p.count(p.load('anna'),'a'),0);
p.award('anna',{id:'round1',puzzle:'a',level:3,complete:true});p.award('anna',{id:'round2',puzzle:'a',level:3,complete:true});assert.equal(p.completed(p.load('anna'),'a'),1,'collecting alone is not assembling');
p.layout('anna','a',layout);assert.equal(p.completed(p.load('anna'),'a'),2);p.layout('anna','a',layout.map(x=>({...x,placed:false})));p.layout('anna','a',layout);assert.equal(p.completed(p.load('anna'),'a'),2,'reassembly of same cycle does not award twice');
assert(p.restart('anna','a'));assert.equal(p.count(p.load('anna'),'a'),0);assert.equal(p.completed(p.load('anna'),'a'),2);assert.equal(p.completed(p.load('ben'),'a'),0);
const backup=await Backup.parse(await Backup.create(storage));const copy=backup.profiles.find(x=>x.id==='anna').progress;
assert.equal(copy.wordTrees.completions.rosa,2);assert.equal(copy.synonymSuccess.garden.completions,2);assert.equal(copy.wonderClearing.completions,2);assert.equal(copy.propertyPuzzles.completions.a,2);assert.equal(copy.rounds['begleiter-memory'].state.completions.maschine,2);
console.log('PASS migration, replay to zero, two completions, duplicate protection, actual puzzle assembly, profile isolation, backup for all four memories');
const Profiles=require('../profile-store'),Wonder=require('../synonymmemory/wonder-store');
const registry=Profiles.createStore(storage),annaBefore=storage.getItem(key);
storage.setItem('memory-progress-v1:ben',JSON.stringify(copy));registry.remove('ben');
assert.equal(storage.getItem('memory-progress-v1:ben'),null);
assert.equal(t.restart('ben','rosa'),false);assert.equal(t.award('ben','stale-tree','rosa'),null);
assert.equal(s.restart('ben','garden').ok,false);assert.equal(s.award('ben',{world:'garden',roundId:'stale-syn',complete:true}).ok,false);
assert.equal(p.restart('ben','a'),false);assert.equal(p.award('ben',{id:'stale-puzzle',puzzle:'a',level:3,complete:true}),null);
assert.equal(Wonder.createStore(storage).award('ben','stale-wonder').ok,false);
assert.equal(storage.getItem('memory-progress-v1:ben'),null,'stale rewards must not resurrect the deleted profile');
assert.equal(storage.getItem(key),annaBefore,'other profile and its completion counts remain byte-identical');
console.log('PASS deletion and stale replay/award protection across all reward stores');

})().catch(e=>{console.error(e);process.exit(1);});
