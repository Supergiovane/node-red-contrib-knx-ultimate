---
layout: wiki
title: "Gateway-configuration"
lang: zh-CN
permalink: /wiki/zh-CN-Gateway-configuration
translation_key: "Gateway-configuration"
---
# KNX Gateway 配置

此节点连接到您的 KNX 网关：KNX/IP 接口或路由器，或 TP/FT1.2 串行适配器。

窗口有四个选项卡：**连接**、**ETS 地址**、**节点与状态** 和 **高级**。名称下方的一行概括了主要设置。选项旁的 **?** 按钮可打开其说明。

## “连接”选项卡

**网关**

|属性|说明|
|--|--|
| 名称 | 节点名称。 |
| Gateway | 填写 KNX/IP 网关的 IP/Hostname，或直接输入串口路径（例如 `/dev/ttyUSB0`）。在下拉列表中也会显示已发现的 KNX/IP 网关及 FT1.2 串口；选择串口时会自动切换到 Serial FT1.2 并套用推荐的 UART 参数。 |
| 协议 | `Tunnel UDP` 适用于 KNX/IP 接口，`Multicast UDP` 适用于 KNX/IP 路由器，`Serial FT1.2` 适用于 TP/FT1.2 串口（选择串口时自动切换）。 **Auto** 会尝试自动选择合适的协议。 |
| 端口 | 端口，默认 `3671`。串口模式下不使用。 |
| Serial FT1.2 模式 | 定义如何初始化 FT1.2 串口接口：**KBerry/BAOS** 启用 Weinzierl KBerry/BAOS 专用初始化序列（复位、BAOS 链路层模式、无 GA 过滤），而 **Standard FT1.2** 则按通用 FT1.2 适配器处理，不执行 KBerry 特定步骤。默认为 KBerry/BAOS。 |
| 物理地址 | 此网关在总线上的 KNX 地址，例如 1.1.200。不能与其他设备重复。 |
| 本地接口 | 用于访问网关的网络接口。如果本机有多个接口，例如以太网和 Wi-Fi，请在此选择，以免丢失 UDP 报文。 |
| 启动时连接 | 选择**否**时，网关保持断开，直到 Watchdog 节点收到 `msg.connectGateway = true`。默认为“是”。 |

**安全**

|属性|说明|
|--|--|
| KNX Secure | 如果网关或组地址使用 KNX Secure，请启用。密钥位于从 ETS 导出的 keyring 文件中。 |
| 凭据 | 选择如何提供 KNX Secure 数据： **ETS 密钥环文件 ** （Data Secure 密钥及（若存在）隧道凭据来自密钥环）、**手动凭据 ** （仅启用 KNX IP 安全隧道，手动输入用户）或**密钥环 + 手动隧道密码** （Data Secure 由密钥环提供，隧道用户/密码手动输入）。注意：KNX Data Secure 报文始终需要密钥环文件。 |
| Keyring 文件 / Keyring 密码 | 从 ETS 导出的 keyring 文件，以及导出时设置的密码。 |
| 隧道 IA | 要使用的安全隧道的个人地址。选择“自动”或留空时，KNX Ultimate 会找到一个空闲隧道。 |
| 隧道用户 ID | 启用手动凭据时显示。可选的 KNX Secure 隧道用户 ID（在 ETS 中配置）。 |
| 隧道用户密码 | 启用手动凭据时显示。输入 ETS 中配置的 KNX Secure 隧道用户密码。 |

> **KNX Secure 概览** \
> • _KNX Data Secure_ 用于保护组地址报文， **始终** 需要包含组密钥的密钥环文件。\
> • _KNX IP Tunnelling Secure_ 通过调试密码保护连接握手，密码可根据模式从密钥环读取或在界面中手动输入。\
> • KNX/IP Secure（隧道握手）仅适用于 IP 传输（Tunnel TCP / 安全路由）。KNX Data Secure 用于保护组地址报文，可在 IP（隧道/路由）和 TP（通过串口 FT1.2）上使用，只要提供 ETS 导出的 keyring 文件。

