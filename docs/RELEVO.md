# Relevo · Polarización

## Prompt para la IA que sigue
*Copia desde aquí.*

> Continúas **Polarización**, juego de historia, política y estrategia de OneZero · Infinite Tree, en `juanfeliperico369-stack/Polarizaci-n-`. Rama con lo último: `claude/eloquent-ramanujan-eosbvm` (o `main`, si ya se unió).
>
> **Lee, en este orden:** `docs/RELEVO.md` completo → `docs/PLAN-VIVO.md` → `docs/BIBLIA.md` → la skill `polarizacion-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`) → `PROTOCOLO-AUTOR.md`. Lo demás, solo si tu tarea lo pide.
>
> **Reglas del autor:**
> 1. Tres propósitos: cada versión profesional y completa; diseño original, inspirado y nunca copiado; divertido, intuitivo y profundo.
> 2. Sé quirúrgico y gasta poco. Comprueba con sintaxis y conexiones (`npm run construir && npm run prueba`, unos segundos). Las pruebas largas, cuando él las pida o en la auditoría.
> 3. Poco chat y sin capturas obvias. Si algo pide más esfuerzo, díselo.
> 4. No audites a las otras IA: suma. Las fallas las dice él y se corrigen.
> 5. Rama y PR; nadie sube directo a `main`; nunca `push --force`. Nunca llaves ni datos personales. Ningún nombre de IA en lo que ve el jugador.
> 6. Un solo HTML sin internet, español de Colombia, no romper `polarizacion.v1`, ningún material ajeno.
> 7. Tienes permiso para proponer ideas y mejorar lo que veas. Lo que dependa de él va a `docs/PREGUNTAS.md` con lo que decidiste mientras tanto.
>
> **Al terminar:** estados en `PLAN-VIVO.md` y `PEDIDOS.md`, una línea en `BITACORA.md`, `node tools/historia.mjs` si tocaste la historia, y este relevo al día.

## Estado: 1.0.0, 28‑dic‑2026
**Funciona y se comprobó en Chromium:** las 24 pantallas en celular y computador, sin errores, en español (web), hindi (tienda), ruso (computador) y japonés; las nueve partidas de El Mundo durante 120 turnos; guardar y seguir; la pantalla de anuncio; el modo barra en el navegador; hasta 17 ms por cuadro con el procesador frenado cuatro veces.

**Se armó, pero nadie lo ha abierto en un aparato real:** la APK y los programas de Windows, Mac y Linux.

**No se ha probado ni compilado:** el paquete de Google Play con anuncios y compras (necesita Android SDK 36 y Gradle), iOS, y un lector de pantalla.

## El mapa del código
| Archivo | Qué tiene |
|---|---|
| `src/base.js` | Utilidades, guardado, idiomas (`T` para la interfaz, `L` para la historia) |
| `src/textos-ui.js` | Interfaz en nueve idiomas, separados por `\|`: es, en, fr, pt, it, ru, ja, zh, hi |
| `src/epocas.js` | Las diez épocas, voces y cuaderno |
| `src/historia-1.js`, `historia-2.js` | Los cien niveles y los seis finales |
| `src/dilemas.js` | Los 40 dilemas de El Mundo |
| `src/dibujo.js` | Escenas, retratos, sillas, banderas |
| `src/plaza.js`, `decretos.js`, `ciudad.js`, `batalla.js` | Los cuatro juegos |
| `src/mapa.js` | Generado por `tools/mapa.mjs`. No se edita |
| `src/mundo-datos.js`, `mundo.js`, `mundo-ui.js` | Escenarios, reglas y pantalla de El Mundo |
| `src/sonido.js`, `taller.js`, `campana.js`, `pantallas.js`, `arranque.js` | Lo demás |
| `tools/build.mjs` | Junta todo. El orden está en `ORDEN` |

**Canales:** `web` y `pc` (gratis, todo abierto), `premium` (de pago, todo abierto) y `tienda` (Google Play: anuncios y compras).

**Puentes:** Android usa `PolNativo` (`anuncio`, `comprar`, `restaurar`, `preparar`, `privacidad`) y le contesta a `PolTrasAnuncio`, `PolTienda`, `PolAtras` y `PolBordes`. El escritorio usa `polBarra`; la página con `#barra` es la tira.

## Trampas ya pagadas
- `topojson.filter` borra geometrías: nunca emparejar por posición, siempre por `id`.
- `append(null)` escribía «null»; está arreglado en `base.js`.
- El mapa se dibuja una vez en una lámina y se reutiliza. Si algo no se refresca, mira `firmaD`.
- En ruso el título es más largo: tiene su propio tamaño en `estilo.css`.
- La página lleva una política de seguridad con la huella del código: un script agregado a mano al HTML ya armado no corre.
