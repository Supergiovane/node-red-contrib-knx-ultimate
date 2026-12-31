---
layout: wiki
title: "Device"
lang: en
permalink: /wiki/Device
translation_key: "Device"
---
## KNX-ULTIMATE DEVICE NODE SETTINGS

This node lets you control a KNX Group Address, this is the most used node.  

[<i class="fa fa-code"></i> Here you'll find some samples](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**Configuration**

At the top are the gateway, the group address, the datapoint and the name. The other options are in four tabs: **Send**, **Receive**, **General** and **KNX Function**. The **?** button next to an option opens its explanation.

|Property|Description|
|--|--|
| Gateway | The KNX gateway to use. |
| Group Addr. | **3-Levels**: write the address or its name, or choose it from the ETS list. **Flow**, **Global** and **$Env**: write the name of the variable that holds the address; it is read at startup. **Universal mode**: the node works with all the group addresses. If the ETS addresses are in the gateway, clicking the field opens the list: type to filter it by address, name or device. You can also leave the field empty and set it with `msg.setConfig`. |
| Datapoint | The datapoint of the group address. **Details** shows how to write its values. |
| Node Name | The name shown in the flow. |

## Send tab

|Property|Description|
|--|--|
| Telegram type | The telegram sent when a message arrives at the input. To control a device you need Write. |
| RBE filter | Report by change: the node sends to the bus only a value that differs from the last one. Turn it off to send equal values too. When it is on, "rbe" is added to the name of the node. |
| Periodically send the stored value to KNX (cyclic write) | Sends the last value of the node again at every interval, even if it has not changed and the RBE filter is on. |
| Interval (seconds) | Seconds between a periodic send and the next one. |

## Receive tab

|Property|Description|
|--|--|
| Read status on start | Reads the value when Node-RED starts and at every reconnection of the gateway: from the KNX bus, from the file with the last known values, or from the file and then from the bus. |
| RBE filter | As above, for the messages the node sends to the flow: only when the value changes. |
| React to write telegrams | Sends a message to the flow at every _write_ telegram. Usually it stays on. |
| React to response telegrams | A response is the answer of a device to a read request, for example to the status reading on start. |
| React to read telegrams | Another device asks for the value of this address. Enable it if Node-RED must answer with a value of its own. |
| Auto send node value as response to the BUS | With the read telegrams on: Node-RED answers the read request with the value of the node. |
| If value is undefined, send | The answer to send while the node does not have a value yet, for example 0 for false. |
| Multiply | Multiplies or divides the received number. |
| Decimals | Rounds the number. |
| Negatives | Replaces a negative number with zero, or removes its minus sign. |

> 💾 When the group address values used by **Read status on start** (read from file) are written to disk depends on the KNX gateway (Advanced tab, **Writing to disk**). With **Disable writing** they are kept in memory only, and are lost at every restart of Node-RED. See [Gateway configuration]({{ '/wiki/Gateway-configuration' | relative_url }}).

## General tab

|Property|Description|
|--|--|
| Topic | The topic of the output message. If empty, it is the group address. |
| Input msg passthrough | Also sends the message received at the input to the output, as it is or inside `msg.inputmessage`. |

### Manual button

|Property|Description|
|--|--|
| Show manual command button in editor | Shows a button on the node in the flow, to send a command by hand without an Inject node. In universal mode the button is not shown. |
| Button action | Choose what happens when you click the button. **Send KNX Read** issues a standard read telegram. **Toggle boolean** is available for datapoint type 1.x and alternates between _true_ and _false_ each time you click the button. **Write custom value** sends the value you provide (the value must be compatible with the configured datapoint). |
| Initial toggle state | (Boolean datapoints only) Sets the starting value used by the toggle action. The state automatically keeps in sync with telegrams that the node receives from KNX. |
| Custom value | The payload used by the custom value mode. You can enter any JSON literal: for example `42`, `true`, `"text"` or `{ "red": 255, "green": 0 }`. |

## KNX Function tab

You can use Javascript to modify the behaviour of the input msg coming from the flow and the output telegram sent to the KNX bus.\
The embedded code editor provides useful objects and functions to retrieve the value of all group addresses, both with the imported ETS file and without (specifying the datapoint).\
The script is called everytime the node receives a msg from the flow or a telegram from the KNX BUS.\
If enabled, "f(x)" indication will be added to node's name.

|Property|Description|
|--|--|
| Search GA | Only with the ETS addresses in the gateway. Search the group address, then press **Insert in the code**: it is added to the code, ready for `getGAValue`, for example `getGAValue('0/0/1 table nord lamp')`. |
| Select a snippet to be inserted | Ready-made examples to insert in the code. |

### List of common object and functions you can use in the code

|Object or Function|Description|
|--|--|
| msg (object) | The current msg object received by the node. |
| getGAValue (string GA, optional string DPT, optional bool readIfMissing) | Get the specified GA's value, for example **'1/0/1'**, or also **'1/0/1 Bed table light'** (all text after a blank space will be ignored by the function). With the ETS file imported, you can also copy and paste the GA and GA Name directly from the **Search GA** field. **DPT** is optional if you've imported the ETS file, otherwise you must specify it (for example '1.001'). By default, if the value is not cached, the function sends a `GroupValue_Read` and waits for the reply. Pass `false` as the third parameter, or as the second one when no DPT is needed, to use cache-only mode and return `undefined` when the value is not available locally. `getGAValue` is async, so use `await getGAValue(...)` whenever you need the actual value. Even in cache-only mode, keep `await`: without it, you'll get a Promise object, not the GA value. |
| setGAValue (string GA, any value, optional string DPT) | Set the specified GA's value. The GA can be wrote for example **'1/0/1'**, or also **'1/0/1 Bed table light'** (all text after a blank space will be ignored by the function). With the ETS file imported, you can also copy and paste the GA and GA Name directly from the **Search GA** field. The **value** is mandatory (boolean/number/string/object). **DPT** is optional if you've imported the ETS file, otherwise you must specify it (for example '1.001'). |
| self (any value) | Set the currend node's value and sends the value to the KNX BUS as well. For example, _self(false)_. Caution using **self** function in the _From KNX BUS to node's OUTPUT PIN_ code, because the code will be executed everytime a KNX telegram is received, so you coud have recurrency loops. |
| toggle (nothing) | Toggle the currend node's value and sends the value to the KNX BUS as well. For example, _toggle()_. Caution using **toggle** function in the _From KNX BUS to node's OUTPUT PIN_ code, because the code will be executed everytime a KNX telegram is received, so you coud have recurrency loops. |
| node (object) | The node object. |
| RED (Node-Red object) | The Node-Red's RED object. |
| return (msg) | Mandatory `return msg;`, if you want to emit the message. Otherwise, using `return;` will not emit any message. |

### From KNX BUS to node's OUTPUT PIN

In this sample, we'll send the input msg to the KNX BUS only if another GA has opposite value.\
We'll turn on the light only if it's status GA is off, and vice versa.

```javascript

const statusGA = await getGAValue('0/0/09','1.001');
if (msg.payload !== statusGA){ // "!==" means "not equal"
    return msg;
}else{
    // Both values are identical, so i don't send the msg.
    return;
}
```

Here, if someone switches on the light, we turn on another light 0/1/8 and after 2 seconds we switch off the lamp connected to the node.

```javascript

if (msg.payload){ 
    setGAValue('0/1/8',true)
    setTimeout(function() {
        self(off);
    }, 2000);
}
return msg;
```

### From KNX BUS to node's ouput PIN

In this sample, we'll emit the msg object to the flow, by appending the value of another GA to the output msg.\
The ouput msg to the flow will have also the external temp in the property `msg.externalTemperature`

```javascript

// The current msg contains the internal temperature in the "msg.payload" property, but we want to emit the external temperature as well.
msg.externalTemperature = await getGAValue('0/0/10'); // In case the ETS file is missing, you must specify the dpt as well: await getGAValue('0/0/10','9.001')
return msg;
```

In this other sample, we'll not emit a msg to the flow, in case msg.payload and another GA value are both false.

```javascript

const otherGA = await getGAValue('0/0/11','1.001');
if (msg.payload === false && otherGA === false){
    // Both false, don't emit the msg to the flow.
    return;
}else{
    // Ok, emit it.
    return msg;
}
```

## Payload sample

The **Details** button next to the datapoint shows what to write in a function node to control this node.

### Inputs

- **destination (string)**: the destination group address, for example `1/1/0` (only 3-level is allowed)
- **payload (any)**: the payload to be sent (for example `true` / `false` / number / string / object)
- **event (string)**: `_GroupValue_Write_` / `_GroupValue_Response_` / `_Update_NoWrite_` (`_Update_NoWrite_` updates the internal value only)
- **readstatus (boolean)**: issue a read request to the KNX bus (pass `_true_` every time: `msg.readstatus = true`)
- **dpt (string)**: for example `"1.001"` (sets the datapoint)
- **dpt = raw**: keeps incoming telegrams undecoded; `msg.payload` will be `null` and the bytes will be available in `msg.knx.rawValue`. Use `msg.writeraw` to send raw telegrams
- **writeraw (buffer)**: sends a raw buffer value to the bus (use with **bitlength**)
- **bitlength (int)**: bit length of **writeraw** (`bitlenght` is still accepted for backward compatibility)
- **resetRBE (boolean)**: resets the internal RBE filters (`msg.resetRBE = true`)
- **setConfig (json)**: programmatically change the node Group Address and Datapoint (see details)

### Details

`msg.setConfig`: It's possible to programmatically change the KNX-Ultimate node configuration, by sending msg.setConfig object to the node.
The new configuration will be retained until next msg.setConfig or until restart/redeploy.
All properties (_setGroupAddress_ and _setDPT_) **are mandatory** ..\
Use it like that, in a functon node:

**Set both GA and DPT**

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to **auto** , the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "1.001"
};
msg.setConfig = config;
return msg;
```

**Set GA and read the datapoint from the ETS file**

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to "auto", the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "auto"
};
msg.setConfig = config;
return msg;
```

