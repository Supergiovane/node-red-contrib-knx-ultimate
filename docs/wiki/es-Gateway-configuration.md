---
layout: wiki
title: "Gateway-configuration"
lang: es
permalink: /wiki/es-Gateway-configuration
translation_key: "Gateway-configuration"
---
# Configuración de la puerta de enlace KNX

Este nodo se conecta a tu pasarela KNX: una interfaz o un router KNX/IP, o un adaptador serie TP/FT1.2.

La ventana tiene cuatro pestañas: **Conexión**, **Direcciones ETS**, **Nodos y estado** y **Avanzado**. Una línea debajo del nombre resume las opciones principales. El botón **?** junto a una opción abre su explicación.

## Pestaña Conexión

**Pasarela**

|Propiedad|Descripción|
|--|--|
| Nombre | Nombre del nodo. |
| Gateway | Escribe la dirección o el nombre de host KNX/IP, o una ruta serie (por ejemplo `/dev/ttyUSB0`). La lista también propone las pasarelas KNX/IP y los puertos serie FT1.2 encontrados: si eliges un puerto serie, el protocolo cambia a Serial FT1.2 con sus valores predeterminados. |
| Protocolo | _Tunnel UDP_ y _Tunnel TCP_ son para las interfaces KNX/IP, _Multicast_ para los routers KNX/IP, _Serial FT1.2_ para las interfaces TPUART/TP (se elige automáticamente con un puerto serie). Deja **Auto** para deducir el protocolo a partir de la dirección. |
| Puerto | El puerto. El valor predeterminado es 3671. |
| Modo Serial FT1.2 | Define cómo se inicializa la interfaz serie FT1.2: **KBerry/BAOS** habilita la secuencia específica para módulos Weinzierl KBerry/BAOS (reset, modo Link Layer/BAOS, sin filtro de GA), mientras que **Standard FT1.2** utiliza un adaptador FT1.2 genérico sin pasos específicos para KBerry. El valor predeterminado es KBerry/BAOS. |
| Dirección física | La dirección KNX de esta pasarela en el bus, por ejemplo 1.1.200. No debe usarla otro dispositivo. |
| Interfaz local | La interfaz de red usada para llegar a la pasarela. Si este ordenador tiene más de una, por ejemplo Ethernet y Wi-Fi, elígela aquí para no perder telegramas UDP. |
| Conectar al inicio | Con **No**, la pasarela permanece desconectada hasta que un nodo Watchdog recibe `msg.connectGateway = true`. Valor predeterminado: Sí. |

**Seguridad**

|Propiedad|Descripción|
|--|--|
| KNX Secure | Actívalo si la pasarela o las direcciones de grupo usan KNX Secure. Las claves están en el archivo keyring exportado desde ETS. |
| Credenciales | De dónde vienen los datos KNX Secure: del **archivo de llaves de ETS** (claves Data Secure y, si están incluidas, credenciales del túnel), de las **credenciales manuales** (solo KNX IP Tunnelling Secure) o de ambos (claves del archivo, usuario y contraseña del túnel escritos a mano). Los telegramas KNX Data Secure siempre necesitan el archivo de llaves. |
| Archivo de llaves / Contraseña del keyring | El archivo de llaves exportado desde ETS y la contraseña elegida durante la exportación. |
| IA del túnel | La dirección individual del túnel seguro que se usará. Con Auto, o con el campo vacío, KNX Ultimate encuentra uno libre. |
| ID de usuario del túnel | Opcional. Identificador del usuario del túnel KNX Secure, definido en ETS. Visible con las credenciales manuales. |
| Contraseña de usuario del túnel | Contraseña del usuario del túnel KNX Secure, definida en ETS. Visible con las credenciales manuales. |

