let Luz = 0
let temperatura = 0
let Tiempo = 0
basic.forever(function () {
    Luz = input.lightLevel()
    temperatura = input.temperature()
    Tiempo = input.runningTime()
    serial.writeValue("luz", Luz)
    serial.writeValue("\"temperatura\"", temperatura)
    serial.writeValue("\"tiempo\"", Tiempo)
    basic.showString("" + (temperatura))
    if (temperatura >= 10 && temperatura <= 12) {
        basic.showIcon(IconNames.Yes)
    } else {
        music.play(music.tonePlayable(262, music.beat(BeatFraction.Whole)), music.PlaybackMode.UntilDone)
        basic.clearScreen()
    }
    if (Luz > 0 && Tiempo > 3000) {
        basic.showIcon(IconNames.No)
        music.play(music.stringPlayable("C D E F G A B C5 ", 120), music.PlaybackMode.UntilDone)
        Tiempo += 0
    } else {
        basic.clearScreen()
    }
})
