# Relevo · Polarización

> **Entrega de cierre (1‑ene‑2027):** `entrega/ENTREGA-2.0.0.md`. Esta sección de apoyo paró y cerró por decisión del autor; sigue la IA central del proyecto. Ahí está qué se hizo, cómo verificarlo y qué falta.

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

## Estado: 2.0.0, 31‑dic‑2026
**Nuevo en la 2.0.0**, comprobado en Chromium con GPU simulada: el 3D, los controles, la mesa, la guardia y lo que la notificación le devuelve al juego. Sin probar en aparatos reales. Detalle en `REPORTE-COMPLETO.md`.

**Funciona y se comprobó en Chromium:** las 24 pantallas en celular y computador, sin errores, en los nueve idiomas (con la historia traducida, sin frases sin traducir y sin textos que se salgan); las nueve partidas de El Mundo durante 120 turnos; guardar y seguir; la pantalla de anuncio; el modo barra en el navegador; hasta 17 ms por cuadro con el procesador frenado cuatro veces.

**La luz (1.3.0)** se comprobó con una GPU simulada: los sombreadores compilan, las pantallas se ven y, sin GPU, vuelve el dibujo plano. La velocidad en una GPU de celular no se ha medido.

**Se armó, pero nadie lo ha abierto en un aparato real:** la APK y los programas de Windows, Mac y Linux.

**No se ha probado ni compilado:** el paquete de Google Play con anuncios y compras (necesita Android SDK 36 y Gradle), iOS, y un lector de pantalla.

## El mapa del código
| Archivo | Qué tiene |
|---|---|
| `src/base.js` | Utilidades, guardado, idiomas (`T` para la interfaz, `L` para la historia) |
| `src/textos-ui.js` | Interfaz en nueve idiomas, separados por `\|`: es, en, fr, pt, it, ru, ja, zh, hi |
| `src/idiomas/<xx>.txt` | La historia en los otros siete idiomas: una línea por texto, `huella<TAB>traducción`. La huella sale del original `español\|inglés` |
| `src/epocas.js` | Las diez épocas, voces y cuaderno |
| `src/historia-1.js`, `historia-2.js` | Los cien niveles y los seis finales |
| `src/dilemas.js` | Los 40 dilemas de El Mundo |
| `src/dibujo.js` | Escenas, retratos, sillas, banderas |
| `src/luz.js` | La luz en WebGL: `paisaje()` para una escena, `Luz.pinta()` para lo demás, `Luz.globo()` y `Luz.mapa()` |
| `src/papel.js` | El mundo 3D: `Papel` (GPU), `Maqueta` (una escena), `gestos`, `cartaAlMundo`, láminas de recortes |
| `src/mando.js` | Teclas que se reasignan, control de consola y la pantalla de controles |
| `src/guardia.js` | La Guardia, el modo barra y `Segundo` (la notificación de Android) |
| `src/duelo.js` | Dos jugadores, reto del día y láminas (`verLamina`) |
| `src/plaza.js`, `decretos.js`, `ciudad.js`, `batalla.js` | Los cuatro juegos |
| `src/mapa.js` | Generado por `tools/mapa.mjs`. No se edita |
| `src/mundo-datos.js`, `mundo.js`, `mundo-ui.js` | Escenarios, reglas y pantalla de El Mundo |
| `src/sonido.js`, `taller.js`, `campana.js`, `pantallas.js`, `arranque.js` | Lo demás |
| `tools/build.mjs` | Junta todo. El orden está en `ORDEN` |

**Canales:** `web` y `pc` (gratis, todo abierto), `premium` (de pago, todo abierto) y `tienda` (Google Play: anuncios y compras).

**Puentes:** Android usa `PolNativo` (`anuncio`, `comprar`, `restaurar`, `preparar`, `privacidad`) y le contesta a `PolTrasAnuncio`, `PolTienda`, `PolAtras` y `PolBordes`. El escritorio usa `polBarra`; la página con `#barra` es la tira, que se mueve con `polMueve` (solo Windows) y se cierra con `polCierra`. La notificación usa `PolSegundo` (`activar`, `sale`, `vuelve`; `Segundo.java`) y avisa con `PolVuelve`.

## Trampas ya pagadas
- **Hay un solo lienzo 3D** (`Papel.cv`) y una sola `Maqueta` viva: crear otra suelta la anterior. El lienzo 2D va encima y tiene que limpiarse a transparente.
- `piso()` en JavaScript y el sombreador `suelo` calculan los cráteres por separado: si cambias uno, cambia el otro. Los cráteres se juntan con el máximo, no se suman; sumados levantaban torres.
- Una carta que se arrastra no se puede volver a crear a mitad del gesto: en la plaza, mientras se apunta, se llama `pinta(true)`.
- En las tropas, `u.f` (la fila) ya no es entera: compara con `Math.round(u.f)`.
- Los eventos `j.ev` de la batalla los consume la vista; la barra los vacía.
- Un permiso o un receptor nuevo de Android va en los dos manifiestos.
- **De a dos, los números cambian de lado:** en la batalla el lado 0 es la izquierda, que es la orilla **baja** (`polo(1)`); en la plaza el 0 es la orilla **alta** (`polo(0)`). `finDuelo` siempre recibe 0 alta, 1 baja.
- En la plaza de a dos, quien habla primero llevaba ventaja: por eso el orden es 1‑2‑2‑1 y se sortea quién empieza. «Señalar» no está en ese mazo porque la plaza se partía casi siempre. `pruebas/duelo.mjs` lo vigila.
- Android guarda la lámina con el puente `PolArchivo` (`Archivo.java`), sin permisos desde Android 10; en versiones anteriores pide hacer una captura.
- **La luz dibuja cada escena dos veces:** `dib(g)` corre sobre el color y sobre la ficha de materiales. No puede cambiar el estado del juego. Antes de pintar algo a otra distancia o de otro material, llama a `capa(g, distancia, material)`; en un lienzo normal no hace nada.
- En la ficha no entran degradados, tramas ni nada con `globalAlpha` menor que 0,99. La cara en sombra se reconoce porque su color sale de `oscuro()`.
- El navegador sin GPU rechaza la luz en automático; para probarla aquí hay que poner `G.aj.luz='alta'` (lo hace `pruebas/luz.mjs`).
- **Si cambias un texto de la historia, cambia su huella y sus siete traducciones dejan de usarse** (sale en inglés). `node tools/idiomas.mjs` avisa y `node tools/idiomas.mjs fr` lista lo que falta con su huella nueva.
- Las frases armadas con nombres van con `FR('es {0}|en {0}', [datos])`, nunca pegando pedazos: cada idioma las ordena distinto. En los dilemas, `{A}`, `{B}`, `{N}` y `{P}` van sin declinar: en ruso e hindi la frase se arma para que el nombre quede en nominativo.
- «Polarizzazione» también tiene su propio tamaño de título, como el ruso.
- `topojson.filter` borra geometrías: nunca emparejar por posición, siempre por `id`.
- `append(null)` escribía «null»; está arreglado en `base.js`.
- El mapa se dibuja una vez en una lámina y se reutiliza. Si algo no se refresca, mira `firmaD`.
- En ruso el título es más largo: tiene su propio tamaño en `estilo.css`.
- La página lleva una política de seguridad con la huella del código: un script agregado a mano al HTML ya armado no corre.
