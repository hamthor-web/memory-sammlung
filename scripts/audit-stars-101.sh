#!/usr/bin/env bash
set -euo pipefail
mkdir -p android-audit-100
pkg=de.heikeamthor.memoriesammlung.test
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
run_test() {
  adb shell am instrument -w -e class "de.heikeamthor.lesespiele.InstalledUpgradeTest#$1" "$runner" | tee "android-audit-100/$1.log"
  grep -F 'OK (1 test)' "android-audit-100/$1.log"
}
capture() {
  adb shell run-as "$pkg" ls files | tr -d '\r' | grep -E '^star100-.*\.png$' | while read -r f; do
    adb exec-out run-as "$pkg" cat "files/$f" > "android-audit-100/$f"
  done
}
trap 'adb exec-out screencap -p > android-audit-100/last-screen.png || true; adb logcat -d -t 800 > android-audit-100/logcat.txt || true; capture || true' EXIT
adb shell settings put global hide_error_dialogs 1
adb shell am force-stop com.google.android.apps.nexuslauncher || true
echo '88eb192b277d5197178f506ef0c99db84172a79a480014e1f8cc68bb9bcafe2f  current/outputs/apk/debug/app-debug.apk' | sha256sum -c
sha256sum legacy/outputs/apk/debug/app-debug.apk current/outputs/apk/debug/app-debug.apk | tee android-audit-100/apk-sha256.txt
adb install legacy/outputs/apk/debug/app-debug.apk
adb install current/outputs/apk/androidTest/debug/app-debug-androidTest.apk
run_test prepareStars100
adb shell am force-stop "$pkg"
adb install -r current/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit-100/current-version.txt
adb shell svc wifi disable
adb shell svc data disable
run_test verifyStars100
capture
