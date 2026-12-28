#!/usr/bin/env bash
# APK sin Gradle: aapt2 + javac + d8 + zipalign + apksigner. La firma NUNCA va en el repositorio.
# Variables: ANDROID_BT (build-tools), ANDROID_JAR (android.jar), POL_KS (keystore) y POL_KS_PASS (su contraseña).
# POL_PRUEBA=1: llave temporal, otro paquete (.prueba) y otro nombre; se instala al lado de la oficial.
# Canal: web (gratis, todo abierto) o premium (tiendas de pago): bash tools/apk.sh [web|premium]
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"; CANAL=${1:-web}
BT=${ANDROID_BT:?Falta ANDROID_BT}; JAR=${ANDROID_JAR:?Falta ANDROID_JAR}
V=$(node -p "require('./package.json').version"); CODE=$(node -p "const [a,b,c]='$V'.split('.').map(Number);a*10000+b*100+c")
PKG=com.infinitetree.polarizacion; ETI="Polarización"; SUF=""; X=""
[ "$CANAL" = premium ] && { PKG=$PKG.completo; SUF=-Completo; }
B=$R/dist/apk; rm -rf "$B"; mkdir -p "$B/gen" "$B/classes" "$B/dex" "$B/assets"
if [ "${POL_PRUEBA:-0}" = 1 ]; then PKG=$PKG.prueba; ETI="$ETI (prueba)"; SUF="$SUF-prueba"; export POL_KS_PASS=prueba-local; POL_KS=$B/prueba.jks
  keytool -genkeypair -keystore "$POL_KS" -storepass "$POL_KS_PASS" -alias polarizacion -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Prueba" 2>/dev/null; fi
: "${POL_KS:?Falta POL_KS}" "${POL_KS_PASS:?Falta POL_KS_PASS}"
node tools/build.mjs "$CANAL"; cp "dist/$CANAL/index.html" "$B/assets/"
sed "s/android:label=\"Polarización\"/android:label=\"$ETI\"/" android/AndroidManifest.xml > "$B/AndroidManifest.xml"
"$BT/aapt2" compile --dir android/res -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" --manifest "$B/AndroidManifest.xml" --rename-manifest-package "$PKG" --java "$B/gen" --min-sdk-version 24 --target-sdk-version 35 --version-code "$CODE" --version-name "$V" -A "$B/assets" "$B/res.zip" --auto-add-overlay
javac --release 11 -encoding UTF-8 -nowarn -cp "$JAR" -d "$B/classes" $(find android/java "$B/gen" -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$B/dex" $(find "$B/classes" -name '*.class')
cp "$B/base.apk" "$B/a.apk"; (cd "$B/dex" && zip -q -j "$B/a.apk" classes.dex); "$BT/zipalign" -f 4 "$B/a.apk" "$B/b.apk"
mkdir -p dist/descargas; S="dist/descargas/Polarizacion$SUF-$V.apk"
"$BT/apksigner" sign --ks "$POL_KS" --ks-pass env:POL_KS_PASS --ks-key-alias "${POL_KS_ALIAS:-polarizacion}" --out "$S" "$B/b.apk"
"$BT/apksigner" verify --verbose "$S" | head -4; rm -rf "$B"; rm -f "$S.idsig"; ls -la "$S"
