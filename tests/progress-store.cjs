const assert=require('node:assert/strict');
const {createStore,PREFIX}=require('../progress-store.js');
const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const store=createStore(storage);
store.saveRound('anna','word',{score:2});store.saveRound('ben','word',{score:1});
assert.deepEqual(store.loadRound('anna','word'),{score:2});assert.deepEqual(store.loadRound('ben','word'),{score:1});
store.clearRound('ben','word');assert.equal(store.loadRound('ben','word'),null);assert.deepEqual(store.loadRound('anna','word'),{score:2});
let errors=0;const failed=createStore({getItem:k=>storage.getItem(k),setItem(){throw Error('Quota');}},()=>errors++);
assert.equal(failed.saveRound('anna','word',{score:99}),false);assert.equal(errors,1);assert.deepEqual(store.loadRound('anna','word'),{score:2});
assert.throws(()=>store.saveRound(null,'word',{}));
console.log('PASS profile isolation, round checkpoints, quota failures');
const {STAR_COUNT}=require('../progress-store.js');
const worlds=['maschine','orchester','eigenschaften'];
assert.deepEqual(store.loadStars('anna','maschine'),[]);
const first=[];
for(let i=0;i<STAR_COUNT;i++){
 const current=createStore(storage),world=worlds[i%3];
 const receipt=current.awardStar('anna',world,'r'+i,available=>available.at(-1));
 assert.equal(receipt.fresh,true);first.push(receipt.index);
 assert.equal(current.awardStar('anna',world,'r'+i).fresh,false);
}
assert.equal(new Set(first).size,STAR_COUNT);
assert.equal(store.awardStar('anna','maschine','r-next',available=>available[0]).cycle,1);
assert.equal(store.awardStar('anna','orchester','r-next2',available=>available[0]).index,2);
assert.deepEqual(store.loadStars('ben','maschine'),[]);
assert.equal(store.awardStar('ben','maschine','b1',available=>available[0]).index,1);
assert.equal(failed.awardStar('anna','maschine','quota'),null);
assert.equal(store.loadStars('anna','maschine').length,4);
// A pre-update history counts each previously earned design once across worlds.
storage.setItem(PREFIX+'legacy',JSON.stringify({stars:{maschine:[{round:'a',index:2},{round:'b',index:2}],orchester:[{round:'c',index:5}]}}));
const legacy=store.awardStar('legacy','eigenschaften','d',available=>{assert.deepEqual(available,[1,3,4,6,7]);return 6;});
assert.equal(legacy.index,6);assert.equal(store.loadStars('legacy','maschine').length,2);
console.log('PASS seven unique rewards per child across worlds, restart, duplicate receipt, legacy migration and quota rollback');
