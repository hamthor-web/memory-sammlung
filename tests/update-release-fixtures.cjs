const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const {legacyHtml}=require('./begleiter-media-contract.cjs');
const {execFileSync}=require('node:child_process');
// Historical copies are read from their immutable release commit instead of
// redistributing superseded artwork in the current production package.
const beforeStarsCommit='2b27eb4b3bba8cb7d4bd6cebbe8cd12d38916bc4';
const historical=f=>execFileSync('git',['show',beforeStarsCommit+':'+pathOf(f)],{cwd:path.resolve(__dirname,'..'),maxBuffer:24*1024*1024});
const root=path.resolve(__dirname,'../dist'),game='prototypen/begleiter-memory/index.html';
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function parse(bytes){const self={};vm.runInNewContext(bytes.toString(),{self});return self;}
const targetManifest=fs.readFileSync(path.join(root,'offline-files.js')),target=parse(targetManifest);
function pathOf(f){return f==='./'?'index.html':f;}
function targetFiles(){
 const files=new Map();for(const f of [...target.OFFLINE_FILES,'sw.js'])files.set(f,fs.readFileSync(path.join(root,pathOf(f))));
 return {files,manifest:target};
}
function olderFiles(name,modern){
 if(name==='before-stars'){
  const manifest=parse(historical('offline-files.js')),files=new Map();
  for(const f of [...manifest.OFFLINE_FILES,'sw.js']){
   let bytes=modern.files.get(f);if(f==='offline-files.js'||!bytes||(manifest.OFFLINE_HASHES[f]&&sha(bytes)!==manifest.OFFLINE_HASHES[f]))bytes=historical(f);
   assert(bytes,'previous release file missing: '+f);if(manifest.OFFLINE_HASHES[f])assert.equal(sha(bytes),manifest.OFFLINE_HASHES[f],name+' exact old bytes: '+f);files.set(f,bytes);
  }
  return {files,manifest};
 }
 const dir=path.join(__dirname,'fixtures/update-'+name),manifest=parse(fs.readFileSync(path.join(dir,'offline-files.js')));
 const old=legacyHtml(),restored=name==='v84'?old.replace('Bei einem Treffer tippe auf „Weiter“.</p>','Bei einem Treffer tippe auf „Weiter“. Passt sie nicht? Tippe dieselbe Karte noch einmal an.</p>'):old;
 const files=new Map();
 for(const f of [...manifest.OFFLINE_FILES,'sw.js']){
  const override=path.join(dir,pathOf(f)),common=path.join(__dirname,'fixtures/update-v84-v85-shared',pathOf(f));let bytes=f===game?Buffer.from(restored):fs.existsSync(override)?fs.readFileSync(override):fs.existsSync(common)?fs.readFileSync(common):modern.files.get(f);
  if(/^assets\/stars\/stern-[1-7]\.(mp4|webp)$/.test(f)&&(!bytes||sha(bytes)!==manifest.OFFLINE_HASHES[f]))bytes=historical(f);
  assert(bytes,'old file missing: '+f);
  if(manifest.OFFLINE_HASHES[f])assert.equal(sha(bytes),manifest.OFFLINE_HASHES[f],name+' exact old bytes: '+f);
  files.set(f,bytes);
 }
 return {files,manifest};
}
function nextFiles(modern){
 const files=new Map(modern.files),manifest=JSON.parse(JSON.stringify(modern.manifest)),name='test-next-text-release';
 files.set(game,Buffer.concat([files.get(game),Buffer.from('\n<!-- next text-only edit -->\n')]));
 files.set('sw.js',Buffer.from(files.get('sw.js').toString().replace(/^const VERSION='[^']+';$/m,"const VERSION='"+name+"';")));
 manifest.OFFLINE_VERSION=name;
 for(const f of [game,'sw.js']){manifest.OFFLINE_HASHES[f]=sha(files.get(f));manifest.OFFLINE_SIZES[f]=files.get(f).length;}
 files.set('offline-files.js',Buffer.from(Object.entries(manifest).map(([k,v])=>'self.'+k+'='+JSON.stringify(v)+';').join('\n')));
 return {files,manifest};
}
module.exports={targetFiles,olderFiles,nextFiles,game,sha};
