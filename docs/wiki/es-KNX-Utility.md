---
layout: wiki
title: "KNX Utility"
lang: es
permalink: /wiki/es-KNX-Utility
translation_key: "KNX-Utility"
---
# KNX Utility

**KNX Utility** reúne once funciones auxiliares KNX en un solo nodo de la paleta. Selecciona una **Función** para mostrar sus ajustes, icono y puertos. **KNX Device (KNXUltimate)** sigue siendo el nodo principal para enviar y recibir telegramas KNX.

## Once funciones, un nodo

| Función y referencia de ajustes | Uso | Entradas / salidas |
|---|---|---|
| [Alerter](/node-red-contrib-knx-ultimate/wiki/es-Alerter-Configuration) | Informa de dispositivos en alerta individualmente, juntos o como última alerta. | 1 / 3 |
| [AutoResponder](/node-red-contrib-knx-ultimate/wiki/es-KNXAutoResponder) | Responde a lecturas KNX con valores configurados o recibidos anteriormente. | 0 / 0 |
| [DateTime](/node-red-contrib-knx-ultimate/wiki/es-DateTime-Configuration) | Envía fecha y hora con DPT 19.001, 11.001 y 10.001. | 0 / 0 |
| [WatchDog](/node-red-contrib-knx-ultimate/wiki/es-WatchDog-Configuration) | Supervisa la pasarela o un dispositivo KNX e informa de problemas de conexión. | 1 / 1 |
| [Global Context](/node-red-contrib-knx-ultimate/wiki/es-GlobalVariable) | Comparte valores KNX en el almacenamiento del contexto global Node-RED elegido. | 0 / 0 |
| [Logger](/node-red-contrib-knx-ultimate/wiki/es-Logger-Configuration) | Registra telegramas en XML compatible con ETS y cuenta el tráfico. | 1 / 2 |
| [Staircase](/node-red-contrib-knx-ultimate/wiki/es-Staircase-Configuration) | Controla la iluminación temporizada de escalera con estado, forzado y preaviso. | 1 / 1 |
| [Garage](/node-red-contrib-knx-ultimate/wiki/es-Garage-Configuration) | Gestiona órdenes de garaje, impulsos, entradas de seguridad y cierre automático. | 1 / 1 |
| [Scene Controller](/node-red-contrib-knx-ultimate/wiki/es-SceneController-Configuration) | Recupera, aprende y guarda escenas con direcciones de grupo y valores configurables. | 1 / 1 |
| [Load Control](/node-red-contrib-knx-ultimate/wiki/es-LoadControl-Configuration) | Desconecta y restablece cargas según el consumo y los límites de potencia. | 1 / 1 |
| [Home Assistant Translator](/node-red-contrib-knx-ultimate/wiki/es-HATranslator) | Traduce estados de Home Assistant a valores booleanos con una propiedad de entrada y una tabla configurables. | 1 / 1 |

La tabla muestra los puertos de cada función. AutoResponder y Global Context trabajan directamente con el bus y el contexto. DateTime utiliza envíos programados y el botón del nodo; no tiene puertos de entrada ni salida.

Home Assistant Translator tiene una entrada y una salida y no necesita una pasarela KNX. Elige la propiedad del mensaje que se traducirá (por ejemplo `payload` o `data.new_state.state`) y edita las correspondencias `origen:true` / `origen:false`, como `open:true` y `closed:false`. Envía el valor booleano traducido en `msg.payload`; conecta la salida a KNX Device cuando necesites escribir en el bus.

## Configurar un nodo Utility

1. Arrastra **KNX Utility** desde la paleta al flujo.
2. Elige la **Función**, selecciona la pasarela KNX cuando sea necesaria y completa los ajustes mostrados.
3. Guarda el nodo y comprueba sus conexiones. Pulsa **Deploy** para activarlo.

Cambiar la función en el editor muestra una vista previa de sus ajustes. **Cancelar** conserva la configuración guardada. Los enlaces de la tabla abren los ajustes y ejemplos de cada función; las páginas anteriores siguen disponibles como referencia de los nodos dedicados.

Los ajustes de cada función están agrupados en secciones con título, siempre visibles. El botón **?** junto a una opción abre su explicación; en el control de cargas, cada carga tiene su propio recuadro.

## Actualizar a la versión 8

La migración guiada convierte los antiguos nodos separados al actualizar a la versión 8. La conversión conserva ID, ajustes y conexiones y descarga una copia de los flujos antes de cambiar nada.

[Actualizar a la versión 8]({{ '/wiki/es-Migration-8' | relative_url }})
