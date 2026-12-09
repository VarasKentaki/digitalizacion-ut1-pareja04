# Instrucciones del repositorio

- Conserva `README.md`, el proyecto MakeCode de la raíz y los documentos/activos fuente de cada unidad.
- La app vive en `web/` y se construye con `npm ci` y `npm run check` desde esa carpeta.
- Los documentos UT se descubren por carpetas raíz `utN-slug/` con `README.md`; no mantengas un registro duplicado. Usa `unit.json` solo para metadatos especiales.
- `web/public/content/`, `web/public/content-manifest.json` y `web/dist/` son generados. No los añadas a Git.
- No leas, modifiques, muevas, copies, publiques ni incluyas `.atl/`; si existe localmente, debe permanecer intacta y fuera del sitio.
- Antes de afirmar que Pages está publicado por Actions, comprueba el run de GitHub Actions y la URL live. El workflow no sustituye el cambio de fuente de Pages en Settings.
- Mantén TypeScript estricto, componentes con responsabilidades acotadas y URLs compatibles con la base `/digitalizacion-ut1-pareja04/`.