### Outputs

1. Standard output: `payload` (string|number|object) on Pin 1
2. Errors: `error` (object) on Pin 2 (detailed error message)

### Details

`msg.payload` is used as the payload of the group address (the group address value).
This is, instead, an example of the complete msg object.

```javascript

msg = {
    topic: "0/1/2" // (Contains the node's topic, for example "MyTopic". If the node's topic is not set, contains the Group Address, for example "0/1/2")
    payload: false 
    previouspayload: true // Previous node payload value.
    payloadmeasureunit: "%" // Payload's measure unit.
    payloadsubtypevalue: "Start" // Subtype's decoded value, for exampe, On/Off, Ramp/NoRamp, Start/Stop, Alarm/NoAlarm
    devicename: "Dinning table lamp" // If the node is in universal mode, it contains the full path (main, middle,name) of the group address name, otherwise, the node name.
    gainfo: { // Contains the details about the group address name and number. This object is only present if the node is set in universal mode and with the ETS file been imported. If something wrong, it contains the string "unknown".
        maingroupname:"Light actuators"
        middlegroupname:"First flow lights"
        ganame:"Table Light"
        maingroupnumber:"1"
        middlegroupnumber:"1"
        ganumber:"0"
    },
    echoed:true, // True if the msg is coming from the input PIN, otherwise false if the msg is coming form the KNX BUS.
    knx: { // This is a representation of the KNX BUS telegram, coming from BUS
        event: "GroupValue_Write" // (or "GroupValue_Response", or "GroupValue_Read")
        dpt: "1.001"
        dptdesc: "Humidity" // Payload's measure unit description
        source: "15.15.22"
        destination: "0/1/2" // Contains the Group Address
        rawValue: buffer[1]raw // (or null, if "GroupValue_Read")
            0: 0x0 // (This is the RAW undecoded value)
    }
}
```

