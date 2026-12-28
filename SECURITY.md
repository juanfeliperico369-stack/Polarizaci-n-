# Seguridad

- **Cómo avisar de una falla:** en este repositorio, Security → Report a vulnerability. No abras un issue público.
- **Datos:** el juego no recoge ninguno. La versión gratuita de Google Play muestra anuncios de Google; ver `web/privacidad.html`.
- **La página** solo corre el código del juego, por su huella, y no se conecta a otros sitios.
- **La partida pegada como texto** se revisa antes de usarse; nunca se ejecuta.
- **Android:** la APK directa no pide internet. La WebView solo abre el juego; otro enlace https va al navegador.
- **Escritorio:** la página solo puede pedir abrir una dirección https, el modo barra y la pantalla completa. No abre puertos.
- **Llaves:** nunca en el repositorio. Qué existe y dónde vive: `docs/LLAVES.md`.