> **Lo esencial de KNX Secure** \
> • _KNX Data Secure_ protege los telegramas de las direcciones de grupo y **siempre** necesita un archivo de llaves.\
> • _KNX IP Tunnelling Secure_ protege el inicio de la conexión con una contraseña, que viene del archivo de llaves o se escribe a mano.\
> • KNX/IP Secure solo se aplica a los transportes IP (Tunnel TCP / routing seguro). KNX Data Secure funciona sobre IP y también sobre TP con Serial FT1.2, con un archivo de llaves de ETS.

## Pestaña Direcciones ETS

Importa las direcciones de grupo de una de estas dos formas: el proyecto ETS, que también incluye los dispositivos, o la lista exportada como CSV o ESF.

|Propiedad|Descripción|
|--|--|
| Proyecto ETS (.knxproj) | **Importar .knxproj...** lee el proyecto ETS (desde ETS 4) y rellena la lista de direcciones de grupo. Las listas de direcciones de grupo de los nodos muestran también, para cada dirección, los dispositivos enlazados con habitación, objeto de comunicación y flags (**C** comunicación, **R** lectura, **W** escritura, **T** transmisión, **U** actualización, **I** lectura al iniciar), y se puede buscar por cualquiera de estos textos. El navegador lee el archivo, que no se sube a ningún sitio; en la pasarela solo se guardan las direcciones de grupo y los detalles de los dispositivos. Si el proyecto está protegido con contraseña, el editor la pide; la contraseña no se guarda. Tras un cambio en ETS, importe de nuevo el proyecto. |
| Lista CSV o ESF | Pega el contenido del archivo CSV o ESF exportado desde ETS, o escribe su ruta, por ejemplo _/home/pi/mycsv.csv_. Después de importar un proyecto, aquí se muestra la lista obtenida de él. |
| Sin datapoint | Qué hacer con las direcciones de grupo sin datapoint en el proyecto o en la lista ETS: detener la importación, omitirlas o importarlas con un datapoint falso 1.001. |

## Pestaña Nodos y estado

|Propiedad|Descripción|
|--|--|
| Actualización | Cada cuánto se actualiza el estado bajo los nodos. Con un retardo, solo se ve el último estado de cada intervalo. |
| Fecha y hora | Elige cómo se muestra la marca de tiempo en el estado del nodo (útil cuando no se puede configurar el locale del sistema). |
| Formato | Códigos: `YYYY` `YY` `MMM` `MM` `DD` `HH` `mm` `ss` `A` `a` `Z`. Escribe el texto fijo entre corchetes, por ejemplo `[a las]`. |
| Idioma | Idioma del nombre del mes, por ejemplo es-ES o en-GB. Si está vacío, se usa el del sistema. |
| Vista previa | Muestra cómo se verá el estado con el formato elegido. |
| Mostrar las burbujas de estado junto a los nodos | Dibuja una pequeña burbuja de color junto a cada nodo KNX Device en el editor. La burbuja refleja el último estado en vivo recibido desde el gateway y se atenúa cuando los datos ya no son recientes. Útil durante la puesta en marcha y la depuración. Valor predeterminado: desactivado. |

## Pestaña Avanzado

**Telegramas**

|Propiedad|Descripción|
|--|--|
| Pausa entre envíos | Pausa entre un telegrama y el siguiente. KNX transporta como máximo 50 telegramas por segundo: 25-50 ms son adecuados. Auméntala a 200-500 ms si la pasarela es remota, con una conexión lenta. |
| Pausa entre lecturas | Al inicio y en cada reconexión, las solicitudes de lectura salen una a una con esta pausa, para que los demás telegramas no esperen detrás. Auméntala si el bus va lento mientras se leen los valores; 0 las envía todas juntas. |
| Ignorar los telegramas repetidos (flag R) | Descarta los telegramas que el bus repite por falta de confirmación. |

**Confirmaciones (ACK)**

