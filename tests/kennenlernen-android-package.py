import json,pathlib,zipfile,subprocess,os
root=pathlib.Path('.kennenlernen-android');apk=root/'android/app/build/outputs/apk/debug/app-debug.apk'
with zipfile.ZipFile(apk) as z:
 config=json.loads(z.read('assets/capacitor.config.json'))
 assert config['appId']=='de.heikeamthor.memoriesammlung.kennenlernen'
 for f in (root/'dist').rglob('*'):
  if f.is_file() and f.name!='.nojekyll':assert z.read('assets/public/'+str(f.relative_to(root/'dist')))==f.read_bytes(),str(f)
 assert b'memory-native-assets-verified' in z.read('assets/public/native-start-v1.html')
aapt=pathlib.Path(os.environ['ANDROID_HOME'])/'build-tools/35.0.0/aapt'
s=subprocess.check_output([str(aapt),'dump','badging',str(apk)],text=True)
assert "name='de.heikeamthor.memoriesammlung.kennenlernen.test'" in s
assert "versionName='0.1.0-test'" in s
print('PASS independent compiled Android identity and byte-identical complete offline game package')
