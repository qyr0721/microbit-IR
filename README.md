# cbit_IR — 红外遥控（NEC）接收扩展 v3.1.0

适用于 **micro:bit V1 / V2** 的 MakeCode 红外遥控接收扩展，用于 MP3 21 键遥控器（NEC 协议）。

## 为什么有 v3

v1/v2 的 C++ 版本用 mbed-os 的 `InterruptIn` / `Timer` / `Ticker` 测量脉宽。
micro:bit **V2** 的 MakeCode 运行时基于 CODAL，这套 mbed 中断在 V2 上不会触发，
表现为「遥控器怎么按都没有反应」（能显示脉冲、但解不出码）。

v3 改成**纯 TypeScript**，只用 MakeCode 自己的 `pins` / `input` / `basic` / `control` API（走 CODAL）：

- 后台 fiber 紧采样接收头 OUT 引脚，记录每个边沿的真实微秒间隔；
- 引导码：低 9ms + 高 4.5ms（4.5ms 高电平是唯一特征，数据位高电平最大 1.7ms）；
- 32 位数据：每 2 个间隔一组，低 0.56ms + 高 0.56ms(0) / 1.69ms(1)，LSB first；
- 第 3 个字节为命令码。

## 积木

| 积木 | 说明 |
|---|---|
| `连接红外接收头到 [P8 ▼]` | 告诉程序接收头 OUT 接在哪个引脚，程序开头调用一次 |
| `当按下 [0 ▼] 键` | 按下指定按键时运行里面的程序 |

## 用法

```blocks
cbit_IR.init(DigitalPin.P8)
cbit_IR.onPressEvent(cbit_IR.RemoteButton.NUM0, function () {
    pins.digitalWritePin(DigitalPin.P1, 1)
    pins.digitalWritePin(DigitalPin.P2, 0)
})
cbit_IR.onPressEvent(cbit_IR.RemoteButton.NUM1, function () {
    pins.digitalWritePin(DigitalPin.P1, 0)
    pins.digitalWritePin(DigitalPin.P2, 1)
})
```

## 安装

在 MakeCode 里「扩展 → 搜索或输入项目网址」填：

```
https://github.com/qyr0721/microbit-IR
```

或锁定版本：

```
github:qyr0721/microbit-IR#<commit-sha>
```

## 实测码值（MP3 21 键遥控器）

| 按键 | 命令码 |
|---|---|
| 0 | 0x16 |
| 1 | 0x0C |
| 2 | 0x18 |
| 3 | 0x5E |
| 4 | 0x08 |
| 5 | 0x1C |
| 6 | 0x5A |
| 7 | 0x42 |
| 8 | 0x52 |
| 9 | 0x4A |

## 硬件提醒

红外接收头 OUT → 引脚，VCC → 3V，GND → GND。
继电器**不要**把线圈直接接 GPIO（会把引脚电压拉死），要用三极管或 3 针继电器模块，并与 micro:bit 共地。

## 变更

- **3.1.0** 事件积木「当按下 X 键」修正为独立顶块（去掉 `handlerStatement` 注解，不再被塞进「当开机时」）
- **3.0.0** 重写为纯 TypeScript，修复 micro:bit V2 上解不出码的问题；加入按键中文标签
- 2.0.0 纯 TypeScript 尝试（积木可编译，但解码时序不成立）
- 1.0.x 官方 C++ 版本（mbed 中断，V2 不可用）