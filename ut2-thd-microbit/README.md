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

![Arquitectura detallada de UT2](../assets/diagrams/05-arquitectura-detallada-ut2.svg)

## Funcionamiento del programa

El programa configura USB TX/RX a **115200 baudios**, reproduce dos veces una
melodía de bienvenida y ejecuta un ciclo de lectura cada **2000 ms**:

> 🧭 **Señal de inicio:** al encenderse, la micro:bit reproduce dos veces una
> melodía de bienvenida 🎶. Es la señal de que el nodo está arrancando; después
> comienza la supervisión cada 2000 ms.
>
> ⚙️ En cada ciclo se leen temperatura, luz y aceleración Z. Las tres condiciones
> se evalúan por separado; si alguna se cumple, `estado` pasa a `1`, P0 se activa
> y la pantalla termina mostrando `No`. Los iconos de cada condición se
> reemplazan por ese icono general de alerta. Si ninguna se cumple, P0 se apaga
> y la pantalla se limpia. El JSON solo indica si hay alerta (`alert: 1`), no
> cuál sensor la causó.

![Ciclo de funcionamiento del programa](../assets/diagrams/06-ciclo-programa.svg)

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
