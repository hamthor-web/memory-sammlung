const assert=require('node:assert/strict'),Backup=require('../backup-store.js'),Progress=require('../progress-store.js');
function memory(initial=[]){const data=new Map(initial);return {data,getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};}
let serial=0;const options={sanitizeHTML:value=>value,makeId:()=>('00000000-0000-4000-8000-'+String(++serial).padStart(12,'0'))};
const profile=(id,name)=>({id,name,level:1,count:6});
(async()=>{
 const source=memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('anna','Anna'),profile('ben','Ben')],activeId:'ben'})]]),store=Progress.createStore(source);
 const checkpoints={eigenschaften:{field:[1,2,3,4,5,6],found:[1],names:['Anna','Ben'],points:[1,0],stage:'answer'},wortmemory:{pairIds:['bank'],deck:[{pairId:'bank',side:'a'},{pairId:'bank',side:'b'}],matched:[],playerNames:['Anna','Ben'],playerScores:[1,0],pendingPair:'bank'},synonymmemory:{deck:[{id:0,word:'a'},{id:0,word:'b'}],found:[],names:['Anna','Ben'],scores:[0,0],open:[0],phase:'picking'}};
 checkpoints['begleiter-memory']={picture:'maschine',units:{maschine:4,orchester:8},completed:{maschine:['one','two'],orchester:['three']},pictureCompletions:{maschine:1,orchester:2},pastCompleted:{maschine:['old1'],orchester:['old2']},round:{id:'begleiter-active',variant:'articles',direction:'word',mode:1,phase:'search',names:['Anna','Ben'],points:[0,0],cards:Array.from({length:4},()=>({kind:'noun',word:'Auto'}))}};
 for(const [game,state] of Object.entries(checkpoints))assert(store.saveRound('anna',game,state));
 store.awardStar('anna','maschine','star-1',()=>3);store.awardStar('anna','eigenschaften','star-2',()=>2);
 const rewardState=JSON.parse(source.getItem(Progress.PREFIX+'anna'));
 rewardState.propertyPuzzles={version:1,selected:'p',pieces:{p:2},completions:{p:1},layouts:{p:[{x:10,y:15,placed:false}]},receipts:{run:{total:2}}};
 rewardState.wordTrees={version:1,selected:'rosa',counts:{herbst:2,mond:2,rosa:1,zauber:2},completions:{rosa:1},receipts:{},pending:null};
 rewardState.synonymSuccess={version:1,selected:'garden',strategy:'choose',garden:{version:1,count:1,roundIds:['g'],completions:1}};
 rewardState.wonderClearing={version:1,count:3,roundIds:['c1','c2','c3']};
 rewardState.rewards={finished:{retired:{html:'obsolete'}}};rewardState.rounds['retired-game']={version:1,state:{obsolete:true}};
 source.setItem(Progress.PREFIX+'anna',JSON.stringify(rewardState));
 const before=[...source.data],text=await Backup.create(source,new Date('2026-11-08T13:00:00Z')),document=await Backup.parse(text);assert.deepEqual([...source.data],before);assert.equal(document.profiles.length,2);assert.equal(document.activeProfileId,'ben');assert.equal(document.unassignedRewards,undefined);assert.equal(document.profiles[0].progress.rewards,undefined);assert.deepEqual(Object.keys(document.profiles[0].progress.rounds).sort(),Object.keys(checkpoints).sort());assert(!text.includes('obsolete'));
 const lines=Backup.preview(document.profiles[0].progress);assert.deepEqual(lines.slice(0,4),[
 'Eigenschaften merken und finden: Spielstand vorhanden · Puzzlebilder: 1, Teile: 2, Abschlüsse: 1',
 'Ein Wort, zwei Bilder: Spielstand vorhanden · Bäume: 4, Belohnungsschritte: 7, Abschlüsse: 1',
 'Zwei Wörter, eine Sache: Spielstand vorhanden · Garten: 1 von 10, Abschlüsse: 1; Lichtung: 3 von 10, Abschlüsse: 0',
 'Wörter und ihre Begleiter: Spielstand vorhanden · Maschine: 2 Belohnungsschritte, Abschlüsse: 1; Tierorchester: 1 Belohnungsschritte, Abschlüsse: 2'
 ]);
 assert.equal(lines.length,4);
 assert.equal(Backup.preview({rounds:{'begleiter-memory':{state:{pictureCompletions:{maschine:1}}}}})[3].includes('kein laufender Spielstand'),true);
 const destination=memory(),plan=await Backup.prepare(destination,document,options);assert.equal(destination.data.size,0,'preview must not write');assert.equal(Backup.apply(destination,plan).added,2);const registered=JSON.parse(destination.getItem(Backup.PROFILE_KEY));assert.equal(registered.activeId,plan.added.find(p=>p.sourceId==='ben').profile.id);
 const restored=Progress.createStore(destination);for(const item of plan.added){const original=document.profiles.find(p=>p.id===item.sourceId);const actual=JSON.parse(destination.getItem(Progress.PREFIX+item.profile.id));for(const key of ['propertyPuzzles','wordTrees','synonymSuccess','wonderClearing','stars'])assert.deepEqual(actual[key],original.progress[key],key);for(const [game,round] of Object.entries(original.progress.rounds||{}))assert.deepEqual(restored.loadRound(item.profile.id,game),round.state);}
 const again=await Backup.prepare(destination,document,options);assert.equal(again.added.length,0);assert.equal(again.skipped.length,2);const repeatBefore=[...destination.data];assert.equal(Backup.apply(destination,again).added,0);assert.deepEqual([...destination.data],repeatBefore);
 // A full deck and the start of a new cycle survive export and import.
 const cycleSource=memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('cycle','Zyklus')],activeId:'cycle'})]]);
 const cycleStore=Progress.createStore(cycleSource);
 for(let i=0;i<8;i++)assert(cycleStore.awardStar('cycle',['maschine','orchester','eigenschaften'][i%3],'cycle-'+i,a=>a[0]));
 const cycleDoc=await Backup.parse(await Backup.create(cycleSource));
 const cycleTarget=memory(),cyclePlan=await Backup.prepare(cycleTarget,cycleDoc,options);Backup.apply(cycleTarget,cyclePlan);
 const child=cyclePlan.added[0].profile.id;
 assert.equal(Progress.createStore(cycleTarget).awardStar(child,'eigenschaften','after-restore',a=>a[0]).index,2);
 const cycleMerged=Backup.mergeProgress(cycleDoc.profiles[0].progress,{stars:{maschine:[{round:'old',index:5}]}});
 assert.equal(cycleMerged.stars.orchester.at(-1).cycle,1);
 const originalProgress=JSON.stringify({rounds:{},rewards:{used:[],finished:{}}}),occupied=memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('local','Anna')],activeId:'local'})],[Progress.PREFIX+'local',originalProgress],['unrelated-setting','keep']]);const copies=await Backup.prepare(occupied,document,options);assert.equal(copies.added[0].profile.name,'Anna (Sicherung)');Backup.apply(occupied,copies);assert.equal(occupied.getItem(Progress.PREFIX+'local'),originalProgress);assert.equal(JSON.parse(occupied.getItem(Backup.PROFILE_KEY)).activeId,'local');assert.equal(occupied.getItem('unrelated-setting'),'keep');
 for(let failAt=1;failAt<=plan.added.length+2;failAt++){const target=memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('local','Anna')],activeId:'local'})],[Progress.PREFIX+'local',originalProgress]]);const p=await Backup.prepare(target,document,options),saved=[...target.data];let writes=0;const set=target.setItem;target.setItem=(k,v)=>{if(++writes===failAt)throw Error('QuotaExceededError');set(k,v);};assert.throws(()=>Backup.apply(target,p),/Vorhandene Profile/);assert.deepEqual([...target.data],saved,'quota failure '+failAt+' must preserve every existing byte');}
 const interrupted=memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('local','Anna')],activeId:'local'})],[Progress.PREFIX+'local',originalProgress]]),staging=await Backup.prepare(interrupted,document,options);interrupted.setItem(Backup.JOURNAL,JSON.stringify({ids:staging.added.map(p=>p.profile.id)}));for(const p of staging.added)interrupted.setItem(Progress.PREFIX+p.profile.id,JSON.stringify(p.progress));Backup.recover(interrupted);assert.equal(interrupted.getItem(Backup.JOURNAL),null);for(const p of staging.added)assert.equal(interrupted.getItem(Progress.PREFIX+p.profile.id),null);assert.equal(interrupted.getItem(Progress.PREFIX+'local'),originalProgress);
 const committed=memory();const committedPlan=await Backup.prepare(committed,document,options);Backup.apply(committed,committedPlan);committed.setItem(Backup.JOURNAL,JSON.stringify({ids:committedPlan.added.map(p=>p.profile.id)}));Backup.recover(committed);assert.equal(JSON.parse(committed.getItem(Backup.PROFILE_KEY)).profiles.length,2);for(const p of committedPlan.added)assert(committed.getItem(Progress.PREFIX+p.profile.id));
 const raced=memory(),racedPlan=await Backup.prepare(raced,document,options);raced.setItem(Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('other','Andere')],activeId:'other'}));const racedBefore=[...raced.data];assert.throws(()=>Backup.apply(raced,racedPlan),/inzwischen geändert/);assert.deepEqual([...raced.data],racedBefore);
 // Replacement is an explicit alternative, not a merge or another copy.
 const makeTarget=()=>memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('local','Anna'),profile('other','Clara')],activeId:'local'})],[Progress.PREFIX+'local',JSON.stringify({wordTrees:{counts:{rosa:9}},rounds:{'retired-game':{version:1,state:{obsolete:true}}}})],[Progress.PREFIX+'other',originalProgress],['unrelated-setting','keep']]);
 const replacementTarget=makeTarget(),unchanged=[...replacementTarget.data],choice=await Backup.prepare(replacementTarget,document,options);
 assert.deepEqual([...replacementTarget.data],unchanged);assert.deepEqual(choice.conflicts,['Anna']);assert.equal(choice.added[0].profile.name,'Anna (Sicherung)');
 const replace=choice.replacement,replaceAnna=replace.added.find(p=>p.replaceId==='local');assert.equal(replaceAnna.profile.name,'Anna');
 assert.deepEqual(Backup.apply(replacementTarget,replace),{added:1,replaced:1,skipped:0});
 const replacementRegistry=JSON.parse(replacementTarget.getItem(Backup.PROFILE_KEY));assert.deepEqual(replacementRegistry.profiles.map(p=>p.name),['Anna','Clara','Ben']);assert.equal(replacementRegistry.activeId,replaceAnna.profile.id);assert.equal(replacementTarget.getItem(Progress.PREFIX+'local'),null);assert.equal(replacementTarget.getItem(Progress.PREFIX+'other'),originalProgress);assert.equal(replacementTarget.getItem('unrelated-setting'),'keep');
 const replacementProgress=JSON.parse(replacementTarget.getItem(Progress.PREFIX+replaceAnna.profile.id));delete replacementProgress.backupImport;
 assert.deepEqual(replacementProgress,document.profiles[0].progress,'all four checkpoints and all rewards replaced exactly, not merged');
 const repeated=await Backup.prepare(replacementTarget,document,options);assert.equal(repeated.added.length,0);assert.equal(repeated.replacement.added.length,0);
 // A previously imported file can explicitly replace a newer local round again.
 replacementProgress.wordTrees.counts.rosa=9;replacementProgress.backupImport=replaceAnna.progress.backupImport;
 replacementTarget.setItem(Progress.PREFIX+replaceAnna.profile.id,JSON.stringify(replacementProgress));
 const rewind=await Backup.prepare(replacementTarget,document,options);assert.equal(rewind.added.length,0);assert.equal(rewind.replacement.added.length,1);Backup.apply(replacementTarget,rewind.replacement);
 const racing=makeTarget(),racingChoice=(await Backup.prepare(racing,document,options)).replacement;racing.setItem(Progress.PREFIX+'local','{"rounds":{}}');const racingBefore=[...racing.data];assert.throws(()=>Backup.apply(racing,racingChoice),/inzwischen geändert/);assert.deepEqual([...racing.data],racingBefore);
 for(let failAt=1;failAt<=replace.added.length+2;failAt++){const target=makeTarget(),p=(await Backup.prepare(target,document,options)).replacement,saved=[...target.data];let writes=0;const set=target.setItem;target.setItem=(k,v)=>{if(++writes===failAt)throw Error('QuotaExceededError');set(k,v);};assert.throws(()=>Backup.apply(target,p),/Vorhandene Profile/);assert.deepEqual([...target.data],saved,'replacement quota failure '+failAt);}
 const interruptedStage=makeTarget(),interruptedPlan=(await Backup.prepare(interruptedStage,document,options)).replacement,stageBefore=[...interruptedStage.data],stageSet=interruptedStage.setItem;let stageWrites=0;interruptedStage.setItem=(key,val)=>{stageSet(key,val);if(++stageWrites===interruptedPlan.added.length+1)Backup.recover(interruptedStage);};assert.throws(()=>Backup.apply(interruptedStage,interruptedPlan),/Vorhandene Profile/);assert.deepEqual([...interruptedStage.data],stageBefore);
 for(const committed of [false,true]){const target=makeTarget(),p=(await Backup.prepare(target,document,options)).replacement,old=target.getItem(Progress.PREFIX+'local'),ids=p.added.map(p=>p.profile.id);target.setItem(Backup.JOURNAL,JSON.stringify({ids,retired:['local']}));for(const item of p.added)target.setItem(Progress.PREFIX+item.profile.id,JSON.stringify(item.progress));if(committed)target.setItem(Backup.PROFILE_KEY,JSON.stringify(p.after));Backup.recover(target);assert.equal(target.getItem(Progress.PREFIX+'local'),committed?null:old);for(const id of ids)assert.equal(target.getItem(Progress.PREFIX+id)!==null,committed);assert.equal(target.getItem(Progress.PREFIX+'other'),originalProgress);assert.equal(target.getItem(Backup.JOURNAL),null);}
 // Device-change merge: two genuinely different branches, shared receipts,
 // a repeated picture, local live checkpoints, and a new profile.
 const mergedFixture=JSON.parse(JSON.stringify(document.profiles[0].progress));
 const loc=JSON.parse(JSON.stringify(mergedFixture));
 loc.stars={maschine:[{round:'star-local',index:5},{round:'star-1',index:3}]};
 loc.propertyPuzzles.pieces.p=4;loc.propertyPuzzles.pieces.localPuzzle=3;loc.propertyPuzzles.completions.p=2;
 loc.wordTrees.counts.mond=6;loc.wordTrees.counts.rosa=5;loc.wordTrees.completions.rosa=2;
 loc.synonymSuccess.garden={version:1,count:3,roundIds:['g','local-g','local-g2'],completions:1};
 loc.wonderClearing={version:1,count:5,roundIds:['c1','local1','local2','local3','local4']};
 loc.rounds.eigenschaften.state.found=[1,2];loc.rounds.wortmemory.state.matched=['bank'];loc.rounds.synonymmemory.state.open=[1];
 loc.rounds['begleiter-memory'].state.round.id='local-begleiter';
 loc.rounds['begleiter-memory'].state.completed.maschine=['one','local-part'];
 loc.rounds['begleiter-memory'].state.completed.orchester=['local-orchestra'];
 const mergeTarget=memory([[Backup.PROFILE_KEY,JSON.stringify({profiles:[profile('local','Anna'),profile('other','Clara')],activeId:'local'})],[Progress.PREFIX+'local',JSON.stringify(loc)],[Progress.PREFIX+'other',originalProgress]]);
 const beforeMerge=[...mergeTarget.data],mergeChoice=(await Backup.prepare(mergeTarget,document,options)).merging;
 assert.ok(mergeChoice);assert.deepEqual([...mergeTarget.data],beforeMerge);
 const item=mergeChoice.added.find(x=>x.replaceId==='local'),m=item.progress;
 assert.deepEqual(m.stars,{maschine:[{round:'star-local',index:5},{round:'star-1',index:3}],eigenschaften:[{round:'star-2',index:2}]});
 assert.equal(m.propertyPuzzles.pieces.p,4);assert.equal(m.propertyPuzzles.pieces.localPuzzle,3);assert.equal(m.propertyPuzzles.completions.p,2);
 assert.equal(m.wordTrees.counts.mond,6);assert.equal(m.wordTrees.counts.rosa,5);assert.equal(m.wordTrees.completions.rosa,2);
 assert.equal(m.synonymSuccess.garden.count,3);assert.equal(m.wonderClearing.count,7);
 assert.deepEqual(m.rounds.eigenschaften,loc.rounds.eigenschaften);assert.deepEqual(m.rounds.wortmemory,loc.rounds.wortmemory);assert.deepEqual(m.rounds.synonymmemory,loc.rounds.synonymmemory);
 assert.equal(m.rounds['begleiter-memory'].state.round.id,'local-begleiter');
 assert.equal(m.rounds['begleiter-memory'].state.completed.maschine.length,3);assert.equal(m.rounds['begleiter-memory'].state.completed.orchester.length,2);
 assert.equal(m.rounds['begleiter-memory'].state.pictureCompletions.orchester,2);
 assert.deepEqual(Backup.apply(mergeTarget,mergeChoice),{added:1,replaced:1,skipped:0});
 assert.equal(mergeTarget.getItem(Progress.PREFIX+'other'),originalProgress);
 const repeatedMerge=(await Backup.prepare(mergeTarget,document,options)).merging;
 assert.equal(repeatedMerge.added.length,0,'repeating same file must not create credits');
 const world=(ids,completions=0,pastRoundIds=[])=>({version:1,count:ids.length,roundIds:ids,completions,pastRoundIds});
 const ids=Array.from({length:10},(_,i)=>'old'+i);
 const old={wonderClearing:world(ids,1)},restarted={wonderClearing:world(['new'],1,ids)};
 const safe=Backup.mergeProgress(restarted,old);assert.equal(safe.wonderClearing.count,1);assert.equal(safe.wonderClearing.completions,1);
 assert.deepEqual(safe.wonderClearing.pastRoundIds,ids);
 const near={wonderClearing:world(ids.slice(0,8))},other={wonderClearing:world(['b1','b2','b3'])};
 const full=Backup.mergeProgress(near,other);assert.equal(full.wonderClearing.count,10);assert.equal(full.wonderClearing.completions,1);
 assert.deepEqual(Backup.mergeProgress(full,other),full);
 for(let failAt=1;failAt<=mergeChoice.added.length+2;failAt++){
  const t=memory(beforeMerge),p=(await Backup.prepare(t,document,options)).merging,saved=[...t.data];let writes=0;const set=t.setItem;t.setItem=(k,v)=>{if(++writes===failAt)throw Error('QuotaExceededError');set(k,v);};
  assert.throws(()=>Backup.apply(t,p),/Vorhandene Profile/);assert.deepEqual([...t.data],saved);
 }
 const conflict=memory(beforeMerge),planMerge=(await Backup.prepare(conflict,document,options)).merging;conflict.setItem(Progress.PREFIX+'local','{"rounds":{}}');const conflictBefore=[...conflict.data];assert.throws(()=>Backup.apply(conflict,planMerge),/inzwischen geändert/);assert.deepEqual([...conflict.data],conflictBefore);
 console.log('PASS merge of four games: older and divergent rewards, repeats, deduplication, local checkpoints, new profile, rollback and concurrent changes');
 // Earlier version-1 files may contain retired data: keep the current games, never import the removed game.
 const earlier=JSON.parse(text);earlier.profiles[0].progress.rewards={finished:{retired:{html:'obsolete'}}};earlier.profiles[0].progress.rounds['retired-game']={version:1,state:{obsolete:true}};earlier.unassignedRewards={used:['retired'],finished:{retired:{html:'obsolete'}}};delete earlier.checksum;earlier.checksum=await Backup.digest(earlier);
 const earlierTarget=memory(),earlierPlan=await Backup.prepare(earlierTarget,await Backup.parse(JSON.stringify(earlier)),options);assert.equal(earlierPlan.added.length,2);Backup.apply(earlierTarget,earlierPlan);assert.equal((await Backup.parse(await Backup.create(earlierTarget))).profiles[0].progress.rounds['retired-game'],undefined);assert.equal(earlierPlan.added[0].progress.rewards,undefined);
 const tampered=JSON.parse(text);tampered.profiles[0].name='Verändert';await assert.rejects(Backup.parse(JSON.stringify(tampered)),/Prüfsumme/);await assert.rejects(Backup.parse('{'),/JSON/);await assert.rejects(Backup.parse(' '.repeat(Backup.MAX_BYTES+1)),/32 MB/);const future=JSON.parse(text);future.version=2;await assert.rejects(Backup.parse(JSON.stringify(future)),/unterstützte/);const malicious=JSON.parse(text);malicious.profiles[0].progress=JSON.parse('{"__proto__":{"polluted":true}}');await assert.rejects(Backup.parse(JSON.stringify(malicious)),/ungültig/);assert.equal({}.polluted,undefined);
 console.log('PASS portable full backups, all four checkpoints and reward states, ignored retired data, additive names, duplicate imports, checksum/schema limits, quota rollback, crash recovery and concurrent registry changes');
})().catch(error=>{console.error(error);process.exitCode=1;});
