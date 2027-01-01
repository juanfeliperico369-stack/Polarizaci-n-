# Reporte completo · Polarización 2.0.0 · 31‑dic‑2026

**En una frase:** un juego de historia, política y guerra donde dividir a la gente da poder rápido y deja un país partido. Es un solo archivo, sin internet, en nueve idiomas.

## Qué se juega
| Parte | Qué es | Estado |
|---|---|---|
| La Silla | Campaña de 100 niveles en diez épocas, con decisiones que vuelven y seis finales | ✅ |
| La Plaza | 150 personas con opinión propia. La grieta del suelo se abre de verdad con la polarización | ✅ 3D desde la 2.0 |
| La Batalla | Tres filas, trincheras, humo, cráteres y heridos de los dos lados | ✅ 3D desde la 2.0 |
| La mesa | La negociación: tus palabras sirven solo si tus hechos las respaldan, y el acuerdo pesa en la batalla siguiente de la campaña | ✅ nueva |
| Los Decretos | Gobernar con cuatro reservas | ✅ |
| La Obra y La Capital | Una ciudad de dos orillas con un puente. Crece sola hasta doce horas | ✅ 3D desde la 2.0 |
| La Guardia | Oleadas que no se acaban, para jugar de fondo | ✅ nueva |
| El Mundo | 914 provincias, nueve escenarios, seis fines del mundo | ✅ mapa 2D y globo |
| Dos jugadores, reto del día, partidas sueltas, Taller, Cuaderno | — | ✅ |

## Jugar de fondo
- **Windows:** `Modo barra` abre una tira sin marco pegada encima de la barra de tareas. La guardia pelea sola; con un toque rescatas, cobras, mejoras o respondes una consulta. Se arrastra desde el cielo del dibujo y se cierra con ×. Windows no deja meter una ventana *dentro* de su barra: queda justo encima. En Mac y Linux es una ventana delgada que flota; en Chrome y Edge, una ventana flotante.
- **Android:** en Ajustes, «Jugar desde las notificaciones». Al salir queda una notificación con la ciudad, lo que ha producido y una consulta: decides y recoges sin abrir el juego, y al volver todo se aplica. Son hasta seis consultas por salida. No deja ningún servicio prendido.
- **iPhone y web en el celular:** no se puede; el sistema no permite una notificación así desde una página.

## Qué se probó y cómo
| Prueba | Resultado |
|---|---|
| Reglas, historia, mapa, textos e idiomas (`npm run prueba`) | ✅ |
| Todas las pantallas en celular y computador, en los nueve idiomas | ✅ sin errores ni textos cortados |
| 3D y controles con arrastres y teclas simulados (`npm run prueba:maqueta`) | ✅ |
| Luz y respaldo sin GPU (`npm run prueba:luz`) | ✅ |
| Rendimiento: solo procesador, frenado cuatro veces | ✅ por debajo de 16 ms en juego; portada, 21,5 con meta de 33 |
| Equilibrio, nivel 84 a 100 | Rescatando se gana 95 a 100 %; solo a la fuerza, 13 a 65 % |
| Lo que la barra y la notificación le mandan al juego | ✅ simulado en Chromium |
| APK y programas de escritorio | ✅ se arman · ⏳ **nadie los ha abierto en un aparato real** |

## Lo que no se ha comprobado
- La notificación en un Android, la tira sin marco en un Windows y el control de consola.
- Los cuadros por segundo con GPU de verdad, el calor y la batería.
- El paquete de Google Play con anuncios y compras, iOS y un lector de pantalla.
- Las traducciones, con hablantes nativos.
- Los videos de YouTube de los juegos de referencia: YouTube pidió verificación y no se saltó (`INVESTIGACION.md`).

## Lo que depende del autor
1. Jugarlo en su celular y su Windows, y decir qué aburre o no se entiende.
2. Unir el PR nº 1 y activar GitHub Pages.
3. Enlace de donación, llave de Android, cuentas de tienda y búsqueda de marca.

## Dónde está todo
| Qué | Dónde |
|---|---|
| El juego | `dist/web/index.html` (se arma con `npm run construir`) |
| Todo en un archivo: juego, documentos y código | `entrega/Polarizacion-2.0.0-TODO.html` |
| Instaladores | `dist/descargas/` (se arman con los comandos del relevo; no se guardan en el repositorio) |
| Estilo y técnica del 3D | `VISUAL-3D.md` |
| Controles | `CONTROLES.md` |
| Reglas e historia | `BIBLIA.md`, `HISTORIA.md` |
| Negocio y lanzamiento | `negocio/` |
| Plan y relevo | `PLAN-VIVO.md`, `RELEVO.md` |
