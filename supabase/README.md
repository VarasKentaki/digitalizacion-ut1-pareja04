# Supabase (`monitor-iot-ut3`)

Esta carpeta versiona la configuración y las migraciones SQL de la base de datos del proyecto **monitor-iot-ut3** (`omypozeumczirghquipp`), conectada a la rama `master` mediante la integración oficial de Supabase con GitHub.

## Estructura

- `config.jsonc`: configuración base generada por Supabase CLI.
- `migrations/`: historial de migraciones SQL aplicadas en producción al hacer push a `master`.
- `.gitignore`: excluye estado temporal de la CLI (`.temp/`, `.branches/`) y archivos `.env*.local`.

## Flujo de trabajo (sin Docker)

1. **Crear una nueva migración**:
   ```powershell
   npx supabase migration new nombre_del_cambio
   ```
2. **Escribir el SQL** en el archivo generado dentro de `supabase/migrations/`.
3. **Subir a GitHub (`master`)**: la integración de Supabase detecta el push y aplica la migración automáticamente en producción.

## Notas importantes

- **Panel web de Supabase → GitHub**: los cambios hechos directamente desde el SQL Editor o Table Editor de la web de Supabase no generan commits automáticos en GitHub.
- **Secretos**: nunca subas la contraseña de Postgres ni la `Secret key` al repositorio. El cliente web en `ut3-cloud-dashboard/` utiliza únicamente la `SUPABASE_URL` y la `SUPABASE_PUBLISHABLE_KEY` dentro de `config.js` (ignorado por Git).