**Payload sample**

|Property|Description|
|--|--|
| Sample | This will give it a hint on what to write in an external function node, if you want to control the node via a Node-Red function node. |

### Inputs

- **destination (string)**: the destination group address, for example `1/1/0` (only 3-level is allowed)
- **payload (any)**: the payload to be sent (for example `true` / `false` / number / string / object)
- **event (string)**: `_GroupValue_Write_` / `_GroupValue_Response_` / `_Update_NoWrite_` (`_Update_NoWrite_` updates the internal value only)
- **readstatus (boolean)**: issue a read request to the KNX bus (pass `_true_` every time: `msg.readstatus = true`)
- **dpt (string)**: for example `"1.001"` (sets the datapoint)
- **dpt = raw**: keeps incoming telegrams undecoded; `msg.payload` will be `null` and the bytes will be available in `msg.knx.rawValue`. Use `msg.writeraw` to send raw telegrams
- **writeraw (buffer)**: sends a raw buffer value to the bus (use with **bitlength**)
- **bitlength (int)**: bit length of **writeraw** (`bitlenght` is still accepted for backward compatibility)
- **resetRBE (boolean)**: resets the internal RBE filters (`msg.resetRBE = true`)
- **setConfig (json)**: programmatically change the node Group Address and Datapoint (see details)

