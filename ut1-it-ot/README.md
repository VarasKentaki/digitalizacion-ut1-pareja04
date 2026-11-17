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

```mermaid
flowchart LR
    subgraph OT["🏭 Entorno OT · cámara"]
        P["Proceso de maduración<br/>y curado"]
        S["🌡️ Sensores<br/>temperatura · luz · movimiento"]
        P --> S
    end
    S --> M["⚙️ BBC micro:bit v2<br/>decisión local"]
    M --> A["🚨 P0 y alerta local"]
    M --> D["📡 JSON por USB serie"]
    D --> IT["💻 Entorno IT<br/>registro y visualización"]

    classDef ot fill:#fff6dd,stroke:#b7791f,stroke-width:2px,color:#573b00;
    classDef edge fill:#e8f1ff,stroke:#2b6cb0,stroke-width:2px,color:#17365d;
    classDef action fill:#ffe8e8,stroke:#c53030,stroke-width:2px,color:#63171b;
    classDef it fill:#e8f8ef,stroke:#2f855a,stroke-width:2px,color:#1c4532;
    class P,S ot;
    class M edge;
    class A action;
    class D,IT it;
```

La micro:bit decide localmente si existe una incidencia. El ordenador recibe los
datos y prepara la evolución hacia la aplicación web de UT3.

## Evolución

```mermaid
flowchart LR
    A["📋 UT1<br/>Analizar"] --> B["⚙️ UT2<br/>Medir y actuar"] --> C["🌐 UT3<br/>Almacenar y visualizar"]

    classDef done fill:#f4efe9,stroke:#8B5E3C,stroke-width:2px,color:#2d211b;
    classDef future fill:#eaf5ef,stroke:#2E8B57,stroke-width:2px,color:#173d29;
    class A,B done;
    class C future;
```

Consulta también el [README general](../README.md) y la
[documentación de UT2](../ut2-thd-microbit/README.md).
