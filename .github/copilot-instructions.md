# Instrucciones para Copilot

- Implementa la nueva web únicamente en `web/`; no migres ni alteres el prototipo MakeCode sin que el cambio lo requiera.
- Mantén la portada académicamente completa según `web/README-COVERAGE.md`. El README raíz es original y debe seguir intacto y enlazado.
- Las carpetas `utN-slug/` con `README.md` se descubren durante `predev`/`prebuild`; no edites un catálogo manual de unidades. Metadatos opcionales en `unit.json`.
- No añadas `web/dist/`, `web/public/content/`, `web/public/content-manifest.json`, `node_modules/`, caches ni `.atl/` al repositorio o al contenido servido.
- Conserva el tema artesanal claro y el tema oscuro inspirado en Dracula, con selección por sesión, y la interfaz de escritorio aprobada.
- Antes de publicar: ejecuta `npm run check` desde `web/`, inspecciona el artefacto `web/dist` y confirma que todas sus rutas usan el `base` de Pages.
- Distingue la creación del workflow de la configuración de Settings → Pages, que requiere permisos. No declares una publicación verificada hasta comprobar Actions y la URL pública.