## “ETS 地址”选项卡

可通过两种方式导入组地址：ETS 项目（同时包含设备），或导出为 CSV 或 ESF 的列表。

|属性|说明|
|--|--|
| ETS 项目 (.knxproj) | **导入 .knxproj...** 读取 ETS 项目（ETS 4 及以上）并填写组地址列表。之后，节点中的组地址列表还会为每个地址显示所关联的设备，以及房间、通信对象和标志（**C** 通信、**R** 读、**W** 写、**T** 传输、**U** 更新、**I** 初始化时读取），并且可以按其中任何文本搜索。文件由浏览器读取，不会上传；网关中只保存组地址和设备详情。如果项目受密码保护，编辑器会要求输入密码；密码不会被保存。在 ETS 中修改后，请重新导入项目。 |
| CSV 或 ESF 列表 | 粘贴从 ETS 导出的 CSV 或 ESF 文件内容，或填写其路径，例如 _/home/pi/mycsv.csv_。导入项目后，此处显示由项目生成的列表。 |
| 没有数据类型时 | 如何处理 ETS 项目或列表中没有数据类型的组地址：停止导入、跳过，或使用虚拟数据类型 1.001 导入。 |

## “节点与状态”选项卡

|属性|说明|
|--|--|
| 更新 | 节点下方状态的更新频率。设置延迟后，每个间隔只显示最后一个状态。 |
| 日期和时间 | 选择状态徽章中日期/时间的显示方式（当系统区域设置无法配置时很有用）。 |
| 格式 | 代码：`YYYY` `YY` `MMM` `MM` `DD` `HH` `mm` `ss` `A` `a` `Z`。固定文字请写在方括号中，例如 `[at]`。 |
| 语言 | 月份名称的语言，例如 zh-CN 或 en-GB。留空则使用系统语言。 |
| 预览 | 显示所选格式下状态的外观。 |
| 在节点旁显示状态气泡 | 在编辑器中为每个 KNX Device 节点显示一个小的彩色气泡。该气泡反映从 gateway 收到的最新实时状态，当数据过旧时会自动变淡。适合在调试和现场调试时快速观察状态。默认未启用。 |

## “高级”选项卡

**报文**

|属性|说明|
|--|--|
| 发送间隔 | 两条报文之间的间隔。KNX 每秒最多传输 50 条报文：25-50 毫秒较合适。如果网关在远程且连接较慢，请增加到 200-500 毫秒。 |
| 读取间隔 | 启动和每次重新连接时，读取请求按此间隔逐条发送，使其他报文不必排在后面等待。如果读取数值时总线较慢，请增大；0 表示一次全部发送。 |
| 忽略重复的报文（R 标志） | 丢弃总线因缺少确认而重复发送的报文。 |

**确认 (ACK)**

|属性|说明|
|--|--|
| 抑制总线 ACK 请求 | 总线 ACK。选择“是”后，发送到 KNX 总线的报文（Tunnel UDP、Multicast 和 Serial FT1.2）不再要求接收设备确认。在 Tunnel UDP 且“等待隧道 ACK”为“自动”时，节点也不再等待接口的确认。仅在接口需要时启用，例如某些旧的或 Weinzierl KNX/IP 接口、eibPORT 和 Loxone。默认：不勾选。 |
| 等待隧道 ACK | 接口 ACK。使用 Tunnel UDP 时，节点等待 KNX/IP 接口确认每条报文：未被确认的报文会再发送一次，然后关闭并重新建立连接。“自动”仅在“抑制总线 ACK 请求”为“否”时等待，与以前的版本相同。“是”始终等待，“否”从不等待。eibPORT 和 Loxone 网关需要将“抑制总线 ACK 请求”和此选项都设为“是”。 |

**磁盘写入**

