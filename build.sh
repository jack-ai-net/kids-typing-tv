#!/bin/sh
# Builds build/kids-typing-tv.apk with the Android SDK command-line tools (no Gradle).
# Usage: ./build.sh            build only
#        ./build.sh install    build and install on the TV (adb must be connected)
# Signs with your Android debug key. For another key set KEYSTORE and KEYSTORE_PASS.
set -e
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-33/android.jar"
KS="${KEYSTORE:-$HOME/.android/debug.keystore}"
export KEYSTORE_PASS="${KEYSTORE_PASS:-android}"
APK=build/kids-typing-tv.apk

[ -d "$BT" ] && [ -f "$JAR" ] || { echo "Missing SDK parts. Run: sdkmanager 'build-tools;35.0.0' 'platforms;android-33'"; exit 1; }

node test.js
rm -rf build && mkdir -p build/classes build/dex

if [ -z "$KEYSTORE" ] && [ ! -f "$KS" ]; then
  mkdir -p "$(dirname "$KS")"
  keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias androiddebugkey \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
fi

"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/unaligned.apk -I "$JAR" --manifest AndroidManifest.xml -A assets build/res.zip
javac -source 11 -target 11 -nowarn -cp "$JAR" -d build/classes src/net/jackai/kidstyping/MainActivity.java
"$BT/d8" --lib "$JAR" --min-api 21 --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../unaligned.apk classes.dex)
"$BT/zipalign" -f 4 build/unaligned.apk "$APK"
"$BT/apksigner" sign --ks "$KS" --ks-pass env:KEYSTORE_PASS "$APK"
echo "built $APK"

if [ "$1" = install ]; then
  "$SDK/platform-tools/adb" install -r "$APK"
fi