### Details

`msg.setConfig`: It's possible to programmatically change the KNX-Ultimate node configuration, by sending msg.setConfig object to the node.
The new configuration will be retained until next msg.setConfig or until restart/redeploy.
All properties (_setGroupAddress_ and _setDPT_) **are mandatory** ..\
Use it like that, in a functon node:

**Set both GA and DPT**

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to **auto** , the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "1.001"
};
msg.setConfig = config;
return msg;
```

**Set GA and read the datapoint from the ETS file**

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to "auto", the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "auto"
};
msg.setConfig = config;
return msg;
```

### Outputs

1. Standard output: `payload` (string|number|object) on Pin 1
2. Errors: `error` (object) on Pin 2 (detailed error message)

### Details

`msg.payload` is used as the payload of the group address (the group address value).
This is, instead, an example of the complete msg object.

```javascript

msg = {
    topic: "0/1/2" // (Contains the node's topic, for example "MyTopic". If the node's topic is not set, contains the Group Address, for example "0/1/2")
    payload: false 
    previouspayload: true // Previous node payload value.
    payloadmeasureunit: "%" // Payload's measure unit.
    payloadsubtypevalue: "Start" // Subtype's decoded value, for exampe, On/Off, Ramp/NoRamp, Start/Stop, Alarm/NoAlarm
    devicename: "Dinning table lamp" // If the node is in **universal mode** , it contains the full path (main, middle,name) of the group address name, otherwise, the node name.
    gainfo: { // Contains the details about the group address name and number. This object is only present if the node is set in **universal mode ** and with the**ETS file ** been imported. If something wrong, it contains the string**unknown** .
        maingroupname:"Light actuators"
        middlegroupname:"First flow lights"
        ganame:"Table Light"
        maingroupnumber:"1"
        middlegroupnumber:"1"
        ganumber:"0"
    }
    knx: { // This is a representation of the KNX BUS telegram, coming from BUS
        event: "GroupValue_Write" // (or "GroupValue_Response", or "GroupValue_Read")
        dpt: "1.001"
        dptdesc: "Humidity" // Payload's measure unit description
        source: "15.15.22"
        destination: "0/1/2" // Contains the Group Address
        rawValue: buffer[1]raw // (or null, if "GroupValue_Read")
            0: 0x0 // (This is the RAW undecoded value)
    }
}
```

