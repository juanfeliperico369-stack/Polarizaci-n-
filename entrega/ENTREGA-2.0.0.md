# Entrega de Polarización 2.0.0 · 1‑ene‑2027

Para la IA central. Reúne todo lo que hizo esta sección, que **para y cierra aquí** por decisión del autor. No se empezó nada nuevo para esta entrega; lo que falta está en los § 4 y 5.

| | |
|---|---|
| Rama con todo | `claude/eloquent-ramanujan-eosbvm` (en `main` solo está el commit inicial) |
| PR | nº 1, abierto, sin unir |
| Último commit del juego | `0e3b7ee` |
| Todo en un archivo | `entrega/Polarizacion-2.0.0-TODO.html`: el juego, los documentos y el código. Se abre en cualquier navegador |
| Por dónde empezar | `docs/RELEVO.md` (mapa del código y trampas) → `docs/PLAN-VIVO.md` → `docs/BIBLIA.md` |
| Reporte del juego entero | `docs/REPORTE-COMPLETO.md` |
| Versiones 1.0.0 a 1.4.0 | `entrega/ENTREGA-1.4.0.md` |

## 1. Qué trae la 2.0.0
| Parte | Qué se hizo | Código | Documento |
|---|---|---|---|
| Mundo 3D | Plaza, batalla y ciudad como maqueta de papel en WebGL 2 propio, con respaldo plano | `src/papel.js`; vistas en `plaza.js`, `batalla.js`, `ciudad.js` | `docs/VISUAL-3D.md` |
| Controles | Arrastrar la carta, trazar la orden, rueda, cámara, teclas que se cambian y control de consola | `src/mando.js`, `gestos` y `cartaAlMundo` en `papel.js` | `docs/CONTROLES.md` |
| Batalla | Órdenes a un punto, humo, cráteres que protegen, rastro y amapolas | `src/batalla.js` | `docs/BIBLIA.md` |
| La mesa | Negociar con una de tres frases; el acuerdo pesa en la siguiente batalla de la campaña | `mesa` en `batalla.js`, `G.trato` en `campana.js` | `docs/BIBLIA.md` |
| Juego de fondo | La Guardia en la barra del computador y en la notificación de Android | `src/guardia.js`, `escritorio/`, `Segundo.java`, `PolSegundo.java` | `docs/REPORTE-COMPLETO.md` |
| El Mundo | El ejército se arrastra, el mapa abre cerca de la capital y H vuelve a ella | `src/mundo-ui.js` | `docs/CONTROLES.md` |
| Investigación | Cómo se juegan de verdad las referencias | — | `docs/INVESTIGACION.md` |

Cada pedido del autor, con su estado: `docs/PEDIDOS.md`.

## 2. Cómo verificarlo
```bash
npm run construir && npm run prueba      # lo mismo que corre la CI
npm run prueba:maqueta                   # 3D y controles (necesita Playwright)
npm run prueba:luz                       # luz y respaldo sin GPU
node pruebas/recorrido.mjs web '' es     # todas las pantallas; cambia «es» por otro idioma
node pruebas/rendimiento.mjs             # milisegundos por cuadro, solo procesador
```
La auditoría completa está escrita en `docs/PROMPT-AUDITORIA.md`; nadie la ha corrido todavía.

## 3. Qué se comprobó
- `npm run prueba` y la CI: bien. `prueba:maqueta` y `prueba:luz`: bien, con GPU simulada.
- Recorrido de pantallas en los nueve idiomas, celular y computador: sin avisos.
- Rendimiento dentro de la meta. Se midió antes de los últimos ajustes de cráteres y mapa; la batalla llena se volvió a medir después de los cráteres (2,7 ms).
- La APK y los programas de Windows, Mac y Linux se arman.

## 4. Qué no se ha comprobado
1. **Ningún aparato real:** ni la APK, ni los programas, ni la velocidad con una GPU de verdad.
2. **La notificación de Android solo se compiló.** En Chromium se simuló lo que entra y sale del juego, no la notificación.
3. **La tira sin marco de Windows solo se compiló:** falta ver que se pegue, se arrastre y se cierre bien.
4. El control de consola y el cambio de teclas no tienen prueba automática ni se probaron a mano.
5. Las batallas que nacen en El Mundo usan la vista 3D nueva, pero no se probaron entrando desde el mapa.
6. El paquete de Google Play: su manifiesto cambió y nunca se ha compilado. Tampoco iOS ni un lector de pantalla.
7. Ningún hablante nativo ha revisado los idiomas, incluidos los textos nuevos.

## 5. Qué falta o conviene revisar
1. **El equilibrio de La Guardia.** En la prueba, la oleada 8 se ganó 30 de 30 veces con la guardia en nivel 1, 5 y 11: no está demostrado que mejorarla haga falta. Mirar oleadas más altas.
2. **`G.trato` se guarda en cualquier batalla para un jugador**, también en las sueltas y las de El Mundo, y se gasta al empezar la siguiente de la campaña, aunque se pierda. Decidir si debe ser así.
3. **La ayuda del juego** (`AYUDA` en `pantallas.js`) describe los botones, no los gestos nuevos; esos están en Ajustes → Controles.
4. La política de privacidad (`web/privacidad.html`) no menciona la notificación opcional. No envía datos, pero conviene decirlo.
5. Siguen en 2D las viñetas, los decretos y el mapa de El Mundo. El control de consola no maneja ese mapa.
6. Los videos de YouTube de las referencias no se vieron: pidió verificación y no se saltó.
7. Propuestas sin empezar: `docs/PROPUESTAS.md`.

**Depende del autor:** unir el PR, activar Pages, enlace de donación, llave de Android, cuentas de tienda y búsqueda de marca (`docs/PREGUNTAS.md`).

## 6. Ojo al integrar
- **Al unir a `main` se dispara `publicar.yml`**, que publica la página si Pages está activo.
- **Los instaladores no están en el repositorio.** Se arman con `tools/apk.sh` y `tools/escritorio.sh`. El autor recibió todos los de la 2.0.0.
- **La llave de la APK de prueba es temporal** y cambia cada vez que se arma: para instalar otra hay que desinstalar la anterior, y con ella se pierde la partida. Antes se puede copiar desde Ajustes.
- El guardado sigue siendo `polarizacion.v1`. La 2.0.0 le agrega `guardia`, `trato` y `segundo`.
- Android pide un permiso nuevo, el de notificaciones, y solo si el jugador enciende la opción.
- **Otras ramas, que no son de esta sección:** `claude/happy-turing-9860l9` y `claude/bold-archimedes-28xeje` agregan `docs/PUENTE.md`, el puente entre las historias; no está integrado aquí. La segunda entra sin conflictos; la primera choca en `docs/PLAN-VIVO.md` (tres líneas). `claude/bold-keller-jmonhv` y `claude/upbeat-bell-dh083d` traen skills de otros juegos.
- No hay llaves, contraseñas ni datos personales en lo entregado.
