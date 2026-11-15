let temperatura = 0
let Luz = 0
let acc = 0
let estado = 0
basic.forever(function () {
    temperatura = input.temperature()
    Luz = input.lightLevel()
    acc = input.acceleration(Dimension.Z)
    estado = 0
    if (temperatura > 12) {
        estado = 1
    }
    if (Luz > 50) {
        estado = 1
    }
    if (acc > 1500 || acc < -1500) {
        estado = 1
    }
    if (estado == 1) {
        pins.digitalWritePin(DigitalPin.P0, 1)
        basic.showIcon(IconNames.No)
        music.playTone(262, 1000)
    } else {
        pins.digitalWritePin(DigitalPin.P0, 0)
        basic.clearScreen()
    }
    serial.writeLine("temp,lux,acc,alert")
    serial.writeLine("" + temperatura + "," + Luz + "," + acc + "," + estado)
    basic.pause(2000)
})
