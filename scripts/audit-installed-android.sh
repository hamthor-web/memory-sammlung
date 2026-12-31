#!/usr/bin/env bash
# Exact old packages plus the newly built signed APK, no uninstall or pm clear.
set -euo pipefail
mkdir -p android-audit
# Emulator only: suppress launcher ANR interference, never applied on user devices.
adb shell settings put secure anr_show_background 0
adb shell settings put global hide_error_dialogs 1
adb shell am force-stop com.google.android.apps.nexuslauncher
adb shell pm disable-user --user 0 com.google.android.apps.nexuslauncher || true
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
pkg=de.heikeamthor.memoriesammlung.test
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
testapk=android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
run_test() {
  adb shell am instrument -w -e class "de.heikeamthor.lesespiele.InstalledUpgradeTest#$1" "$runner" | tee "android-audit/$1.log"
  grep -F 'OK (1 test)' "android-audit/$1.log"
}
capture() {
  adb shell run-as "$pkg" ls files | tr -d '\r' | grep -E '^(legacy|intermediate|updated).*\.png$' | while read -r f; do
    adb exec-out run-as "$pkg" cat "files/$f" > "android-audit/$f"
  done
}
# Failure screenshots and logcat are also evidence, not silently discarded.
trap 'adb exec-out screencap -p > android-audit/last-screen.png || true; adb logcat -d -t 800 > android-audit/logcat.txt || true; capture || true' EXIT
sha256sum legacy/outputs/apk/debug/app-debug.apk intermediate/outputs/apk/debug/app-debug.apk current/outputs/apk/debug/app-debug.apk | tee android-audit/apk-sha256.txt
adb install legacy/outputs/apk/debug/app-debug.apk
adb install "$testapk"
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit/legacy-version.txt
run_test prepareLegacy
capture
adb shell am force-stop "$pkg"
adb install -r intermediate/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit/intermediate-version.txt
run_test inspectIntermediate
capture
adb shell am force-stop "$pkg"
adb install -r current/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit/current-version.txt
run_test verifyUpdated
capture
