const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
function boxes(b,start,end){
 const result=[];
 for(let i=start;i+8<=end;){
  let size=b.readUInt32BE(i),header=8;const type=b.toString('ascii',i+4,i+8);
  if(size===1){size=Number(b.readBigUInt64BE(i+8));header=16;}
  if(size===0)size=end-i;
  assert(size>=header&&i+size<=end,'valid MP4 box '+type);
  result.push({type,start:i+header,end:i+size});i+=size;
 }
 return result;
}
const dir=path.resolve('dist/assets/stars');
const {STAR_COUNT}=require('../progress-store.js');
for(let i=1;i<=STAR_COUNT;i++){
 const b=fs.readFileSync(path.join(dir,'stern-'+i+'.mp4'));
 const moov=boxes(b,0,b.length).find(x=>x.type==='moov');assert(moov);
 const handlers=boxes(b,moov.start,moov.end).filter(x=>x.type==='trak').map(trak=>{
  const mdia=boxes(b,trak.start,trak.end).find(x=>x.type==='mdia');assert(mdia);
  const h=boxes(b,mdia.start,mdia.end).find(x=>x.type==='hdlr');assert(h);
  return b.toString('ascii',h.start+8,h.start+12);
 });
 assert.deepEqual(handlers.sort(),['soun','vide'],'star '+i+' contains exactly one video track and one original audio track');
}
console.log('PASS all seven MP4 files each contain exactly one video and one audio track.');
