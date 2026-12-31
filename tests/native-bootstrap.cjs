const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{webcrypto,createHash}=require('node:crypto');
const source=fs.readFileSync(require('node:path').join(__dirname,'../android/native-start-template.html'),'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
const bytes=Buffer.from('test asset'),hash=createHash('sha256').update(bytes).digest('hex');
async function exercise({controller=false,registration=false,pass=0,invalid=false}={}){
 const changes=[],writes=[],calls=[],nodes={status:{},retry:{hidden:true,addEventListener(){}}};
 const path='/native-start-v18.html',origin='https://localhost';
 const location={origin,pathname:path,href:origin+path+'?pass='+pass,replace:url=>changes.push(url)};
 const nav={serviceWorker:{controller:controller?{}:null,getRegistrations:async()=>registration?[{scope:origin+'/',unregister:async()=>calls.push('unregister')}]:[]}};
 const sandbox={URL,location,navigator:nav,document:{getElementById:id=>nodes[id]},sessionStorage:{setItem:(k,v)=>writes.push([k,v])},console:{error(){}},crypto:webcrypto,setTimeout,clearTimeout,Uint8Array,fetch:async(url,options)=>{calls.push(url);assert.equal(options.cache,'no-store');return {ok:true,arrayBuffer:async()=>invalid?Buffer.from('stale'):bytes}}};
 vm.runInNewContext(source.replace('__NATIVE_EXPECTED__',JSON.stringify({version:'test',files:{'/index.html':hash}})),sandbox);
 for(let i=0;i<100&&!changes.length&&nodes.retry.hidden;i++)await new Promise(r=>setTimeout(r,5));
 return {changes,writes,calls,nodes};
}
(async()=>{
 let r=await exercise({controller:true,registration:true});assert.deepEqual(r.calls,['unregister']);assert.match(r.changes[0],/pass=1$/);assert.equal(r.writes.length,0);
 r=await exercise();assert.deepEqual(r.changes,['/index.html']);assert.deepEqual(r.writes,[['memory-native-assets-verified','test']]);
 r=await exercise({invalid:true});assert.equal(r.changes.length,0);assert.equal(r.nodes.retry.hidden,false);
 r=await exercise({controller:true,pass:3});assert.equal(r.changes.length,0);assert.equal(r.nodes.retry.hidden,false);
 console.log('PASS native bootstrap: stale controller removal and fresh navigation, exact hash, safe stop on stale bytes or repeated controller; no profile writes');
})().catch(e=>{console.error(e);process.exitCode=1});
