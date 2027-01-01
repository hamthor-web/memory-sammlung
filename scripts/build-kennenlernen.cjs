/* One source tree, two reproducible editions. Fail closed if a source anchor changes. */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),stage=path.join(root,'.kennenlernen-build'),out=path.join(root,'dist-kennenlernen');
execFileSync(process.execPath,[path.join(root,'scripts/build-production.cjs')],{stdio:'inherit'});
fs.rmSync(stage,{recursive:true,force:true});fs.mkdirSync(stage,{recursive:true});
fs.cpSync(path.join(root,'dist'),stage,{recursive:true});
fs.cpSync(path.join(root,'scripts'),path.join(stage,'scripts'),{recursive:true});
for(const file of ['production-assets.json','package.json','capacitor.config.json'])fs.copyFileSync(path.join(root,file),path.join(stage,file));
function edit(file,old,next){const p=path.join(stage,file),s=fs.readFileSync(p,'utf8');if(s.split(old).length!==2)throw Error(`Kennenlernen anchor must occur exactly once: ${file}: ${old.slice(0,100)}`);fs.writeFileSync(p,s.replace(old,next));}
const lite=fs.readFileSync(path.join(root,'kennenlernen.js'),'utf8');
fs.writeFileSync(path.join(stage,'kennenlernen.js'),lite);
fs.copyFileSync(path.join(root,'kennenlernen.css'),path.join(stage,'kennenlernen.css'));
// Separate all persistent registries/journals, including backup recovery, on a shared web origin.
const keys=['fuehlmemory-profiles-v1','memory-progress-v1:','memory-profile-delete-pending-v1','memory-backup-pending-v1','maerchenhaus-ten-windows-v3'];
function visit(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name==='scripts')continue;const p=path.join(dir,e.name);if(e.isDirectory())visit(p);else if(/\.(js|html)$/.test(e.name)&&e.name!=='offline-files.js'){let s=fs.readFileSync(p,'utf8');for(const key of keys)s=s.replaceAll(key,'kennenlernen-'+key);if(e.name.endsWith('.html')){const rel=path.relative(path.dirname(p),stage).replaceAll('\\','/'),base=rel?rel+'/':'';s=s.replace(/<head>/i,`<head><script src="${base}kennenlernen.js"></script><link rel="stylesheet" href="${base}kennenlernen.css">`);}fs.writeFileSync(p,s);}}}
visit(stage);
// New smallest pair option; larger existing choices stay visible.
for(const file of ['wortmemory/index.html','synonymmemory/index.html']){
 edit(file,'<button type="button" '+(file.startsWith('wort')?'class="count" ':'')+'data-count="6" aria-pressed="true">',`<button type="button" ${file.startsWith('wort')?'class="count" ':''}data-count="3" aria-pressed="true"><strong>3 Paare</strong><small>6 Karten</small></button>\n<button type="button" ${file.startsWith('wort')?'class="count" ':''}data-count="6" aria-pressed="false">`);
}
edit('app.js','function setMode(isTwo){','function setMode(isTwo){\n isTwo=false;');
edit('app.js','function reset(){','function reset(){\n $(\'level\').value=\'1\';$(\'count\').value=\'6\';');
edit('app.js','option.disabled=+option.value>eligible.length','option.disabled=option.value!==\'6\'||+option.value>eligible.length');
edit('app.js','function restoreRound(state){','function restoreRound(state){\n if(!MemoryEdition.allowedRound(\'eigenschaften\',state)){reset();return;}');
edit('profile-store.js',"level:[1,2,3].includes(p.level)?p.level:1,count:[6,12,18].includes(p.count)?p.count:6","level:1,count:6");
edit('wortmemory/app.js','let desiredCount = 6;','let desiredCount = 3;');
edit('wortmemory/app.js','function build(saved, repeat) {',"function build(saved, repeat) {\n  desiredCount=3;playerMode=1;\n  if(saved&&!MemoryEdition.allowedRound('wortmemory',saved))saved=null;");
edit('wortmemory/app.js','playerMode=Number(btn.dataset.mode);','playerMode=1;');
edit('wortmemory/app.js','desiredCount=Number(btn.dataset.count);','desiredCount=3;');
edit('synonymmemory/app.js',"let mode=0,count=6,","let mode=1,count=3,");
edit('synonymmemory/app.js','mode = Number(button.dataset.mode);','mode = 1;');
edit('synonymmemory/app.js','count = Number(button.dataset.count);','count = 3;');
edit('synonymmemory/app.js',"function start(repeat){","function start(repeat){mode=1;count=3;");
edit('synonymmemory/app.js',"phase='setup';mode=0;","phase='setup';mode=1;");
edit('synonymmemory/app.js','function restore(s){',"function restore(s){\n if(!MemoryEdition.allowedRound('synonymmemory',s))return back();");
// All puzzle/store fallbacks and random selection are constrained, not just the visible buttons.
edit('property-puzzles.js','function random(s){',"function random(s){return catalog[0].id;}\n function unusedFullRandom(s){");
edit('property-puzzles.js','function choose(id){',"function choose(id){if(id!==catalog[0].id)return;");
edit('property-puzzles.js','const s=state(),id=s.selected,active=byId(id);',"const s=state(),id=catalog[0].id,active=byId(id);");
edit('property-puzzles.js',"if(duo||!owner())return null;const s=state();let id=s.selected;", "if(duo||!owner())return null;const s=state();let id=catalog[0].id;previousPuzzle=id;");
edit('property-puzzles.js',"grid.append(card);", "if(p.id!==catalog[0].id)MemoryEdition.lock(card);grid.append(card);");
// Store can never overflow puzzle grants into a second motif.
edit('puzzle-store.js',"const valid=new Set(ids)","ids=ids.slice(0,1);const valid=new Set(ids)");
edit('wortmemory/tree-rewards.js','function choose(id){',"function choose(id){if(id!=='herbst')return;");
edit('wortmemory/tree-rewards.js',"};list.append(b);","};if(id!=='herbst')MemoryEdition.lock(b);list.append(b);");
edit('wortmemory/tree-rewards.js',"const s=state(),available=catalog.filter(([id])=>store.count(s,id)<10);","const s=state(),available=catalog.filter(([id])=>id==='herbst'&&store.count(s,id)<10);");
edit('wortmemory/tree-rewards.js',"else choose(catalog[Math.floor(Math.random()*catalog.length)][0]);","else choose('herbst');");
edit('wortmemory/tree-rewards.js',"if(saved?.treeRun)return saved.treeRun;","if(saved?.treeRun?.tree==='herbst')return saved.treeRun;");
edit('wortmemory/tree-rewards.js',"if(!id){const available=", "id='herbst';if(!id){const available=");
// Guard writes even for imported selections.
edit('wortmemory/tree-store.js',"return s;}","return {...s,selected:'herbst',pending:s.pending?.tree==='herbst'?s.pending:null};}");
edit('wortmemory/tree-store.js',"function select(owner,id){","function select(owner,id){if(id!=='herbst')return false;");
edit('wortmemory/tree-store.js',"function award(owner,run,id){","function award(owner,run,id){if(id!=='herbst')return null;");
edit('synonymmemory/success-store.js',"selected:'garden',strategy:'choose'","selected:'clearing',strategy:'choose'");
edit('synonymmemory/success-store.js',"selected:s.selected==='house'?'garden':s.selected","selected:'clearing'");
edit('synonymmemory/success-store.js',"function select(id,world,strategy='choose'){","function select(id,world,strategy='choose'){if(world!=='clearing')return {ok:false};");
edit('synonymmemory/success-store.js',"function begin(id,previousWorld){return change(id,(v,s)=>{","function begin(id,previousWorld){return change(id,(v,s)=>{s.selected='clearing';s.strategy='choose';previousWorld='clearing';");
edit('synonymmemory/success-store.js',"function award(id,{world,roundId,complete}){","function award(id,{world,roundId,complete}){if(world!=='clearing')return {ok:false};");
edit('synonymmemory/success-ui.js','grid.append(b);',"if(w!=='clearing')MemoryEdition.lock(b);grid.append(b);");
edit('synonymmemory/success-ui.js',"w=available[Math.floor(Math.random()*available.length)]||v.state.selected;","w='clearing';");
const b='prototypen/begleiter-memory/index.html';
edit(b,'function renderSetup() {',"function renderSetup() {\n  Object.assign(setup,{mode:1,visibility:'memory',variant:'articles',direction:'word',count:4});");
edit(b,'function startRound() {',"function startRound() {\n  Object.assign(setup,{mode:1,visibility:'memory',variant:'articles',direction:'word',count:4});");
edit(b,"const round = checkpoint().round;","const round = checkpoint().round;\n  if(round&&!MemoryEdition.allowedRound('begleiter-memory',round))return null;");
edit(b,'function selectedPicture() {',"function selectedPicture() {return 'maschine';}\nfunction unusedFullSelectedPicture() {");
edit(b,'function selectPicture(id) {',"function selectPicture(id) {\n  if(id!=='maschine')return;");
edit(b,"return pictureIds.filter(id => progressStage(id) < 10);","return pictureIds.filter(id => id==='maschine'&&progressStage(id) < 10);");
edit(b,"const available = unfinishedPictures().length ? unfinishedPictures() : pictureIds;","const available = ['maschine'];");
edit(b,'button.append(status);',"button.append(status);\n    if(id!=='maschine')MemoryEdition.lock(button);");
// Resume filters also cover full-edition rounds restored via a valid backup file.
edit('collection-session.js',"const state=progress.loadRound(owner.id,game);if(!state)return false;", "const state=progress.loadRound(owner.id,game);if(!state)return false;if(!MemoryEdition.allowedRound(game,state))return false;");
// No unrelated standalone game in this edition.
edit('scripts/production-files.cjs',",'verrueckt-gesucht/index.html'",'');
// Rename only generated identity. Do not alter the paid app's source or package.
const manifestPath=path.join(stage,'manifest.webmanifest'),manifest=JSON.parse(fs.readFileSync(manifestPath));manifest.name='Lesespiele: Paare finden – Kennenlernen';manifest.short_name='Paare kennenlernen';manifest.id='./kennenlernen';fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2));
for(const file of ['index.html','app-info.js']){const p=path.join(stage,file);fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('Lesespiele: Paare finden','Lesespiele: Paare finden – Kennenlernen'));}
execFileSync(process.execPath,[path.join(stage,'scripts/build-production.cjs')],{stdio:'inherit'});
fs.rmSync(out,{recursive:true,force:true});fs.cpSync(path.join(stage,'dist'),out,{recursive:true});
console.log('Kennenlernversion: dist-kennenlernen/ (eigene Profile, Caches und App-Identität)');