|Propiedad|Descripción|
|--|--|
| Suprimir la solicitud de ACK en el bus | ACK del bus. Si está marcado, los telegramas enviados al bus KNX (Tunnel UDP, Multicast y Serial FT1.2) ya no piden confirmación a los dispositivos que los reciben. Con Tunnel UDP y «Esperar el ACK del túnel» en Automático, el nodo también deja de esperar la confirmación de la interfaz. Actívalo solo si tu interfaz lo necesita, por ejemplo algunas interfaces KNX/IP antiguas o Weinzierl, eibPORT y Loxone. Valor predeterminado: desmarcado. |
| Esperar el ACK del túnel | ACK de la interfaz. Con Tunnel UDP el nodo espera a que la interfaz KNX/IP confirme cada telegrama: un telegrama no confirmado se envía una vez más y luego la conexión se cierra y se vuelve a abrir. Automático solo espera si «Suprimir la solicitud de ACK en el bus» está desmarcado, como en versiones anteriores. Sí espera siempre, No nunca. Las pasarelas eibPORT y Loxone necesitan «Suprimir la solicitud de ACK en el bus» marcado junto con Sí. |

**Escritura en disco**

|Propiedad|Descripción|
|--|--|
| Frecuencia | Define con qué frecuencia KNX Ultimate escribe sus archivos en el disco: valores de las GA, escenas del Scene Controller, valores del AutoResponder, archivo del Logger e historial del Viewer. Útil para reducir el desgaste de las tarjetas SD. Los archivos solo se escriben si su contenido ha cambiado. **Prioridad a la actualidad** (predeterminado) guarda los cambios cada 5 segundos. **Equilibrado** los guarda solo al conectar o desconectar la pasarela, y cuando Node-RED se detiene o la pasarela se vuelve a desplegar. **Desactivar escritura** nunca escribe en el disco: los datos permanecen solo en memoria y, en cada reinicio de Node-RED, se pierden todos los valores actuales de las GA y los datos guardados por los nodos KNX Ultimate. **Intervalo personalizado** guarda los cambios en el intervalo elegido, de 5 segundos a 30 días, y cuando Node-RED se detiene o la pasarela se vuelve a desplegar. |
| Intervalo de escritura | Visible con **Intervalo personalizado**. Valor y unidad (segundos, minutos, horas, días) del intervalo de escritura. |

> Cuando la escritura está desactivada, los nodos KNX Ultimate que usan archivos (Device con lectura inicial desde archivo, Scene Controller, AutoResponder, Logger con guardado en archivo, Viewer) muestran un recordatorio en su editor.

**Registro**

|Propiedad|Descripción|
|--|--|
| Nivel | Nivel de registro, útil para la depuración. El valor predeterminado es "Error". El registro no se ve afectado por la gestión del desgaste del disco. |

# Trabajar con el archivo CSV o ESF ETS

<img src = 'https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/wiki/etslogo.png'>>

En lugar de crear un nodo ultimatizado KNX para que cada dirección de grupo controle, puede importar su archivo de direcciones de grupo CSV ETS o, a partir de V 1.1.35, también un archivo ESF (si, por ejemplo, solo tiene ETS en el interior). Versiones ETS compatibles: ETS 4 y en adelante. 

A partir de la versión 1.4.18, también puede simplemente ingresar la ruta al archivo en este campo (por ejemplo: /home/pi/mycsv.csv). 

Gracias a eso, el nodo ultimatizado KNX donde seleccionó ** Modo universal (escuche todas las direcciones de grupo)** , se convierte en un nodo universal de entrada/salida, consciente de todos los puntos de datos, direcciones de grupo y nombre del dispositivo (ex: lámpara de sala de estar). Simplemente envíe la carga útil al nodo ultimate KNX, y la codificará con el punto de datos correcto y la enviará al bus. Del mismo modo, cuando el nodo ultimate KNX recibe un telegrama del bus, genera una carga útil decodificada derecha utilizando el punto de datos especificado en el archivo CSV o ESF ETS.

