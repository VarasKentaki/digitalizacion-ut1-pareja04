# UT3 · Del sensor a la nube

Aplicación web para **Quesería Artesanal Montes de Zamora S.L.** que recoge las lecturas ambientales de la **BBC Micro:bit v2** por USB, las representa en tiempo real con **Chart.js** y las almacena en **Supabase**.

![Arquitectura por capas UT3: Mist, Edge, Fog y Cloud](../assets/diagrams/07-arquitectura-capas-ut3.svg)

[Abrir diagrama interactivo de arquitectura (Archify)](../assets/diagrams/09-arquitectura-interactiva-ut3.html)

## Puesta en marcha rápida

1. **Ejecución:** abre `ut3-cloud-dashboard/` con Live Server (o `npx serve .`) en **Chrome o Edge** de escritorio, o entra en la pestaña **Monitor UT3** de la web del proyecto.
2. **Micro:bit (UT2):** conecta la placa por USB con [`main.ts`](../main.ts) cargado (`115200` baudios, JSON cada `2000 ms`), cierra el monitor de MakeCode y pulsa **Conectar Micro:bit** (o usa **Modo simulación**).
3. **Supabase:** proyecto en región europea **`eu-west-1` (Irlanda)** creado ejecutando [`supabase.sql`](supabase.sql) (tabla `public.telemetria` con **RLS** activo para `INSERT`/`SELECT` del rol `anon`), conectado mediante URL y clave pública en `config.js` (excluido de Git).

## Esquema de datos (`public.telemetria`)

![Proceso completo de la Micro:bit al dashboard y la base de datos en Supabase](../assets/diagrams/08-flujo-telemetria-ut3.svg)

Endpoint REST: `POST {SUPABASE_URL}/rest/v1/telemetria`

```mermaid
erDiagram
  TELEMETRIA {
    bigint id PK "generated always as identity"
    timestamptz created_at "not null default now()"
    text pareja "not null"
    real temp "not null (C)"
    smallint lux "not null (0-255)"
    integer acc "not null (mg)"
    smallint alert "not null (0 o 1)"
  }
```

**Comprobación de envíos:** con `config.js` configurado, el contador **Enviados** sube cada 2 segundos y las filas aparecen en **Table Editor › telemetria** con `created_at` asignado por el servidor.

## Arquitectura cloud y capas

### BaaS (Supabase) frente a IaaS (VPS)

| Criterio | BaaS: Supabase (elegido) | IaaS: Servidor virtual (VPS) |
|---|---|---|
| Qué gestiona la PYME | Esquema SQL, políticas RLS y cliente web | Sistema operativo, parches, backend, SSL y copias |
| API REST | Automática sobre PostgreSQL (PostgREST) | Desarrollo y mantenimiento manual |
| Encaje para la quesería | Rápido y sin equipo IT propio | Carga operativa innecesaria |

Despliegue en **nube pública** dentro de la UE (`eu-west-1`), adecuado para telemetría ambiental no crítica.

### Mapa de capas

| Capa | Dispositivo | Función |
|---|---|---|
| **Mist** | Sensores integrados | Miden temperatura, luz (`0–255`) y aceleración Z. |
| **Edge** | BBC Micro:bit v2 | Evalúa umbrales cada 2 s, activa alarma local (LED + P0) y emite JSON por USB. |
| **Fog** | PC + navegador web | Lee Web Serial, valida la trama, pinta la gráfica y lanza el `POST` HTTPS. |
| **Cloud** | Supabase (`eu-west-1`) | Expone la API REST, añade `created_at` y guarda el histórico en PostgreSQL con RLS. |

## Costes (3 años) y RGPD

```
Comparativa de coste acumulado a 3 años (estimación)

Nube · Plan gratuito Supabase (piloto)   | 0 EUR
Nube · Plan Pro Supabase (si creciera)    | ~900 EUR   (sin hardware ni mantenimiento)
Servidor físico local (mini-PC + SAI)    | ~1500 EUR+ (compra + luz + repuestos + soporte)
```

| Aspecto | En la nube (Supabase) | En servidor local (on-premise) |
|---|---|---|
| **Inversión inicial (CapEx)** | 0 EUR | 600–1000 EUR (equipo + SAI) |
| **Gasto periódico (OpEx, 3 años)** | 0 EUR en plan gratuito (hasta 500 MB) | Electricidad, copias y mantenimiento (~600–800 EUR) |
| **Riesgo operativo** | Copias y disponibilidad gestionadas | Vulnerable a cortes eléctricos en la quesería |

- **RGPD:** los datos se alojan en **`eu-west-1` (Irlanda, UE)** y contienen únicamente telemetría ambiental de la cámara (`pareja`, `temp`, `lux`, `acc`, `alert`, `created_at`), sin datos personales.

## Archivos del proyecto

| Archivo | Función |
|---|---|
| `index.html` | Interfaz del panel con controles, KPIs, gráfica y registro |
| `styles.css` | Hoja de estilos del panel |
| `app.js` | Web Serial, validación de tramas, Chart.js y envío REST |
| `config.example.js` | Plantilla para crear `config.js` en local |
| `supabase.sql` | Definición de `public.telemetria` y políticas RLS |
| `lib/chart.umd.min.js` | Chart.js 4 local |
| `lib/chart.js-LICENSE.md` | Licencia MIT de Chart.js |
| `.gitignore` | Excluye `config.js` y `.DS_Store` |
