#!/usr/bin/env bash
set -euo pipefail
mkdir -p android-audit-101
pkg=de.heikeamthor.memoriesammlung.test
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
run_test() {
  adb shell am instrument -w -e class "de.heikeamthor.lesespiele.Offline101Test#$1" "$runner" | tee "android-audit-101/$1.log"
  grep -F 'OK (1 test)' "android-audit-101/$1.log"
}
capture() {
  adb shell run-as "$pkg" ls files | tr -d '\r' | grep -E '^star101-.*\.png$' | while read -r f; do
    adb exec-out run-as "$pkg" cat "files/$f" > "android-audit-101/$f"
  done
}
trap 'adb exec-out screencap -p > android-audit-101/last-screen.png || true; capture || true' EXIT
sha256sum legacy/outputs/apk/debug/app-debug.apk current/outputs/apk/debug/app-debug.apk | tee android-audit-101/apk-sha256.txt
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
adb shell dumpsys package "$pkg" | grep 'versionCode=19 ' | tee android-audit-101/legacy-version.txt
adb install instrumentation.apk
run_test prepareStars101
adb shell am force-stop "$pkg"
adb install -r current/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" | grep -E 'version(Name|Code)' | tee android-audit-101/current-version.txt
adb shell svc wifi disable
adb shell svc data disable
sleep 3
adb shell dumpsys connectivity | grep -i 'Active default network' | tee android-audit-101/network.txt || true
check_launcher
run_test verifyStars101
adb exec-out run-as "$pkg" cat files/star101-media.txt | tee android-audit-101/media.txt
test "$(grep -c 'actual offline WebView media' android-audit-101/media.txt)" = 7
capture
