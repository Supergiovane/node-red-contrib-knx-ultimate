---
layout: wiki
title: "Gateway-configuration"
lang: de
permalink: /wiki/de-Gateway-configuration
translation_key: "Gateway-configuration"
---
# KNX Gateway Konfiguration

Dieser Node verbindet sich mit deinem KNX-Gateway: einer KNX/IP-Schnittstelle, einem KNX/IP-Router oder einem seriellen TP/FT1.2-Adapter.

Das Fenster hat vier Tabs: **Verbindung**, **ETS-Adressen**, **Knoten und Status** und **Erweitert**. Eine Zeile unter dem Namen fasst die wichtigsten Einstellungen zusammen. Die Schaltfläche **?** neben einer Option öffnet ihre Erklärung.

## Tab Verbindung

**Gateway**

|Eigenschaft|Beschreibung|
|--|--|
| Name | Name des Nodes. |
| Gateway | Gib die KNX/IP-Adresse bzw. den Hostnamen oder einen seriellen Pfad (z. B. `/dev/ttyUSB0`) ein. Im Dropdown erscheinen automatisch erkannte KNX/IP-Gateways sowie FT1.2-Seriellports; beim Auswählen eines Serials wird das Protokoll auf Serial FT1.2 gesetzt und die UART-Defaults werden übernommen. |
| Protokoll | `Tunnel UDP` für KNX/IP-Interfaces, `Multicast UDP` für KNX/IP-Router, `Serial FT1.2` für TP/FT1.2-Adapter (wird automatisch gewählt, wenn du einen Serialport auswählst). **Auto** versucht, das passende Protokoll zu ermitteln. |
| Port | Verbindungsport. Standard: `3671`. Für Serial FT1.2 nicht verwendet. |
| Serial FT1.2 Modus | Legt fest, wie die FT1.2-Schnittstelle initialisiert wird: **KBerry/BAOS** aktiviert die spezielle Initialisierung für Weinzierl KBerry/BAOS-Module (Reset, BAOS-Link-Layer-Modus, keine GA-Filter), während **Standard FT1.2** einen generischen FT1.2-Adapter ohne KBerry-spezifische Schritte verwendet. Standard ist KBerry/BAOS. |
| Physikalische Adresse | Die KNX-Adresse dieses Gateways am Bus, zum Beispiel 1.1.200. Sie darf von keinem anderen Gerät verwendet werden. |
| Lokale Schnittstelle | Die Netzwerkschnittstelle, über die das Gateway erreicht wird. Hat dieser Computer mehrere, zum Beispiel Ethernet und WLAN, wählen Sie sie hier aus, damit keine UDP-Telegramme verloren gehen. |
| Beim Start verbinden | Mit **Nein** bleibt das Gateway getrennt, bis ein Watchdog-Node `msg.connectGateway = true` empfängt. Standard ist Ja. |

**Sicherheit**

|Eigenschaft|Beschreibung|
|--|--|
| KNX Secure | Aktivieren, wenn das Gateway oder die Gruppenadressen KNX Secure verwenden. Die Schlüssel stehen in der aus der ETS exportierten Keyring-Datei. |
| Zugangsdaten | Bestimme, wie KNX Secure Daten bereitgestellt werden: **ETS-Keyring-Datei ** (Data-Secure-Schlüssel und ggf. Tunneling-Zugangsdaten stammen aus dem Keyring),**Manuelle Zugangsdaten ** (nur KNX IP Tunnelling Secure mit manuell eingetragenem Benutzer) oder**Keyring + manuelles Tunnel-Passwort** (Data-Secure-Schlüssel aus dem Keyring, Tunnel-Benutzer/-Passwort manuell). Wichtig: KNX Data Secure Telegramme benötigen immer eine Keyring-Datei. |
| Keyring-Datei / Keyring-Passwort | Die aus ETS exportierte Keyring-Datei und das beim Export gewählte Passwort. |
| Tunnel-IA | Die individuelle Adresse des zu verwendenden sicheren Tunnels. Mit Auto oder bei leerem Feld findet KNX Ultimate einen freien. |
| Tunnel-Benutzer-ID | Sichtbar bei manuellen Zugangsdaten. Optionale Kennung des KNX Secure Tunnel-Benutzers aus ETS. |
| Tunnel-Benutzerpasswort | Sichtbar bei manuellen Zugangsdaten. Passwort des KNX Secure Tunnel-Benutzers aus ETS. |

