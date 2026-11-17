# 🧀 Digitalización de una quesería artesanal

## Proyecto integrador de Industria 4.0 e IoT · Pareja 04

Este repositorio documenta la digitalización de la supervisión de las cámaras de maduración y curado de **Quesería Artesanal Montes de Zamora S.L.**

- **UT1:** análisis del contexto de la empresa y del entorno IT/OT.
- **UT2:** prototipo con BBC micro:bit v2, sensores, alertas locales y comunicación serie.
- **UT3:** evolución prevista para recepción, almacenamiento y visualización web.

## Diagrama general

```mermaid
flowchart LR
    A["Proceso físico de la quesería"] --> B["UT1: análisis IT/OT"]
    B --> C["UT2: sensores y Edge Computing"]
    C --> D["JSON por USB serie"]
    D --> E["UT3: aplicación web prevista"]
```

## Contexto y problema

La cámara necesita condiciones estables. Una temperatura superior a **12 °C**, un aumento de luz que pueda indicar una puerta abierta o un movimiento brusco pueden generar una incidencia.

El prototipo demuestra supervisión local y preparación de datos; no sustituye a un sistema industrial certificado.

## UT1 y UT2

La documentación específica está en [`ut1-it-ot/README.md`](ut1-it-ot/README.md) y [`ut2-thd-microbit/README.md`](ut2-thd-microbit/README.md).

El programa actual configura USB serie a 115200 baudios, reproduce una melodía de bienvenida dos veces, lee los sensores cada 2000 ms, muestra `Ghost`, `Tortoise` o `Sad` según el tipo de incidencia, activa P0 y termina mostrando `No` cuando existe alerta. Sin alerta, apaga P0 y limpia la pantalla.

La melodía no se identifica oficialmente como Zelda en el código; se documenta como una secuencia de tonos de bienvenida.

## Ejecutar

1. Abre [Microsoft MakeCode para micro:bit](https://makecode.microbit.org/).
2. Importa el repositorio o copia [`main.ts`](main.ts).
3. Descarga el programa en una BBC micro:bit v2.
4. Lee la salida con un monitor serie a **115200 baudios**.

Ejemplo:

```json
{"temp":10,"lux":20,"acc":350,"alert":0}
```

## Recursos

| Recurso | Uso |
|---|---|
| [`main.ts`](main.ts) | Código actual del prototipo. |
| [`main.blocks`](main.blocks) | Versión visual anterior; debe regenerarse en MakeCode si se necesita sincronizarla. |
| [`pxt.json`](pxt.json) | Configuración del proyecto micro:bit. |
| [`ut1-it-ot/`](ut1-it-ot/) | Documentación de UT1 y carcasa. |
| [`ut2-thd-microbit/`](ut2-thd-microbit/) | Documentación técnica de UT2. |
| [`Makefile`](Makefile) | Comandos de compilación, despliegue y pruebas. |

## Autores

- Álvaro Varas
- Camila Yomaira
