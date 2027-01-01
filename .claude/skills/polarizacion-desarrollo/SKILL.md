---
name: polarizacion-desarrollo
description: Trabajar en Polarización (repositorio Polarizaci-n-), juego de historia, política y estrategia en un solo HTML. Úsala para tocar su código, su historia, sus idiomas, El Mundo, La Capital y el modo barra, o para armar la web, la APK y los programas de escritorio.
---
# Polarización: desarrollo

1. Lee `docs/RELEVO.md` (estado, mapa del código, trampas) y `docs/BIBLIA.md` § 5 (reglas que no se rompen).
2. Edita `src/`. Nunca `dist/`, `src/mapa.js`, `docs/HISTORIA*.md` ni `docs/negocio/SIMULACION.md`: se generan.
3. Comprueba: `npm run construir && npm run prueba`. Si tocaste pantallas: `node pruebas/recorrido.mjs web`, y una vez con `ru` (el idioma más largo): `node pruebas/recorrido.mjs web '' ru`. Si tocaste dibujo o luz: `node pruebas/rendimiento.mjs` y `npm run prueba:luz`.

## Cómo se hace cada cosa
- **Un texto de interfaz:** `src/textos-ui.js`, los nueve idiomas en su orden, y se usa con `T('clave')`.
- **Un texto de historia en otro idioma:** `src/idiomas/<xx>.txt`, `huella<TAB>traducción`. Si cambias el original, `node tools/idiomas.mjs xx` lista lo que falta con su huella nueva; escribe esas líneas y borra las viejas. Las frases con nombres, con `FR('es {0}|en {0}', [datos])`.
- **Un nivel:** `[tipo, título, voz, texto, [[opción, resultado, rasgos, marca]], {marca: eco}]` en `historia-1.js` o `historia-2.js`; todo `español|inglés`. Rasgos: u d p f v m, con número. Sin comillas simples dentro del texto.
- **Un objeto del Taller:** `src/taller.js`; siempre ganable jugando, y su código en `Tienda.java` como `tipo_id`.
- **Un escenario:** `src/mundo-datos.js`: `ID:Nombre|Name:PAÍSES`, con `v` `^` `<` `>` para cortar por latitud o longitud.
- **Animación:** siempre por tiempo (`dt`), nunca por cuadro, y con `Bucle`. Lo quieto se dibuja una vez.
- **Un canal nuevo:** `CANAL` en `tools/build.mjs`.

- **Luz:** lo nuevo que se dibuje en una escena lleva antes `capa(g, distancia, material)` y va dentro de `paisaje()` o de `Luz.pinta()`. Siempre debe verse bien con la luz apagada. Tabla de recursos: `docs/ARTE.md`.
- **3D:** una escena es una `Maqueta` (`src/papel.js`); lo que se mueve se pone cada cuadro con `pon()`. Toda pantalla 3D conserva su vista plana y los mismos controles. Comprueba con `npm run prueba:maqueta`. Reglas de estilo: `docs/VISUAL-3D.md`.
- **Un control nuevo:** acción en `TECLAS` (`src/mando.js`), su botón en pantalla y su línea en `docs/CONTROLES.md`. Ningún gesto puede ser la única forma de hacer algo.
- **Dos jugadores, clima y reto:** reglas en `BatallaJuego` y `PlazaJuego`, pantallas en `src/duelo.js`. Si cambias una tropa, una palabra o un clima, mira `node pruebas/duelo.mjs`: ninguna orilla puede llevar ventaja.

## Tono
La Silla habla corto y seco, en segunda persona. Humor sin burlarse de los muertos. Ninguna persona viva, partido ni marca. Nunca decirle al jugador qué pensar: mostrarle lo que costó.

## Empaquetar
`node tools/sitio.mjs` · `bash tools/apk.sh web` · `bash tools/aab.sh` · `bash tools/escritorio.sh [pago]` · `node tools/todo.mjs`. Las llaves nunca van en el repositorio.
