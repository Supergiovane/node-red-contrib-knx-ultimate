---
layout: wiki
title: "Upgrade auf Version 8"
lang: de
permalink: /wiki/de-Migration-8
translation_key: "Migration-8"
---

# Upgrade auf Version 8

[![Video ansehen: KNX Ultimate auf Version 8 aktualisieren](/node-red-contrib-knx-ultimate/assets/migration-8/video-de.jpg)](https://youtu.be/WYQq19lAPlY)

**▶ [Sieh dir das Video auf YouTube an: Upgrade auf Version 8 in wenigen Minuten](https://youtu.be/WYQq19lAPlY)**

Diese Schritte gelten für jede frühere Version von KNX Ultimate, egal wie alt. Installiere Version 8 direkt: Es gibt keine Zwischenversion zu installieren.

Version 8 enthält die alten HUE-, Matter- und KI-Knoten sowie die separaten KNX-Utility-Knoten (Staircase, Logger, WatchDog und die anderen) nicht mehr. Eine geführte Migration konvertiert sie für dich: Utility-Knoten werden zu **KNX Utility**, HUE- und Matter-Knoten wechseln in die separaten Pakete `node-red-contrib-hue-ultimate` und `node-red-contrib-matter-ultimate`.

## Vor dem Start

- Sichere das gesamte Node-RED-Benutzerverzeichnis: Flows, Zugangsdaten, Einstellungen und `knxultimatestorage`. Ein reiner Flow-JSON-Export sichert keine Matter-Kopplungen.
- Version 8 benötigt Node.js 20.18.1 oder neuer und Node-RED 3.1.1 oder neuer.
- Ersetze oder entferne alle Knoten `knxUltimateAI` und `knxUltimateAIHomeAssistant`. Die KI-Knoten lassen sich nicht automatisch konvertieren: Ihr Nachfolger ist das separate Paket [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme). Solange sie vorhanden sind, bricht die Migration ab, bevor sie etwas ändert.

## So führst du das Upgrade durch

Die Screenshots zeigen eine Node-RED-Installation, die von Version 6.3.32 auf 8.4.5 aktualisiert wird. Vor dem Upgrade enthält der Flow einen KNX-Device-Knoten, alte Utility-Knoten (Staircase, WatchDog, Logger) und einen alten HUE-Knoten:

![Mit KNX Ultimate 6 erstellter Flow: Knoten KNX Device, Staircase, Hue-Lampe, WatchDog und Logger](/node-red-contrib-knx-ultimate/assets/migration-8/01-v6-flow.png)

1. Installiere KNX Ultimate 8 über den Palette Manager oder mit npm und starte Node-RED neu.

   ![Palette Manager mit node-red-contrib-knx-ultimate 6.3.32 und der Schaltfläche für das Update auf 8.4.5](/node-red-contrib-knx-ultimate/assets/migration-8/02-palette-update.png)

   ![Node-RED fragt nach der Bestätigung des Hauptversions-Updates](/node-red-contrib-knx-ultimate/assets/migration-8/03-update-confirm.png)

   ![Der Palette Manager bestätigt das Update auf 8.4.5 und fordert einen Neustart von Node-RED](/node-red-contrib-knx-ultimate/assets/migration-8/04-updated-restart.png)

2. Öffne den Node-RED-Editor. Werden alte Knoten gefunden, auch als unbekannt angezeigte, erscheint eine Migrationsmeldung.

   ![Nach dem Neustart zeigt der Editor KNX Ultimate 8 migration required; die alten Knoten erscheinen als unbekannt](/node-red-contrib-knx-ultimate/assets/migration-8/05-migration-required.png)

3. Starte die geführte Migration. Sie lädt eine Sicherung der Flows herunter, installiert bei Bedarf HUE Ultimate und/oder Matter Ultimate, konvertiert die Knoten, führt ein vollständiges Deploy aus und prüft das gespeicherte Ergebnis.

   ![Bestätigungsdialog mit der Schaltfläche Back up and complete migration](/node-red-contrib-knx-ultimate/assets/migration-8/06-confirm-migration.png)

   ![KNX Ultimate 8 migration completed mit der Schaltfläche Reload editor](/node-red-contrib-knx-ultimate/assets/migration-8/07-migration-completed.png)

4. Lade den Editor neu, wenn du dazu aufgefordert wirst.

   Nach dem Neuladen nutzt der Flow die neuen Knoten und behält Namen und Verbindungen:

   ![Derselbe Flow nach der Migration: KNX-Utility-Knoten und ein HUE-Ultimate-Knoten mit den ursprünglichen Namen und Verbindungen](/node-red-contrib-knx-ultimate/assets/migration-8/08-converted-flow.png)

Bis du die Migration startest, bleiben die alten Knoten im Flow, sind aber angehalten; die übrigen Flows laufen weiter. Das ist normal: Starte die Migration, sobald der Editor sie anbietet, und deploye unbekannte Knoten vorher nicht von Hand.

## Was erhalten bleibt

Knoten-IDs, Verbindungen, Gruppen und Verweise auf Konfigurationsknoten ändern sich nicht. Zugangsdaten bleiben bei denselben Konfigurationsknoten. Das KNX-Gateway bleibt erhalten, und die HUE- und Matter-Knoten nutzen es für die KNX-Integration. Behalte dasselbe Node-RED-Benutzerverzeichnis und lösche `knxultimatestorage/matter` nicht: Dort liegen die Matter-Kopplungsidentitäten und Fabrics.

## Wenn die Migration nicht startet

Die Migration bricht ab, bevor sie etwas ändert, wenn sie Folgendes findet:

- Knoten `knxUltimateAI` oder `knxUltimateAIHomeAssistant`;
- einen gesperrten Flow;
- unbekannte Knoten, die nicht zu KNX Ultimate gehören;
- einen Benutzer ohne Berechtigung, Flows zu bearbeiten oder zu deployen;
- eine in Node-RED deaktivierte Installation über den Palette Manager.

Behebe die in der Meldung genannte Ursache und starte die Migration erneut. Installiere keine ältere Version und lösche keine unbekannten Knoten: Sie enthalten die Einstellungen, die die Migration braucht.

## Dokumentation

- [KNX Utility]({{ '/wiki/de-KNX-Utility' | relative_url }})
- [HUE Ultimate](https://supergiovane.github.io/node-red-contrib-hue-ultimate/de/index.html)
- [Matter Ultimate](https://supergiovane.github.io/node-red-contrib-matter-ultimate/de/index.html)
- [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)
