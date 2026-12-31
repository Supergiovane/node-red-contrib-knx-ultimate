---
layout: wiki
title: "SceneController-Configuration"
lang: en
permalink: /wiki/SceneController-Configuration
translation_key: "SceneController-Configuration"
---

> In version 8, use **KNX Utility** and select **Scene Controller**. The settings below describe this function. The old separate node is no longer included.
>
> [KNX Utility]({{ '/wiki/KNX-Utility' | relative_url }}) · [Upgrade to version 8]({{ '/wiki/Migration-8' | relative_url }})

> 💾 When the saved scenes are written to disk depends on the KNX gateway (Advanced tab, **Writing to disk**). With **Disable writing** they are kept in memory only, and are lost at every restart of Node-RED. See [Gateway configuration]({{ '/wiki/Gateway-configuration' | relative_url }}).


The scene controllre node, behaves exactly as a scene controller KNX device. It's capable of saving and recalling a scene.

# SCENE CONTROLLER NODE SETTINGS

| Property | Description |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| Gateway | Selected KNX gateway. |
| Scene Recall | **Datapoint ** and**Trigger Value ** . Group Address for scene recall. Example 0/0/1. The scene controller will react to telegrams coming from this group address, to recall the scene. The datapoint is the datapoint type (DPT) of the _scene recall_ group address. The Trigger Value is the value that must be reveived, to trigger the scene recall.**Remember ** : to trigger a scene or save a scene via a DIM command, put in the scene recall or scene save**trigger value** , the correct object for dimming ({decr\_incr:1,data:5} for dim increase, {decr\_incr:0,data:5} for dim decrease) |
| Scene Save | **Datapoint ** and**Trigger Value ** . Group Address for saving a scene. Example 0/0/2. The scene controller will react to telegrams coming from this group address, by saving all the current values of all devices in the scene, that can be recalled later. Every time you press, or long press a real knx pushbutton in your building, the scene controller will read the values of all devices in the scene and save it in a non volatile storage. The datapoint is the datapoint type (DPT) of the _scene save_ group address. The Trigger Value is the value that must be reveived, to trigger the scene saving.**Remember ** : to trigger a scene or save a scene via a DIM command, put in the scene recall or scene save**trigger value** , the correct object for dimming ({decr\_incr:1,data:5} for dim increase, {decr\_incr:0,data:5} for dim decrease) |
| Node name | Node name, in the format "Recall: device name used to recall the scene / Save: device name for saving the scene". But you can set whatever name you want. |
| Topic | Node's topic. |

## SCENE CONFIGURATION

You need to add devices to the scene, like a standard real scene controller knx device. This is a list, each row represents a device.

_ **The scene node automatically saves the updated values of all actuators belonging to the scene, whenever it receives a new value from the BUS.** _

| Property | Description |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| ADD button | Add a row to the list. |
| Row's field | First field is the group address, second is the datapoint, third is the default value for this device in the scene (this can be overridden by the _scene save_ function). Below, is the device name.
 To insert a _pause_, type **wait ** in the first field and a number in the last field, that represents the time (in milliseconds) of the pause, for example**2000 ** 

The**wait ** command accept also values indicating seconds, minutes or hours.
To set a value in seconds, add**s ** after the numeric value, for example (**12s ** )
To set a value in minutes, add**m ** after the numeric value, for example (**5m ** )
To set a value in hours, add**h ** after the numeric value, for example (**1h** ) |
| Status GA | In the first field you can also write the command GA, a comma and the status GA, for example **1/1/1, 1/4/1**. The scene is recalled by sending the values to the command GA. When the scene is saved, the node sends a read request to every status GA and saves the values received in the responses (it waits up to 2 seconds: if a device doesn't respond, the last value received from the BUS is saved). The node also keeps the value updated whenever the status GA changes on the BUS. The status GA must have the same datapoint of the row. Without a comma, the row works as before. |
| Remove button | Remove a device from the list. |

# MESSAGE OUTPUT FROM THE SCENE CONTROLLER NODE

```javascript

msg = {
    topic: "Scene Controller" <i>(Contains the node's topic, for example "MyTopic").</i>
    recallscene: <i>(<b>true</b> if a scene has been recalled, otherwise <b>false</b>).</i> 
    savescene: <i>(<b>true</b> if a scene has been saved, otherwise <b>false</b>).</i> 
    savevalue: <i>(<b>true</b> if a group address value belonging to an actuator in the scene, has been manually saved by a msg input, otherwise <b>false</b>).</i> 
    disabled: <i>(<b>true</b> if the scene controller has been disabled via input message msg.disabled = true, otherwise <b>false</b>).</i> 
}

```

---

# INPUT FLOW MESSAGE

The Scene Controller node reacts primarly to KNX telegrams and rely to that to recall and save scenes.

You can, however, recall and save scenes by sending a msg to the node. The scene controller can be disabled to inhibite the commands coming from the KNX Bus.

**RECALL A SCENE**

```javascript

// Example of a function that recall the scene
msg.recallscene = true; 
return msg;

```

**SAVE A SCENE**

```javascript

// Example of a function that saves the scene
msg.savescene = true; 
return msg;

```

**SAVE CURRENT VALUE OF A GROUP ADDRESS ** _**The scene node already saves the updated values of all actuators belonging to the scene.** _

Sometimes it is useful to be able to save the current value of a group address that is different from the one entered in the scene, as the real value of the scene actuator.

For example, a shutter actuator usually has a command group address and a status one.

The node saves the scene by taking command group address values, which may not be aligned with the true state value.

However, you can work around this by manually updating the command group address value, taking it from the status group address.

Think this: if you have a blind actuator, having a group address for move, a group address for step, a group address for absolute height etc... the only group address knowing the exact position of the blind, is the **absolute height value status** group address. 

With this status group address, you can update the command group addresses of the blind actuators belonging to the scene. Please see the sample in the wiki.

> 💡 Simpler: write the status group address in the scene row, after the command group address and a comma (for example `1/1/1, 1/4/1`). See **Status GA** in the scene configuration. No flow is needed.

```javascript

// Example of a function that saves the status of a blind actuator, belongind to the scene.
msg.savevalue = true; 
msg.topic = "0/1/1";
msg.payload = 70;
return msg;

```

**DISABLE SCENE CONTROLLER**

You can disable the scene controller (it disables the reception of telegram from KNX BUS but the node still accept the input msg from the flow instead). Sometime is advisable to disable the recall and save of a scene, for example, when it's night and you call, from a KNX Pushbutton, a "TV Scene" that raises or lowers a blind, the scene won't be recalled or saved. Instead, you can enable another scene, just for night, for example to dim a series of lights.

```javascript

// Example of disabling the scene controller. The commands coming from KNX BUS will be disabled. The node still accept the input msg from the flow instead!
msg.disabled = true; // Otherwise "msg.disabled = false" to re-enable the node.
return msg;

```

## SEE ALSO

[Sample Scene Controller](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Sample-Scene-Node)
