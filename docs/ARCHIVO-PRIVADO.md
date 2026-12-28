# El archivo privado: qué guardar y qué es cada cosa

Al terminar la fase 10 todo pasa a un repositorio privado y queda público solo lo que el autor decida.

| Carpeta | Qué es | ¿Puede ser público? |
|---|---|---|
| `src/` | El código del juego: el activo principal | No, si se quiere proteger la obra |
| `docs/HISTORIA.md` y `HISTORIA-EN.md` | El libro con los finales | Después de publicar |
| `docs/negocio/`, `docs/legal/` | Planes, cuentas y derechos | No |
| `docs/` (lo demás) | Biblia, plan, relevo, auditoría | No |
| `android/`, `escritorio/` | Lo que envuelve el juego en cada sistema | No |
| `web/` | La página oficial | Sí |
| `tools/`, `pruebas/` | Compilar y comprobar | No |
| `dist/` | Lo compilado. No se guarda en Git; se vuelve a armar | Solo los instaladores |

**Fuera de Git, en dos lugares distintos:** llave de Android, contraseñas, certificados de registro, contratos, facturas y copia del proyecto por versión (`git archive`).

## Cómo pasarlo
1. Crear un repositorio privado vacío.
2. `git clone --mirror` de este y `git push --mirror` al nuevo: así se conserva toda la historia, que es la prueba de autoría.
3. Comprobar que están todas las ramas y etiquetas.
4. Solo entonces decidir si este se vuelve privado, se deja con la página o se archiva.

Nota: el juego publicado en la web se puede leer desde el navegador. Lo privado protege el proyecto, no esconde el código que ya se entregó.