> **KNX Secure im Überblick** \
> • _KNX Data Secure_ schützt Gruppenadress-Telegramme und benötigt immer eine Keyring-Datei mit den Gruppenschlüsseln.\
> • _KNX IP Tunnelling Secure_ schützt den Verbindungsaufbau mittels Commissioning-Passwort. Je nach Modus stammt dieses aus dem Keyring oder wird manuell eingetragen.\
> • KNX/IP Secure (Tunnel-Handshake) gilt nur für IP-Transporte (Tunnel TCP / sicheres Routing). KNX Data Secure schützt Gruppenadress-Telegramme und kann sowohl über IP (Tunneling/Routing) als auch über TP via Serial FT1.2 verwendet werden, sofern ein ETS-Keyring vorhanden ist.

## Tab ETS-Adressen

Importiere die Gruppenadressen auf eine von zwei Arten: das ETS-Projekt, das auch die Geräte enthält, oder die als CSV oder ESF exportierte Liste.

|Eigenschaft|Beschreibung|
|--|--|
| ETS-Projekt (.knxproj) | **.knxproj importieren...** liest das ETS-Projekt (ab ETS 4) und füllt die Gruppenadressliste. Die Gruppenadresslisten der Nodes zeigen dann zu jeder Adresse auch die verknüpften Geräte mit Raum, Kommunikationsobjekt und Flags (**C** Kommunikation, **R** Lesen, **W** Schreiben, **T** Übertragen, **U** Aktualisieren, **I** Lesen bei Initialisierung); nach all diesen Texten kann gesucht werden. Die Datei wird vom Browser gelesen und nicht hochgeladen; im Gateway werden nur die Gruppenadressen und die Gerätedetails gespeichert. Ist das Projekt passwortgeschützt, fragt der Editor nach dem Passwort; es wird nicht gespeichert. Nach einer Änderung in der ETS das Projekt erneut importieren. |
| CSV- oder ESF-Liste | Füge den Inhalt der aus ETS exportierten CSV- oder ESF-Datei ein oder gib ihren Pfad an, z. B. _/home/pi/mycsv.csv_. Nach dem Import eines Projekts steht hier die daraus erzeugte Liste. |
| Ohne Datenpunkt | Was mit Gruppenadressen geschieht, die im ETS-Projekt oder in der Liste keinen Datenpunkt haben: Import abbrechen, überspringen oder mit einem falschen Datenpunkt 1.001 importieren. |

## Tab Knoten und Status

|Eigenschaft|Beschreibung|
|--|--|
| Aktualisierung | Wie oft der Status unter den Knoten aktualisiert wird. Mit einer Verzögerung wird nur der letzte Status jedes Intervalls angezeigt. |
| Datum und Uhrzeit | Legt fest, wie Datum/Uhrzeit im Status-Badge angezeigt werden (nützlich, wenn das OS-Locale nicht konfigurierbar ist). |
| Format | Kürzel: `YYYY` `YY` `MMM` `MM` `DD` `HH` `mm` `ss` `A` `a` `Z`. Festen Text in eckige Klammern setzen, zum Beispiel `[um]`. |
| Sprache | Sprache des Monatsnamens, zum Beispiel de-DE oder en-GB. Ist das Feld leer, gilt die Sprache des Systems. |
| Vorschau | Zeigt, wie der Status mit dem gewählten Format aussieht. |
| Status-Bubbles neben den Knoten anzeigen | Zeigt im Editor neben jedem KNX Device Node eine kleine farbige Bubble an. Die Bubble spiegelt den zuletzt vom Gateway empfangenen Live-Status wider und wird abgeblendet, wenn die Daten veraltet sind. Nützlich bei Inbetriebnahme und Debugging. Standard: deaktiviert. |

