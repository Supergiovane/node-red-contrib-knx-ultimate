---
layout: wiki
title: "Device"
lang: de
permalink: /wiki/de-Device
translation_key: "Device"
---
## KNX-ULTIMATE GERÄTE-NODE EINSTELLUNGEN

Dieser Node steuert eine KNX-Gruppenadresse und ist der am häufigsten verwendete.

[<i class="fa fa-code"></i> Beispiele findest du hier](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**Konfiguration**

Oben stehen Gateway, Gruppenadresse, Datenpunkt und Name. Die übrigen Optionen sind auf vier Tabs verteilt: **Senden**, **Empfangen**, **Allgemein** und **KNX-Funktion**. Die Schaltfläche **?** neben einer Option öffnet ihre Erklärung.

|Eigenschaft|Beschreibung|
|--|--|
| Gateway | Das zu verwendende KNX-Gateway. |
| Gruppenadresse | **3-stufig**: die Adresse oder ihren Namen eingeben oder aus der ETS-Liste auswählen. **Flow**, **Global** und **$Env**: den Namen der Variable eingeben, die die Adresse enthält; sie wird beim Start gelesen. **Universalmodus**: Der Knoten arbeitet mit allen Gruppenadressen. Sind die ETS-Adressen im Gateway, öffnet ein Klick auf das Feld die Liste: Tippe, um sie nach Adresse, Name oder Gerät zu filtern. Du kannst das Feld auch leer lassen und es per `msg.setConfig` setzen. |
| Datenpunkt | Der Datenpunkt der Gruppenadresse. **Details** zeigt, wie seine Werte geschrieben werden. |
| Node Name | Der im Flow angezeigte Name. |

## Tab Senden

|Eigenschaft|Beschreibung|
|--|--|
| Ausgabetyp | Das Telegramm, das gesendet wird, wenn am Eingang eine Nachricht ankommt. Zum Steuern eines Geräts wird Schreiben benötigt. |
| RBE-Filter | Report by change: Der Node sendet nur Werte an den Bus, die sich vom letzten unterscheiden. Deaktiviere ihn, um auch gleiche Werte zu senden. Ist er aktiv, wird dem Namen des Nodes "rbe" hinzugefügt. |
| Gespeicherten Wert periodisch an KNX senden (zyklisches Write) | Sendet den letzten Wert des Knotens in jedem Intervall erneut, auch wenn er sich nicht geändert hat und der RBE-Filter aktiv ist. |
| Intervall (Sekunden) | Sekunden zwischen zwei periodischen Sendungen. |

## Tab Empfangen

|Eigenschaft|Beschreibung|
|--|--|
| Bei Verbindung/Wiederverbindung der Wert lesen | Liest den Wert beim Start von Node-RED und bei jeder Wiederverbindung des Gateways: vom KNX-Bus, aus der Datei mit den letzten bekannten Werten oder aus der Datei und dann vom Bus. |
| RBE-Filter | Wie oben, für die Nachrichten des Nodes an den Flow: nur wenn sich der Wert ändert. |
| Auf das Schreiben einer Gruppenadresse reagieren | Sendet bei jedem _Write_-Telegramm eine Nachricht an den Flow. Bleibt normalerweise aktiv. |
| Auf die Antwort einer Gruppenadresse reagieren | Eine Antwort ist das, was ein Gerät auf eine Leseanfrage sendet, zum Beispiel auf das Lesen des Status beim Start. |
| Auf das Lesen von Gruppenadressen reagieren | Ein anderes Gerät fragt den Wert dieser Adresse ab. Aktivieren, wenn Node-RED mit einem eigenen Wert antworten soll. |
| Node Werte automatisch als Antwort auf den KNX-Bus senden | Bei aktiver Reaktion auf Lese-Telegramme: Node-RED beantwortet die Anfrage mit dem Wert des Nodes. |
| Wenn der Wert nicht definiert ist, senden | Die Antwort, solange der Node noch keinen Wert hat, z. B. 0 für false. |
| Multiplizieren | Multipliziert oder dividiert die empfangene Zahl. |
| Dezimalstellen | Rundet die Zahl. |
| Negativ | Ersetzt eine negative Zahl durch null oder entfernt das Minuszeichen. |

> 💾 Wann die von **Bei Verbindung/Wiederverbindung der Wert lesen** (aus Datei) genutzten GA-Werte auf den Datenträger geschrieben werden, bestimmt das KNX-Gateway (Tab Erweitert, **Schreiben auf den Datenträger**). Mit **Schreiben deaktivieren** bleiben sie nur im Speicher und gehen bei jedem Neustart von Node-RED verloren. Siehe [Gateway-Konfiguration]({{ '/wiki/de-Gateway-configuration' | relative_url }}).

## Tab Allgemein

|Eigenschaft|Beschreibung|
|--|--|
| Topic | Das Topic der Ausgangsnachricht. Ist es leer, wird die Gruppenadresse verwendet. |
| Passthrough eingang msg | Gibt auch die am Eingang empfangene Nachricht am Ausgang aus, unverändert oder in `msg.inputmessage`. |

### Manuelle Taste

|Eigenschaft|Beschreibung|
|--|--|
| Schaltfläche für manuelle Befehle im Editor anzeigen | Zeigt am Knoten im Flow eine Taste, um einen Befehl ohne Inject-Knoten von Hand zu senden. Im Universalmodus wird die Taste nicht angezeigt. |
| Schaltflächenaktion | Legt fest, was beim Klick geschieht. **KNX Read senden** erzeugt ein normales Read-Telegramm. **Toggle boolean** steht bei DPT 1.x zur Verfügung und wechselt zwischen _true_ und _false_. **Benutzerdefinierten Wert schreiben** sendet den angegebenen Wert (muss zum eingestellten Datapoint passen). |
| Initialer Toggle-Status | (Nur für boolesche Datapoints) Startwert der Toggle-Funktion. Der Zustand bleibt mit den ankommenden KNX-Telegrammen synchron. |
| Benutzerdefinierter Wert | Wert für den Modus „Benutzerdefinierten Wert schreiben“. Erlaubt sind JSON-Literale wie `42`, `true`, `"Text"` oder `{ "red": 255 }`. |

## Tab KNX-Funktion

Mit JavaScript kannst du das Verhalten eingehender Nachrichten (vom Flow) und ausgehender Telegramme (zum BUS) anpassen. Der Editor stellt Hilfsobjekte und -funktionen bereit, um GA-Werte zu lesen - mit ETS (ohne DPT) oder ohne ETS (mit DPT).
Der Code läuft bei jeder Eingangs-Nachricht und bei jedem BUS-Telegramm. Bei Aktivierung erscheint "f(x)" im Nodename.

|Eigenschaft|Beschreibung|
|--|--|
| GA suchen | Nur mit den ETS-Adressen im Gateway. Suche die Gruppenadresse und drücke **In den Code einfügen**: Sie wird in den Code eingefügt, bereit für `getGAValue`, z. B. `getGAValue('0/0/1 table nord lamp')`. |
| Snippet zum Einfügen auswählen | Fertige Beispiele zum Einfügen in den Code. |

### Verfügbare Objekte/Funktionen

|Objekt/Funktion|Beschreibung|
|--|--|
| `msg` | Aktuelle Nachricht. |
| `getGAValue(GA, DPT?, readIfMissing?)` | Liest den Wert einer GA, z. B. `'1/0/1'` oder `'1/0/1 Bed table light'` (Text nach Leerzeichen wird ignoriert). Mit importierter ETS ist DPT optional; sonst muss es angegeben werden. Standardmäßig sendet die Funktion bei fehlendem Cache-Wert ein `GroupValue_Read` und wartet auf die Antwort. Mit `false` als drittem Parameter, oder als zweitem wenn kein DPT nötig ist, arbeitet die Funktion nur mit dem Cache und liefert `undefined`, wenn lokal kein Wert vorhanden ist. `getGAValue` ist asynchron, daher solltest du `await getGAValue(...)` verwenden, wenn du den echten Wert brauchst. Auch im Cache-only-Modus bleibt `await` erforderlich: ohne `await` erhältst du ein Promise-Objekt statt des GA-Werts. |
| `setGAValue(GA, value, DPT?)` | Setzt den Wert der GA; DPT wie oben. |
| `self(value)` | Setzt den eigenen Node-Wert und sendet ihn an den BUS (Achtung Schleifen). |
| `toggle()` | Toggeln wie `self`. |
| `node`, `RED`, `return(msg)` | Node-Objekt, RED-Objekt, Rückgabe der Nachricht. |

### Beispiele (Flow → BUS)

```javascript

const statusGA = await getGAValue('0/0/09','1.001');
if (msg.payload !== statusGA){ return msg; } else { return; }
```

```javascript
if (msg.payload){
  setGAValue('0/1/8', true)
  setTimeout(function(){ self(off); }, 2000);
}
return msg;
```

### Beispiele (BUS → Ausgang)

```javascript

msg.externalTemperature = await getGAValue('0/0/10'); // ohne ETS: await getGAValue('0/0/10','9.001')
return msg;
```

```javascript
const otherGA = await getGAValue('0/0/11','1.001');
if (msg.payload === false && otherGA === false){ return; } else { return msg; }
```

### Inputs

- **destination (string)**: 3-stufige GA, z. B. `1/1/0`
- **payload (any)**: zu sendender Wert
- **event (string)**: `GroupValue_Write`, `GroupValue_Response`, `Update_NoWrite` (nur interner Wert, kein BUS-Senden)
- **readstatus (boolean)**: Leseauftrag an den BUS
- **dpt (string)**: z. B. `1.001`
- **writeraw (buffer)** + **bitlength (int)**: RAW-Senden; `bitlength` in Bit (`bitlenght` wird aus Kompatibilitaetsgruenden weiterhin akzeptiert)
- **resetRBE (boolean)**: RBE-Filter zurücksetzen
- **setConfig (json)**: GA/DPT des Nodes per Nachricht ändern

### setConfig Details

```javascript

var config= { setGroupAddress: "0/1/2", setDPT: "1.001" };
msg.setConfig = config; return msg;
```

```javascript
var config= { setGroupAddress: "0/1/2", setDPT: "auto" };
msg.setConfig = config; return msg;
```

### Outputs

1. Standardausgang: `payload` am PIN 1.
2. Fehler: `error` am PIN 2.

### Ausgehende Nachricht (Beispiel)

```javascript

msg = {
  topic: "0/1/2",
  payload: false,
  previouspayload: true,
  payloadmeasureunit: "%",
  payloadsubtypevalue: "Start",
  devicename: "Esstischlampe",
  gainfo: {
    maingroupname: "Light actuators",
    middlegroupname: "First flow lights",
    ganame: "Table Light",
    maingroupnumber: "1",
    middlegroupnumber: "1",
    ganumber: "0"
  },
  echoed: true,
  knx: {
    event: "GroupValue_Write",
    dpt: "1.001",
    dptdesc: "Humidity",
    source: "15.15.22",
    destination: "0/1/2",
    rawValue: "<buffer>"
  }
}
```

---

# EINGANGS-NACHRICHT AUS DEM FLOW

## KNX-Geräte steuern

Der Node nimmt Nachrichten entgegen und sendet sie auf den KNX-BUS; eingehende BUS-Telegramme werden als Nachrichten an den Flow ausgegeben. Alle Eigenschaften optional, außer `payload`.

- **msg.destination**: z. B. `0/0/1`
- **msg.payload**: z. B. `true/false/21/"Hello"`
- **msg.event**: `GroupValue_Write`/`GroupValue_Response`/`Update_NoWrite` (bei `Update_NoWrite` geben alle Nodes mit derselben GA eine Meldung mit `event: 'Update_NoWrite'` aus)

Für Read statt `event` bitte `msg.readstatus = true` verwenden.

- **msg.readstatus = true**: Read an den BUS
- **msg.dpt**: z. B. `1.001` (auch `9`, `"9"`, `"DPT9.001"`)
- **msg.dpt = raw**: eingehende Telegramme bleiben undekodiert; `msg.payload` ist `null` und die Bytes stehen in `msg.knx.rawValue`. Zum Senden von RAW-Telegrammen `msg.writeraw` verwenden
- **msg.writeraw** + **msg.bitlength**: RAW-Senden; ignoriert den am Node gesetzten DPT
- **msg.resetRBE = true**: RBE-Filter zurücksetzen

## Konfiguration per Nachricht ändern

[Siehe Beispielseite.](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample-setConfig)

---

# QUICK HOW TO

Weitere Beispiele [hier](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**LAMPE EINSCHALTEN**

```javascript

msg.payload = true; return msg;
```

**ABSOLUTES DIMMEN**

```javascript

msg.payload = 30; return msg;
```

**TEXT AN DISPLAY**

```javascript

msg.payload = "Output Tem. 35°C"; return msg;
```

**STATUS LESEN**

```javascript

msg.readstatus = true; return msg;
```

**RAW AN BUS SENDEN**

```javascript

msg.writeraw = Buffer.from('01','hex');
msg.bitlength = 1; return msg;
// Temperatur (DPT9): 18.4 °C = <0730>
// msg.writeraw = Buffer.from('0730','hex'); return msg;
```
