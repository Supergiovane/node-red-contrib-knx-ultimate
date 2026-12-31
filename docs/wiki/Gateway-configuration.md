---
layout: wiki
title: "Gateway-configuration"
lang: en
permalink: /wiki/Gateway-configuration
translation_key: "Gateway-configuration"
---
# KNX Gateway Configuration

This node connects to your KNX gateway: a KNX/IP interface or router, or a TP/FT1.2 serial adapter.

The window has four tabs: **Connection**, **ETS addresses**, **Nodes and status** and **Advanced**. A line under the name sums up the main choices. The **?** button next to an option opens its explanation.

## Connection tab

**Gateway**

|Property|Description|
|--|--|
| Name | Node name. |
| Gateway | Type the KNX/IP address/hostname or a serial path (for example `/dev/ttyUSB0`). You can also use the dropdown to pick a discovered KNX/IP gateway or an FT1.2 serial port: when selecting a serial entry the protocol switches to Serial FT1.2 and the UART defaults are applied automatically. |
| Protocol | _Tunnel UDP_ is for KNX/IP interfaces, _Multicast UDP_ is for KNX/IP Routers, _Serial FT1.2_ is for TPUART/TP interfaces (selected automatically when you pick a serial port). Leave **Auto** to infer the right transport from the address. |
| Port | Default is 3671. Not used for Serial FT1.2 connections. |
| Serial FT1.2 mode | Choose how the FT1.2 serial interface is initialised: **KBerry/BAOS** enables the Weinzierl KBerry/BAOS helper sequence (reset, BAOS link-layer mode, no GA filter), while **Standard FT1.2** keeps a generic FT1.2 adapter without KBerry-specific steps. Default is KBerry/BAOS. |
| Physical address | The KNX address of this gateway on the bus, for example 1.1.200. It must not be used by another device. |
| Local interface | The network interface used to reach the gateway. If this computer has more than one, for example Ethernet and Wi-Fi, choose it here to avoid losing UDP telegrams. |
| Connect at startup | If **No**, the gateway stays disconnected until a Watchdog node receives `msg.connectGateway = true`. Default is Yes. |

**Security**

|Property|Description|
|--|--|
| KNX Secure | Turn it on if the gateway or the group addresses use KNX Secure. The keys are in the keyring file exported from ETS. |
| Credentials | Choose how KNX Secure data is supplied: **ETS keyring file** (Data Secure keys - and tunnelling credentials if present - come from the keyring), **Manual credentials** (only KNX IP Tunnelling Secure with a manually entered user), or **Keyring + manual tunnel password** (Data Secure keys from the keyring while the secure tunnel uses the manual user/password). Remember that KNX Data Secure telegrams always require a keyring file. |
| Keyring file / Keyring password | The keyring file exported from ETS, and the password chosen during the export. |
| Tunnel IA | The individual address of the secure tunnel to use. With Auto, or with an empty field, KNX Ultimate finds a free one. |
| Tunnel user ID | Visible when manual credentials are used. Optional KNX Secure tunnel user identifier defined in ETS. |
| Tunnel user password | Visible when manual credentials are used. Password of the KNX Secure tunnelling user configured in ETS. |

> **KNX Secure essentials** \
> • _KNX Data Secure_ protects group-address telegrams and **always** needs a keyring file containing the group keys.\
> • _KNX IP Tunnelling Secure_ protects the connection handshake with a commissioning password. Depending on the selected mode, the password can come from the keyring or be entered manually.\
> • KNX/IP Secure (tunnel handshake) applies only to IP transports (Tunnel TCP / secure routing). KNX Data Secure protects group-address telegrams and can be used both on IP (tunnelling/routing) and on TP via Serial FT1.2 when an ETS keyring is provided.

## ETS addresses tab

Import the group addresses in one of two ways: the ETS project, which also brings the devices, or the list exported as CSV or ESF.

