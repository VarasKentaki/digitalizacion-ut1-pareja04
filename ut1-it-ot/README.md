# UT1 · Análisis del entorno IT/OT

## Contexto

Este proyecto estudia la digitalización de una quesería artesanal de Castilla
y León, centrada en la cámara de maduración y curado. La cámara pertenece al
entorno **OT** porque contiene el proceso físico y sus equipos. El entorno
**IT** incluye los sistemas que reciben, almacenan y presentan la información.

## Problema y objetivo

La supervisión manual dificulta detectar rápidamente condiciones desfavorables.
El objetivo es mantener unas condiciones estables, detectar incidencias con
rapidez y reducir el riesgo de perder lotes por temperatura, luz o movimiento.

Los umbrales iniciales son:

| Variable | Umbral inicial | Interpretación |
|---|---:|---|
| Temperatura | > 12 °C | Posible condición térmica desfavorable. |
| Luz | > 50 | Posible apertura o entrada de luz. |
| Aceleración Z | > 1500 mg o < -1500 mg | Movimiento o golpe anómalo. |

## Diagrama IT/OT

![Arquitectura IT/OT](../assets/diagrams/03-arquitectura-it-ot.svg)

La micro:bit decide localmente si existe una incidencia. El ordenador recibe los
datos y prepara la evolución hacia la aplicación web de UT3.

## Evolución

![Evolución resumida del proyecto](../assets/diagrams/04-evolucion-resumida.svg)

Consulta también el [README general](../README.md) y la
[documentación de UT2](../ut2-thd-microbit/README.md).
