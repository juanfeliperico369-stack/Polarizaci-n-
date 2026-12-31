# Documento de arte

**Idea:** una novela gráfica impresa en un periódico que alguien partió por la mitad.

## Reglas
1. **Dos colores en pugna:** naranja `#ff6b2c` y verde azulado `#17b3a3`. Siempre a lado y lado, nunca mezclados, salvo en los finales que unen. Hay tres paletas; dos sirven para quien no distingue bien los colores.
2. **Tinta y papel:** negro `#0c0a10` y blanco de periódico `#eef0f2`. Líneas gruesas, sombras planas, trama de puntos.
3. **Cada época cambia de piel:** cielo, sol, suelo, muros, techos, forma de las casas, tropas y un color de acento. La época 1 es barro y la 10, neón de órbita.
4. **La diagonal** es la firma: viñetas, botones y paneles se cortan en ángulo, como la grieta.
5. **Caras partidas:** media cara en luz y media en sombra. Nadie es del todo una cosa.
6. **Nada de sangre.** El peso lo dan el tamaño, el silencio y la gente que falta.

## Letras
Sofia Sans Extra Condensed 900 para títulos y Sofia Sans para leer. Son libres (licencia OFL, en `src/letras/`). Tienen latín y cirílico; japonés, chino e hindi usan las letras del sistema.

## Cómo se dibuja
Todo es código: `src/dibujo.js` (escenas, retratos, sillas, banderas), `src/ciudad.js`, `src/batalla.js`, `src/plaza.js`, `src/mundo-ui.js` y `planetaRoto` en `src/pantallas.js`. No hay imágenes adentro. El mapa sale de Natural Earth, de dominio público. Los íconos y las fotos salen del mismo dibujo: `node tools/iconos.mjs` y `node tools/fotos.mjs`.

## La luz (desde la 1.3.0)
El dibujo de tinta sigue mandando: da el color, el contorno y la trama. `src/luz.js` lo dibuja una segunda vez con colores en clave (distancia, giro de la cara, rugosidad) y la GPU calcula la luz. No hay imágenes, librerías ni modelos adentro. Las sombras y el sol conservan la trama de puntos para que siga pareciendo impreso.

| Recurso | Cómo se hizo | Dónde se ve |
|---|---|---|
| Ruido procedural | Una textura de ruido creada al arrancar | Todo |
| Relieve (normal maps) y rugosidad | Se calculan del ruido y de la cara de cada pieza | Muros, suelo, montes, silla, mapa |
| Materiales PBR | Brillo GGX con Fresnel, según el material | Escenas, Capital, Plaza, Batalla |
| Oclusión ambiental y sombra direccional suave | En pantalla, con la distancia de cada capa | Escenas, Capital, Plaza, Batalla |
| Cielo HDR panorámico y contraste alto | Cielo calculado, con más rango que la pantalla | Escenas, Capital, Batalla, Decretos |
| Nubes volumétricas | Siete pasos por un ruido en 3D, con luz propia | Los mismos cielos; las del globo son una capa |
| Luz volumétrica y niebla | Rayos desde el sol y bruma por distancia | Las mismas |
| Dispersión atmosférica | Lo lejano toma el color del cielo; atardecer cálido | Las mismas y el borde del globo |
| Día y noche | Sol, luna, estrellas y ventanas; una vuelta en cuatro minutos | Escenas, Capital, Batalla, Decretos |
| Reflejo planar, cáustica y Fresnel | El río refleja lo que está arriba del horizonte | Escenas y Capital |
| Dispersión bajo la piel | La luz se cuela en rojo por el borde de la sombra | Retratos y gente de la Capital |
| Luz de borde | Filo claro del lado del sol | Casas, silla, retratos |
| Partículas | Brasas, polvo, nieve, hollín, esporas: una por época | Cielos y retratos |
| Desenfoque de movimiento | Según la velocidad de la cámara y la cercanía | La entrada a cada escena y al mover el puntero |
| Resplandor, ACES y etalonaje | Al final, con una gradación por época | Todo menos el mapa |
| Geometría procedural | Casas, montes, globo y sillas son fórmulas | Todo |

**Lo que no lleva, a propósito:** el mapa de El Mundo solo tiene relieve de papel, costa y sombra, para que se lea; los soldados y la gente de la Plaza siguen en tinta plana sobre el suelo iluminado (los soldados, con sombra según el sol); el modo barra es plano para no gastar batería.

**Ajuste «Luz y relieve»:** automática (baja la resolución si el aparato no da, y si aún no da vuelve al dibujo plano), alta, ligera y apagada. «Menos movimiento» deja quietos la hora, la cámara y el desenfoque.

## Sonido
También es código (`src/sonido.js`): música que se arma sola, con una escala y un timbre por época, y que se tensa con la polarización.

## Interfaz
Botones de 44 px o más, una sola acción amarilla por pantalla, textos cortos. Se prueba en 412 × 860 y en 1366 × 768.

## Lo que falta pulir
Clima en el mapa de El Mundo. Desde la 1.4.0 los retratos hablan, respiran y fruncen el ceño (`GESTO`), los soldados caminan con rodillas y las batallas tienen lluvia, niebla, nieve y viento dibujados en tinta.

## El mundo 3D (desde la 2.0.0)
La plaza, la batalla y la ciudad son una maqueta de papel sobre una mesa con un mapa. Reglas, tabla de decisiones y biblia visual: `VISUAL-3D.md`. En esas tres pantallas la tabla de arriba describe la vista plana de respaldo.
