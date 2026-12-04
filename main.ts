// 最小化实验版本：只用最朴素的注解，看 pxt 能否生成积木
namespace cbit_IR {
    export enum RemoteButton {
        NUM0 = 0x16,
        NUM1 = 0x0C
    }

    //% blockId=cbit_ir_init block="connect ir receiver to %pin"
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function init(pin: DigitalPin): void {
    }

    //% blockId=cbit_ir_on block="on %btn pressed"
    //% handlerStatement=1
    export function onPressEvent(btn: RemoteButton, body: () => void): void {
    }

    //% blockId=cbit_ir_ping block="ping"
    export function ping(): void {
        basic.showIcon(IconNames.Yes)
    }
}