<div align="center">

# 🧀 Control inteligente de cámaras de maduración

### Quesería Artesanal Montes de Zamora S.L.

**UT2 · Tecnologías Habilitadoras Digitales e IoT**

<p>
  <img src="https://img.shields.io/badge/Hardware-BBC%20micro%3Abit%20v2-00AEEF?logo=microbit&logoColor=white" alt="BBC micro:bit v2">
  <img src="https://img.shields.io/badge/Programación-Microsoft%20MakeCode-5C2D91?logo=microsoft&logoColor=white" alt="Microsoft MakeCode">
  <img src="https://img.shields.io/badge/Lenguaje-JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/IoT-Edge%20Computing-2E8B57" alt="IoT y Edge Computing">
  <img src="https://img.shields.io/badge/Estado-Prototipo%20funcional-2E8B57" alt="Prototipo funcional">
</p>

> 🌡️ **Supervisión local · 🚨 Detección de anomalías · 📡 Comunicación serie**

</div>

---

<div align="center">

| 📍 Ubicación | 🧀 Entorno | ⚡ Procesamiento | ⏱️ Intervalo |
|:---:|:---:|:---:|:---:|
| Castilla y León | Cámara de maduración y curado | Edge Computing | 2000 ms |

</div>

## 🧭 Índice