## Tab Erweitert

**Telegramme**

|Eigenschaft|Beschreibung|
|--|--|
| Pause zwischen Telegrammen | Pause zwischen einem Telegramm und dem nächsten. KNX überträgt höchstens 50 Telegramme pro Sekunde: 25-50 ms sind richtig. Bei einem entfernten Gateway mit langsamer Verbindung auf 200-500 ms erhöhen. |
| Pause zwischen Leseanfragen | Beim Start und bei jeder neuen Verbindung werden die Leseanfragen einzeln mit dieser Pause gesendet, damit die anderen Telegramme nicht dahinter warten. Erhöhen, wenn der Bus beim Lesen der Werte langsam ist; 0 sendet alle auf einmal. |
| Wiederholte Telegramme ignorieren (R-Flag) | Verwirft die Telegramme, die der Bus wegen einer fehlenden Bestätigung wiederholt. |

**Bestätigungen (ACK)**

|Eigenschaft|Beschreibung|
|--|--|
| Bus-ACK-Anforderung unterdrücken | Bus-ACK. Wenn aktiviert, fordern die an den KNX-Bus gesendeten Telegramme (Tunnel UDP, Multicast und Serial FT1.2) keine Bestätigung der empfangenden Geräte mehr an. Bei Tunnel UDP und "Auf Tunnelling-ACK warten" auf Automatisch wartet der Knoten außerdem nicht mehr auf die Bestätigung der Schnittstelle. Nur aktivieren, wenn Ihre Schnittstelle es erfordert, z. B. einige alte oder Weinzierl-KNX/IP-Schnittstellen, eibPORT und Loxone. Standard: deaktiviert. |
| Auf Tunnelling-ACK warten | Schnittstellen-ACK. Bei Tunnel UDP wartet der Knoten, bis die KNX/IP-Schnittstelle jedes Telegramm bestätigt: Ein unbestätigtes Telegramm wird noch einmal gesendet, dann wird die Verbindung geschlossen und neu aufgebaut. Automatisch wartet nur, wenn "Bus-ACK-Anforderung unterdrücken" deaktiviert ist, wie in früheren Versionen. Ja wartet immer, Nein nie. eibPORT- und Loxone-Gateways benötigen "Bus-ACK-Anforderung unterdrücken" zusammen mit Ja. |

**Schreiben auf den Datenträger**

|Eigenschaft|Beschreibung|
|--|--|
| Häufigkeit | Legt fest, wie oft KNX Ultimate seine Dateien auf den Datenträger schreibt: GA-Werte, Szenen des Scene Controllers, AutoResponder-Werte, Logger-Datei und Viewer-Verlauf. Nützlich, um den Verschleiß von SD-Karten zu verringern. Dateien werden nur geschrieben, wenn sich ihr Inhalt geändert hat. **Aktualität zuerst** (Standard) speichert Änderungen alle 5 Sekunden. **Ausgewogen** speichert sie nur beim Verbinden oder Trennen des Gateways sowie wenn Node-RED stoppt oder das Gateway neu bereitgestellt wird. **Schreiben deaktivieren** schreibt nie auf den Datenträger: Die Daten bleiben nur im Speicher, und bei jedem Neustart von Node-RED gehen alle aktuellen GA-Werte und die von den KNX-Ultimate-Knoten gespeicherten Daten verloren. **Benutzerdefiniertes Intervall** speichert Änderungen im gewählten Intervall (5 Sekunden bis 30 Tage) sowie wenn Node-RED stoppt oder das Gateway neu bereitgestellt wird. |
| Schreibintervall | Sichtbar bei **Benutzerdefiniertes Intervall**. Wert und Einheit (Sekunden, Minuten, Stunden, Tage) des Schreibintervalls. |

