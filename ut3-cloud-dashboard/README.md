# UT3 · Del sensor a la nube

Aplicación web de la práctica **UT3 (RA3: Sistemas cloud)** para **Quesería Artesanal Montes de Zamora S.L.** (**Pareja 04**). Toma las lecturas ambientales que la **BBC Micro:bit v2** emite por USB desde la cámara de maduración (UT2), las muestra en una gráfica en tiempo real y las guarda en **Supabase**.

![Mapa de capas UT3: Mist, Edge, Fog y Cloud](../assets/diagrams/07-arquitectura-capas-ut3.svg)

```mermaid
flowchart LR
  A[Mist: Sensores Micro:bit] --> B[Edge: Micro:bit v2 JSON cada 2 s]
  B -->|USB serie 115200 bps| C[Fog: Navegador Web Serial + Chart.js]
  C -->|HTTPS POST /rest/v1/telemetria| D[Cloud: Supabase PostgreSQL + RLS]
```

## Archivos del proyecto

| Archivo | Función |
|---|---|
| `index.html` | Interfaz del panel con controles, indicadores KPI, gráfica y registro de envíos |
| `styles.css` | Hoja de estilos del panel |
| `app.js` | Lectura por Web Serial, validación de tramas, actualización de Chart.js y envío REST a Supabase |
| `config.example.js` | Plantilla de configuración para copiar como `config.js` |
| `supabase.sql` | Script SQL que crea la tabla `public.telemetria` y sus políticas RLS |
| `lib/chart.umd.min.js` | Copia local de Chart.js 4 (funciona sin acceso a CDN) |
| `lib/chart.js-LICENSE.md` | Licencia MIT de Chart.js |
| `.gitignore` | Excluye `config.js` y `.DS_Store` del repositorio |
| `README.md` | Documentación técnica, guía de uso y análisis de arquitectura |

## Cómo ejecutar la aplicación

1. Abre la carpeta `ut3-cloud-dashboard/` con **Live Server** en VS Code o ejecuta `npx serve .` dentro de esa carpeta.
2. Abre la dirección local en **Google Chrome** o **Microsoft Edge** de escritorio (`http://localhost:...` o HTTPS). Web Serial no funciona en Firefox, Safari ni navegadores móviles.
3. Pulsa **Modo simulación** para probar los indicadores y la gráfica sin conectar la placa.

## Cómo conectar la Micro:bit

El programa de la UT2 (`../main.ts`) envía una línea JSON cada 2000 ms a 115200 baudios:

```json
{"temp":10,"lux":20,"acc":350,"alert":0}
```

1. Conecta la BBC Micro:bit v2 por USB al ordenador con el programa de la UT2 cargado.
2. Cierra el monitor serie de MakeCode o cualquier otra herramienta que esté leyendo el puerto COM.
3. Pulsa **Conectar Micro:bit** en la web y elige el puerto de la placa en el diálogo del navegador.

## Cómo configurar Supabase

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com) dentro de una **región de la Unión Europea**.
2. En **SQL Editor › New query**, pega el contenido de [supabase.sql](supabase.sql) y pulsa **Run**.
3. En **Project Settings › Data API / API Keys** (o **Connect**), copia la **Project URL** y la clave pública (`sb_publishable_...` o `anon`). Nunca pongas la clave `service_role` en el código del navegador.
4. Copia [config.example.js](config.example.js) como `config.js` dentro de `ut3-cloud-dashboard/` y rellena `SUPABASE_URL` y `SUPABASE_KEY`.

![Flujo de telemetría y esquema de datos UT3](../assets/diagrams/08-flujo-telemetria-ut3.svg)

### Esquema de `public.telemetria`

Endpoint REST: `POST {SUPABASE_URL}/rest/v1/telemetria`

