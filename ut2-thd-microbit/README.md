# UT2 · THD y Edge Computing con Micro:bit

Implementación de tecnologías habilitadoras digitales (THD) e IoT en local
para la **Quesería Artesanal Montes de Zamora S.L.**

## 1. Contexto del proyecto

En la UT1 se analizó la brecha entre los sistemas IT y OT de la quesería y se
planteó la monitorización de la cámara frigorífica de maduración y curado. En
esta segunda unidad se incorpora una placa **BBC micro:bit v2** como nodo
inteligente de borde (*Edge Computing*).

La placa recogerá datos del entorno, evaluará localmente las condiciones
críticas y actuará de forma inmediata sin depender de una conexión permanente
con la nube. Después enviará una trama estructurada por el puerto serie para
su futura visualización en la aplicación web de la UT3.

## 2. Objetivo del sistema

Supervisar las condiciones de la cámara frigorífica para evitar que los lotes
de queso se deterioren por temperatura elevada, condensación, bacterias o
aperturas prolongadas de la puerta.

El sistema deberá:

- Medir temperatura, luminosidad y aceleración de forma continua.
- Considerar crítica una temperatura superior a **12 °C**.
- Detectar golpes, vibraciones o inclinaciones anómalas mediante el
  acelerómetro.
- Mostrar una advertencia en la matriz LED y emitir una alarma sonora.
- Conmutar el pin **P0** para simular la activación de un ventilador o relé de
  refrigeración.
- Enviar las mediciones y el estado de alerta mediante una trama JSON.

## 3. Mapeo de tecnologías habilitadoras digitales

| THD | Función en el sistema | Aplicación en la quesería |
|---|---|---|
| **IoT y sensórica** | Captura de fenómenos físicos en tiempo real. | Medición continua de temperatura, luz y movimiento en la cámara de maduración. |
| **Edge Computing** | Procesamiento y decisión local con baja latencia. | Evaluación del umbral de 12 °C y detección de impactos directamente en la micro:bit. |
| **Conectividad USB/serial** | Comunicación eficiente con la puerta de enlace. | Envío de tramas JSON a un ordenador para alimentar la futura aplicación web. |
| **Fabricación aditiva** | Integración y protección física del dispositivo. | Carcasa personalizada en PLA para proteger la placa dentro del entorno de trabajo. |
| **Ciberseguridad y trazabilidad OT** | Integridad y seguimiento de los datos industriales. | Uso de tramas estructuradas, identificación de alertas y registro de muestras. |

## 4. Algoritmo Edge

La lectura se realizará cada **2000 ms**:

1. Leer la temperatura en grados Celsius.
2. Leer el nivel de luz, con un rango de 0 a 255.
3. Leer la aceleración del eje Z o la fuerza en mg.
4. Marcar una alerta si `temperatura > 12` o `aceleración > 1500`.
5. Si existe una alerta:
   - mostrar un icono de advertencia en la matriz LED;
   - emitir un tono mediante el altavoz integrado;
   - activar el pin P0.
6. Si no existe una alerta, mantener el funcionamiento normal y desactivar P0.
7. Enviar una trama JSON por el puerto serie.
8. Esperar 2000 ms y repetir el ciclo.

Este procesamiento local permite reaccionar ante una incidencia aunque la
conexión con la aplicación web no esté disponible.

## 5. Especificación de la trama JSON

La comunicación serie utilizará **115200 baudios**. Cada ciclo enviará una
trama con la siguiente estructura:

```json
{
  "temp": 11,
  "lux": 120,
  "acc": 1024,
  "alert": 0
}
```

En caso de superar alguno de los umbrales:

```json
{
  "temp": 13,
  "lux": 120,
  "acc": 1850,
  "alert": 1
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `temp` | Número | Temperatura medida en °C. |
| `lux` | Número | Nivel de luz entre 0 y 255. |
| `acc` | Número | Aceleración del eje Z o fuerza medida en mg. |
| `alert` | Número | `0` si el estado es normal y `1` si existe una anomalía. |

## 6. Actuación e integración física

La micro:bit se instalará en una carcasa protectora diseñada en Tinkercad.
La carcasa se fabricará en PLA con los siguientes parámetros previstos:

- Altura de capa: **0,2 mm**.
- Relleno: **20 %**.
- Temperatura de boquilla: **200 °C**.
- Tolerancia de ajuste: **+1,0 mm**.

Debe comprobarse que el cable microUSB puede conectarse sin pinzar los cables
y que los sensores y el pin P0 quedan accesibles.

## 7. Archivos del entregable

Los archivos se incorporarán a esta carpeta durante el desarrollo:

| Archivo | Estado | Finalidad |
|---|---|---|
| `main.hex` o `main.py` | Pendiente | Programa ejecutable de la micro:bit. |
| `carcasa_base.stl` | Pendiente | Base de la carcasa protectora. |
| `carcasa_tapa.stl` | Pendiente | Tapa de la carcasa protectora. |
| `README.md` | Disponible | Documentación del algoritmo, las THD y la trama JSON. |

## 8. Relación con la UT1 y la UT3

Este módulo amplía el prototipo de monitorización desarrollado en la UT1,
centrándolo en el procesamiento local y la respuesta inmediata. Las tramas
JSON generadas por la micro:bit servirán como entrada para la aplicación web y
la visualización de datos previstas en la UT3.
