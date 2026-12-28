# Simulación de ganancias

> Sale de `node tools/simulacion.mjs`: 20 mil escenarios por plan, 24 meses. **No es un pronóstico:** casi todos los supuestos son propios, porque el juego todavía no tiene jugadores. Cuando haya datos reales, se cambian arriba en el script y se vuelve a correr.

**En una frase:** lo más probable es recuperar lo gastado y ganar poco; las cifras grandes existen, pero dependen de que mucha gente se entere del juego, no de meter más anuncios.

## Resultado (US$, después de comisiones de las tiendas, antes de impuestos)

| Plan | Ingresos en 24 meses: caso malo · medio · bueno | Queda después de gastos: malo · medio · bueno | Recupera lo gastado | Pasa de 10.000 |
|---|---|---|---|---|
| A · Google Play y página web | 230 · 620 · 1.760 | −170 · 230 · 1.360 | 71 % | 0 % |
| B · A + Steam y tiendas de computador | 540 · 1.630 · 6.970 | 45 · 1.130 · 6.470 | 92 % | 6 % |
| C · B con comunidad activa | 1.110 · 3.580 · 15.910 | 610 · 3.090 · 15.410 | 99 % | 18 % |
| D · C + iOS y DLC en el segundo año | 1.400 · 4.600 · 21.460 | 700 · 3.910 · 20.760 | 98 % | 25 % |

Malo: 1 de cada 10 escenarios queda por debajo. Bueno: 1 de cada 10 queda por encima.

## De dónde sale el dinero (promedio, US$)

| Plan | Anuncios | Compras en Play | Steam | Otras tiendas | Donaciones | DLC e iOS |
|---|---|---|---|---|---|---|
| A | 100 | 470 | 0 | 0 | 270 | 0 |
| B | 100 | 470 | 2.410 | 470 | 270 | 0 |
| C | 240 | 1.140 | 5.650 | 1.090 | 430 | 0 |
| D | 240 | 1.140 | 5.610 | 1.100 | 440 | 2.770 |

El promedio es mucho más alto que el caso del medio: unos pocos escenarios muy buenos lo suben.

## Los supuestos

| Qué | Mínimo · probable · máximo | De dónde sale |
|---|---|---|
| Instalaciones del primer mes en Google Play, sin publicidad pagada | 40 · 300 · 4000 | Supuesto propio |
| Instalaciones de un mes frente al anterior | 0,92 · 0,96 · 1,01 | Supuesto propio |
| Niveles que termina cada jugador, y por tanto anuncios que ve | 1,5 · 5 · 18 | Supuesto propio; de 100 personas, menos de 1 sigue al día 30 en un juego del medio (GameAnalytics 2026) |
| US$ por cada mil anuncios, con público sobre todo de América Latina | 1 · 2,5 · 7 | Supuesto propio: en países de primer nivel los reportes hablan de 10 a 25; para la región no hallamos cifra pública |
| Parte de los anuncios que sí aparecen (hay quien juega sin internet) | 0,4 · 0,7 · 0,92 | Supuesto propio |
| Jugadores que compran «todo abierto» (US$ 5) | 0,002 · 0,008 · 0,02 | Supuesto propio |
| Compras de un objeto suelto (US$ 0,99) por jugador | 0,002 · 0,006 · 0,02 | Supuesto propio |
| Epic, Microsoft, Amazon y GOG, como parte de lo que venda Steam | 0,03 · 0,12 · 0,3 | Supuesto propio |
| Donaciones al mes, US$ | 0,5 · 8 · 80 | Supuesto propio |
| Venta bruta en Steam en su vida: caso del medio US$ 900, con mucha dispersión | — | Entre los US$ 249 de mediana de todo lo publicado en 2025 y los US$ 1.728 de los juegos pagos de 2026 |

Gastos contados: cuenta de Google Play US$ 25 (una vez), Steam US$ 100 por juego, dominio US$ 15 al año, marca en Colombia para una clase (unos US$ 340 al cambio, por confirmar) y Apple US$ 99 al año en el plan D. No se cuenta el tiempo del autor.

## Lo que enseñan los números

1. **Cien niveles no son cien anuncios vistos.** La mayoría deja un juego gratis en los primeros días; el supuesto es de cinco. Por eso importa más el nivel 1 que el anuncio 100.
2. **Un jugador que compra todo (US$ 5) vale lo mismo que uno que viera unos 1.700 anuncios** a la tarifa probable. El anuncio financia; la compra es el negocio.
3. **La comunidad pesa más que otra tienda.** Duplicar a los que llegan duplica todas las filas.
4. **Steam es una lotería con muchas boletas malas:** la mitad de los juegos no llega a mil dólares. Se entra porque cuesta poco y porque ahí vive este género.

## Fuentes

- Mediana de Steam 2025: [80 Level](https://80.lv/articles/analysts-report-drop-in-game-revenue-on-steam-despite-growing-number-of-releases) y [Levvvel](https://levvvel.com/statistics/indie-gaming/).
- Retención en móviles: [GameAnalytics, resumido por GameDev Reports](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game).
- Tarifas de anuncios: [Playio](https://blog.playio.co).