## MESSAGE OUTPUT FROM THE NODE SET AS "Universal mode (listen to all Group Addresses)"

Here you have 2 options: import ETS cvs file or not. 

Importing your ETS file is the <b>aboslute suggested method</b>. If you import your ETS file, the node will do the datapoint decoding automatically and gives you the device name as well.

If you do not import the ETS, the node will output the RAW telegram and it tries to decode it as well.

```javascript

msg = {
    topic: "0/1/2" // (Contains the Group Address of the incoming telegram)
    payload: false // (Automatically decoded telegram. If you've <b>not imported the ETS file</b>, the node will try to decode the telegram <b>but you can obtain an erroneus value</b>)
    payloadmeasureunit: "%" // (payload's measure unit)
    payloadsubtypevalue: "Start" // (Subtype's decoded value, for exampe, On/Off, Ramp/NoRamp, Start/Stop, Alarm/NoAlarm.)
    devicename: "(First Floor->Dinning Room) Dinning table lamp" // (the node will output the complete path of your house, including the device name, or the node's name in case you've <b>not imported the ETS file</b> )) 
    knx: 
        event: "GroupValue_Write" // (or "GroupValue_Response", or "GroupValue_Read")
        dpt: "1.001" // (If you've <b>not imported the ETS file</b>, this represents the datapoint used to try to decode the telegram)
        dptdesc: "Humidity" // (payload's measure unit description)
        source: "15.15.22"
        destination: "0/1/2" // (Contains the Group Address of the incoming telegram, same as topic)
        rawValue: buffer[1]raw // (or null, if "GroupValue_Read")
            0: 0x0 // (This is the RAW undecoded value)
    }}
 
```

## OUTPUT MESSAGE IN VIRTUAL DEVICE

Here you'll find a sample of [Virtual Device](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device)

```javascript

{
   topic: '5/0/1',
   payload: true,
   devicename: 'Light Status',
   event: 'Update_NoWrite',
   eventdesc: "The value has been updated from another node and hasn't been received from KNX BUS",
   previouspayload: true
 }
 
```

---

# INPUT FLOW MESSAGE

## CONTROLLING KNX DEVICES

The node accepts msg from the flow to be sent out to KNX bus and send out msg to the flow as soon KNX message arrive from the bus.

Supposing you provided a Group Address and a Datapoint to the node, either manually or with auto populating fields by selecting your device from the device's list after you've importet the ETS file.

You can also override one or more parameters set in the KNX-Ultimate config window.

All properties below are optional, except for the payload.

**msg.destination** 

For example, "0/0/1". Set the 3-level Group Address you wanna update.

**msg.payload** 

For example, true/false/21/"Hello". Set the payload you want to send to the KNX BUS.

**msg.event** 

"GroupValue\_Write": writes the telegram to the KNX BUS.

"GroupValue\_Response": sends a response telegram to the KNX BUS.

"Update\_NoWrite": sends nothings to the KNX BUS, just updates the internal value of the KNX-Ultimate node. This is useful if you wanna only store the value into the node and read it later with a read request.

CAUTION: in case of _msg.event = "Update\_NoWrite"_ all nodes with the same group address will emit to the flow a msg like this:

```javascript

{
  topic: '5/0/1',
  payload: true,
  devicename: 'Light Status',
  event: 'Update_NoWrite',
  eventdesc: "The value has been updated from another node and hasn't been received from KNX BUS",
  previouspayload: true
}

```

If you wish to issua a "read" command, please use "readstatus" instead (see below).

**msg.readstatus = true** 

Issue a "Read" command to the BUS.

**msg.dpt** 

For example "1.001". Sets the <b>Datapoint</b>. (You can write it in these formats: 9 , "9" , "9.001" or "DPT9.001")

**msg.writeraw ** 
**msg.bitlength** 

Writes RAW data to the KNX BUS. Please see below an example.

