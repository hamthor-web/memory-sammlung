#!/usr/bin/env bash
set -euo pipefail
mkdir -p android-audit
pkg=de.heikeamthor.memoriesammlung.test
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
# Gradle's instrumentation application ID defaults to debug applicationId + .test.
testapk=android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
run_test() {
  adb shell am instrument -w -e class "de.heikeamthor.lesespiele.InstalledUpgradeTest#$1" "$runner" | tee "android-audit/$1.log"
  grep -F 'OK (1 test)' "android-audit/$1.log"
}
capture() {
  adb shell run-as "$pkg" ls files | tr -d '\r' | grep -E '^(legacy|updated).*\.png$' | while read -r f; do
    adb exec-out run-as "$pkg" cat "files/$f" > "android-audit/$f"
  done
}
adb install legacy/outputs/apk/debug/app-debug.apk
adb install "$testapk"
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit/legacy-version.txt
run_test prepareLegacy
capture
adb shell am force-stop "$pkg"
adb install -r current/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit/current-version.txt
run_test verifyUpdated
capture
