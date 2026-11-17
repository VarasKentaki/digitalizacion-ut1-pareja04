# UT2 · Control inteligente con BBC micro:bit v2

## Objetivo

La micro:bit supervisa temperatura, luz y aceleración en el eje Z, compara las lecturas con umbrales iniciales y comunica el resultado por USB serie.

## Arquitectura real

```mermaid
flowchart LR
    A["Temperatura"] --> D["BBC micro:bit v2"]
    B["Luz"] --> D
    C["Acelerómetro: eje Z"] --> D
    D --> E{"¿Algún umbral superado?"}
    E -->|"Temperatura"| F["Icono Ghost"]
    E -->|"Luz"| G["Icono Tortoise"]
    E -->|"Movimiento"| H["Icono Sad"]
    F --> I["Alerta final: icono No y P0 = 1"]
    G --> I
    H --> I
    E -->|"No"| J["Pantalla limpia y P0 = 0"]
    D --> K["JSON por USB serie a 115200 baudios"]
    K --> L["Ordenador y futura UT3"]
```

## Secuencia de inicio y ciclo

```mermaid
flowchart TD
    A["Inicio"] --> B["Configurar USB TX/RX a 115200"]
    B --> C["Reproducir melodía de bienvenida dos veces"]
    C --> D["Leer sensores"]
    D --> E["Evaluar umbrales"]
    E --> F["Enviar JSON"]
    F --> G["Esperar 2000 ms"]
    G --> D
```

La melodía de inicio es una secuencia programada de tonos. El repositorio no demuestra que sea una canción concreta de Zelda, por eso se documenta como melodía de bienvenida.

## Umbrales y respuestas

| Lectura | Condición en `main.ts` | Icono | Resultado final |
|---|---|---|---|
| Temperatura | `temperatura > 12` | `Ghost` | `alert=1`, P0 activo y `No` |
| Luz | `Luz > 50` | `Tortoise` | `alert=1`, P0 activo y `No` |
| Aceleración Z | `acc > 1500 || acc < -1500` | `Sad` | `alert=1`, P0 activo y `No` |
| Ninguna | Sin condición | Ninguno | `alert=0`, P0 apagado y pantalla limpia |

El umbral de luz es provisional: una lectura alta puede indicar una puerta abierta, pero el sensor no identifica por sí solo la causa.

## Comunicación serie

`main.ts` configura USB TX/RX a **115200 baudios** y envía una línea JSON cada 2000 ms:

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

1. Abre MakeCode para micro:bit.
2. Importa el repositorio o crea un proyecto para micro:bit v2.
3. Usa el contenido actual de [`../main.ts`](../main.ts).
4. Descarga el programa a la placa.
5. Abre un monitor serie a 115200 baudios.
6. Comprueba los sensores y calibra el umbral de luz.

## Verificación esperada

- Al iniciar, la melodía se reproduce dos veces.
- Con valores normales, P0 permanece apagado y la pantalla se limpia.
- Con cualquier umbral superado, `alert=1`, P0 se activa y aparece `No`.
- Cada ciclo transmite `temp`, `lux`, `acc` y `alert` en JSON.
- El siguiente ciclo comienza después de 2000 ms.

## Archivos

- [`../main.ts`](../main.ts): código actual.
- [`../main.blocks`](../main.blocks): representación visual anterior; debe regenerarse en MakeCode para sincronizarla con el TypeScript nuevo.
- `carcasa-base.stl` y `carcasa-tapa.stl`: piezas de la carcasa.
