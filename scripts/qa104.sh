#!/usr/bin/env bash
set -euo pipefail
mkdir -p android-audit-104
pkg=de.heikeamthor.memoriesammlung.test
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
run_test() {
  adb shell am instrument -w -e class "de.heikeamthor.lesespiele.Offline104Test#$1" "$runner" | tee "android-audit-104/$1.log"
  grep -F 'OK (1 test)' "android-audit-104/$1.log"
}
capture() {
  adb shell run-as "$pkg" ls files | tr -d '\r' | grep -E '^star104-.*\.png$' | while read -r f; do
    adb exec-out run-as "$pkg" cat "files/$f" > "android-audit-104/$f"
  done
}
trap 'adb exec-out screencap -p > android-audit-104/last-screen.png || true; capture || true' EXIT
sha256sum legacy/outputs/apk/debug/app-debug.apk current/outputs/apk/debug/app-debug.apk | tee android-audit-104/apk-sha256.txt
# Let the fresh emulator settle before running the installed-app test.
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell svc power stayon true
sleep 35
check_launcher() {
  local focus
  focus=$(adb shell dumpsys window windows | grep 'mCurrentFocus=' || true)
  echo "$focus"
  if [[ "$focus" == *"Not Responding:"*"launcher"* || "$focus" == *"Not Responding:"*"Launcher"* ]]; then
    adb shell input keyevent KEYCODE_BACK
    sleep 5
  fi
}
check_launcher
adb install legacy/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'versionCode=(20|21) ' | tee android-audit-104/legacy-version.txt
adb install instrumentation.apk
run_test prepareStars104
sleep 4
adb shell am force-stop "$pkg"
run_test persisted21
sleep 3
adb shell am force-stop "$pkg"
adb install -r current/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit-104/current-version.txt
adb shell svc wifi disable
adb shell svc data disable
sleep 3
adb shell dumpsys connectivity | grep -i 'Active default network' | tee android-audit-104/network.txt || true
check_launcher
run_test verifyStars104
adb exec-out run-as "$pkg" cat files/star104-media.txt | tee android-audit-104/media.txt
grep -F 'Two profiles' android-audit-104/media.txt
capture