| Columna | Tipo | Restricción / Valor por defecto | Origen |
|---|---|---|---|
| `id` | `bigint` | `generated always as identity primary key` | Servidor |
| `created_at` | `timestamptz` | `not null default now()` | Servidor |
| `pareja` | `text` | `not null` | `config.js` (`pareja04`) |
| `temp` | `real` | `not null` | Micro:bit (°C) |
| `lux` | `smallint` | `not null check (lux between 0 and 255)` | Micro:bit (0–255) |
| `acc` | `integer` | `not null` | Micro:bit (eje Z en mg) |
| `alert` | `smallint` | `not null check (alert in (0, 1))` | Micro:bit (`0` o `1`) |

Row Level Security (RLS) está activado y permite al rol `anon` únicamente `INSERT` y `SELECT`.

## Comprobación de envíos

1. Con `config.js` guardado, pulsa **Modo simulación** o **Conectar Micro:bit**.
2. El contador **Enviados** sube cada 2 segundos y el registro muestra `[NUBE] Enviado: {...}`.
3. En Supabase (**Table Editor › telemetria**) aparecen las filas con `pareja = pareja04` y `created_at` asignado por el servidor.
4. Si falla un envío: `HTTP 401` indica clave o URL incorrecta; `HTTP 403` apunta a políticas RLS; `HTTP 404` indica nombre de tabla distinto; `HTTP 400` indica columnas faltantes respecto a `supabase.sql`.

## Comparación BaaS frente a IaaS y modelo de despliegue

| Criterio | BaaS: Supabase (elegido) | IaaS: Servidor virtual (VPS) |
|---|---|---|
| Gestión técnica | Solo esquema de datos, políticas RLS y cliente web | Sistema operativo, parches, Nginx/Node, PostgreSQL, SSL y copias |
| API REST | Generada automáticamente sobre PostgreSQL | Hay que programar y mantener el backend |
| Coste inicial | Plan gratuito válido para el piloto | Cuota fija mensual y horas de administración |
| Encaje para la quesería | Adecuado para una PYME sin equipo IT propio | Carga operativa excesiva para un monitor ambiental |

El despliegue se realiza en **nube pública** dentro de la Unión Europea, suficiente para telemetría ambiental no crítica y mucho más económica que mantener infraestructura privada.

## Mapa de capas del sistema

| Capa | Dispositivo | Función en el sistema |
|---|---|---|
| **Mist** | Sensores integrados en la placa | Miden temperatura, nivel de luz (0–255) y aceleración en el eje Z. |
| **Edge** | BBC Micro:bit v2 | Evalúa umbrales cada 2 s (`temp > 12`, `lux > 50`, `|acc| > 1500`), dispara alerta local en LED y pin P0 sin depender de Internet y emite JSON por USB. |
| **Fog** | PC + navegador web | Recibe el JSON por Web Serial, valida tipos y rangos, actualiza los KPIs y la gráfica en Chart.js y envía los datos por HTTPS. |
| **Cloud** | Supabase (UE) | Recibe el `POST` en `/rest/v1/telemetria`, añade `created_at` en el servidor y guarda el histórico en PostgreSQL con RLS. |

Funciones de la nube utilizadas: **almacenamiento histórico** en PostgreSQL, **intercambio de información** mediante API REST/JSON sobre HTTPS y **ejecución gestionada** de PostgREST y control de acceso RLS.

## Costes (OpEx frente a CapEx) y RGPD

- **OpEx frente a CapEx a 3 años:** Con el plan gratuito de Supabase (hasta 500 MB), el piloto cuesta **0 EUR/mes**. Incluso en un plan Pro (~25 USD/mes, unos **900 EUR en 3 años**) evita la inversión inicial de comprar un servidor local con SAI (~600–1000 EUR), más consumo eléctrico y mantenimiento en 3 años (**> 1200–1800 EUR**).
- **Cumplimiento RGPD:** Los datos se almacenan en una región de la **Unión Europea** en Supabase. Las tramas contienen telemetría ambiental de la cámara de maduración (`pareja`, `temp`, `lux`, `acc`, `alert`, `created_at`) y no incluyen datos personales.
