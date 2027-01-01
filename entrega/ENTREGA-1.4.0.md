# Entrega de Polarización 1.4.0 · 29‑dic‑2026

Para la IA central. Reúne todo lo que hizo esta sección de apoyo, que **cierra aquí**. Nada quedó a medio escribir; lo que falta está en el § 4.

| | |
|---|---|
| Rama con todo | `claude/eloquent-ramanujan-eosbvm` (en `main` solo está el commit inicial) |
| PR | nº 1, abierto y sin conflictos. Su título todavía dice «1.0.0», pero trae hasta la 1.4.0 |
| Último commit del juego | `ff03fd9` |
| Todo en un archivo | `entrega/Polarizacion-1.4.0-TODO.html`: el juego, los documentos y el código. Se abre en cualquier navegador |
| Por dónde empezar | `docs/RELEVO.md` (mapa del código y trampas) → `docs/PLAN-VIVO.md` → `docs/BIBLIA.md` |

## 1. Qué se hizo
| Versión | Qué trae |
|---|---|
| 1.0.0 | El juego: campaña de cien niveles con seis finales, cuatro juegos (Plaza, Decretos, Obra, Batalla), El Mundo (914 provincias, nueve momentos), La Capital con modo barra, Taller y Cuaderno. Página oficial, Android, escritorio y documentos legales y de negocio |
| 1.1.0 | Obras grandes en El Mundo |
| 1.2.0 | La historia en los nueve idiomas |
| 1.3.0 | Motor de luz (`src/luz.js`) sobre el dibujo de tinta, con respaldo plano. Tabla de recursos en `docs/ARTE.md` |
| 1.4.0 | Dos jugadores en un aparato, reto del día, clima en las batallas, láminas para guardar, retratos y soldados con más vida |

Cada pedido del autor, con su estado: `docs/PEDIDOS.md`.

## 2. Cómo verificarlo
```bash
npm run construir && npm run prueba      # segundos; es lo mismo que corre la CI
npm run prueba:luz                       # sombreadores y respaldo sin GPU (necesita Playwright)
node pruebas/recorrido.mjs web '' es     # todas las pantallas, celular y computador; cambia «es» por otro idioma
node pruebas/rendimiento.mjs             # milisegundos por cuadro
```
La auditoría completa está escrita en `docs/PROMPT-AUDITORIA.md`; nadie la ha corrido todavía.

## 3. Qué se comprobó en la 1.4.0
- `npm run prueba`, `prueba:luz` y la CI de `ff03fd9`: bien.
- Recorrido de pantallas, sin avisos: español y francés con el código final; ruso e hindi, antes de los últimos ajustes de los botones del duelo. Portugués, italiano, japonés, chino e inglés no se recorrieron en esta versión.
- Duelo con tregua, duelo de plaza hasta el final y descarga de la lámina: probados con un guion en Chromium.
- Equilibrio de los duelos: medido con jugadores automáticos (`pruebas/duelo.mjs`).
- Rendimiento con la CPU frenada cuatro veces: todo dentro de la meta en la mejor medición. En otra, con el equipo ocupado, la plaza sin luz dio 18 ms (la meta es 16).

## 4. Qué falta o no se ha comprobado
**Sin probar en aparatos reales**
1. La APK de prueba y los programas de Windows, Mac y Linux se arman, pero nadie los ha abierto.
2. La luz solo se vio con una GPU simulada: falta medir la velocidad en celulares.
3. Guardar la lámina en Android (`Archivo.java`) compila, pero no se ha ejecutado. Antes de Android 10 pide una captura de pantalla.
4. iOS, lector de pantalla y dos personas jugando un duelo.

**Sin hacer**
1. El paquete de Google Play (`tools/aab.sh`) no se ha compilado: necesita Android SDK 36 y Gradle.
2. Ningún hablante nativo ha revisado los idiomas.
3. Las fotos de la página oficial (`web/fotos`) son de la 1.0.0, anteriores a la luz. Se rehacen con `node tools/fotos.mjs`.
4. El clima no llega al mapa de El Mundo. El editor de naciones y la hoja para profesores son propuestas sin empezar (`docs/PROPUESTAS.md`).

**Depende del autor:** unir el PR, activar Pages, enlace de donación, llave de Android, cuentas de tienda y búsqueda de marca (`docs/PREGUNTAS.md`).

## 5. Ojo al integrar
- **Al unir a `main` se dispara `publicar.yml`**, que publica la página si Pages está activo.
- **Los instaladores no están en el repositorio.** `dist/` se genera con `tools/apk.sh`, `tools/escritorio.sh` y `tools/sitio.mjs`. El autor recibió la APK y el Windows de 64 bits.
- **La llave de la APK de prueba es temporal.** Si se arma otra en un equipo distinto, hay que desinstalar la anterior, y con ella se pierde la partida. Se puede copiar antes desde Ajustes.
- **Otras ramas, que no son de esta sección.** Ninguna choca con esta:
  - `claude/happy-turing-9860l9`: parte de la 1.4.0 y agrega `docs/PUENTE.md`, el puente entre las historias.
  - `claude/bold-keller-jmonhv` y `claude/upbeat-bell-dh083d`: solo traen skills de otros juegos.
- El guardado sigue siendo `polarizacion.v1`. La 1.4.0 le agrega `reto` y `duelos`, y completa las partidas viejas al abrirlas.
- No hay llaves, contraseñas ni datos personales en lo entregado.
