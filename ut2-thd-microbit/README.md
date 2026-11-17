# UT2 · Control inteligente con BBC micro:bit v2

## Descripción

La micro:bit supervisa la cámara de maduración y curado como un nodo de
**Edge Computing**. Mide temperatura, luz y aceleración, evalúa las
condiciones localmente y comunica el resultado por USB serie.

## Objetivos

- Detectar temperaturas superiores a **12 °C**.
- Identificar aumentos de luz que puedan indicar una puerta abierta.
- Detectar golpes o movimientos anómalos en el eje Z.
- Mostrar una alerta y activar el pin **P0** sin depender de Internet.
- Enviar las lecturas en formato JSON para su futura visualización en UT3.

## Arquitectura del sistema

```mermaid
flowchart LR
    T["🌡️ Temperatura"] --> M["⚙️ BBC micro:bit v2<br/>lectura y procesamiento local"]
    L["💡 Luz"] --> M
    Z["📳 Acelerómetro<br/>eje Z"] --> M
    M --> Q{"¿Algún umbral<br/>superado?"}
    Q -->|"Temperatura"| G["👻 Ghost"]
    Q -->|"Luz"| R["🐢 Tortoise"]
    Q -->|"Movimiento"| X["😞 Sad"]
    G --> A["🚨 Alerta final<br/>No · sonido · P0 = 1"]
    R --> A
    X --> A
    Q -->|"No"| N["✅ Pantalla limpia<br/>P0 = 0"]
    M --> J["📡 JSON por USB<br/>115200 baudios"]
    J --> W["💻 Ordenador<br/>futura UT3"]

    classDef sensor fill:#fff6dd,stroke:#d69e2e,stroke-width:2px,color:#573b00;
    classDef device fill:#e8f1ff,stroke:#2b6cb0,stroke-width:2px,color:#17365d;
    classDef warning fill:#fff0d9,stroke:#dd6b20,stroke-width:2px,color:#652b19;
    classDef alert fill:#ffe8e8,stroke:#c53030,stroke-width:2px,color:#63171b;
    classDef normal fill:#e8f8ef,stroke:#2f855a,stroke-width:2px,color:#1c4532;
    classDef data fill:#f1eaff,stroke:#805ad5,stroke-width:2px,color:#322659;
    class T,L,Z sensor;
    class M device;
    class G,R,X warning;
    class A alert;
    class N normal;
    class J,W data;
```

## Funcionamiento del programa

El programa configura USB TX/RX a **115200 baudios**, reproduce dos veces una
melodía de bienvenida y ejecuta un ciclo de lectura cada **2000 ms**:

```mermaid
flowchart TD
    I["▶️ Inicio"] --> C["Configurar USB<br/>115200 baudios"]
    C --> B["🔔 Melodía de bienvenida<br/>dos repeticiones"]
    B --> S["📥 Leer temperatura,<br/>luz y aceleración"]
    S --> E{"⚖️ Evaluar umbrales"}
    E -->|"Incidencia"| A["🚨 Mostrar No<br/>activar P0"]
    E -->|"Sin incidencia"| O["✅ Limpiar pantalla<br/>apagar P0"]
    A --> J["📤 Enviar JSON"]
    O --> J
    J --> P["⏱️ Esperar 2000 ms"]
    P --> S

    classDef start fill:#e8f1ff,stroke:#2b6cb0,stroke-width:2px,color:#17365d;
    classDef check fill:#fff6dd,stroke:#d69e2e,stroke-width:2px,color:#573b00;
    classDef alert fill:#ffe8e8,stroke:#c53030,stroke-width:2px,color:#63171b;
    classDef normal fill:#e8f8ef,stroke:#2f855a,stroke-width:2px,color:#1c4532;
    classDef data fill:#f1eaff,stroke:#805ad5,stroke-width:2px,color:#322659;
    class I,C,B start;
    class S,E,P check;
    class A alert;
    class O normal;
    class J data;
```

### Umbrales y respuestas

| Lectura | Condición en `main.ts` | Icono | Resultado |
|---|---|---|---|
| Temperatura | `temperatura > 12` | `Ghost` | `alert=1`, P0 activo y `No` |
| Luz | `Luz > 50` | `Tortoise` | `alert=1`, P0 activo y `No` |
| Aceleración Z | `acc > 1500 \|\| acc < -1500` | `Sad` | `alert=1`, P0 activo y `No` |
| Ninguna | Sin condición | Ninguno | `alert=0`, P0 apagado y pantalla limpia |

El umbral de luz es provisional: una lectura alta puede indicar una puerta
abierta, pero el sensor no identifica por sí solo la causa.

## Comunicación serie

Cada ciclo envía una línea JSON:

```json
{"temp":10,"lux":20,"acc":350,"alert":0}
```

| Campo | Significado |
|---|---|
| `temp` | Temperatura en °C. |
| `lux` | Nivel de luz. |
| `acc` | Aceleración del eje Z en mg. |
| `alert` | `0` sin incidencia o `1` con alerta. |

## Puesta en marcha

1. Abre [MakeCode para micro:bit](https://makecode.microbit.org/).
2. Importa el repositorio o crea un proyecto para micro:bit v2.
3. Usa el contenido de [`../main.ts`](../main.ts).
4. Descarga el programa a la placa.
5. Abre un monitor serie a 115200 baudios.
6. Comprueba los sensores y calibra el umbral de luz.

## Archivos

- [`../main.ts`](../main.ts): código actual.
- [`../main.blocks`](../main.blocks): representación visual del programa.
- `carcasa-base.stl` y `carcasa-tapa.stl`: piezas de la carcasa.