|Property|Description|
|--|--|
| ETS project (.knxproj) | **Import .knxproj...** reads the ETS project (ETS 4 and onwards) and fills the group address list. The group address lists of the nodes then also show, for each address, the linked devices with room, communication object and flags (**C** communication, **R** read, **W** write, **T** transmit, **U** update, **I** read on init), and you can search by any of these texts. The file is read by the browser and is not uploaded; only the group addresses and the device details are saved in the gateway. If the project is protected by a password, the editor asks for it; the password is not saved. After a change in ETS, import the project again. |
| CSV or ESF list | Paste the content of the CSV or ESF file exported from ETS, or write its path, for example _/home/pi/mycsv.csv_. After importing a project, the list made from it is shown here. |
| Without a datapoint | What to do with the group addresses that have no datapoint in the ETS project or list: stop the import, skip them, or import them with a fake datapoint 1.001. |

## Nodes and status tab

|Property|Description|
|--|--|
| Update | How often the status under the nodes is updated. With a delay, only the last status of each interval is shown. |
| Date and time | Choose how the timestamp is shown in node status badges (useful when the host OS locale cannot be configured). |
| Format | Tokens: `YYYY` `YY` `MMM` `MM` `DD` `HH` `mm` `ss` `A` `a` `Z`. Write the fixed text in square brackets, for example `[at]`. |
| Language | Language of the month name, for example it-IT or en-GB. If empty, the language of the system is used. |
| Preview | Shows how the status will look with the chosen format. |
| Show the status bubbles next to the nodes | Draw a small coloured bubble next to each KNX Device node in the editor. The bubble reflects the latest live state received from the gateway and becomes dim when the data is stale. Useful during commissioning and debugging. Default is unchecked. |

## Advanced tab

**Telegrams**

|Property|Description|
|--|--|
| Pause between telegrams | Pause between a telegram and the next one. KNX carries 50 telegrams per second at most: 25-50 ms is right. Increase it to 200-500 ms if the gateway is remote, on a slow connection. |
| Pause between reads | At startup and at every reconnection, the read requests go out one at a time with this pause, so the other telegrams do not wait behind them. Increase it if the bus is slow while the values are read; 0 sends them all together. |
| Ignore the repeated telegrams (R flag) | Discards the telegrams that the bus sends again because of a missing acknowledgement. |

**Acknowledgements (ACK)**

|Property|Description|
|--|--|
| Suppress the bus ACK request | Bus ACK. When checked, the telegrams sent to the KNX bus (Tunnel UDP, Multicast and Serial FT1.2) no longer ask the receiving devices for an acknowledgement. With Tunnel UDP and "Wait for the tunnelling ACK" set to Auto, the node also stops waiting for the interface's confirmation. Enable it only if your interface needs it, for example some old or Weinzierl KNX/IP interfaces, eibPORT and Loxone. Default is unchecked. |
| Wait for the tunnelling ACK | Interface ACK. With Tunnel UDP, the node waits for the KNX/IP interface to confirm every telegram: a telegram that is not confirmed is sent once more, then the connection is closed and opened again. Auto waits only when "Suppress the bus ACK request" is unchecked, as in previous versions. Yes always waits, No never waits. eibPORT and Loxone gateways need "Suppress the bus ACK request" checked together with Yes. |

**Writing to disk**

|Property|Description|
|--|--|
| Frequency | Sets how often KNX Ultimate writes its files to disk: GA values, Scene Controller scenes, AutoResponder values, Logger file and Viewer history. Useful to reduce the wear of SD cards. Files are written only when their content has changed. **Freshness priority** (default) saves the changes every 5 seconds. **Balanced** saves them only when the gateway connects or disconnects, and when Node-RED stops or the gateway is redeployed. **Disable writing** never writes to disk: the data is kept in memory only and, at every restart of Node-RED, all the current GA values and the data saved by the KNX Ultimate nodes are lost. **Custom interval** saves the changes at the chosen interval, from 5 seconds to 30 days, and when Node-RED stops or the gateway is redeployed. |
| Write interval | Visible with **Custom interval**. Number and unit (seconds, minutes, hours, days) of the write interval. |

> When writing is disabled, the KNX Ultimate nodes that use files (Device with initial read from file, Scene Controller, AutoResponder, Logger saving to file, Viewer) show a reminder in their editor.

