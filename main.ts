//% color="#31C7D5" weight=19 icon="\uf1eb"
namespace cbit_IR {
    let irPin: DigitalPin = DigitalPin.P8
    let lastT = 0
    let hasLast = false
    let gaps: number[] = []
    let handlerKeys: number[] = []
    let handlerBodies: (() => void)[] = []
    let anyBodies: (() => void)[] = []
    let started = false
    let lastCode = -1

    function decode(): number {
        let start = -1
        for (let i = 0; i < gaps.length; i++) {
            if (gaps[i] > 4000 && gaps[i] < 6500) { start = i; break }
        }
        if (start < 0 || gaps.length < start + 25) return -1
        let v = 0
        for (let i = 0; i < 8; i++) {
            let g = gaps[start + 17 + i]
            if (g > 900 && g < 1600) {
                // bit 0
            } else if (g > 1900 && g < 2800) {
                v = v + (1 << i)
            } else {
                return -1
            }
        }
        return v
    }

    function onPulse(): void {
        let t = input.runningTimeMicros()
        if (hasLast) {
            let d = t - lastT
            if (d > 60000) {
                if (gaps.length >= 33) {
                    let cmd = decode()
                    if (cmd >= 0) {
                        lastCode = cmd
                        for (let i = 0; i < anyBodies.length; i++) {
                            anyBodies[i]()
                        }
                        for (let i = 0; i < handlerKeys.length; i++) {
                            if (handlerKeys[i] == cmd) {
                                handlerBodies[i]()
                            }
                        }
                    }
                }
                gaps = []
            } else if (gaps.length < 60) {
                gaps.push(d)
            }
        }
        lastT = t
        hasLast = true
    }

    /**
     * Connect the IR receiver module to a pin.
     */
    //% blockId=ir_init
    //% block="connect ir receiver to %pin"
    export function init(pin: Pins): void {
        irPin = <DigitalPin><any>pin
        if (!started) {
            started = true
            pins.setPull(irPin, PinPullMode.PullUp)
            pins.onPulsed(irPin, PulseValue.Low, onPulse)
        }
    }

    /**
     * Run code when the specified IR button is pressed.
     */
    //% blockId=ir_received_left_event
    //% block="on |%btn| button pressed"
    //% draggableParameters=reporter
    export function onPressEvent(btn: RemoteButton, body: () => void): void {
        handlerKeys.push(btn)
        handlerBodies.push(body)
    }

    /**
     * Returns the raw command byte decoded from the last IR frame.
     */
    //% blockId=ir_raw_code
    //% block="ir raw code"
    export function rawCode(): number {
        return lastCode
    }

    /**
     * Runs when any IR code is received. The command byte is available via "ir raw code".
     */
    //% blockId=ir_on_any
    //% block="on any ir code"
    export function onAnyCode(body: () => void): void {
        anyBodies.push(body)
    }
}

enum Pins {
    P0 = 3,
    P1 = 2,
    P2 = 1,
    P3 = 4,
    P4 = 5,
    P5 = 17,
    P6 = 12,
    P7 = 11,
    P8 = 18,
    P9 = 10,
    P10 = 6,
    P11 = 26,
    P12 = 20,
    P13 = 23,
    P14 = 22,
    P15 = 21,
    P16 = 16,
    P19 = 0,
    P20 = 30,
}

enum RemoteButton {
    CH_MINUS = 0x45,
    CH = 0x46,
    CH_Add = 0x47,
    PREV = 0x44,
    PLAY = 0x43,
    NUM_200 = 0xd,
    NEXT = 0x40,
    NUM_100 = 0x19,
    Minus = 0x7,
    Add = 0x15,
    EQ = 0x9,
    NUM0 = 0x16,
    NUM1 = 0xc,
    NUM2 = 0x18,
    NUM3 = 0x5e,
    NUM4 = 0x8,
    NUM5 = 0x1c,
    NUM6 = 0x5a,
    NUM7 = 0x42,
    NUM8 = 0x52,
    NUM9 = 0x4A,
}
