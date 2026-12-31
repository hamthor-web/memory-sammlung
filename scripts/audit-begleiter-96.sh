#!/usr/bin/env bash
set -euo pipefail
mkdir -p android-audit-96
pkg=de.heikeamthor.memoriesammlung.test
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
run_test() {
  adb shell am instrument -w -e class "de.heikeamthor.lesespiele.InstalledUpgradeTest#$1" "$runner" | tee "android-audit-96/$1.log"
  grep -F 'OK (1 test)' "android-audit-96/$1.log"
}
capture() {
  adb shell run-as "$pkg" ls files | tr -d '\r' | grep -E '^(legacy|updated)-begleiter.*\.png$' | while read -r f; do
    adb exec-out run-as "$pkg" cat "files/$f" > "android-audit-96/$f"
  done
}
trap 'adb exec-out screencap -p > android-audit-96/last-screen.png || true; adb logcat -d -t 800 > android-audit-96/logcat.txt || true; capture || true' EXIT
sha256sum legacy/outputs/apk/debug/app-debug.apk current/outputs/apk/debug/app-debug.apk | tee android-audit-96/apk-sha256.txt
adb install legacy/outputs/apk/debug/app-debug.apk
adb install current/outputs/apk/androidTest/debug/app-debug-androidTest.apk
run_test prepareBegleiterOpen96
capture
adb shell am force-stop "$pkg"
adb install -r current/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit-96/current-version.txt
adb shell svc wifi disable
adb shell svc data disable
run_test verifyBegleiter96
capture
