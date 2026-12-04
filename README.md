# cbit_IR for micro:bit

NEC 红外遥控接收扩展（纯 TypeScript 实现，无 C++ 代码）。

## 导入方法

在 MakeCode 中打开「扩展」→ 搜索框输入下面地址并回车：

```
https://github.com/qyr0721/cBit_IR
```

## 用法

积木：

- `connect ir receiver to P8` —— 初始化，接红外接收头的引脚
- `on NUM0 button pressed` —— 收到 NUM0 时执行
- `on any ir code` + `ir raw code` —— 读取任意键的原始码值

JavaScript：

```ts
cbit_IR.init(Pins.P8)

cbit_IR.onPressEvent(RemoteButton.NUM0, function () {
    pins.digitalWritePin(DigitalPin.P1, 1)
    pins.digitalWritePin(DigitalPin.P2, 0)
})

cbit_IR.onPressEvent(RemoteButton.NUM1, function () {
    pins.digitalWritePin(DigitalPin.P1, 0)
    pins.digitalWritePin(DigitalPin.P2, 1)
})
```

## 说明

- 支持标准 NEC 协议遥控器（NUM0=22 / 0x16，NUM1=12 / 0x0C）。
- 使用中断捕获 + 精确时间戳解码，按一次触发一次。
- 网页模拟器不支持红外硬件，请在真机上使用。

## License

MIT

## Supported targets

* for PXT/microbit
