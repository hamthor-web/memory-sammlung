/* Explicit application roots plus their static and data-driven dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),origin='https://production.invalid/';
const entries=['index.html','aktualisieren.html','aktualisierung-retten.html','update-diagnose.html','web-app-aktualisieren.html','eigenschaften.html','wortmemory/index.html','synonymmemory/index.html','verrueckt-gesucht/index.html'];
function productionFiles(){
 const selected=new Set(),queue=[];
 function add(file){file=file.replace(/\\/g,'/');if(file==='sw.js'||selected.has(file)||!fs.existsSync(path.join(root,file))||!fs.statSync(path.join(root,file)).isFile())return;selected.add(file);queue.push(file);}
 function reference(value,base){if(/^(?:data:|https?:|mailto:|#|javascript:)/.test(value)||value.includes('${'))return;try{const url=new URL(value,new URL(base,origin));if(url.origin===new URL(origin).origin)add(decodeURIComponent(url.pathname.slice(1)));}catch{}}
 for(const file of entries)add(file);
 add('vendor/DOMPurify.LICENSE');add('offline-files.js');add('wortmemory/test-zweispieler-2026-11-06.html');
 // Cached older game pages can still request their former icon/manifest addresses.
 for(const file of ['wortmemory/icon-192.png','wortmemory/icon-180.png'])add(file);
 // Every animation is selectable; paths are assembled dynamically by the games.
 for(const dir of ['assets/animations','assets/intro','assets/stars'])for(const name of fs.readdirSync(path.join(root,dir)))if(/\.(?:mp4|m4a|webp)$/.test(name))add(dir+'/'+name);
 // The clearing assembles creature filenames dynamically. Include the approved sprites and active Koshi cues only.
 // melody-0..9.m4a are archived source assets, no longer used by wonder-animation.js.
 for(const name of fs.readdirSync(path.join(root,'synonymmemory/wonder-assets')))if(/\.(?:png|webp|jpe?g)$/.test(name)||/^koshi-lichtung-\d+\.m4a$/.test(name))add('synonymmemory/wonder-assets/'+name);
 // Garden cue filenames are selected dynamically by animation duration.
 for(const name of fs.readdirSync(path.join(root,'synonymmemory/verrueckter-garten/assets')))if(/^koshi-garten-\d+\.m4a$/.test(name))add('synonymmemory/verrueckter-garten/assets/'+name);
 function treeFiles(dir){for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const file=dir+'/'+entry.name;if(entry.isDirectory())treeFiles(file);else add(file);}}
 treeFiles('wortmemory/trees');
 // Begleiter media include paths inside escaped srcdoc documents.
 treeFiles('prototypen/begleiter-memory/media');
 const context=vm.createContext({});
 vm.runInContext(fs.readFileSync(path.join(root,'cards.js'),'utf8'),context);
 function strings(value,base){if(typeof value==='string')reference(value,base);else if(Array.isArray(value))value.forEach(v=>strings(v,base));else if(value&&typeof value==='object')Object.values(value).forEach(v=>strings(v,base));}
 strings(vm.runInContext('MEMORY_CARDS',context),'cards.js');
 while(queue.length){const file=queue.shift();if(file==='offline-files.js')continue;if(!/\.(?:html|js|css|svg|webmanifest)$/.test(file))continue;const text=fs.readFileSync(path.join(root,file),'utf8').replace(/data:[^,\s]+;base64,[A-Za-z0-9+/=]+/g,'data:');
  if(file.endsWith('.webmanifest')){const data=JSON.parse(text);for(const icon of data.icons||[])reference(icon.src,file);}
  for(const match of text.matchAll(/(?:src|href|poster)=["']([^"']+)["']/g))reference(match[1],file);
  for(const match of text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g))reference(match[1],file);
  for(const match of text.matchAll(/["'`]([^"'`\n]*?\.(?:png|webp|jpe?g|svg|mp4|m4a|css|js|html|webmanifest))(?:\?[^"'`]*)?["'`]/g))reference(match[1],file);
 }
 return ['.',...selected].map(file=>file==='.'?'./':file).sort();
}
module.exports={root,entries,productionFiles};
if(require.main===module){const files=productionFiles();let bytes=0;for(const file of files)if(file!=='./')bytes+=fs.statSync(path.join(root,file)).size;console.log(JSON.stringify({files:files.length,bytes,megabytes:bytes/1e6},null,2));}
