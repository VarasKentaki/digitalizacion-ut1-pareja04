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
  <a href="https://canva.link/yenp6dakjhs2dt9">🎨 Ver Canva · Tema 1</a>
  ·
  <a href="https://www.canva.com/design/DAHbA2hWZxg/f7CRsZ8l-lfxbfcs5iOoZw/edit">🎨 Ver Canva · Tema 2</a>
  ·
  <a href="https://github.com/VarasKentaki/digitalizacion-ut1-pareja04">💻 Ver repositorio</a>
</p>

</div>

---

## 🧭 Índice

- [🏭 Contexto del proyecto](#-contexto-del-proyecto)
- [⚠️ Problema y objetivo](#️-problema-y-objetivo)
- [🗺️ Evolución del proyecto](#️-evolución-del-proyecto)
- [📊 Indicadores principales](#-indicadores-principales)
- [🧀 UT2 · Control inteligente con micro:bit](#-ut2--control-inteligente-con-microbit)
- [🧩 Recursos del repositorio](#-recursos-del-repositorio)
- [🚀 Probar el proyecto en MakeCode](#-probar-el-proyecto-en-makecode)
- [👥 Autores](#-autores)

---

## 🏭 Contexto del proyecto

| Dato | Información |
|---|---|
| **Empresa** | Quesería Artesanal Montes de Zamora S.L. |
| **Ubicación** | Fuentesaúco / Toro, Zamora (Castilla y León) |
| **Entorno OT** | Cámara frigorífica de maduración y curado de queso |
| **Ámbito** | Industria 4.0, IoT y digitalización de procesos |

El proyecto estudia cómo mejorar la supervisión de una cámara de maduración
mediante sensores, procesamiento local y comunicación de datos. El objetivo es
proteger la calidad del producto y reducir el riesgo de perder lotes completos
por incidencias ambientales.

## ⚠️ Problema y objetivo

> Si la temperatura supera los **12 °C** o la puerta permanece abierta y entra
> demasiada luz, pueden producirse condiciones desfavorables para la
> conservación del queso.

El objetivo es mantener unas condiciones estables durante la maduración y el
curado, detectar incidencias con rapidez y disponer de datos que permitan
analizar el funcionamiento de la cámara.

---

## 🗺️ Evolución del proyecto

```mermaid
flowchart LR
    U1["📋 UT1<br/>Análisis del problema"] --> U2["⚙️ UT2<br/>Sensores y Edge Computing"]
    U2 --> U3["🌐 UT3<br/>Aplicación web y visualización"]
```

| Fase | Enfoque | Estado |
|---|---|---|
| **UT1** | Análisis de la empresa, el entorno OT y el problema de conservación. | Documentada |
| **UT2** | Supervisión con BBC micro:bit v2, alertas locales y comunicación serie. | Prototipo funcional |
| **UT3** | Recepción, almacenamiento, gráficas y notificaciones mediante una aplicación web. | Mejora futura |

## 📊 Indicadores principales

| KPI | Qué mide |
|---|---|
| **Tiempo fuera de rango térmico (>12 °C)** | Minutos acumulados por día por encima del umbral. |
| **Eventos de puerta abierta prolongada** | Número de aperturas con entrada de luz por encima del umbral configurado. |
| **Lotes afectados por incidencias ambientales** | Porcentaje de lotes deteriorados sobre el total producido. |

---

## 🧀 UT2 · Control inteligente con micro:bit

La UT2 incorpora una **BBC micro:bit v2** como nodo de supervisión para la
cámara. La placa mide temperatura, luz y aceleración; procesa los datos
localmente y activa una respuesta inmediata cuando detecta una anomalía.

<div align="center">

| 🌡️ Temperatura | 💡 Luz | 📳 Movimiento | ⚡ Actuación |
|:---:|:---:|:---:|:---:|
| Límite: **12 °C** | Umbral inicial: **50** | **±1500 mg** en eje Z | Icono · sonido · P0 |

</div>

### 🔄 Funcionamiento resumido

```mermaid
flowchart LR
    A["🌡️ Sensores"] --> B["micro:bit v2"]
    B --> C{"¿Anomalía?"}
    C -- "Sí" --> D["🚨 Alerta local<br/>P0 activo"]
    C -- "No" --> E["✅ Estado normal<br/>P0 apagado"]
    B --> F["📡 USB · CSV<br/>115200 baudios"]
    F --> G["💻 Ordenador<br/>Preparado para UT3"]
```

El ciclo de lectura se ejecuta cada **2000 ms**. Cuando se detecta una
anomalía, se muestra un icono de alerta, se reproduce un sonido y se activa el
pin digital **P0**, que simula un relé de refrigeración o ventilación.

> 💡 El umbral de luz `50` es provisional y debe calibrarse con mediciones
> reales de la cámara. La aplicación web y la conexión a Internet no están
> implementadas en esta UT2; corresponden a la evolución prevista para la UT3.

📘 **[Consultar la documentación completa de la UT2 →](ut2-thd-microbit/README.md)**

---

## 🧩 Recursos del repositorio

| Recurso | Descripción |
|---|---|
| [`main.ts`](main.ts) | Código JavaScript de MakeCode para la micro:bit. |
| [`main.blocks`](main.blocks) | Versión visual del programa mediante bloques. |
| [`pxt.json`](pxt.json) | Configuración del proyecto para micro:bit. |
| [`ut2-thd-microbit/`](ut2-thd-microbit/) | Documentación técnica completa de la UT2. |
| [`ut1-it-ot/`](ut1-it-ot/) | Recursos del análisis del entorno IT/OT. |
| [`Makefile`](Makefile) | Automatización disponible para el proyecto. |

## 🚀 Probar el proyecto en MakeCode

### Importar desde GitHub

1. Abre [Microsoft MakeCode para micro:bit](https://makecode.microbit.org/).
2. Selecciona **Importar** y después **Importar URL**.
3. Introduce:
   `https://github.com/varaskentaki/digitalizacion-ut1-pareja04`
4. Conecta una **BBC micro:bit v2** mediante USB.
5. Pulsa **Descargar** y copia el programa a la unidad `MICROBIT`.

### Añadir como extensión

1. Crea un proyecto nuevo en MakeCode.
2. Abre **Extensiones** desde el menú del engranaje.
3. Busca la URL del repositorio e impórtala.

---

## 👥 Autores

- **Pareja 04**
- Integrantes: _pendiente de completar_

### Créditos

- **Integrantes:** Álvaro Varas y Camila Yomaira.
- Hardware: **BBC micro:bit v2**.
- Programación: **Microsoft MakeCode** y JavaScript.
- Caso de estudio: **Quesería Artesanal Montes de Zamora S.L.**

---

<div align="center">

🧀 **Industria 4.0 · IoT · Edge Computing · Digitalización**

</div>
