/* Install image aliases used by shared backup and offline code. */
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');
function prepareRuntime(){
 const report=JSON.parse(fs.readFileSync(path.join(root,'production-assets.json'),'utf8'));
 const shared=path.join(root,'collection-session.js');let source=fs.readFileSync(shared,'utf8');
 source=source.replace(/\/\* BEGIN_ASSET_ALIASES \*\/[\s\S]*?\/\* END_ASSET_ALIASES \*\//,'/* BEGIN_ASSET_ALIASES */'+JSON.stringify(report.aliases)+'/* END_ASSET_ALIASES */');fs.writeFileSync(shared,source);
 return report.aliases;
}
module.exports=prepareRuntime;if(require.main===module)prepareRuntime();
