#!/usr/bin/env bash
# Paquete para Google Play (AAB) con compras y anuncios. Sale en dist/play/. Pasos y cuentas: docs/LANZAMIENTO.md
# Variables: ANDROID_HOME (con platforms/android-36 y build-tools/36.0.0), POL_KS y POL_KS_PASS (la llave del titular).
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); P=$R/android/play
export POL_VERSION=$(node -p "require('$R/package.json').version") POL_CODE=${POL_CODE:?Falta POL_CODE: un número más alto que el del envío anterior}
: "${ANDROID_HOME:?Falta ANDROID_HOME}"; : "${POL_KS:?Falta POL_KS}"; : "${POL_KS_PASS:?Falta POL_KS_PASS}"
B=$R/dist/play; mkdir -p "$B/juego"; export POL_ASSETS=$B/juego
(cd "$R" && node tools/build.mjs tienda && cp dist/tienda/index.html "$B/juego/")
gradle -p "$P" --no-daemon --console=plain --project-cache-dir "$B/cache" ${GRADLE_EXTRA:-} bundleRelease lintVitalRelease
SUF=""; grep -q '^admob.app=ca-app-pub-3940256099942544' "$P/pol.properties" && SUF="-anuncios-de-prueba"
cp "$P/build/outputs/bundle/release/"*.aab "$B/Polarizacion-$POL_VERSION-play$SUF.aab"
[ -z "$SUF" ] || echo "OJO: lleva los códigos de anuncios DE PRUEBA de Google. Sirve para la prueba interna, no para publicar."
ls -la "$B"/*.aab
