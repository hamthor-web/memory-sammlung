const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function checkPlayModeLabel(page,navSelector,shots,name){
 const nav=page.locator(navSelector);
 const button=nav.getByRole('button',{name:'Wie spielen?',exact:true});
 await button.waitFor({state:'visible'});
 assert.equal(await button.innerText(),'Wie spielen?');
 assert.equal(await nav.getByRole('link',{name:'← Alle Memories',exact:true}).count(),1);
 assert(await button.evaluate(async el=>{
  await document.fonts.ready;
  const r=el.getBoundingClientRect(),range=document.createRange();
  range.selectNodeContents(el);
  return r.width>0&&r.left>=-1&&r.right<=innerWidth+1&&getComputedStyle(el).fontFamily.startsWith('Andika')&&
    [...range.getClientRects()].every(t=>t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1);
 }),name+': complete Andika label in viewport');
 if(shots){fs.mkdirSync(shots,{recursive:true});await nav.screenshot({path:path.join(shots,name+'-wie-spielen.png')});}
};
