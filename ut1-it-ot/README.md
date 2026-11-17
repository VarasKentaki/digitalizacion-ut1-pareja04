# UT1 · Análisis del entorno IT/OT

## Contexto

Este proyecto estudia la digitalización de una quesería artesanal de Castilla y León, centrada en la cámara de maduración y curado. La cámara pertenece al entorno **OT** porque contiene el proceso físico y sus equipos. El entorno **IT** incluye los sistemas que reciben, almacenan y presentan la información.

## Problema

La supervisión manual dificulta detectar rápidamente condiciones desfavorables. UT2 mide temperatura, luz y movimiento para generar una alerta local y preparar datos para su análisis posterior.

Los umbrales son iniciales y deben validarse con mediciones reales:

| Variable | Umbral inicial | Interpretación |
|---|---:|---|
| Temperatura | > 12 °C | Posible condición térmica desfavorable. |
| Luz | > 50 | Posible apertura o entrada de luz. |
| Aceleración Z | > 1500 mg o < -1500 mg | Movimiento o golpe anómalo. |

## Diagrama IT/OT

```mermaid
flowchart LR
    A["Cámara de maduración y curado"] --> B["Sensores en el entorno OT"]
    B --> C["BBC micro:bit: procesamiento local"]
    C --> D["USB serie: datos JSON"]
    D --> E["Entorno IT: registro y visualización futura"]
    C --> F["P0: actuación local"]
```

La micro:bit decide localmente si hay una incidencia. El ordenador se utiliza para recibir los datos y preparar la evolución hacia UT3.

## Evolución

```mermaid
flowchart LR
    A["UT1: analizar problema y entorno"] --> B["UT2: medir y actuar"]
    B --> C["UT3: almacenar y visualizar"]
```

Consulta también el [README general](../README.md) y la [documentación de UT2](../ut2-thd-microbit/README.md).