**msg.resetRBE** 
 pass msg.resetRBE = true to a device node, to reset both input and output RBE filter on that particular node.

## PROGRAMMATICALLY CHANGE THE NODE CONFIGURATION VIA MSG

It's possible to programmatically change the KNX-Ultimate node configuration, by sending msg.setConfig object to the node.

[Please see here the sample page.](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample-setConfig)

# QUICK HOW TO

You can more samples [here](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**TURN ON A LAMP** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**ABSOLUTE DIM A LAMP** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = 30; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**SEND TEXT TO A DISPLAY** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = "Output Tem. 35°C"; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**READ THE STATUS OF THE WASHING MACHINE** 

```javascript

// Example of a function that sends a read status message to the KNX-Ultimate
// Issues a read request to the KNX bus. You'll expect a 'response' from the bus. You need to select the **React to response telegrams** option.
// The node will react to the KNX Response telegram coming from the BUS.
msg.readstatus = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**SEND RAW VALUE TO THE BUS** 

To send a RAW buffer value to the KNX bus, use the _ **writeraw ** _ and _**bitlength** _ properties of the msg input.

In this case, the _Datapoint_ you set in the property window will be ignored.

Slap a function node in front of knx-ultimate and paste his code:

```javascript

// If you encode the values by yourself, you can write raw buffers with writeraw.
// The bitlength is necessary for datapoint types where the bitlength does not equal the buffer bytelength * 8. This is the case for dpt 1 (bitlength 1), 2 (bitlength 2) and 3 (bitlength 4).
// Write raw buffer to a groupaddress with dpt 1 (e.g light on = value true = Buffer<01>) with a bitlength of 1
msg.writeraw = Buffer.from('01', 'hex'); // Put '00' instead of '01' to switch off the light.
msg.bitlength = 1;
return msg;

// Temperature sample (uncomment below and comment above)
// Write raw buffer to a groupaddress with dpt 9 (e.g temperature 18.4 °C = Buffer<0730>) without bitlength
// msg.writeraw = Buffer.from('0730', 'hex');
// msg.bitlength = 1;
// return msg;

```

**UPDATE THE NODE VALUE WITHOUT SENDING IT TO THE BUS** 

```javascript

msg.event = "Update_NoWrite";
msg.payload = true;
return msg;

```

## CONTROLLING KNX DEVICES WITH THE NODE SET TO "Universal mode (listen to all Group Addresses)"

Here you have 2 options: import ETS cvs file or not. 

Importing your ETS file is the <b>aboslute suggested method</b>. If you import your ETS file, you only need to set the payload to be transmitted. The node will do the datapoint encoding automatically.

If you do not import the ETS csv, you need to pass the datapoint type to the node as well.

**TURN OFF A LAMP <u>WITH</u> ETS FILE IMPORTED** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.event = "GroupValue_Write";
msg.destination = "0/0/1"; // Set the destination 
msg.payload = false; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**TURN OFF A LAMP <u>WITHOUT</u> ETS FILE IMPORTED** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.event = "GroupValue_Write";
msg.destination = "0/0/1"; // Set the destination 
msg.dpt = "1.001"; 
msg.payload = false; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**READ THE STATUS OF ALL KNX DEVICES <u>WITH</u> ETS FILE IMPORTED** 

You cannot issue a read request to all groups if you doesn't import your ETS file, because the node cannot know to wich devices to send the read request.

```javascript

// Example of a function that sends a read status message to the KNX-Ultimate
// Issues a read request to the KNX bus. You'll expect a 'response' from the bus. You need to select the **React to response telegrams** option.
// The node will react to the KNX Response telegram coming from the BUS.
msg.readstatus = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

## SEE ALSO

- [Gateway Configuration](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Gateway-configuration)
- [CIRCULAR REFERENCE PROTECTION and FLOOD PROTECTION](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections)
- _SAMPLES_
  - [Samples](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)
