# El mundo 3D: «Teatro de papel»

**Idea:** el juego es una maqueta de papel sobre una mesa con un mapa. El relieve son capas de papel recortado; la gente, dibujos a tinta puestos de pie. Todo sale de fórmulas en `src/papel.js`: no hay modelos, imágenes ni librerías.

## Un mundo, cinco lenguajes
| Lenguaje | Dónde se usa | Qué lo une a los demás |
|---|---|---|
| Geometría 3D | Suelo, río, grieta, cráteres, casas, puente, sacos | Contorno de tinta, trama de puntos y el mismo sol |
| Dibujo tradicional 2D | Tropas, vecinos, humo, silla | Está anclado al suelo, recibe luz y proyecta sombra |
| Vector | Casas (la receta plana levantada en 3D), banderas, flechas | Misma tinta y mismo grosor |
| Pixel art | Árboles, fuego, amapolas, aves, cruz de socorro | Borde de tinta y paleta de la época |
| Texto como mecánica | Lo que dices en la plaza, los gritos de los heridos, «La mesa» | Sale de quien habla y cambia las reglas |

## Biblia visual por familia
| Familia | Se construye con | Tamaño (unidades) | Regla |
|---|---|---|---|
| Terreno | Malla con curvas de nivel | 25 × 15; plaza, 24 × 21 | Nada llano: siempre se ve el canto de papel |
| Casas | `ED[época][tipo]` levantado en 3D | 1,5 a 3 | Techo del color de su orilla solo si es casa |
| Gente | Recorte de 128 px | Soldado 2,1; vecino 1,8 a 2,2 en la plaza | Cinco tonos según lo que piensa; ropa y sombrero por época |
| Plantas y fuego | Rejilla de 12 a 13 píxeles | 1 a 3 | Nunca se suaviza a la vista |
| Humo | Cinco nubes de tinta | 0,5 a 2,5 | Blanco protege; oscuro es una explosión |
| Memoria del campo | Cráter, rastro de camilla, amapola | — | Una amapola por cada muerto. Sin sangre explícita: el rastro es tinta |
| La mesa y el mapa | Curvas de nivel, costa y cuadrícula | Infinita | Siempre más apagada que la maqueta |

## La cámara
Una sola, que gira alrededor. Giro ±54°, inclinación de 17° a 66° y distancia limitada en cada escena, para que un recorte nunca se vea de canto. «Menos movimiento» le quita la entrada y los temblores.

## Decisiones técnicas
| Decisión | Por qué | Costo | Límite | Alternativa descartada |
|---|---|---|---|---|
| WebGL 2 propio | Un solo HTML, sin internet ni librerías | Se mantiene a mano | Sin WebGL 2 se usa la vista plana | Three.js: pesa más que todo el código del juego |
| Gente como recortes que miran a la cámara | Conserva el dibujo y cuesta dos triángulos por persona | Una lámina de 2048 × 1024 | No se ve la espalda | Modelos 3D con huesos |
| Sombra proyectada con plantilla | Sombra dura, como de papel | Una pasada más | Cae como si el suelo fuera plano | Mapa de sombras |
| Humo ordenado de atrás hacia adelante | Se mezcla bien | Ordenar cada cuadro | Hasta unos 150 | Partículas en la GPU |
| Reglas separadas del dibujo | La misma partida corre en 3D, en plano y en la barra | Dos vistas por mantener | — | Un motor que mezcle ambas |
| Las letras y las barras van en un lienzo 2D encima | Siempre se leen | Un lienzo más | No las tapa el relieve | Texto dentro de la GPU |
| Sin niveles de detalle | La escena entera son unos 20.000 triángulos en 7 llamadas | — | Si crece, habrá que ponerlos | LOD desde ya |

**Relojes separados:** las reglas avanzan con su propio paso (y se frenan al 30 % mientras dibujas una orden), la cámara va con el tiempo real y las poses con la distancia caminada.

## Cómo se degrada
1. Si el cuadro pasa de 25 ms, baja la resolución de la maqueta por pasos, hasta el 45 %.
2. Si aun así pasa de 44 ms, o se pierde la GPU, sigue la misma partida en la vista plana.
3. «Luz: ligera» quita las sombras y usa resolución simple. «Mundo en 3D» se puede apagar en Ajustes.

## Medidas
En Chromium, pantalla de 412 × 860, con el procesador frenado cuatro veces. **Es solo la parte del procesador: aquí no hay una GPU de verdad, así que no hay cuadros por segundo que prometer.**

| Escena | Mediana por cuadro | Meta |
|---|---|---|
| Plaza, 150 personas | 7,6 ms | 16 |
| Batalla que empieza | 1,2 ms | 16 |
| Batalla llena: 20 tropas, humo, heridos | 2,7 ms (4,3 en los peores) | 16 |
| Obra | 2,3 ms | 16 |
| Plaza en la vista plana | 12,9 ms | 16 |

Batalla llena: 18.048 triángulos de suelo, 1.350 de casas y sacos, 7 llamadas de dibujo.

## Probado y pendiente
✅ Los sombreadores compilan y las tres escenas se ven, con GPU simulada (SwiftShader) · respaldo plano · pérdida de la GPU a mitad de partida (`npm run prueba:maqueta`).
⏳ Velocidad, calor y batería en celulares y computadores reales · Safari en iPhone.
