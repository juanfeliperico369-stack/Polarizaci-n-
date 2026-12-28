#!/usr/bin/env bash
# Arma Polarización para Windows, Mac (Intel y Apple) y Linux con Go. Dos librerías libres, fijadas en escritorio/go.sum.
#   bash tools/escritorio.sh          → edición normal (descargas gratis de la página)
#   bash tools/escritorio.sh pago     → edición de pago (Steam, Epic, Microsoft, Amazon): todo abierto y sin anuncios
# RSRC (opcional): programa github.com/akavel/rsrc, para ponerle el ícono al .exe.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"
ED=${1:-normal}; V=$(node -p "require('./package.json').version"); S=$([ "$ED" = pago ] && echo "-Completo" || echo "")
D=dist/escritorio$S; rm -rf "$D"; mkdir -p "$D/obra"; cp escritorio/go.mod escritorio/go.sum escritorio/*.go "$D/obra/"
C=$([ "$ED" = pago ] && echo premium || echo pc); node tools/build.mjs "$C"; cp "dist/$C/index.html" "$D/obra/"
python3 tools/iconos_escritorio.py web "$D/obra"
export CGO_ENABLED=0; G="go build -trimpath -buildvcs=false"
cd "$D/obra"
if [ -n "${RSRC:-}" ]; then "$RSRC" -ico pol.ico -o pol_windows_amd64.syso; fi
GOOS=windows GOARCH=amd64 $G -ldflags "-s -w -H windowsgui" -o w/Polarizacion.exe .
GOOS=windows GOARCH=386 $G -ldflags "-s -w -H windowsgui" -o w32/Polarizacion.exe .
GOOS=windows GOARCH=arm64 $G -ldflags "-s -w -H windowsgui" -o wa/Polarizacion.exe .
GOOS=darwin GOARCH=amd64 $G -ldflags "-s -w" -o m-amd64 . ; GOOS=darwin GOARCH=arm64 $G -ldflags "-s -w" -o m-arm64 .
GOOS=linux GOARCH=amd64 $G -ldflags "-s -w" -o l-x64 .
GOOS=linux GOARCH=arm64 $G -ldflags "-s -w" -o l-arm64 .
# Windows: un solo programa
(cd w && zip -q9 "../../Polarizacion$S-$V-Windows-64bits.zip" Polarizacion.exe)
(cd w32 && zip -q9 "../../Polarizacion$S-$V-Windows-32bits.zip" Polarizacion.exe)
(cd wa && zip -q9 "../../Polarizacion$S-$V-Windows-ARM.zip" Polarizacion.exe)
# Mac: aplicación universal
A="Polarización.app/Contents"; mkdir -p "$A/MacOS" "$A/Resources"
python3 "$R/tools/iconos_escritorio.py" --universal m-amd64 m-arm64 "$A/MacOS/Polarizacion"; chmod +x "$A/MacOS/Polarizacion"; cp pol.icns "$A/Resources/"
cat > "$A/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Polarización</string><key>CFBundleDisplayName</key><string>Polarización</string>
<key>CFBundleIdentifier</key><string>com.infinitetree.polarizacion</string><key>CFBundleExecutable</key><string>Polarizacion</string>
<key>CFBundleIconFile</key><string>pol</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$V</string><key>CFBundleVersion</key><string>$V</string>
<key>LSMinimumSystemVersion</key><string>11.0</string><key>LSApplicationCategoryType</key><string>public.app-category.strategy-games</string>
<key>NSHumanReadableCopyright</key><string>© 2026 OneZero · Infinite Tree</string>
</dict></plist>
P
zip -qry9 "../Polarizacion$S-$V-Mac.zip" "Polarización.app"
# Linux: programa, ícono e instalador del acceso directo
mkdir -p Polarizacion; cp "$R/web/icono-512.png" Polarizacion/polarizacion.png
cat > Polarizacion/instalar.sh <<'P'
#!/bin/sh
# Pone Polarización en el menú de aplicaciones (solo para tu usuario). No necesita permisos de administrador.
set -e
A=$(cd "$(dirname "$0")" && pwd); D="${XDG_DATA_HOME:-$HOME/.local/share}"
mkdir -p "$D/polarizacion" "$D/applications"
cp "$A/Polarizacion" "$A/polarizacion.png" "$D/polarizacion/"; chmod +x "$D/polarizacion/Polarizacion"
printf '[Desktop Entry]\nType=Application\nName=Polarización\nExec="%s"\nIcon=%s\nCategories=Game;StrategyGame;\nStartupWMClass=Polarizacion\n' "$D/polarizacion/Polarizacion" "$D/polarizacion/polarizacion.png" > "$D/applications/polarizacion.desktop"
printf '[Desktop Entry]\nType=Application\nName=Polarización: La Capital en barra\nExec="%s" --barra\nIcon=%s\nCategories=Game;StrategyGame;\n' "$D/polarizacion/Polarizacion" "$D/polarizacion/polarizacion.png" > "$D/applications/polarizacion-barra.desktop"
echo "Listo: busca Polarización en tu menú."
P
chmod +x Polarizacion/instalar.sh
for A in x64 arm64; do cp "l-$A" Polarizacion/Polarizacion; chmod +x Polarizacion/Polarizacion; tar -czf "../Polarizacion$S-$V-Linux-$A.tar.gz" Polarizacion; done
cd "$R"; rm -rf "$D/obra"; mkdir -p dist/descargas; mv "$D"/*.zip "$D"/*.tar.gz dist/descargas/; rmdir "$D"; ls -la dist/descargas
