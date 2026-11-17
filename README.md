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
  <a href="https://canva.link/yenp6dakjhs2dt9">🎨 Ver presentación</a>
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

```mermaid
flowchart LR
    U1["📋 UT1<br/>Análisis IT/OT"] --> U2["⚙️ UT2<br/>Sensores y Edge Computing"]
    U2 --> U3["🌐 UT3<br/>Aplicación web y visualización"]

    classDef phase fill:#f4efe9,stroke:#8B5E3C,stroke-width:2px,color:#2d211b;
    classDef future fill:#eaf5ef,stroke:#2E8B57,stroke-width:2px,color:#173d29;
    class U1,U2 phase;
    class U3 future;
```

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

```mermaid
flowchart LR
    S["🌡️ Sensores<br/>temperatura · luz · aceleración"] --> M["⚙️ micro:bit v2<br/>procesamiento local"]
    M --> Q{"¿Algún umbral<br/>superado?"}
    Q -->|"Sí"| A["🚨 Alerta local<br/>icono · sonido · P0 = 1"]
    Q -->|"No"| N["✅ Estado normal<br/>pantalla limpia · P0 = 0"]
    M --> J["📡 JSON por USB serie<br/>115200 baudios"]
    J --> W["💻 Ordenador<br/>base para UT3"]

    classDef sensor fill:#fff6dd,stroke:#d69e2e,stroke-width:2px,color:#573b00;
    classDef device fill:#e8f1ff,stroke:#2b6cb0,stroke-width:2px,color:#17365d;
    classDef alert fill:#ffe8e8,stroke:#c53030,stroke-width:2px,color:#63171b;
    classDef normal fill:#e8f8ef,stroke:#2f855a,stroke-width:2px,color:#1c4532;
    classDef data fill:#f1eaff,stroke:#805ad5,stroke-width:2px,color:#322659;
    class S sensor;
    class M device;
    class A alert;
    class N normal;
    class J,W data;
```

El ciclo se ejecuta cada **2000 ms**. El umbral de luz es provisional y debe
calibrarse con mediciones reales de la cámara.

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