|属性|说明|
|--|--|
| 频率 | 控制 KNX Ultimate 将其文件写入磁盘的频率：GA 值、Scene Controller 场景、AutoResponder 值、Logger 文件和 Viewer 历史记录。可用于减少 SD 卡的磨损。仅当文件内容发生变化时才会写入。**新鲜度优先**（默认）每 5 秒保存一次更改。**均衡**仅在网关连接或断开时，以及 Node-RED 停止或网关重新部署时保存。**禁用写入**从不写入磁盘：数据仅保存在内存中，每次重启 Node-RED 时，所有当前 GA 值以及 KNX Ultimate 节点保存的数据都会丢失。**自定义间隔**按所选间隔（5 秒到 30 天）保存更改，并在 Node-RED 停止或网关重新部署时保存。 |
| 写入间隔 | 选择**自定义间隔**时可见。写入间隔的数值和单位（秒、分钟、小时、天）。 |

> 禁用写入时，使用文件的 KNX Ultimate 节点（从文件进行初始读取的 Device、Scene Controller、AutoResponder、保存到文件的 Logger、Viewer）会在编辑器中显示提醒。

**日志**

|属性|说明|
|--|--|
| 级别 | 日志级别（调试用）。默认 "Error"。日志不受磁盘磨损管理的影响。 |

# 使用 ETS CSV 或 ESF 文件

与其为每个 GA 建一个节点，不如导入 ETS 组地址：推荐 CSV；ESF（v1.1.35 起）也支持（如 ETS Inside）。支持 ETS 4+。

自 v1.4.18 起，可直接在字段中填写文件路径（如 `/home/pi/mycsv.csv`）。

启用 **Universal mode (listen to all Group Addresses)** 后，该节点成为通用 I/O：了解 DPT、GA 与设备名。向节点发送 `payload` 时，它按正确 DPT 编码并发送；从总线接收时，按 ETS 中的 DPT 解码输出。

自 v1.1.11 起，即使没有 ETS 也可使用通用模式：通过消息提供 DPT 和数值。收到总线报文时，同时输出 RAW，并尝试在未知 DPT 下解码。

注意：CSV 含精确 DPT 及子类型；ESF 不含子类型。若两者皆可，请优先 CSV；ESF 可能导致数值错误。导入 ESF 后请校对 DPT。自 v1.4.1 起可通过 WatchDog 在运行时导入。

视频：<a href="https://youtu.be/egRbR_KwP9I"><img src='https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/yt.png'></a>

- **导入 ETS CSV 组地址 ** 注意：GA 名称中不得包含制表符（Tab）。**If Group Address has no Datapoint ** > 若 ETS 中 GA 无 DPT：可停止导入、跳过该 GA、或使用占位 DPT 继续。**如何从 ETS 导出 CSV**

> 在 ETS 中选中组地址列表 → 右键 → 导出组地址；导出选项：

> Output Format: CSV

> CSV Format: 1/1 Name/Address

> Export with header line: 勾选

> CSV Separator: Tabulator

> 然后将文件内容粘贴到此处。文件必须包含每个 GA 的 DPT。解析结果会显示在 Node-RED 的 DEBUG 面板。

> 结果类型： **ERROR ** （缺少 DPT → 停止导入）与**WARNING ** （缺少子类型 → 自动补默认，但需人工确认）。子类型是 DPT 中小数点右侧的数字，如 `5.001`。**如何从 ETS 导出 ESF**

> 在 ETS 的项目页点击导出（上箭头）→ 选择 ESF（不是 `.knxprod`）→ 将 ESF 内容粘贴到网关的 "ETS group address list" 字段。

    <table style="font-size:12px">
        <tr><th colspan="2" style="font-size:14px">节点状态颜色说明</th></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greendot.png"></td><td>响应写报文</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greenring.png"></td><td>循环引用保护（<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target="_blank">查看页面</a>）</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluedot.png"></td><td>响应应答报文</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluering.png"></td><td>自动将节点值作为应答发送（<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device" target="_blank">Virtual Device</a>）</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greudot.png"></td><td>响应读报文</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greyring.png"></td><td>RBE 过滤：未发送报文</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/reddot.png"></td><td>错误或已断开</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/redring.png"></td><td>因循环引用而禁用（<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target="_blank">查看页面</a>）</td></tr>
    </table>
