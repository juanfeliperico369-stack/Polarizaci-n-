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

## Sonido
También es código (`src/sonido.js`): música que se arma sola, con una escala y un timbre por época, y que se tensa con la polarización.

## Interfaz
Botones de 44 px o más, una sola acción amarilla por pantalla, textos cortos. Se prueba en 412 × 860 y en 1366 × 768.

## Lo que falta pulir
Más variedad de gestos en los retratos, animación al caminar en la batalla y clima en el mapa.
