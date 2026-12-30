const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'prototypen/begleiter-memory'),contract=require('./fixtures/begleiter-media-contract.json');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const read=n=>fs.readFileSync(path.join(dir,n));
function legacyHtml(){
 const s=read('index.html').toString('utf8'),bundle=read('media/orchestra-recordings.js').toString('utf8'),context=vm.createContext({});
 vm.runInContext(bundle,context);const recordings=vm.runInContext('begleiterRecordings',context);
 assert.equal(recordings.length,13);
 assert.deepEqual(Array.from(recordings,b=>sha(Buffer.from(b,'base64'))),contract.audioSha256);
 let found={};
 const restored=s.replace('<script src="media/orchestra-recordings.js"></script>\n','')
  .replace(/media\/([0-9a-f]{64}\.(?:webp|mp4))/g,(all,name)=>{
   let bytes=read('media/'+name);assert.equal(sha(bytes),name.split('.')[0]);found[name]=(found[name]||0)+1;
   return 'data:'+(name.endsWith('.webp')?'image/webp':'video/mp4')+';base64,'+bytes.toString('base64');
  }).replace(/"\+begleiterRecordings\[(\d+)\]\+"/g,(all,i)=>recordings[Number(i)]);
 assert.deepEqual(found,contract.assets);
 assert.equal(sha(Buffer.from(restored)),contract.originalHtmlSha256,'exact old game HTML reconstructed: no game logic, recordings, or pictures changed');
 assert(s.length<200000&&!s.includes('data:image/'));
 return restored;
}
if(require.main===module){
 legacyHtml();
 const {productionFiles}=require('../scripts/production-files.cjs'),files=productionFiles();
 assert(Object.keys(contract.assets).every(n=>files.includes('prototypen/begleiter-memory/media/'+n)));
 assert(files.includes('prototypen/begleiter-memory/media/orchestra-recordings.js'));
 console.log('PASS byte-exact reconstruction of previous Begleiter HTML, 145 unique image/video files, 13 unchanged music recordings, complete offline inventory');
}
module.exports={legacyHtml};