A partir de ** versión 1.1.11 ** , puede usar**Modo universal (escuche todas las direcciones de grupo) ** Opción sin la necesidad de un archivo CSV o ESF importado. Debe pasar un mensaje al nodo, que contiene el tipo de punto de datos y un valor. Tan pronto como el nodo reciba un telegrama del bus KNX, generará un valor bruto y, además de eso, intentará decodificar el valor sin conocer el tipo de punto de datos. 
**Nota** : _ETS La dirección del grupo CSV exportó archivo_ es la mejor opción, ya que contiene un punto de datos preciso con subtipo. _Ets ESF exportado File_ es más simple y no tiene el subtipo. 

Si puede usar ambos, prefiera el archivo exportado de la dirección del grupo CSV ** ETS ** , porque el ESF puede conducir a valores de salida falsos. Verifique manualmente y eventualmente ajuste los puntos de datos cada vez que importe el archivo**ESF** . 
 Desde la versión 1.4.1 Puede importar direcciones de grupo también en tiempo de ejecución, a través de MSG, utilizando el nodo WatchDog. 

> Puede trabajar con una mezcla de nodos ultimados KNX, algunos con ** Modo universal (escuche todas las direcciones de grupo)** verificados y otros no. ¡Eres absolutamente gratis!

<a href = "https://youtu.be/egrbr_kwp9i"> <img src = 'https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/yt.png'> </a>

- ** ETS CSV Group Directes List Import ** _**Atención: no debe haber caracteres de tabulación en el nombre de la dirección de grupo ** _**Si la dirección del grupo no tiene punto de datos ** > Si una dirección de grupo no tiene un punto de datos establecido en el ETS, puede seleccionar detener y abortar todo el proceso de importación, omitir la dirección de grupo afectada o agregar la dirección de grupo afectada con un punto de datos falso y continuar la importación. 
**Cómo exportar el ETS -> CSV < - Lista de direcciones del grupo** > En ETS, haga clic en la lista de direcciones de grupo, luego haga clic derecho, luego seleccione 'Exportar direcciones de grupo'. En la ventana Exportar, seleccione estas opciones: 

>
> ** Formato de salida** : CSV 

>
> ** Formato CSV** : 1/1 Nombre/dirección 

>
> ** Exportar con línea de encabezado** : marcado 

>
> ** Separador CSV** : Tabulator. 

>
> Luego pegue el contenido del archivo aquí. 

>
> Tenga en cuenta que el archivo CSV ETS debe contener los puntos de datos para cada dirección de grupo. 

>
> El nodo analiza su archivo CSV ETS antes de usarlo y le informará los resultados en la pestaña de depuración de la página de nodo-rojo. 

>
> El resultado puede ser de dos tipos: ** Error ** y**ADVERTENCIA** 

>
> ** Error** ocurre cuando no se especifica un punto de datos para una dirección de grupo. Este es un error crítico y detiene el proceso de importación del archivo CSV ETS. 

>
> ** Advertencia** ocurre cuando no se especifica el subtipo de un punto de datos. En este caso, el analizador de nodos agregará uno predeterminado, pero le advierte que se mueva y corrija el punto de datos, agregando un subtipo. Un subtipo es el número que permanece a la derecha del "." En un punto de datos (ex: 5.001). 

>
> Nota: Los campos deben estar rodeados de ** "** Por ejemplo: 

>> "Actuadores de luz" "0/-/-" "" "" "" "" "auto" 
** Cómo exportar la lista de direcciones de grupos ETS -> ESF < -

> En la ventana ETS, seleccione su proyecto, luego haga clic en el icono de exportación (el icono con la flecha hacia arriba) 

>
> Seleccione para exportar el proyecto en formato ESF (no el predeterminado .knxProd) 

>
> Luego copie el contenido del archivo y péguelo en el campo Configuración de la configuración de la puerta de enlace "Lista de direcciones de grupo ETS".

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
