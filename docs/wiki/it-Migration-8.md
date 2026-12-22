---
layout: wiki
title: "Aggiornare alla versione 8"
lang: it
permalink: /wiki/it-Migration-8
translation_key: "Migration-8"
---

# Aggiornare alla versione 8

[![Guarda il video: aggiornare KNX Ultimate alla versione 8](/node-red-contrib-knx-ultimate/assets/migration-8/video-it.jpg)](https://youtu.be/zF7jYjeGdrk)

**▶ [Guarda il video su YouTube: aggiornare alla versione 8 in pochi minuti](https://youtu.be/zF7jYjeGdrk)**

Questi passaggi valgono per qualsiasi versione precedente di KNX Ultimate, anche molto vecchia. Installa direttamente la versione 8: non ci sono versioni intermedie da installare.

La versione 8 non contiene più i vecchi nodi HUE, Matter e AI né i nodi Utility separati (Staircase, Logger, WatchDog e gli altri). Una migrazione guidata li converte al posto tuo: i nodi Utility diventano **KNX Utility**, i nodi HUE e Matter passano ai package separati `node-red-contrib-hue-ultimate` e `node-red-contrib-matter-ultimate`.

## Prima di iniziare

- Fai un backup dell’intera cartella utente di Node-RED: flow, credenziali, impostazioni e `knxultimatestorage`. Il solo JSON dei flow non salva gli abbinamenti Matter.
- La versione 8 richiede Node.js 20.18.1 o successivo e Node-RED 3.1.1 o successivo.
- Sostituisci o rimuovi i nodi `knxUltimateAI` e `knxUltimateAIHomeAssistant`. I nodi AI non si convertono in automatico: il loro successore è il package separato [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme). Finché sono presenti, la migrazione si ferma prima di modificare qualsiasi cosa.

## Come aggiornare

Gli screenshot seguono un’installazione di Node-RED aggiornata dalla versione 6.3.32 alla 8.4.5. Prima dell’aggiornamento il flow contiene un nodo KNX Device, vecchi nodi Utility (Staircase, WatchDog, Logger) e un vecchio nodo HUE:

![Flow creato con KNX Ultimate 6: nodi KNX Device, Staircase, lampada Hue, WatchDog e Logger](/node-red-contrib-knx-ultimate/assets/migration-8/01-v6-flow.png)

1. Installa KNX Ultimate 8 dal Palette Manager o con npm, poi riavvia Node-RED.

   ![Palette Manager con node-red-contrib-knx-ultimate 6.3.32 e il pulsante per aggiornare alla 8.4.5](/node-red-contrib-knx-ultimate/assets/migration-8/02-palette-update.png)

   ![Node-RED chiede di confermare l’aggiornamento di versione principale](/node-red-contrib-knx-ultimate/assets/migration-8/03-update-confirm.png)

   ![Il Palette Manager conferma l’aggiornamento alla 8.4.5 e chiede di riavviare Node-RED](/node-red-contrib-knx-ultimate/assets/migration-8/04-updated-restart.png)

2. Apri l’editor di Node-RED. Se ci sono vecchi nodi, compresi quelli mostrati come sconosciuti, compare un messaggio di migrazione.

   ![Dopo il riavvio l’editor mostra KNX Ultimate 8 migration required; i vecchi nodi appaiono come sconosciuti](/node-red-contrib-knx-ultimate/assets/migration-8/05-migration-required.png)

3. Avvia la migrazione guidata. Scarica un backup dei flow, installa HUE Ultimate e/o Matter Ultimate se servono, converte i nodi, fa un Deploy completo e verifica il risultato salvato.

   ![Finestra di conferma con il pulsante Back up and complete migration](/node-red-contrib-knx-ultimate/assets/migration-8/06-confirm-migration.png)

   ![KNX Ultimate 8 migration completed, con il pulsante Reload editor](/node-red-contrib-knx-ultimate/assets/migration-8/07-migration-completed.png)

4. Ricarica l’editor quando richiesto.

   Dopo il ricaricamento il flow usa i nuovi nodi e conserva nomi e collegamenti:

   ![Lo stesso flow dopo la migrazione: nodi KNX Utility e un nodo HUE Ultimate, con i nomi e i collegamenti originali](/node-red-contrib-knx-ultimate/assets/migration-8/08-converted-flow.png)

Finché non avvii la migrazione, i vecchi nodi restano nel flow ma sono fermi; il resto dei flow continua a funzionare. È normale: avvia la migrazione appena l’editor te la propone e non fare prima un Deploy manuale dei nodi sconosciuti.

## Cosa viene conservato

ID dei nodi, collegamenti, gruppi e riferimenti ai nodi di configurazione non cambiano. Le credenziali restano associate agli stessi nodi di configurazione. Il gateway KNX resta quello di prima, e i nodi HUE e Matter lo usano per l’integrazione KNX. Mantieni la stessa cartella utente di Node-RED e non eliminare `knxultimatestorage/matter`: contiene identità di abbinamento e fabric Matter.

## Se la migrazione non parte

La migrazione si ferma prima di modificare qualsiasi cosa quando trova:

- nodi `knxUltimateAI` o `knxUltimateAIHomeAssistant`;
- un flow bloccato;
- nodi sconosciuti che non appartengono a KNX Ultimate;
- un utente senza permesso di modificare i flow o fare Deploy;
- l’installazione dal Palette Manager disattivata in Node-RED.

Risolvi la causa indicata nel messaggio e avvia di nuovo la migrazione. Non reinstallare una versione precedente e non eliminare i nodi sconosciuti: contengono le impostazioni che servono alla migrazione.

## Documentazione

- [KNX Utility]({{ '/wiki/it-KNX-Utility' | relative_url }})
- [HUE Ultimate](https://supergiovane.github.io/node-red-contrib-hue-ultimate/it/index.html)
- [Matter Ultimate](https://supergiovane.github.io/node-red-contrib-matter-ultimate/it/index.html)
- [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)
