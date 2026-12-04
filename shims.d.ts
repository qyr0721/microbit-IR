// Auto-generated. Do not edit.



    //% color="#31C7D5" weight=19
    //% icon="\uf1eb"
declare namespace cbit_IR {

    /**
     * button pushed.
     */
    //% blockId=ir_received_left_event
    //% block="on |%btn| button pressed" shim=Mbit_IR::onPressEvent
    function onPressEvent(btn: RemoteButton, body: () => void): void;

    /**
     * initialises local variablesssss
     */
    //% blockId=ir_init
    //% block="connect ir receiver to %pin" shim=Mbit_IR::init
    function init(pin: Pins): void;

    /**
     * Returns the raw command byte decoded from the last IR frame.
     */
    //% blockId=ir_raw_code
    //% block="ir raw code" shim=Mbit_IR::rawCode
    function rawCode(): number;

    /**
     * Runs when any IR code is received (no code-table filtering).
     */
    //% blockId=ir_on_any
    //% block="on any ir code" shim=Mbit_IR::onAnyCode
    function onAnyCode(body: () => void): void;
}

// Auto-generated. Do not edit. Really.
