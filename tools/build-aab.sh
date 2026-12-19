#!/usr/bin/env bash
# Play-Check (Neon): baut ein Android App Bundle (AAB) für Google Play ohne Gradle.
#   aapt2 (Proto-Format) -> javac -> d8 -> Basis-Modul-ZIP -> bundletool build-bundle -> jarsigner (Upload-Schlüssel)
# Aufruf:  VC=40 VN=2.8.0 UPLOAD_KS=~/keys/neon-upload.jks UPLOAD_ALIAS=upload UPLOAD_PASS=... bash tools/build-aab.sh
#   Ohne UPLOAD_KS entsteht nur ein unsigniertes AAB (Play nimmt es nicht an).
#   Prüfen:  java -jar $BUNDLETOOL build-apks --bundle dist/x.aab --output /tmp/x.apks --mode=universal
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_HOME:-$HOME/android-sdk}"; API="${API:-36}"
BT="$SDK/build-tools/36.0.0"; JAR="$SDK/platforms/android-$API/android.jar"
JAVA_HOME="${JAVA_HOME:-$HOME/jdk17}"; export PATH="$JAVA_HOME/bin:$PATH"
BUNDLETOOL="${BUNDLETOOL:-$HOME/tools/bundletool.jar}"
VC="${VC:?versionCode fehlt (VC=..)}"; VN="${VN:?versionName fehlt (VN=..)}"; WEB="${WEB:-$ROOT/web}"
OUT="$ROOT/build-aab"; DIST="$ROOT/dist"; NAME="neon-syndikat-v${VN}.aab"
rm -rf "$OUT"; mkdir -p "$OUT"/{gen,classes,dex,base/manifest,base/dex,base/assets/www} "$DIST"
echo "› Assets"; cp -r "$WEB/." "$OUT/base/assets/www/"
sed -i "s/^const APP_VER = '[^']*'/const APP_VER = '$VN'/" "$OUT/base/assets/www/ui.js"
sed -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$VC\"/" -e "s/android:versionName=\"[^\"]*\"/android:versionName=\"$VN\"/" \
    -e "s/android:targetSdkVersion=\"[0-9]*\"/android:targetSdkVersion=\"$API\"/" "$ROOT/android/AndroidManifest.xml" > "$OUT/AndroidManifest.xml"
echo "› aapt2 (proto)"
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$OUT/res.zip"
"$BT/aapt2" link --proto-format -o "$OUT/proto.zip" -I "$JAR" --manifest "$OUT/AndroidManifest.xml" --java "$OUT/gen" \
  --min-sdk-version 24 --target-sdk-version "$API" --version-code "$VC" --version-name "$VN" "$OUT/res.zip"
echo "› javac + d8"
javac --release 8 -nowarn -classpath "$JAR" -d "$OUT/classes" $(find "$ROOT/android/src" "$OUT/gen" -name '*.java') 2>&1 | grep -v "warning" || true
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
echo "› Basis-Modul"
( cd "$OUT/base" && unzip -q "$OUT/proto.zip" && mv AndroidManifest.xml manifest/ && cp "$OUT/dex/classes.dex" dex/ && python3 -c "import zipfile,os,sys; z=zipfile.ZipFile(sys.argv[1],'w',zipfile.ZIP_DEFLATED); [z.write(os.path.join(r,f)) for d in ('manifest','dex','res','resources.pb','assets') for r,_,fs in (os.walk(d) if os.path.isdir(d) else [('.',0,[d])]) for f in fs]; z.close()" "$OUT/base.zip" )
rm -f "$DIST/$NAME"
java -jar "$BUNDLETOOL" build-bundle --modules="$OUT/base.zip" --output="$DIST/$NAME"
if [ -n "${UPLOAD_KS:-}" ]; then
  echo "› Signatur mit Upload-Schlüssel"
  jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$UPLOAD_KS" -storepass:env UPLOAD_PASS "$DIST/$NAME" "${UPLOAD_ALIAS:-upload}" >/dev/null
  jarsigner -verify "$DIST/$NAME" | tail -1
else echo "! UNSIGNIERT – für Play UPLOAD_KS/UPLOAD_ALIAS/UPLOAD_PASS setzen"; fi
ls -la "$DIST/$NAME"
