---
layout: wiki
title: "Actualizar a la versión 8"
lang: es
permalink: /wiki/es-Migration-8
translation_key: "Migration-8"
---

# Actualizar a la versión 8

[![Ver el vídeo: actualizar KNX Ultimate a la versión 8](/node-red-contrib-knx-ultimate/assets/migration-8/video-en.jpg)](https://youtu.be/2oX9L9FF5Xc)

**▶ [Mira el vídeo en YouTube (en inglés): actualizar a la versión 8 en pocos minutos](https://youtu.be/2oX9L9FF5Xc)**

Estos pasos sirven para cualquier versión anterior de KNX Ultimate, por antigua que sea. Instala directamente la versión 8: no hay versiones intermedias que instalar.

La versión 8 ya no incluye los antiguos nodos HUE, Matter e IA ni los nodos Utility separados (Staircase, Logger, WatchDog y los demás). Una migración guiada los convierte por ti: los nodos Utility pasan a ser **KNX Utility** y los nodos HUE y Matter pasan a los paquetes separados `node-red-contrib-hue-ultimate` y `node-red-contrib-matter-ultimate`.

## Antes de empezar

- Haz una copia de seguridad de toda la carpeta de usuario de Node-RED: flujos, credenciales, ajustes y `knxultimatestorage`. Exportar solo el JSON de los flujos no guarda los emparejamientos Matter.
- La versión 8 requiere Node.js 20.18.1 o posterior y Node-RED 3.1.1 o posterior.
- Sustituye o elimina los nodos `knxUltimateAI` y `knxUltimateAIHomeAssistant`. Los nodos IA no se pueden convertir automáticamente: su sucesor es el paquete separado [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme). Mientras estén presentes, la migración se detiene antes de cambiar nada.

## Cómo actualizar

Las capturas siguen una instalación de Node-RED actualizada de la versión 6.3.32 a la 8.4.5. Antes de la actualización, el flujo contiene un nodo KNX Device, nodos Utility antiguos (Staircase, WatchDog, Logger) y un nodo HUE antiguo:

![Flujo creado con KNX Ultimate 6: nodos KNX Device, Staircase, lámpara Hue, WatchDog y Logger](/node-red-contrib-knx-ultimate/assets/migration-8/01-v6-flow.png)

1. Instala KNX Ultimate 8 desde el Palette Manager o con npm y reinicia Node-RED.

   ![Palette Manager con node-red-contrib-knx-ultimate 6.3.32 y el botón para actualizar a la 8.4.5](/node-red-contrib-knx-ultimate/assets/migration-8/02-palette-update.png)

   ![Node-RED pide confirmar la actualización de versión principal](/node-red-contrib-knx-ultimate/assets/migration-8/03-update-confirm.png)

   ![El Palette Manager confirma la actualización a la 8.4.5 y pide reiniciar Node-RED](/node-red-contrib-knx-ultimate/assets/migration-8/04-updated-restart.png)

2. Abre el editor de Node-RED. Si encuentra nodos antiguos, incluidos los que aparecen como desconocidos, muestra un mensaje de migración.

   ![Tras el reinicio el editor muestra KNX Ultimate 8 migration required; los nodos antiguos aparecen como desconocidos](/node-red-contrib-knx-ultimate/assets/migration-8/05-migration-required.png)

3. Inicia la migración guiada. Descarga una copia de seguridad de los flujos, instala HUE Ultimate y/o Matter Ultimate si hacen falta, convierte los nodos, hace un Deploy completo y comprueba el resultado guardado.

   ![Ventana de confirmación con el botón Back up and complete migration](/node-red-contrib-knx-ultimate/assets/migration-8/06-confirm-migration.png)

   ![KNX Ultimate 8 migration completed, con el botón Reload editor](/node-red-contrib-knx-ultimate/assets/migration-8/07-migration-completed.png)

4. Recarga el editor cuando se te pida.

   Tras recargar, el flujo usa los nuevos nodos y conserva nombres y conexiones:

   ![El mismo flujo tras la migración: nodos KNX Utility y un nodo HUE Ultimate, con los nombres y conexiones originales](/node-red-contrib-knx-ultimate/assets/migration-8/08-converted-flow.png)

Hasta que inicies la migración, los nodos antiguos siguen en el flujo pero están detenidos; el resto de los flujos sigue funcionando. Es lo normal: inicia la migración en cuanto el editor te la proponga y no hagas antes un Deploy manual de los nodos desconocidos.

## Qué se conserva

Los ID de los nodos, las conexiones, los grupos y las referencias a los nodos de configuración no cambian. Las credenciales siguen asociadas a los mismos nodos de configuración. Se mantiene la pasarela KNX, y los nodos HUE y Matter la usan para la integración con KNX. Conserva la misma carpeta de usuario de Node-RED y no borres `knxultimatestorage/matter`: contiene las identidades de emparejamiento y los fabrics Matter.

## Si la migración no se inicia

La migración se detiene antes de cambiar nada cuando encuentra:

- nodos `knxUltimateAI` o `knxUltimateAIHomeAssistant`;
- un flujo bloqueado;
- nodos desconocidos que no pertenecen a KNX Ultimate;
- un usuario sin permiso para editar flujos o hacer Deploy;
- la instalación desde el Palette Manager desactivada en Node-RED.

Corrige la causa indicada en el mensaje e inicia de nuevo la migración. No reinstales una versión anterior ni borres los nodos desconocidos: contienen los ajustes que la migración necesita.

## Documentación

- [KNX Utility]({{ '/wiki/es-KNX-Utility' | relative_url }})
- [HUE Ultimate](https://supergiovane.github.io/node-red-contrib-hue-ultimate/es/index.html)
- [Matter Ultimate](https://supergiovane.github.io/node-red-contrib-matter-ultimate/es/index.html)
- [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)
