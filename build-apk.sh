#!/usr/bin/env bash
# Baut die debug-signierte APK ohne Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_HOME:-$HOME/android-sdk}"
BT="$SDK/build-tools/36.0.0"
API="${API:-36}"; JAR="$SDK/platforms/android-$API/android.jar"  # Play-Check: Google Play verlangt seit 31.08.2026 targetSdk 36
VC="${VC:-9}"; VN="${VN:-0.9.0}"; WEB="${WEB:-$ROOT/web}"; NAME="neon-syndikat-v${VN%.0}.apk"
OUT="$ROOT/build"; DIST="$ROOT/dist"
rm -rf "$OUT"; mkdir -p "$OUT"/{res,gen,classes,dex,assets/www} "$DIST"

echo "› Assets kopieren"
cp -r "$WEB/." "$OUT/assets/www/"
sed -i "s/^const APP_VER = '[^']*'/const APP_VER = '$VN'/" "$OUT/assets/www/ui.js"

sed -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$VC\"/" -e "s/android:versionName=\"[^\"]*\"/android:versionName=\"$VN\"/" "$ROOT/android/AndroidManifest.xml" > "$OUT/AndroidManifest.xml"
echo "› Ressourcen kompilieren (aapt2)"
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$OUT/res/res.zip"
"$BT/aapt2" link -o "$OUT/unsigned.apk" -I "$JAR" --manifest "$OUT/AndroidManifest.xml" \
  -A "$OUT/assets" --java "$OUT/gen" --min-sdk-version 24 --target-sdk-version "$API" \
  --version-code "$VC" --version-name "$VN" "$OUT/res/res.zip"

echo "› Java kompilieren"
javac --release 8 -nowarn -classpath "$JAR" -d "$OUT/classes" \
  $(find "$ROOT/android/src" "$OUT/gen" -name '*.java') 2>&1 | grep -v "warning" || true

echo "› DEX erzeugen (d8)"
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
python3 -c "import zipfile,sys; z=zipfile.ZipFile(sys.argv[1],\"a\"); z.write(sys.argv[2],\"classes.dex\"); z.close()" "$OUT/unsigned.apk" "$OUT/dex/classes.dex"

echo "› zipalign"
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "› Debug-Signatur"
KS="$ROOT/android/debug.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -v -keystore "$KS" -storepass android -alias androiddebugkey -keypass android \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --v4-signing-enabled false \
  --out "$DIST/$NAME" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$DIST/$NAME"
ls -la "$DIST/$NAME"
