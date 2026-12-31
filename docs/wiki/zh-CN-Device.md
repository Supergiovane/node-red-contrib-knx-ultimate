---
layout: wiki
title: "Device"
lang: zh-CN
permalink: /wiki/zh-CN-Device
translation_key: "Device"
---
## KNX-ULTIMATE 设备节点设置

该节点用于控制 KNX 组地址（Group Address），是最常用的节点。

[<i class="fa fa-code"></i> 示例请见此处](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**配置**

顶部是网关、组地址、数据类型和名称。其他选项分布在四个选项卡中：**发送**、**接收**、**常规** 和 **KNX 函数**。选项旁的 **?** 按钮可打开其说明。

|属性|说明|
|--|--|
| 网关 | 要使用的 KNX 网关。 |
| 组地址 | **3 级**：输入地址或名称，或从 ETS 列表中选择。**Flow**、**Global** 和 **$Env**：输入保存地址的变量名，启动时读取。**通用模式**：节点处理所有组地址。 如果网关中已有 ETS 地址，单击该字段会打开列表：输入文字可按地址、名称或设备筛选。也可以留空，并通过 `msg.setConfig` 设置。 |
| 数据类型 | 组地址的数据类型。**详情**显示其值的写法。 |
| 节点名字 | 在流程中显示的名称。 |

## “发送”选项卡

|属性|说明|
|--|--|
| 输出类型 | 输入端收到消息时发送的报文。控制设备请使用“写入”。 |
| RBE 过滤器 | Report by change：仅当值与上一次不同时，节点才发送到总线。如需发送相同的值，请关闭。启用后，节点名称中会显示 "rbe"。 |
| 周期发送已存储的值到 KNX（循环写入） | 按间隔重新发送节点的最后一个值，即使该值未改变且 RBE 过滤器已启用。 |
| 间隔（秒） | 两次周期发送之间的秒数。 |

## “接收”选项卡

|属性|说明|
|--|--|
| 当初始化连接/重新连接的时候发送读取消息 | 在 Node-RED 启动及网关每次重新连接时读取值：从 KNX 总线、从保存最后已知值的文件，或先从文件再从总线读取。 |
| RBE 过滤器 | 同上，但作用于节点发送到流程的消息：仅在值变化时发送。 |
| 反馈组地址写入的事件 | 每收到一条写入（_write_）报文就向流程发送一条消息。通常保持启用。 |
| 反馈组地址响应的事件 | 响应是设备对读取请求的回复，例如启动时的状态读取。 |
| 反馈组地址读取的事件 | 其他设备请求此地址的值。如果需要由 Node-RED 用自己的值应答，请启用。 |
| 自动发送节点值作为对总线的响应 | 启用对读取报文的响应后：Node-RED 用节点的值应答读取请求。 |
| 如果数据没有定义，发送 | 节点尚无值时发送的应答，例如 0 表示 false。 |
| 乘 | 将收到的数值相乘或相除。 |
| 小数 | 对数值进行四舍五入。 |
| 负数 | 将负数替换为零，或去掉负号。 |

> 💾 **当初始化连接/重新连接的时候发送读取消息**（从文件读取）所用的 GA 值何时写入磁盘由 KNX 网关决定（“高级”选项卡，**磁盘写入**）。选择**禁用写入**时，这些数据仅保存在内存中，每次重启 Node-RED 都会丢失。 参见 [网关配置]({{ '/wiki/zh-CN-Gateway-configuration' | relative_url }})。

## “常规”选项卡

|属性|说明|
|--|--|
| 主题名 | 输出消息的 topic。留空则使用组地址。 |
| 输入直通 | 同时将输入端收到的消息发送到输出端，保持原样或放入 `msg.inputmessage`。 |

### 手动按钮

|属性|说明|
|--|--|
| 在编辑器中显示手动命令按钮 | 在流程中的节点上显示一个按钮，无需 Inject 节点即可手动发送命令。通用模式下不显示该按钮。 |
| 按钮操作 | 设置点击后的操作。**发送 KNX Read** 会发送标准读取报文；**Toggle boolean** 适用于 DPT 1.x，可在 _true_ / _false_ 之间切换；**写入自定义值** 会写入指定值（需与节点的 Datapoint 类型兼容）。 |
| 初始切换状态 | （仅布尔型 Datapoint）定义切换模式的起始值。节点会根据接收到的 KNX 报文自动更新状态。 |
| 自定义值 | “写入自定义值” 模式所使用的载荷。支持任何 JSON 字面量，例如 `42`、`true`、`"文本"` 或 `{ "red": 255 }`。 |

## “KNX 函数”选项卡

可使用 JavaScript 自定义：对来自流程的输入消息、以及发送到总线的报文的处理逻辑。编辑器提供若干对象/函数，用于读取任意 GA 的值：导入 ETS 时可不指定 DPT，未导入则需指定 DPT。
脚本在每次收到输入消息或总线报文时执行。启用后，节点名会显示 "f(x)”。

|属性|说明|
|--|--|
| 搜索 GA | 仅在网关中已有 ETS 地址时可用。搜索组地址并按**插入代码**：它会被添加到代码中，可直接用于 `getGAValue`，例如 `getGAValue('0/0/1 table nord lamp')`。 |
| 选择要插入的代码片段 | 可直接插入代码的现成示例。 |

### 可用对象/函数

|对象/函数|说明|
|--|--|
| `msg` | 当前消息对象。|
| `getGAValue(GA, DPT?, readIfMissing?)` | 读取 GA 的值，例如 `'1/0/1'` 或 `'1/0/1 Bed table light'`（空格后的文字会被忽略）。导入 ETS 后，DPT 为可选；未导入时则必须提供。默认情况下，如果缓存中没有该值，函数会发送一个 `GroupValue_Read` 并等待响应。若将第三个参数设为 `false`，或者在不需要 DPT 时将第二个参数设为 `false`，则函数只使用缓存；如果本地没有值，则返回 `undefined`。`getGAValue` 是异步的，所以当你需要真实值时，应写成 `await getGAValue(...)`。即使使用只读缓存模式，也要保留 `await`：不加 `await` 得到的是 Promise 对象，不是 GA 的值。|
| `setGAValue(GA, value, DPT?)` | 设置 GA 值；DPT 同上。|
| `self(value)` | 设置当前节点的值并发送到总线（注意循环）。|
| `toggle()` | 切换当前值并发送到总线。|
| `node`, `RED`, `return(msg)` | 节点对象，RED 对象，返回消息以继续流转。|

### 示例（流程 → 总线）

```javascript

const statusGA = await getGAValue('0/0/09','1.001');
if (msg.payload !== statusGA){ return msg; } else { return; }
```

```javascript
if (msg.payload){
  setGAValue('0/1/8', true)
  setTimeout(function(){ self(off); }, 2000);
}
return msg;
```

### 示例（总线 → 输出）

```javascript

msg.externalTemperature = await getGAValue('0/0/10'); // 未导入 ETS：await getGAValue('0/0/10','9.001')
return msg;
```

```javascript
const otherGA = await getGAValue('0/0/11','1.001');
if (msg.payload === false && otherGA === false){ return; } else { return msg; }
```

### 输入（Inputs）

- **destination (string)**：三层组地址，如 `1/1/0`
- **payload (any)**：要发送的值
- **event (string)**：`GroupValue_Write` / `GroupValue_Response` / `Update_NoWrite`（`Update_NoWrite` 仅更新内部值，不发送）
- **readstatus (boolean)**：向总线发起读取（使用 `msg.readstatus = true`）
- **dpt (string)**：如 `1.001`
- **writeraw (buffer)** + **bitlength (int)**：发送 RAW，`bitlength` 为比特长度（为兼容旧流程，`bitlenght` 仍然可用）
- **resetRBE (boolean)**：重置内部 RBE 过滤（`msg.resetRBE = true`）
- **setConfig (json)**：通过消息修改节点的 GA 与 DPT

### setConfig 详情

```javascript

var config= { setGroupAddress: "0/1/2", setDPT: "1.001" };
msg.setConfig = config; return msg;
```

```javascript
var config= { setGroupAddress: "0/1/2", setDPT: "auto" };
msg.setConfig = config; return msg;
```

### 输出（Outputs）

1. 标准输出：PIN1 上的 `payload`。
2. 错误：PIN2 上的 `error`（详细错误）。

### 输出消息示例

```javascript

msg = {
  topic: "0/1/2",
  payload: false,
  previouspayload: true,
  payloadmeasureunit: "%",
  payloadsubtypevalue: "Start",
  devicename: "餐桌灯",
  gainfo: {
    maingroupname: "Light actuators",
    middlegroupname: "First flow lights",
    ganame: "Table Light",
    maingroupnumber: "1",
    middlegroupnumber: "1",
    ganumber: "0"
  },
  echoed: true,
  knx: {
    event: "GroupValue_Write",
    dpt: "1.001",
    dptdesc: "Humidity",
    source: "15.15.22",
    destination: "0/1/2",
    rawValue: "<buffer>"
  }
}
```

---

# 流程输入消息（INPUT FLOW MESSAGE）

## 控制 KNX 设备

节点会将来自流程的消息发送到 KNX 总线；当总线有报文到达时也会输出到流程。除 `payload` 外，下列属性均为可选。

- **msg.destination**：如 `0/0/1`
- **msg.payload**：如 `true/false/21/"Hello"`
- **msg.event**：`Write`/`Response`/`Update_NoWrite`（当为 `Update_NoWrite` 时，所有相同 GA 的节点都会向流程输出包含 `event: 'Update_NoWrite'` 的消息）

需要"读取”时请使用 `msg.readstatus = true`。

- **msg.readstatus = true**：向总线发起读取
- **msg.dpt**：如 `1.001`（也接受 `9`、`"9"`、`"DPT9.001"`）
- **msg.dpt = raw**：保持收到的报文不做解码；`msg.payload` 将为 `null`，原始字节可在 `msg.knx.rawValue` 中获取。发送 RAW 时请使用 `msg.writeraw`
- **msg.writeraw** + **msg.bitlength**：发送 RAW；会忽略节点上设置的 DPT
- **msg.resetRBE = true**：重置 RBE 过滤

## 通过消息修改配置

[示例页请见此处](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample-setConfig)

---

# 快速上手（QUICK HOW TO）

更多示例见：[SamplesHome](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**打开灯**

```javascript

msg.payload = true; return msg;
```

**绝对调光**

```javascript

msg.payload = 30; return msg;
```

**向显示屏发送文本**

```javascript

msg.payload = "Output Tem. 35°C"; return msg;
```

**读取状态**

```javascript

// 发送读取请求；需在节点上将“React to response telegrams”设为“是”以接收应答
msg.readstatus = true; return msg;
```

**发送 RAW 到总线**

```javascript

// DPT1 示例：开灯 = Buffer<01>，bitlength = 1
msg.writeraw = Buffer.from('01','hex');
msg.bitlength = 1; return msg;
// 温度（DPT9）示例：18.4 °C = <0730>
// msg.writeraw = Buffer.from('0730','hex'); return msg;
```
