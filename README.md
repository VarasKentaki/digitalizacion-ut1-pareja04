<div align="center">

# Digitalización de una quesería artesanal

### Proyecto integrador de Industria 4.0 e IoT · Pareja 04

> Transformación digital de la supervisión de las cámaras de maduración y
> curado de **Quesería Artesanal Montes de Zamora S.L.**

<p>
  <a href="https://varaskentaki.github.io/digitalizacion-ut1-pareja04/">Página del proyecto</a>
  ·
  <a href="https://canva.link/8lub0fvlmt75bd2">Presentación</a>
  ·
  <a href="https://github.com/VarasKentaki/digitalizacion-ut1-pareja04">Repositorio</a>
</p>

</div>

---

## Contexto y objetivo

| Dato | Información |
|---|---|
| **Empresa** | Quesería Artesanal Montes de Zamora S.L. |
| **Ubicación** | Fuentesaúco / Toro, Zamora (Castilla y León) |
| **Entorno OT** | Cámara de maduración y curado de queso |
| **Tecnologías** | Industria 4.0, IoT, Edge Computing y Cloud (Supabase) |

El proyecto supervisa las condiciones de la cámara mediante sensores,
procesamiento local y almacenamiento en la nube. Detecta temperaturas
superiores a **12 °C**, entradas de luz o movimientos anómalos para reducir el
riesgo de deterioro de los lotes.

## Evolución del proyecto

![Evolución del proyecto](assets/diagrams/01-evolucion-proyecto.svg)

| Fase | Enfoque | Estado |
|---|---|---|
| **UT1** | Análisis de la empresa, el entorno OT y el problema de conservación. | Documentada |
| **UT2** | Supervisión con BBC micro:bit v2, alertas locales y comunicación serie. | Prototipo funcional |
| **UT3** | Recepción por Web Serial, validación, gráfica Chart.js y envío a Supabase. | Implementada |

Consulta la documentación de [UT1](ut1-it-ot/README.md),
[UT2](ut2-thd-microbit/README.md) y
[UT3](ut3-cloud-dashboard/README.md).

También puedes ver las versiones publicadas en GitHub Pages:

- [Documentación de UT1 en GitHub Pages](https://varaskentaki.github.io/digitalizacion-ut1-pareja04/#/docs/ut1-it-ot)
- [Documentación de UT2 en GitHub Pages](https://varaskentaki.github.io/digitalizacion-ut1-pareja04/#/docs/ut2-thd-microbit)
- [Documentación de UT3 en GitHub Pages](https://varaskentaki.github.io/digitalizacion-ut1-pareja04/#/docs/ut3-cloud-dashboard)

## UT2 · Control inteligente con micro:bit

La BBC micro:bit v2 mide temperatura, luz y aceleración, procesa las lecturas
localmente y activa una respuesta inmediata cuando detecta una anomalía.

| Temperatura | Luz | Movimiento | Actuación |
|:---:|:---:|:---:|:---:|
| Límite: **12 °C** | Umbral inicial: **50** | **±1500 mg** en eje Z | Icono · sonido · P0 |

![Funcionamiento general de UT2](assets/diagrams/02-funcionamiento-general-ut2.svg)

El ciclo se ejecuta cada **2000 ms**. El umbral de luz es provisional y debe
calibrarse con mediciones reales de la cámara.

## UT3 · Del sensor a la nube

El panel web en [`ut3-cloud-dashboard/`](ut3-cloud-dashboard/) recibe las
tramas JSON por Web Serial (115200 baudios), valida cada campo, dibuja la
evolución de temperatura y luz en Chart.js y envía los registros por HTTPS a
Supabase.

![Mapa de capas UT3](assets/diagrams/07-arquitectura-capas-ut3.svg)

## Diagrama interactivo del repositorio

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/varaskentaki/digitalizacion-ut1-pareja04?utm_source=readme&utm_medium=badge)

## Recursos

| Recurso | Descripción |
|---|---|
| [`main.ts`](main.ts) | Código actual del prototipo. |
| [`main.blocks`](main.blocks) | Representación visual del programa. |
| [`pxt.json`](pxt.json) | Configuración del proyecto micro:bit. |
| [`ut1-it-ot/`](ut1-it-ot/) | Documentación del análisis IT/OT y carcasa. |
| [`ut2-thd-microbit/`](ut2-thd-microbit/) | Documentación técnica de UT2. |
| [`ut3-cloud-dashboard/`](ut3-cloud-dashboard/) | Aplicación web UT3 conectada a Supabase. |
| [`Makefile`](Makefile) | Comandos de compilación y pruebas. |

## Probar el proyecto

1. Abre [Microsoft MakeCode para micro:bit](https://makecode.microbit.org/).
2. Selecciona **Importar** → **Importar URL**.
3. Introduce `https://github.com/varaskentaki/digitalizacion-ut1-pareja04`.
4. Descarga el programa en una BBC micro:bit v2.
5. Lee la salida con un monitor serie a **115200 baudios** o con el panel de [`ut3-cloud-dashboard/`](ut3-cloud-dashboard/).

## Autores

- Álvaro Varas
- Camila Yomaira
