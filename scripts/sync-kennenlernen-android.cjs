/* Generate an independent Android project; never rewrite the paid app. */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),stage=path.join(root,'.kennenlernen-android');
execFileSync(process.execPath,[path.join(root,'scripts/build-kennenlernen.cjs')],{stdio:'inherit'});
fs.rmSync(stage,{recursive:true,force:true});fs.mkdirSync(stage,{recursive:true});
fs.cpSync(path.join(root,'android'),path.join(stage,'android'),{recursive:true,filter:p=>!/(?:\/build|\/\.gradle|\/assets)(?:\/|$)/.test(p)});
fs.cpSync(path.join(root,'dist-kennenlernen'),path.join(stage,'dist'),{recursive:true});
fs.cpSync(path.join(root,'scripts'),path.join(stage,'scripts'),{recursive:true});
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json')));pkg.version='0.1.0';pkg.name='paare-finden-kennenlernen';fs.writeFileSync(path.join(stage,'package.json'),JSON.stringify(pkg,null,2));
fs.symlinkSync(path.join(root,'node_modules'),path.join(stage,'node_modules'),'dir');
const config=JSON.parse(fs.readFileSync(path.join(root,'capacitor.config.json')));config.appId='de.heikeamthor.memoriesammlung.kennenlernen';config.appName='Paare finden – Kennenlernen';config.server.appStartPath='/native-start-v1.html';fs.writeFileSync(path.join(stage,'capacitor.config.json'),JSON.stringify(config,null,2));
const gradle=path.join(stage,'android/app/build.gradle');let source=fs.readFileSync(gradle,'utf8').replace('applicationId "de.heikeamthor.memoriesammlung"','applicationId "'+config.appId+'"').replace('versionCode 22','versionCode 1').replace('versionName "0.2.20"','versionName "0.1.0"');source=source.replace('dependencies {',"dependencies {\n    androidTestImplementation platform('org.jetbrains.kotlin:kotlin-bom:1.8.22')");fs.writeFileSync(gradle,source);
for(const variant of ['main','debug']){const file=path.join(stage,`android/app/src/${variant}/res/values/strings.xml`);let s=fs.readFileSync(file,'utf8').replaceAll('Lesespiele: Paare finden',config.appName).replaceAll('de.heikeamthor.memoriesammlung',config.appId);fs.writeFileSync(file,s);}
// Do not run legacy full-edition migration instrumentation against this package.
const java=path.join(stage,'android/app/src/androidTest/java/de/heikeamthor/lesespiele');fs.rmSync(path.join(java,'InstalledUpgradeTest.java'));
fs.copyFileSync(path.join(root,'tests/KennenlernenTest.java'),path.join(java,'KennenlernenTest.java'));
execFileSync(path.join(root,'node_modules/.bin/cap'),['sync','android'],{cwd:stage,stdio:'inherit'});
execFileSync(process.execPath,[path.join(stage,'scripts/prepare-android-bootstrap.cjs')],{stdio:'inherit'});
console.log('Android Kennenlernen 0.1.0 / 1:',stage);