> Ist das Schreiben deaktiviert, zeigen die KNX-Ultimate-Knoten, die Dateien verwenden (Device mit initialem Lesen aus Datei, Scene Controller, AutoResponder, Logger mit Speicherung in Datei, Viewer), einen Hinweis in ihrem Editor.

**Log**

|Eigenschaft|Beschreibung|
|--|--|
| Stufe | Log-Detailgrad. Standard: "Error". Das Log ist von der Schreibverschleiß-Verwaltung nicht betroffen. |

# Arbeit mit ETS-CSV oder ESF

Statt für jede GA einen Node anzulegen, importiere die ETS-Gruppenadressen als CSV (empfohlen) oder ESF (ab v1.1.35, z. B. bei ETS Inside). Unterstützt ab ETS 4.

Seit v1.4.18 kann der Dateipfad direkt eingetragen werden (z. B. `/home/pi/mycsv.csv`).

Mit **Universal mode (listen to all Group Addresses)** wird der Node zu einem universellen I/O-Node, der DPTs, GAs und Gerätenamen kennt. Eingehende Payloads werden mit passendem DPT kodiert; BUS-Telegramme werden anhand des ETS-DPT dekodiert.

Seit v1.1.11 ist der Universal-Modus auch ohne ETS möglich: DPT und Wert per Nachricht übergeben. Bei BUS-Eingang wird zusätzlich der RAW-Wert ausgegeben und nach Möglichkeit ohne DPT dekodiert.

Hinweis: CSV enthält genaue DPTs inkl. Subtyp; ESF hat keinen Subtyp. Bevorzuge CSV, da ESF zu falschen Werten führen kann. Nach ESF-Import DPTs prüfen/anpassen. Ab v1.4.1 ist Import auch zur Laufzeit per WatchDog möglich.

Video: <a href="https://youtu.be/egRbR_KwP9I"><img src='https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/yt.png'></a>

- **ETS-CSV Gruppenadressen importieren ** Achtung: Im GA-Namen dürfen keine Tabulator-Zeichen vorkommen.**If Group Address has no Datapoint ** > Ohne DPT in ETS: Import abbrechen, GA überspringen oder mit Platzhalter-DPT fortfahren.**CSV-Export in ETS**

> In ETS Gruppenadressenliste wählen → Rechtsklick → Exportieren. Optionen:

> Output Format: CSV

> CSV Format: 1/1 Name/Address

> Export with header line: aktiv

> CSV Separator: Tabulator

> Dann den Dateitext hier einfügen. Datei muss pro GA einen DPT enthalten. Ergebnisse erscheinen in Node-RED DEBUG.

> Ergebnisse: **ERROR ** (DPT fehlt → Import stoppt) oder**WARNING ** (Subtyp fehlt → Default wird ergänzt, bitte prüfen). Subtyp ist die Zahl rechts vom Punkt, z. B. `5.001`.**ESF-Export in ETS**

> Projekt wählen → Export-Symbol (Pfeil nach oben) → ESF wählen (nicht `.knxprod`) → Inhalt im Feld "ETS group address list" einfügen.

    <table style="font-size:12px">
        <tr><th colspan="2" style="font-size:14px">Statusfarben des Nodes</th></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greendot.png"></td><td>Auf Write-Telegramme reagieren</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greenring.png"></td><td>Schutz gegen zyklische Referenzen (<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target="_blank">siehe Seite</a>)</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluedot.png"></td><td>Auf Response-Telegramme reagieren</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluering.png"></td><td>Node-Wert automatisch als Response senden (<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device" target="_blank">Virtual Device</a>)</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greudot.png"></td><td>Auf Read-Telegramme reagieren</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greyring.png"></td><td>RBE-Filter: Kein Telegramm gesendet</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/reddot.png"></td><td>Fehler oder getrennt</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/redring.png"></td><td>Node deaktiviert wegen zyklischer Referenz (<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target="_blank">siehe Seite</a>)</td></tr>
    </table>
