/**
 * cbit_IR —— 红外遥控（NEC）接收扩展  v3.0.0
 *
 * 为什么重写：
 *   原来的 C++ 版本用 mbed-os 的 InterruptIn / Timer / Ticker 取脉宽，
 *   而 micro:bit V2 的 MakeCode 运行时是 CODAL，这套 mbed 中断在 V2 上不触发，
 *   所以「遥控器怎么按都没反应」。
 *
 * 现在怎么做：
 *   只用 MakeCode 自己的 pins / input / basic / control API（走 CODAL），
 *   在后台 fiber 里紧采样接收头输出脚，记录每个边沿的真实微秒间隔，
 *   再按标准 NEC 协议解码：
 *     - 引导码：低 9ms + 高 4.5ms（4.5ms 高电平是唯一特征，数据位高电平最大 1.7ms）
 *     - 32 位数据：每 2 个间隔一组，低 0.56ms + 高 0.56ms(0) / 1.69ms(1)
 *     - LSB first，第 3 个字节是命令码
 *
 * 实测码值（MP3 21 键遥控器）：数字 0 = 0x16，数字 1 = 0x0C
 */

namespace cbit_IR {
    export enum RemoteButton {
        //% block="CH-"
        CH_MINUS = 0x45,
        //% block="CH"
        CH = 0x46,
        //% block="CH+"
        CH_Add = 0x47,
        //% block="PREV"
        PREV = 0x44,
        //% block="PLAY"
        PLAY = 0x43,
        //% block="NEXT"
        NEXT = 0x40,
        //% block="100+"
        NUM_100 = 0x19,
        //% block="200+"
        NUM_200 = 0x0D,
        //% block="-"
        Minus = 0x07,
        //% block="EQ"
        EQ = 0x09,
        //% block="+"
        Add = 0x15,
        //% block="0"
        NUM0 = 0x16,
        //% block="1"
        NUM1 = 0x0C,
        //% block="2"
        NUM2 = 0x18,
        //% block="3"
        NUM3 = 0x5E,
        //% block="4"
        NUM4 = 0x08,
        //% block="5"
        NUM5 = 0x1C,
        //% block="6"
        NUM6 = 0x5A,
        //% block="7"
        NUM7 = 0x42,
        //% block="8"
        NUM8 = 0x52,
        //% block="9"
        NUM9 = 0x4A
    }

    let rxPin: DigitalPin = DigitalPin.P8
    let started = false
    let handlers: (() => void)[] = []

    /**
     * 告诉程序红外接收头的 OUT 接在哪个引脚。只需调用一次。
     * @param pin 接收头 OUT 所接的引脚
     */
    //% blockId=ir_init
    //% block="连接红外接收头到 %pin"
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4 pin.fieldOptions.tooltips="false"
    //% weight=100
    export function init(pin: DigitalPin): void {
        rxPin = pin
        pins.setPull(pin, PinPullMode.PullUp)
        start()
    }

    /**
     * 当遥控器上某个按键被按下时，运行里面的程序。
     *
     * 注意：这个函数**不要**加 handlerStatement 注解。
     * 加了之后 pxt 会把它降级成普通语句块（反编译时会被塞进「当开机时」里面）；
     * 不加时 pxt 会自动识别最后一个参数是函数，生成与「当开机时」同级的独立顶块。
     * @param btn 要监听的按键
     * @param body 按下后要运行的程序
     */
    //% blockId=ir_received_left_event
    //% block="当按下 %btn 键"
    //% weight=90
    export function onPressEvent(btn: RemoteButton, body: () => void): void {
        handlers[btn] = body
        start()
    }

    function start(): void {
        if (started) return
        started = true
        pins.setPull(rxPin, PinPullMode.PullUp)
        control.inBackground(receive)
    }

    function receive(): void {
        while (true) {
            let p = rxPin
            // 空闲时每 1ms 看一眼，让出 CPU 给其它程序
            if (pins.digitalReadPin(p) == 1) {
                basic.pause(1)
                continue
            }
            // 一旦拉低，进入紧采样：记录这一帧每个边沿的间隔（微秒）
            let buf: number[] = []
            let leader = -1
            let last = 0
            let tPrev = input.runningTimeMicros()
            let lastEdge = tPrev
            while (true) {
                let v = pins.digitalReadPin(p)
                let t = input.runningTimeMicros()
                if (v != last) {
                    let dt = t - tPrev
                    tPrev = t
                    last = v
                    lastEdge = t
                    if (dt > 0) {
                        buf.push(dt)
                    } else {
                        // 微秒计数器回绕，丢弃这一帧
                        buf = []
                        leader = -1
                    }
                    let n = buf.length
                    if (n >= 1) {
                        // 引导码里的 4.5ms 高电平是唯一特征
                        let g = buf[n - 1]
                        if (g > 3000 && g < 6500) {
                            leader = n - 1
                        }
                    }
                    // 引导码之后要攒够 64 个位间隔
                    if (leader >= 0 && n >= leader + 65) {
                        let code = 0
                        for (let i = 0; i < 8; i++) {
                            if (buf[leader + 2 + 2 * (16 + i)] > 1000) {
                                code = code | (1 << i)
                            }
                        }
                        let h = handlers[code]
                        if (h) h()
                        break
                    }
                }
                let idle = t - lastEdge
                if (idle < 0 || idle > 25000) break
            }
            basic.pause(5)
        }
    }
}