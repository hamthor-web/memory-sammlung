const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir='dist-kennenlernen/',ctx={self:{}};vm.runInNewContext(fs.readFileSync(dir+'offline-files.js','utf8'),ctx);
for(const [file,expected]of Object.entries(ctx.self.OFFLINE_HASHES)){if(file==='./')continue;const data=fs.readFileSync(dir+file);assert.equal(crypto.createHash('sha256').update(data).digest('hex'),expected,file);}
assert(ctx.self.OFFLINE_FILES.includes('kennenlernen.js'));assert(ctx.self.OFFLINE_FILES.includes('kennenlernen.css'));
assert(!ctx.self.OFFLINE_FILES.some(f=>/^scripts\/|^tests\/|^verrueckt-gesucht\//.test(f)));
assert.equal(JSON.parse(fs.readFileSync(dir+'manifest.webmanifest')).name,'Lesespiele: Paare finden – Kennenlernen');
assert(!fs.readFileSync('dist/index.html','utf8').includes('kennenlernen.js'));
assert(fs.readFileSync(dir+'profile-store.js','utf8').includes("KEY='kennenlernen-fuehlmemory-profiles-v1'"));
assert(fs.readFileSync(dir+'progress-store.js','utf8').includes("PREFIX='kennenlernen-memory-progress-v1:'"));
for(const game of ['eigenschaften.html','wortmemory/index.html','synonymmemory/index.html','prototypen/begleiter-memory/index.html'])assert(fs.readFileSync(dir+game,'utf8').indexOf('kennenlernen.js')<fs.readFileSync(dir+game,'utf8').indexOf('collection-session.js'));
console.log('PASS independent edition, all offline digests, no developer files or standalone extra game, unchanged paid entry');