**Log**

|Property|Description|
|--|--|
| Level | Log level, in case you need to debug something with the dev. Default is "Error". The log is not affected by the disk-wear management. |

# WORKING WITH THE ETS CSV OR ESF FILE

<img src='https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/wiki/etslogo.png'>

Instead of create a knx-ultimate node for each Group Address to control, you can import your ETS csv group addresses file or, starting from V 1.1.35, an ESF file as well (If, for example, you only have ETS Inside). Supported ETS versions: ETS 4 and onwards.

Starting from version 1.4.18, you can also simply enter the path to the file in this field (e.g.: /home/pi/mycsv.csv).

Thanks to that, the knx-ultimate node where you selected **Universal mode (listen to all Group Addresses)** , becomes an universal input/output node, aware of all Datapoints, Group Addresses and Device's name (ex: Living Room Lamp). Just send the payload to the knx-ultimate node, and it'll encode it with the right datapoint and send it to the bus. Likewise, when the knx-ultimate node receives a telegram from the bus, it outputs a right decoded payload using the datapoint specified in the ETS CSV or ESF file.

Starting from **Version 1.1.11**, you can use **Universal mode (listen to all Group Addresses)** option without the need of an imported ETS CSV or ESF File. You need to pass a message to the node, containing datapoint type and a value. As soon as the node receives a telegram from KNX Bus, it will output a RAW value and beside that, it will try to decode the value without knowing the datapoint type.
**Note**: _ETS CSV Group address exported file_ is way the best option, because it contain a precise datapoints with subtype. _ETS ESF exported file_ is simpler and it doesn't have the subtype.

If you can use both, please prefer the **ETS CSV Group address exported file**, because the ESF can lead to a false output values. Please manually check and eventually adjust the datapoints each time you import the **ESF** file.
From version 1.4.1 you can import group addresses also at runtime, via msg, using the WatchDog node. 

> You can work with a mix of knx-ultimate nodes, some with **Universal mode (listen to all Group Addresses)** checked and some not. You are absolutely free!

<a href="https://youtu.be/egRbR_KwP9I"><img src='https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/yt.png'></a>

- **ETS CSV Group Addresses List import** _**ATTENTION: THERE MUST NOT BE TABULATION CHARACTERS IN THE NAME OF THE GROUP ADDRESS**_ **If Group Address has no Datapoint** > If a Group address has no Datapoint set in the ETS, you can select to stop and abort the entire import process, to skip the affected group address, or to add the the affected Group Address with a fake datapoint and continue import.
**How to export the ETS -> CSV <- Group Addresses List**

> On ETS, click the group addresses list, then right click, then select 'export group addresses'. On the export window, select these options: 

>
> **Output Format** : CSV 

>
> **CSV Format** : 1/1 Name/Address 

>
> **Export with header line** : checked 

>
> **CSV Separator** : Tabulator. 

>
> Then paste the file content here. 

>
> Note that the ETS CSV FILE must contain the Datapoints for each Group Address. 

>
> The node parses your ETS CSV FILE prior to use it and will tell you the results in the DEBUG TAB of Node-Red page. 

>
> The result can be of two types: **ERROR** and **WARNING** 

>
> **ERROR** occurs when a Datapoint is not specified for a Group Address. This is a critical error and stops the process of importing the ETS CSV FILE. 

>
> **WARNING** occurs when a Datapoint's subtype is not specified. In this case the node parser will append a default one, but warns you that you shoult watch and correct the Datapoint, by adding a subtype. A Subtype is the number staying at the right of the "." in a Datapoint (ex: 5.001).

>
> Note: the fields must be surrounded by **"** For example:

> > "Attuatori luci"	"0/-/-"	""	""	""	""	"Auto"

**How to export the ETS -> ESF <- Group Addresses List**

> On ETS window, select your project, then click the export icon (the icon with the up arrow)

>
> Select to export the project in ESF format (not the default .knxprod)

>
> Then copy the file content and paste it into the gateway config "ETS group address list" field.
