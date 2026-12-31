---
layout: wiki
title: "Device"
lang: es
permalink: /wiki/es-Device
translation_key: "Device"
---
## Ajustes del nodo KNX Device

 Este nodo le permite controlar una dirección de grupo KNX, este es el nodo más utilizado.

[<i class="fa fa-Code"> </i> Aquí encontrarás algunas muestras](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**Configuración**

Arriba están la pasarela, la dirección de grupo, el datapoint y el nombre. Las demás opciones están en cuatro pestañas: **Envío**, **Recepción**, **General** y **Función KNX**. El botón **?** junto a una opción abre su explicación.

|Propiedad|Descripción|
|--|--|
| Pasarela | La pasarela KNX que se utilizará. |
| Dirección de grupo | **3 niveles**: escribe la dirección o su nombre, o elígela en la lista ETS. **Flow**, **Global** y **$Env**: escribe el nombre de la variable que contiene la dirección; se lee al inicio. **Modo universal**: el nodo trabaja con todas las direcciones de grupo. Si las direcciones ETS están en la pasarela, un clic en el campo abre la lista: escribe para filtrarla por dirección, nombre o dispositivo. También puedes dejar el campo vacío y definirlo con `msg.setConfig`. |
| Datapoint | El datapoint de la dirección de grupo. **Detalles** muestra cómo se escriben sus valores. |
| Nombre | El nombre que se muestra en el flow. |

## Pestaña Envío

|Propiedad|Descripción|
|--|--|
| Tipo de telegrama | El telegrama que se envía cuando llega un mensaje a la entrada. Para controlar un dispositivo se necesita Escritura. |
| Filtro RBE | Report by change: el nodo solo envía al bus un valor distinto del anterior. Desactívalo para enviar también valores iguales. Si está activo, se añade «rbe» al nombre del nodo. |
| Enviar periódicamente el valor almacenado a KNX (escritura cíclica) | Vuelve a enviar el último valor del nodo en cada intervalo, aunque no haya cambiado y el filtro RBE esté activo. |
| Intervalo (segundos) | Segundos entre un envío periódico y el siguiente. |

## Pestaña Recepción

|Propiedad|Descripción|
|--|--|
| Leer el estado al inicio | Lee el valor al iniciar Node-RED y en cada reconexión de la pasarela: del bus KNX, del archivo con los últimos valores conocidos, o del archivo y después del bus. |
| Filtro RBE | Como arriba, para los mensajes que el nodo envía al flow: solo cuando cambia el valor. |
| Reaccionar a los telegramas de escritura | Envía un mensaje al flow con cada telegrama de escritura (_write_). Normalmente se deja activo. |
| Reaccionar a los telegramas de respuesta | Una respuesta es lo que envía un dispositivo tras una solicitud de lectura, por ejemplo la que se hace al inicio. |
| Reaccionar a los telegramas de lectura | Otro dispositivo pide el valor de esta dirección. Actívalo si es Node-RED quien debe responder con un valor propio. |
| Enviar automáticamente el valor del nodo como respuesta al bus | Con la reacción a la lectura activa: Node-RED responde a la solicitud con el valor del nodo. |
| Si el valor es desconocido, enviar | La respuesta que se envía mientras el nodo aún no tiene un valor, por ejemplo 0 para false. |
| Multiplicar | Multiplica o divide el número recibido. |
| Decimales | Redondea el número. |
| Negativos | Sustituye un número negativo por cero, o le quita el signo menos. |

> 💾 El momento en que los valores de las GA usados por **Leer el estado al inicio** (lectura desde archivo) se escriben en el disco depende de la pasarela KNX (pestaña Avanzado, **Escritura en disco**). Con **Desactivar escritura** permanecen solo en memoria y se pierden en cada reinicio de Node-RED. Consulta [Configuración de la pasarela]({{ '/wiki/es-Gateway-configuration' | relative_url }}).

## Pestaña General

|Propiedad|Descripción|
|--|--|
| Topic | El topic del mensaje de salida. Si está vacío, es la dirección de grupo. |
| Pasar el msg de entrada a la salida | Envía también a la salida el mensaje recibido en la entrada, tal cual o dentro de `msg.inputmessage`. |

### Botón manual

|Propiedad|Descripción|
|--|--|
| Mostrar botón manual en el editor | Muestra un botón en el nodo dentro del flow, para enviar un comando a mano sin un nodo Inject. En modo universal el botón no aparece. |
| Acción del botón | Define la operación al hacer clic. **Enviar KNX Read** emite un telegrama de lectura estándar. **Toggle boolean** está disponible para datapoint 1.x y alterna los valores _true_/_false_ en cada pulsación. **Escribir valor personalizado** envía el valor indicado (debe ser coherente con el datapoint configurado). |
| Estado inicial del toggle | (Solo para datapoint booleanos) Establece el valor inicial que utiliza la acción de alternancia. El estado se sincroniza automáticamente con los telegramas recibidos desde el BUS. |
| Valor personalizado | Payload utilizado por el modo “Escribir valor personalizado”. Se aceptan literales JSON como `42`, `true`, `"texto"` o `{ "red": 255 }`. |

## Pestaña Función KNX

Puede usar JavaScript para modificar el comportamiento del MSG de entrada que proviene del flujo y el telegrama de salida enviado al bus KNX.
El editor de código integrado proporciona objetos y funciones útiles para recuperar el valor de todas las direcciones de grupo, tanto con el archivo ETS importado como sin (especificar el punto de datos). \
El script se llama cada vez que el nodo recibe un mensaje del flujo o un telegrama del bus KNX.
Si está habilitado, la indicación "F (x)" se agregará al nombre del nodo.

|Propiedad|Descripción|
|--|--|
| Buscar GA | Solo con las direcciones ETS en la pasarela. Busca la dirección de grupo y pulsa **Insertar en el código**: se añade al código, lista para `getGAValue`, por ejemplo `getGAValue('0/0/1 table nord lamp')`. |
| Seleccione un fragmento para ser insertado | Ejemplos listos para insertar en el código. |

### Lista de objetos y funciones comunes que puede usar en el código

| Objeto o función | Descripción |
|-|-|
| msg (objeto) | El objeto MSG actual recibido por el nodo. |
| getGAValue(String ga, string opcional dpt, bool opcional readIfMissing) | Obtenga el valor de la GA especificada, por ejemplo **'1/0/1'** o **'1/0/1 Luz mesilla'** (el texto tras un espacio se ignora). Con el archivo ETS importado, también puede copiar y pegar la GA desde el campo **Búsqueda GA**. **DPT** es opcional con ETS; si no, debe indicarlo (por ejemplo `'1.001'`). Por defecto, si el valor no está en caché, la función envía un `GroupValue_Read` y espera la respuesta. Pase `false` como tercer parámetro, o como segundo si no necesita DPT, para usar el modo solo caché y devolver `undefined` cuando el valor no esté disponible localmente. `getGAValue` es asíncrona, así que use `await getGAValue(...)` cuando necesite el valor real. Incluso en modo solo caché, mantenga `await`: sin `await` recibirá una Promise, no el valor de la GA. |
| setgavalue (cadena ga, cualquier valor, cadena opcional dpt) | Establezca el valor de GA especificado, por ejemplo **'1/0/1'** o **'1/0/1 Luz mesilla'** (el texto tras un espacio se ignora). Con el archivo ETS importado, también puede copiar y pegar la GA desde el campo **Búsqueda GA**. El valor es obligatorio; **dpt** es opcional con ETS. |
| yo (cualquier valor) | Establezca el valor del nodo de Currend y envía el valor al bus KNX también. Por ejemplo, _Self (False) _. PRECAUCIÓN Uso de ** Función ** ** En la _From KNX Bus hasta el código PIN_ de salida del nodo, porque el código se ejecutará cada vez que se reciba un telegrama KNX, por lo que usted tiene bucles de recurrencia. |
| alternar (nada) | Alterne el valor del nodo de Currend y envía el valor al bus KNX también. Por ejemplo, _Toggle () _. PRECAUCIÓN Uso de la función ** Toggle** En el código _From KNX BUS al Código PIN_ de salida del nodo, porque el código se ejecutará cada vez que se reciba un Telegrama KNX, por lo que usted tiene bucles de recurrencia. |
| nodo (objeto) | El objeto nodo. |
| Rojo (objeto rojo nodo) | El objeto rojo del nodo-rojo. |
| return (msg) | Obligatorio `return msg;`, si desea emitir el mensaje. De lo contrario, usando `return;` no emitirá ningún mensaje. |

### desde el bus KNX al pin de salida del nodo

En esta muestra, enviaremos el mensaje de entrada al bus KNX solo si otro GA tiene un valor opuesto. \
Encenderemos la luz solo si su estado GA está apagado y viceversa.

```javascript

const statusGA = await getGAValue('0/0/09','1.001');
if (msg.payload !== statusGA){ // "!==" means "not equal"
    return msg;
}else{
    // Both values are identical, so i don't send the msg.
    return;
}
```

Aquí, si alguien enciende la luz, encendemos otra luz 0/1/8 y después de 2 segundos apagamos la lámpara conectada al nodo.

```javascript

if (msg.payload){ 
    setGAValue('0/1/8',true)
    setTimeout(function() {
        self(off);
    }, 2000);
}
return msg;
```

### Desde el bus KNX hasta el pasador de ooles de nodo

En esta muestra, emitiremos el objeto MSG al flujo, agregando el valor de otro GA a la salida Msg. \
El mensaje de salida al flujo también tendrá la temperatura externa en la propiedad `msg.externaltemperatura '

```javascript

// The current msg contains the internal temperature in the "msg.payload" property, but we want to emit the external temperature as well.
msg.externalTemperature = await getGAValue('0/0/10'); // Si falta el archivo ETS: await getGAValue('0/0/10','9.001')
return msg;
```

En esta otra muestra, no emitiremos un MSG al flujo, en el caso de MSG.PayLoad y otro valor de GA son falsos.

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

## Ejemplo de payload

El botón **Detalles** junto al datapoint muestra qué escribir en un nodo function para controlar este nodo.

### entradas

- **destination (string)**: la dirección del grupo de destino, por ejemplo `1/1/0` (solo se permiten 3 niveles)
- **payload (any)**: la carga útil a enviar (por ejemplo `true` / `false` / número / string / objeto)
- **event (string)**: `GroupValue_Write` / `GroupValue_Response` / `Update_NoWrite` (`Update_NoWrite` actualiza el valor interno y no envía al BUS)
- **readstatus (boolean)**: emite una solicitud de lectura al bus (use siempre `true`: `msg.readstatus = true`)
- **dpt (string)**: por ejemplo `1.001` (datapoint)
- **dpt = raw**: mantiene los telegramas entrantes sin decodificar; `msg.payload` sera `null` y los bytes estaran disponibles en `msg.knx.rawValue`. Para enviar RAW use `msg.writeraw`
- **writeraw (buffer)** + **bitlength (int)**: envio RAW al BUS (ver ejemplo); `bitlenght` sigue siendo aceptado por compatibilidad
- **resetRBE (boolean)**: restablece filtros RBE internos (`msg.resetRBE = true`)
- **setConfig (json)**: cambia programáticamente GA y DPT (ver detalles)

### Detalles

`msg.setConfig`: es posible cambiar programáticamente la configuración del nodo ultimate KNX, enviando el objeto Msg.SetConfig al nodo.
La nueva configuración se retendrá hasta el próximo msg.setConfig o hasta que reinicie/redploy.
Todas las propiedades (_setGroupAddress_ y _setdpt_) ** son obligatorias** .. \
Úselo así, en un nodo Funccton: ** Establezca tanto GA como DPT** 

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

** Establezca GA y lea el punto de datos del archivo ETS** 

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

### salidas

1. Salida estándar: `payload` (string|number|object) en el Pin 1
2. Errores: `error` (object) en el Pin 2 (mensaje de error detallado)

### Detalles

`msg.payload` se utiliza como la carga útil de la dirección del grupo (el valor de la dirección del grupo).
Este es, en cambio, un ejemplo del objeto MSG completo.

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

 ** Muestra de carga útil** | Propiedad | Descripción |

|-|-|
| Muestra | Esto le dará una pista sobre qué escribir en un nodo de función externa, si desea controlar el nodo a través de un nodo de función de nodo-rojo. |

### entradas

- **destination (string)**: la dirección del grupo de destino, por ejemplo `1/1/0` (solo 3 niveles)
- **payload (any)**: la carga útil que se enviará (por ejemplo `true`/`false`/objeto)
- **event (string)**: `GroupValue_Write` / `GroupValue_Response` / `Update_NoWrite`
- **readstatus (boolean)**: solicitud de lectura al bus (`msg.readstatus = true`)
- **dpt (string)**: por ejemplo `1.001`
- **dpt = raw**: mantiene los telegramas entrantes sin decodificar; `msg.payload` sera `null` y los bytes estaran disponibles en `msg.knx.rawValue`. Para enviar RAW use `msg.writeraw`
- **writeraw (buffer)** + **bitlength (int)**: envio RAW (ver ejemplo); `bitlenght` sigue siendo aceptado por compatibilidad
- **resetRBE (boolean)**: restablece los filtros RBE (`msg.resetRBE = true`)
- **setConfig (json)**: cambia GA y DPT (ver detalles)

### Detalles

`msg.setConfig`: es posible cambiar programáticamente la configuración del nodo ultimate KNX, enviando el objeto Msg.SetConfig al nodo.
La nueva configuración se retendrá hasta el próximo msg.setConfig o hasta que reinicie/redploy.
Todas las propiedades (_setGroupAddress_ y _setdpt_) ** son obligatorias** .. \
Úselo así, en un nodo Funccton: ** Establezca tanto GA como DPT** 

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

** Establezca GA y lea el punto de datos del archivo ETS** 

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

### salidas

1. Salida estándar
   : `payload` (string|number|object) en el Pin 1

2. Errores
   : `error` (object) en el Pin 2 (mensaje de error detallado)

### Detalles

`msg.payload` se utiliza como la carga útil de la dirección del grupo (el valor de la dirección del grupo).
Este es, en cambio, un ejemplo del objeto MSG completo.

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

## Salida del mensaje del nodo establecido como "Modo universal (escuche todas las direcciones de grupo)"

Aquí tiene 2 opciones: Importar archivo CVS ETS o no. 

Importar su archivo ETS es el método sugerido <b> Aboslute </b>. Si importa su archivo ETS, el nodo hará la decodificación de DataPoint automáticamente y también le dará el nombre del dispositivo. 

Si no importa el ETS, el nodo emitirá el telegrama sin procesar e intenta decodificarlo también. 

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

## Mensaje de salida en dispositivo virtual

Aquí encontrará una muestra de [dispositivo virtual](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device)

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

# Mensaje de flujo de entrada

## Control de dispositivos KNX

El nodo acepta MSG del flujo que se enviará al bus KNX y envía MSG al flujo tan pronto como el mensaje KNX llega desde el bus. 

Suponiendo que proporcionó una dirección de grupo y un punto de datos al nodo, ya sea manualmente o con campos de población automática seleccionando su dispositivo desde la lista del dispositivo después de importar el archivo ETS. 

También puede anular uno o más parámetros establecidos en la ventana de configuración KNX-Uultimate. 

Todas las propiedades a continuación son opcionales, excepto por la carga útil. 
 ** Msg.Destination** 

Por ejemplo, "0/0/1". Establezca la dirección de grupo de 3 niveles que desea actualizar. ** msg.payload** 

Por ejemplo, verdadero/falso/21/"Hola". Establezca la carga útil que desea enviar al autobús KNX. ** msg.event** 

"GroupValue \ _Write": escribe el telegrama al autobús KNX. 

"GroupValue \ _Response": envía un telegrama de respuesta al bus KNX. 

"Actualizar \ _nowrite": envía nada al bus KNX, solo actualiza el valor interno del nodo Ulimado KNX. Esto es útil si solo desea almacenar el valor en el nodo y leerlo más tarde con una solicitud de lectura. 

PRECAUCIÓN: en el caso de _msg.event = "update \ _nowrite" _ Todos los nodos con la misma dirección de grupo emitirán al flujo un mensaje como este:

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

Si desea emitir un comando "Leer", use "ReadStatus" en su lugar (ver más abajo). 
 ** msg.readstatus = true** 

Emita un comando de "leer" al bus. ** msg.dpt** 

Por ejemplo "1.001". Establece el punto de datos <b> </b>. (Puede escribirlo en estos formatos: 9, "9", "9.001" o "DPT9.001") ** msg.writeraw ** 
**msg.bitlength** 

Escribe datos sin procesar en el bus KNX. Consulte a continuación un ejemplo. 
 ** msg.resetrbe** 
 pase msg.resetrbe = true a un nodo de dispositivo, para restablecer tanto el filtro de entrada como de salida RBE en ese nodo particular. 

## Cambiar programáticamente la configuración del nodo a través de MSG

Es posible cambiar programáticamente la configuración del nodo Ulimado KNX, enviando msg.setConfig Object al nodo. 

[Consulte aquí la página de muestra.](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample-setConfig)

# Rápido como

Puede más muestras [aquí](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome) ** Encienda una lámpara** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** ABSOLUTO Dim una lámpara** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = 30; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Enviar texto a una pantalla** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = "Output Tem. 35°C"; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Lea el estado de la lavadora** 

```javascript

// Example of a function that sends a read status message to the KNX-Ultimate
// Issues a read request to the KNX bus. You'll expect a 'response' from the bus. You need to select the **React to response telegrams** option.
// The node will react to the KNX Response telegram coming from the BUS.
msg.readstatus = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Enviar valor bruto al bus** 

Para enviar un valor de buffer RAW al bus KNX, use las propiedades _ **writeraw** _ y _**bitlength** _ de la entrada MSG. 

En este caso, se ignorará el _datapoint_ que establece en la ventana de la propiedad. 

Softe un nodo de función frente a KNX-Ulimate y pegue su código:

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

** Actualice el valor del nodo sin enviarlo al bus** 

```javascript

msg.event = "Update_NoWrite";
msg.payload = true;
return msg;

```

## Control de dispositivos KNX con el nodo establecido en "Modo universal (escuche todas las direcciones de grupo)"

Aquí tiene 2 opciones: Importar archivo CVS ETS o no. 

Importar su archivo ETS es el método sugerido <b> Aboslute </b>. Si importa su archivo ETS, solo necesita establecer la carga útil para transmitir. El nodo hará la codificación de punto de datos automáticamente. 

Si no importa el CSV ETS, también debe pasar el tipo de punto de datos al nodo. 
 ** Apague una lámpara <u> con el archivo </u> ETS importado** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.event = "GroupValue_Write";
msg.destination = "0/0/1"; // Set the destination 
msg.payload = false; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Apague una lámpara <u> sin </u> archivo ETS importado** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.event = "GroupValue_Write";
msg.destination = "0/0/1"; // Set the destination 
msg.dpt = "1.001"; 
msg.payload = false; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Lea el estado de todos los dispositivos KNX <u> con el archivo </u> ETS importado** 

No puede emitir una solicitud de lectura a todos los grupos si no importa su archivo ETS, porque el nodo no puede saber en los dispositivos para enviar la solicitud de lectura.

```javascript

// Example of a function that sends a read status message to the KNX-Ultimate
// Issues a read request to the KNX bus. You'll expect a 'response' from the bus. You need to select the **React to response telegrams** option.
// The node will react to the KNX Response telegram coming from the BUS.
msg.readstatus = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

## Ver también

- [Configuración de la puerta de enlace](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Gateway-configuration)
- [Protección de referencia circular y protección contra inundaciones](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections)
- _samples_
  - [muestras](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

    <table style = "font-size: 12px">
        <tr>
        <th colspan = "2" style = "font-size: 14px"> Coloros de estado del nodo Explicación </th>
        </tr>
        <tr>
        <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greendot.png"> </ img> </td>
        <TD> reaccionar para escribir telegramas </td>
        </tr>
        <tr>
            <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greenring.png"> </img> </td>
            <TD> Protección de referencia circular. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target = "_ en blanco"> ver esta página. </a> </td>
        </tr>
        <tr>
        <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/bluedot.png"> </img> </td>
        <TD> Reaccionar a los telegramas de respuesta. </td>
        </tr>
        <tr>
            <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/bluering.png"> </ img> </td>
            <TD> Auto envía el valor del nodo como respuesta al bus. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device" target = "_ blank"> ver dispositivo virtual. </a> </td>
        </tr>
        <tr>
            <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greudot.png"> </img> </td>
            <TD> Reaccionar a leer telegramas. </td>
        </tr>
        <tr>
            <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greyring.png"> </img> </td>
            <TD> RBE Filtro: no se han enviado telegramas. </td>
        </tr>
        <tr>
            <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/reddot.png"> </img> </td>
            <TD> Error o desconectado. </td>
        </tr>
        <tr>
            <TD> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/redring.png"> </img> </td>
            <td> Nodo discapacitado debido a una referencia circulare. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target = "_ en blanco"> ver esta página. </a> </td>
        </tr>
    </table>
