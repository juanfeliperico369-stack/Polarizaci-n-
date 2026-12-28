# Llaves y secretos

> Aquí solo dice **qué** existe y **dónde** se guarda. Nunca un valor. Ninguna llave va en este repositorio, ni en un chat, ni en una captura.

| Qué | Para qué | Existe | Dónde debe vivir |
|---|---|---|---|
| Llave de firma de Android (`.jks`) y su contraseña | Firmar la APK y lo que se sube a Play. Si se pierde, no se puede actualizar la app | **No: la crea el autor** | Archivo en un disco y en una memoria aparte; la contraseña, en un gestor |
| Cuenta de Google Play Console | Publicar | No | Con verificación en dos pasos |
| Códigos de AdMob | Anuncios | Hoy están los de prueba de Google | `android/play/pol.properties`. No son secretos |
| Clave pública de licencias de Play | Comprobar compras | No | El mismo archivo. No es secreta |
| Cuentas de Steam, Epic, Microsoft, GOG, Amazon y Apple | Publicar | No | Gestor de contraseñas |
| Certificado de Windows y cuenta de firma de Mac | Quitar el aviso de «editor desconocido» | No | Aparte del repositorio |
| Enlace de donación | Botón de donar | No | `publicar.json`. Es público |

## Crear la llave de Android (una sola vez, en el equipo del autor)
```bash
keytool -genkeypair -v -keystore polarizacion.jks -alias polarizacion -keyalg RSA -keysize 4096 -validity 10000
```
Después: `POL_KS=ruta/polarizacion.jks POL_KS_PASS=… bash tools/apk.sh web`.

La APK que se entrega ahora está firmada con una llave **de prueba** que se borra al terminar: sirve para jugar, no para publicar. Se instala como «Polarización (prueba)» y una versión siguiente no la actualiza; hay que quitarla antes.

## Si una llave se filtra
1. Cambiarla en la tienda (Play permite pedir otra llave de subida). 2. Quitar el archivo no basta: queda en la historia de Git; se da por perdida. 3. Anotar la fecha en `BITACORA.md`, sin el valor.
