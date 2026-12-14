<div align="center">

# 🧀 Digitalización de una quesería artesanal

### Proyecto integrador de Industria 4.0 e IoT · Pareja 04

<p>
  <img src="https://img.shields.io/badge/Empresa-Quesería%20Artesanal-8B5E3C" alt="Quesería artesanal">
  <img src="https://img.shields.io/badge/Ubicación-Castilla%20y%20León-2E8B57" alt="Castilla y León">
  <img src="https://img.shields.io/badge/IoT-Monitorización-00AEEF" alt="IoT">
  <img src="https://img.shields.io/badge/Edge%20Computing-micro%3Abit%20v2-5C2D91" alt="Edge Computing">
</p>

> Transformación digital de la supervisión de las cámaras de maduración y
> curado de **Quesería Artesanal Montes de Zamora S.L.**

<p>
  <a href="https://varaskentaki.github.io/digitalizacion-ut1-pareja04/">🌐 Ver página del proyecto</a>
  ·
  <a href="https://canva.link/8lub0fvlmt75bd2">🎨 Ver presentación</a>
  ·
  <a href="https://github.com/VarasKentaki/digitalizacion-ut1-pareja04">💻 Ver repositorio</a>
</p>

</div>

---

## 🏭 Contexto y objetivo

| Dato | Información |
|---|---|
| **Empresa** | Quesería Artesanal Montes de Zamora S.L. |
| **Ubicación** | Fuentesaúco / Toro, Zamora (Castilla y León) |
| **Entorno OT** | Cámara de maduración y curado de queso |
| **Tecnologías** | Industria 4.0, IoT y Edge Computing |

El proyecto mejora la supervisión de la cámara mediante sensores, procesamiento
local y comunicación de datos. Se pretende detectar rápidamente temperaturas
superiores a **12 °C**, entradas de luz o movimientos anómalos para reducir el
riesgo de deterioro de los lotes.

## 🗺️ Evolución del proyecto

![Evolución del proyecto](assets/diagrams/01-evolucion-proyecto.svg)

| Fase | Enfoque | Estado |
|---|---|---|
| **UT1** | Análisis de la empresa, el entorno OT y el problema de conservación. | Documentada |
| **UT2** | Supervisión con BBC micro:bit v2, alertas locales y comunicación serie. | Prototipo funcional |
| **UT3** | Recepción, almacenamiento, gráficas y notificaciones web. | Mejora futura |

Consulta la documentación específica de [UT1](ut1-it-ot/README.md) y
[UT2](ut2-thd-microbit/README.md).

También puedes consultar las versiones renderizadas en GitHub Pages:

- [🌐 Ver documentación de UT1 en GitHub Pages](https://varaskentaki.github.io/digitalizacion-ut1-pareja04/ut1-it-ot/)
- [🌐 Ver documentación de UT2 en GitHub Pages](https://varaskentaki.github.io/digitalizacion-ut1-pareja04/ut2-thd-microbit/)

## 🧀 UT2 · Control inteligente con micro:bit

La BBC micro:bit v2 mide temperatura, luz y aceleración, procesa las lecturas
localmente y activa una respuesta inmediata cuando detecta una anomalía.

<div align="center">

| 🌡️ Temperatura | 💡 Luz | 📳 Movimiento | ⚡ Actuación |
|:---:|:---:|:---:|:---:|
| Límite: **12 °C** | Umbral inicial: **50** | **±1500 mg** en eje Z | Icono · sonido · P0 |

</div>

![Funcionamiento general de UT2](assets/diagrams/02-funcionamiento-general-ut2.svg)

El ciclo se ejecuta cada **2000 ms**. El umbral de luz es provisional y debe
calibrarse con mediciones reales de la cámara.

###Diagrama de todo el proyecto UT1-UT2

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/varaskentaki/digitalizacion-ut1-pareja04?utm_source=readme&utm_medium=badge)

## 🧩 Recursos

| Recurso | Descripción |
|---|---|
| [`main.ts`](main.ts) | Código actual del prototipo. |
| [`main.blocks`](main.blocks) | Representación visual del programa. |
| [`pxt.json`](pxt.json) | Configuración del proyecto micro:bit. |
| [`ut1-it-ot/`](ut1-it-ot/) | Documentación del análisis IT/OT y carcasa. |
| [`ut2-thd-microbit/`](ut2-thd-microbit/) | Documentación técnica de UT2. |
| [`Makefile`](Makefile) | Comandos de compilación y pruebas. |

## 🚀 Probar el proyecto

1. Abre [Microsoft MakeCode para micro:bit](https://makecode.microbit.org/).
2. Selecciona **Importar** → **Importar URL**.
3. Introduce `https://github.com/varaskentaki/digitalizacion-ut1-pareja04`.
4. Descarga el programa en una BBC micro:bit v2.
5. Lee la salida con un monitor serie a **115200 baudios**.

## 👥 Autores

- Álvaro Varas
- Camila Yomaira

<div align="center">

🧀 **Industria 4.0 · IoT · Edge Computing · Digitalización**

</div>