- [📋 Descripción general](#-descripción-general)
- [🎯 Objetivos](#-objetivos)
- [🧰 Tecnologías utilizadas](#-tecnologías-utilizadas)
- [🏗️ Arquitectura del sistema](#️-arquitectura-del-sistema)
- [⚙️ Funcionamiento del programa](#️-funcionamiento-del-programa)
- [🧩 Sensores y actuadores](#-sensores-y-actuadores)
- [🖥️ Edge Computing](#️-edge-computing)
- [📡 Formato de transmisión](#-formato-de-transmisión)
- [🚀 Instalación y puesta en marcha](#-instalación-y-puesta-en-marcha)
- [🧪 Pruebas de funcionamiento](#-pruebas-de-funcionamiento)
- [🔮 Mejoras futuras](#-mejoras-futuras)
- [👥 Autores y créditos](#-autores-y-créditos)

---

## 📋 Descripción general

Este proyecto desarrolla un prototipo de supervisión para la cámara frigorífica
de maduración y curado de una quesería artesanal situada en Castilla y León,
con actividad en el entorno de **Fuentesaúco / Toro (Zamora)**.

Una **BBC micro:bit v2** recoge datos de temperatura, luminosidad y movimiento.
A continuación, analiza las mediciones en la propia placa para detectar
condiciones que podrían afectar a la conservación de los quesos. Cuando se
detecta una anomalía, el sistema muestra una alerta, reproduce un sonido y
activa el pin **P0**, que simula un relé de refrigeración o ventilación.

La placa también envía las mediciones por USB mediante comunicación serie. Los
datos quedan preparados para su posterior recepción y visualización en la
aplicación web prevista para la **UT3**.

## 🎯 Objetivos

- Supervisar las condiciones ambientales de la cámara de maduración.
- Detectar temperaturas superiores a **12 °C**.
- Identificar aumentos de iluminación que puedan indicar una apertura
  accidental o prolongada de la puerta.
- Detectar golpes o movimientos anómalos mediante el eje Z del acelerómetro.
- Reaccionar localmente ante una anomalía sin depender de Internet.
- Enviar las lecturas y el estado del sistema a un ordenador mediante USB serie.
- Proporcionar una base de datos de sensores para la futura aplicación web de
  la UT3.

---

## 🧰 Tecnologías utilizadas

| Tecnología o recurso | Uso en el proyecto |
|---|---|
| **BBC micro:bit v2** | Nodo IoT que lee los sensores y toma decisiones localmente. |
| **Microsoft MakeCode** | Entorno utilizado para programar y cargar el proyecto. |
| **JavaScript de MakeCode** | Código principal del prototipo (`main.ts`). |
| **Programación por bloques** | Representación visual disponible en `main.blocks`. |
| **Sensor de temperatura integrado** | Medición de la temperatura de la cámara en °C. |
| **Sensor de luz integrado** | Detección del nivel de iluminación de la cámara. |
| **Acelerómetro integrado** | Detección de golpes o movimientos en el eje Z. |
| **USB y comunicación serie** | Transmisión de las mediciones al ordenador. |
| **Pin digital P0** | Salida que simula un relé de refrigeración o ventilación. |

## 🏗️ Arquitectura del sistema

La micro:bit funciona como un nodo de **Edge Computing**: recibe las
mediciones, las compara con los umbrales y activa la respuesta antes de
enviar los datos al ordenador.

```mermaid
flowchart LR
    A["🌡️ Temperatura"] --> D["BBC micro:bit v2<br/>Lectura y procesamiento local"]
    B["💡 Luz"] --> D
    C["📳 Acelerómetro<br/>Eje Z"] --> D
    D --> E{"¿Hay alguna anomalía?"}
    E -- "Sí" --> F["⚠️ Icono de alerta<br/>🔊 Sonido<br/>⚡ P0 activo"]
    E -- "No" --> G["✅ Pantalla limpia<br/>P0 apagado"]
    D --> H["USB · Serie<br/>115200 baudios"]
    H --> I["💻 Ordenador<br/>Datos para UT3"]
```

### Flujo de datos

1. La micro:bit lee temperatura, luz y aceleración.
2. Se reinicia el estado de alerta a `0`.
3. Se comprueba cada umbral de forma independiente.
4. Si alguna condición es crítica, el estado pasa a `1`.
5. Se ejecuta la actuación correspondiente en la matriz LED, el altavoz y P0.
6. Se envían las mediciones por el puerto serie.
7. El ciclo se repite cada **2000 ms**.

---

## ⚙️ Funcionamiento del programa

El programa está implementado en `main.ts` mediante un bucle
`basic.forever`. La pausa de **2000 milisegundos** determina el intervalo
entre ciclos de lectura.

### Umbrales de detección

| Variable | Lectura | Condición de alerta | Estado |
|---|---|---|---|
| `temp` | Temperatura en °C | `temp > 12` | Implementado |
| `lux` | Nivel de luz (0–255) | `lux > 50` | Implementado; umbral provisional |
| `acc` | Aceleración del eje Z en mg | `acc > 1500` o `acc < -1500` | Implementado |
| `alert` | Estado global | `1` si se cumple cualquier condición | Implementado |

> 💡 **Calibración de la luz:** el umbral `50` es provisional. Debe ajustarse
> tomando mediciones reales con la puerta cerrada y abierta, teniendo en cuenta
> la iluminación concreta del interior de la cámara.

### Respuesta ante una anomalía

Cuando `alert = 1`, el programa:

- activa el pin digital **P0**;
- muestra el icono `No` en la matriz LED como señal de alerta;
- reproduce un tono de **262 Hz durante 1000 ms** mediante el altavoz integrado.

Cuando no existe ninguna anomalía:

- mantiene el pin **P0** apagado;
- limpia la pantalla LED;
- no activa la alarma sonora.

La condición del acelerómetro utiliza el valor absoluto de la lectura del eje Z
mediante las comprobaciones `acc > 1500` y `acc < -1500`.

## 🧩 Sensores y actuadores

### Sensores

| Elemento | Función | Variable | Unidad o rango |
|---|---|---|---|
| 🌡️ Temperatura integrada | Controlar la temperatura de maduración y curado. | `temp` | °C |
| 💡 Sensor de luz integrado | Detectar un aumento de iluminación asociado a una posible apertura. | `lux` | 0–255 |
| 📳 Acelerómetro integrado | Detectar golpes o movimientos anómalos. | `acc` | mg, eje Z |

### Actuadores y salidas

| Elemento | Actuación |
|---|---|
| 🟩 Matriz LED | Muestra el icono de alerta cuando existe una anomalía y se limpia en estado normal. |
| 🔊 Altavoz integrado | Reproduce un tono de aviso durante la alerta. |
| ⚡ Pin digital P0 | Se activa con valor `1` para simular un relé de refrigeración o ventilación; permanece en `0` en estado normal. |

---

## 🖥️ Edge Computing

El procesamiento se realiza directamente en la micro:bit, cerca del lugar donde
se generan los datos. La placa no necesita consultar Internet para decidir si
existe una anomalía ni para activar el pin P0.

Este enfoque aporta:

- **Respuesta inmediata:** la alerta se activa sin esperar a un servidor.
- **Menor dependencia de la red:** el control básico continúa funcionando
  aunque el ordenador o la conexión externa no estén disponibles.
- **Menor volumen de datos:** se envían lecturas ya estructuradas en lugar de
  delegar toda la lógica en otro sistema.
- **Adecuación al entorno OT:** la decisión de actuación permanece próxima al
  equipo físico supervisado.

La comunicación con el ordenador se utiliza para transmitir y registrar las
mediciones; no es necesaria para la decisión local de alerta.

## 📡 Formato de transmisión

La comunicación entre la micro:bit y el ordenador se realiza mediante USB y
puerto serie a **115200 baudios**. El formato utilizado es **CSV** con cuatro
variables:

```csv
temp,lux,acc,alert
10,120,350,0
15,120,1800,1
```

| Campo | Descripción |
|---|---|
| `temp` | Temperatura medida en grados Celsius. |
| `lux` | Nivel de luz leído por la micro:bit. |
| `acc` | Aceleración del eje Z en mg. |
| `alert` | `0` para estado normal y `1` cuando se detecta una anomalía. |

El programa actual escribe la cabecera y una línea de datos en cada ciclo de
lectura:

```text
temp,lux,acc,alert
<temperatura>,<luz>,<aceleración>,<estado>
```

Estas líneas podrán ser procesadas posteriormente por la aplicación web de la
UT3.

---

## 🚀 Instalación y puesta en marcha

### Requisitos

- Una placa **BBC micro:bit v2**.
- Un cable USB de datos.
- Acceso a [Microsoft MakeCode para
  micro:bit](https://makecode.microbit.org/).
- Este repositorio o la URL del proyecto en GitHub.

### Cargar el programa

1. Abre [makecode.microbit.org](https://makecode.microbit.org/).
2. Selecciona **Importar** y después **Importar URL**.
3. Introduce la URL del repositorio:
   `https://github.com/varaskentaki/digitalizacion-ut1-pareja04`.
4. Abre el proyecto y revisa `main.ts` o la vista de bloques.
5. Conecta la micro:bit v2 al ordenador mediante USB.
6. Pulsa **Descargar** en MakeCode y copia el archivo generado a la unidad
   `MICROBIT`.
7. Espera a que termine la transferencia y deja la placa conectada si quieres
   recibir las líneas serie en el ordenador.

### Archivos relevantes

| Archivo | Función |
|---|---|
| `main.ts` | Implementación JavaScript del algoritmo de supervisión. |
| `main.blocks` | Versión del programa en bloques de MakeCode. |
| `pxt.json` | Configuración del proyecto y destino `microbit`. |
| `ut2-thd-microbit/README.md` | Documentación específica de esta UT2. |

---

## 🧪 Pruebas de funcionamiento

Las siguientes situaciones describen el comportamiento esperado del programa
según los umbrales implementados. No representan resultados de una prueba de
campo ni sustituyen la calibración real de los sensores.

| Situación | Ejemplo de lecturas | Resultado esperado |
|---|---|---|
| Funcionamiento normal | `temp=10`, `lux=20`, `acc=350` | `alert=0`, P0 apagado y pantalla limpia. |
| Temperatura elevada | `temp=15`, `lux=20`, `acc=350` | `alert=1`, icono de alerta, sonido y P0 activo. |
| Aumento de luz | `temp=10`, `lux=120`, `acc=350` | `alert=1`, icono de alerta, sonido y P0 activo. |
| Movimiento positivo | `temp=10`, `lux=20`, `acc=1800` | `alert=1`, icono de alerta, sonido y P0 activo. |
| Movimiento negativo | `temp=10`, `lux=20`, `acc=-1800` | `alert=1`, icono de alerta, sonido y P0 activo. |

---

## 🔮 Mejoras futuras

Estas funcionalidades no forman parte de la implementación actual de la UT2 y
se plantean como evolución del proyecto:

- Integrar la recepción de datos en la aplicación web de la **UT3**.
- Almacenar las lecturas históricas para facilitar la trazabilidad.
- Representar la temperatura, la luz, la aceleración y las alertas mediante
  gráficas.
- Crear un panel de supervisión para consultar el estado de la cámara.
- Configurar notificaciones ante alertas persistentes.
- Calibrar el umbral de luz con datos reales de la cámara.
- Sustituir la simulación del pin P0 por la integración con un relé o sistema
  de ventilación adecuado.

> 🌐 La aplicación web y la conexión con Internet no están implementadas en
> esta UT2; corresponden al alcance previsto para la UT3.

## 📚 Relación con el resto del proyecto

- **UT1:** análisis del contexto de digitalización de la quesería y del
  problema operativo de la cámara de maduración y curado.
- **UT2:** sensorización, procesamiento local y actuación con la micro:bit.
- **UT3:** futura recepción, almacenamiento y visualización web de los datos.

---

## 👥 Autores y créditos

### Integrantes

- [Nombre del integrante 1]
- [Nombre del integrante 2]
- [Nombre del integrante 3]

### Créditos

- Proyecto académico de digitalización aplicado a una quesería artesanal de
  Castilla y León.
- Hardware: **BBC micro:bit v2**.
- Entorno de programación: **Microsoft MakeCode**.
- Repositorio: [VarasKentaki/digitalizacion-ut1-pareja04](https://github.com/varaskentaki/digitalizacion-ut1-pareja04).

---

_UT2 · THD, IoT y Edge Computing · Quesería Artesanal Montes de Zamora S.L._
