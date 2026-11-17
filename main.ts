let estado = 0
let acc = 0
let Luz = 0
let temperatura = 0

serial.redirect(
    SerialPin.USB_TX,
    SerialPin.USB_RX,
    BaudRate.BaudRate115200
)

for (let index = 0; index < 2; index++) {
    music.setTempo(130)
    music.playTone(349, music.beat(BeatFraction.Half))
    music.playTone(440, music.beat(BeatFraction.Half))
    music.playTone(494, music.beat(BeatFraction.Whole))
    music.playTone(349, music.beat(BeatFraction.Half))
    music.playTone(440, music.beat(BeatFraction.Half))
    music.playTone(494, music.beat(BeatFraction.Whole))
    music.playTone(349, music.beat(BeatFraction.Half))
    music.playTone(440, music.beat(BeatFraction.Half))
    music.playTone(494, music.beat(BeatFraction.Half))
    music.playTone(659, music.beat(BeatFraction.Half))
    music.playTone(587, music.beat(BeatFraction.Whole))
    music.playTone(494, music.beat(BeatFraction.Half))
    music.playTone(523, music.beat(BeatFraction.Half))
    music.playTone(494, music.beat(BeatFraction.Half))
    music.playTone(392, music.beat(BeatFraction.Half))
    music.playTone(330, music.beat(BeatFraction.Double))
    music.playTone(330, music.beat(BeatFraction.Half))
    music.playTone(294, music.beat(BeatFraction.Half))
    music.playTone(330, music.beat(BeatFraction.Half))
    music.playTone(392, music.beat(BeatFraction.Half))
    music.playTone(330, music.beat(BeatFraction.Double))
    music.playTone(330, music.beat(BeatFraction.Half))
}

basic.forever(function () {
    temperatura = input.temperature()
    Luz = input.lightLevel()
    acc = input.acceleration(Dimension.Z)
    estado = 0

    if (temperatura > 12) {
        estado = 1
        basic.showIcon(IconNames.Ghost)
    }
    if (Luz > 50) {
        estado = 1
        basic.showIcon(IconNames.Tortoise)
    }
    if (acc > 1500 || acc < -1500) {
        estado = 1
        basic.showIcon(IconNames.Sad)
    }

    if (estado == 1) {
        pins.digitalWritePin(DigitalPin.P0, 1)
        basic.showIcon(IconNames.No)
    } else {
        pins.digitalWritePin(DigitalPin.P0, 0)
        basic.clearScreen()
    }

    serial.writeLine("{\"temp\":" + temperatura + ",\"lux\":" + Luz + ",\"acc\":" + acc + ",\"alert\":" + estado + "}")
    basic.pause(2000)
})
