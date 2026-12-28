# Lanzamiento escalonado

## El orden
| Etapa | Qué sale | Condición para pasar |
|---|---|---|
| 0 · Casa | El autor juega; se corrige | El autor dice «listo» |
| 1 · Web | La página oficial, gratis | 50 personas jugaron y se arregló lo que más confundió |
| 2 · Prueba cerrada de Play | 12 personas durante 14 días seguidos | Google exige esa prueba a las cuentas personales nuevas |
| 3 · Google Play | Colombia y América Latina primero, después el resto | 4 estrellas o más, sin fallas graves |
| 4 · Steam | Página «Próximamente» desde la etapa 1; demo = las dos primeras épocas | Al menos 1.000 listas de deseos, o seis meses de página |
| 5 · Microsoft, Epic, GOG, Amazon, itch.io | La misma versión de pago | Steam estable |
| 6 · iOS | Se necesita un Mac y US$ 99 al año | Play o Steam lo pagan |
| 7 · DLC «After Apocalypse» | `../PROPUESTAS.md` | 5.000 jugadores o decisión del autor |

## Calendario propuesto (si el autor aprueba en enero)
- **Enero 2027:** jugar, corregir, web, derechos de autor, búsqueda de marca, página de Steam.
- **Febrero:** prueba cerrada de Play y revisión de idiomas.
- **Marzo:** Google Play en América Latina.
- **Abril y mayo:** resto del mundo y demo de Steam en un festival de estrategia o de narrativa.
- **Junio:** Steam.

Conviene no coincidir con las grandes ofertas de Steam ni con un estreno grande del género.

## Cómo se arma cada paquete
| Tienda | Comando | Falta |
|---|---|---|
| Web | `node tools/sitio.mjs`, o el flujo «Publicar la página» desde `main` | Activar Pages: Settings → Pages → GitHub Actions |
| APK directa | `bash tools/apk.sh web` con la llave del titular | Crear la llave |
| Google Play | `POL_CODE=2 bash tools/aab.sh` | Android SDK 36, Gradle, llave, códigos de AdMob en `android/play/pol.properties` y crear los productos |
| Steam, Epic, GOG, itch | `bash tools/escritorio.sh pago` | Cuentas; firma de Windows y Mac (opcional al principio) |
| Microsoft Store | El mismo programa empaquetado en MSIX | Cuenta |
| Amazon | `bash tools/apk.sh premium` | Cuenta |

**Productos de Google Play:** `todo`, `donar_1`, `donar_3`, `donar_5`, `donar_10` y los 34 objetos (`tinta_carbon`, `silla_altar`…). La lista exacta está al principio de `android/play/java/com/infinitetree/polarizacion/Tienda.java`.

**Android desde 2026:** Google exige que el desarrollador de cualquier app, también de APK sueltas, esté verificado. Empezó en Brasil, Indonesia, Singapur y Tailandia el 30‑sep‑2026 y sigue en el resto del mundo en 2027.

## Textos de tienda
**Corto (80 letras):** Dividir te hace fuerte. Hasta que no queda nada que dividir.

**Largo:**
> Gobierna un país que se parte por la mitad. Una novela gráfica de cien niveles, de la primera aldea al último cielo, donde cada decisión vuelve siglos después. O escoge cualquier nación del mundo, en nueve momentos de la historia, y llévala como quieras: 914 provincias reales, diplomacia, ciencia, guerra y un reloj del fin que corre para todos.
>
> · Cuatro juegos: la plaza, los decretos, la obra y la batalla
> · Seis finales y seis fines del mundo
> · Una capital que crece sola, también en una tira sobre la barra de tareas
> · Sin conexión, sin cuentas; la partida es tuya
> · Todo se gana jugando

**Etiquetas:** estrategia, gran estrategia, novela gráfica, política, historia alternativa, decisiones, un jugador, 2D, inactivo.

**Imágenes:** `node tools/fotos.mjs es carpeta` las toma del juego, en cualquier idioma.

## Fuentes
- [Verificación de desarrolladores de Android](https://developer.android.com/developer-verification/guides)
- [Requisito de los 12 probadores](https://www.testerscommunity.com/blog/google-play-developer-verification-2026) (fuente no oficial; confirmar en Play Console)
