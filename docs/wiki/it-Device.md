---
layout: wiki
title: "Device"
lang: it
permalink: /wiki/it-Device
translation_key: "Device"
---
## IMPOSTAZIONI DEL NODO KNX-ULTIMATE (DEVICE)

Questo nodo controlla un Indirizzo di Gruppo KNX; è il nodo più utilizzato.

[<i class="fa fa-code"></i> Qui trovi alcuni esempi](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**Configurazione**

In alto trovi gateway, indirizzo di gruppo, datapoint e nome. Le altre opzioni sono in quattro schede: **Invio**, **Ricezione**, **Generale** e **Funzione KNX**. Il pulsante **?** accanto a un'opzione ne apre la spiegazione.

|Proprietà|Descrizione|
|--|--|
| Gateway | Il gateway KNX da usare. |
| Ind. Gruppo | **3-Livelli**: scrivi l'indirizzo o il suo nome, oppure sceglilo dalla lista ETS. **Flow**, **Globale** e **$Env**: scrivi il nome della variabile che contiene l'indirizzo; viene letta all'avvio. **Modalità universale**: il nodo lavora con tutti gli indirizzi di gruppo. Se gli indirizzi ETS sono nel gateway, un clic sul campo apre la lista: scrivi per filtrarla per indirizzo, nome o dispositivo. Puoi anche lasciare il campo vuoto e impostarlo con `msg.setConfig`. |
| Datapoint | Il datapoint dell'indirizzo di gruppo. **Dettagli** mostra come si scrivono i suoi valori. |
| Nome | Il nome mostrato nel flow. |

## Scheda Invio

|Proprietà|Descrizione|
|--|--|
| Tipo Output | Il telegramma inviato quando arriva un messaggio all'ingresso. Per comandare un dispositivo serve Scrittura. |
| Filtro RBE | Report by change: il nodo invia al bus solo un valore diverso dal precedente. Disabilitalo per inviare anche valori uguali. Se è attivo, al nome del nodo si aggiunge "rbe". |
| Invia periodicamente il valore memorizzato (scrittura ciclica) | Invia di nuovo l'ultimo valore del nodo a ogni intervallo, anche se non è cambiato e il filtro RBE è attivo. |
| Intervallo (secondi) | Secondi tra un invio periodico e il successivo. |

## Scheda Ricezione

|Proprietà|Descrizione|
|--|--|
| Leggi il valore alla connessione/riconnessione | Legge il valore all'avvio di Node-RED e a ogni riconnessione del gateway: dal bus KNX, dal file con gli ultimi valori noti, oppure dal file e poi dal bus. |
| Filtro RBE | Come sopra, per i messaggi che il nodo invia al flow: solo quando il valore cambia. |
| Reagisci all'evento Scrittura (Write) | Invia un messaggio al flow a ogni telegramma di scrittura (_write_). Di solito resta attivo. |
| Reagisci all'evento Risposta (Response) | Una risposta è ciò che un dispositivo invia dopo una richiesta di lettura, per esempio quella fatta all'avvio. |
| Reagisci all'evento Lettura (Read) | Un altro dispositivo chiede il valore di questo indirizzo. Attivalo se deve essere Node-RED a rispondere con un suo valore. |
| Invio automatico del valore del nodo come risposta al bus KNX | Con la reazione alla lettura attiva: Node-RED risponde alla richiesta con il valore del nodo. |
| Se il valore è sconosciuto, invia | La risposta da inviare finché il nodo non ha ancora un valore, per esempio 0 per false. |
| Moltiplica | Moltiplica o divide il numero ricevuto. |
| Decimali | Arrotonda il numero. |
| Negativi | Sostituisce un numero negativo con zero, oppure toglie il segno meno. |

> 💾 Il momento in cui i valori dei GA usati da **Leggi il valore alla connessione/riconnessione** (lettura da file) vengono scritti su disco dipende dal gateway KNX (scheda Avanzate, **Scrittura su disco**). Con **Disattiva scrittura** restano solo in memoria e vengono persi ad ogni riavvio di Node-RED. Vedi [Configurazione del gateway]({{ '/wiki/it-Gateway-configuration' | relative_url }}).

## Scheda Generale

|Proprietà|Descrizione|
|--|--|
| Topic | Il topic del messaggio in uscita. Se è vuoto, è l'indirizzo di gruppo. |
| Passa msg di ingresso sull'uscita | Invia all'uscita anche il messaggio ricevuto in ingresso, così com'è oppure dentro `msg.inputmessage`. |

### Pulsante manuale

|Proprietà|Descrizione|
|--|--|
| Mostra il pulsante manuale nell'editor | Mostra un pulsante sul nodo nel flow, per inviare un comando a mano senza un nodo Inject. In modalità universale il pulsante non compare. |
| Azione del pulsante | Definisce l’operazione eseguita al click. **Invia KNX Read** invia un telegramma di lettura standard. **Toggle boolean** è disponibile per i datapoint di tipo 1.x e alterna i valori _true_/_false_ a ogni click. **Scrivi valore personalizzato** invia il valore inserito dall’utente (deve essere compatibile con il Datapoint configurato). |
| Valore booleano iniziale | (Solo datapoint booleani) Imposta il valore iniziale utilizzato dalla modalità toggle. Lo stato viene aggiornato automaticamente in base ai telegrammi che il nodo riceve dal BUS. |
| Valore personalizzato | Payload utilizzato dalla modalità “Scrivi valore personalizzato”. È possibile inserire qualsiasi letterale JSON, ad esempio `42`, `true`, `"testo"` oppure `{ "red": 255 }`. |

## Scheda Funzione KNX

Puoi usare JavaScript per modificare il comportamento del msg in ingresso (dal flow) e del telegramma in uscita (verso il BUS KNX).
L'editor integrato espone oggetti e funzioni utili per leggere il valore di qualsiasi GA, con o senza file ETS (in questo caso specificando il Datapoint).
Lo script viene eseguito a ogni msg in ingresso o a ogni telegramma ricevuto dal BUS. Se attivo, al nome del nodo viene aggiunta l'indicazione "f(x)”.

|Proprietà|Descrizione|
|--|--|
| Cerca GA | Solo con gli indirizzi ETS nel gateway. Cerca l'indirizzo di gruppo e premi **Inserisci nel codice**: viene aggiunto al codice, pronto per `getGAValue`, per esempio `getGAValue('0/0/1 table nord lamp')`. |
| Seleziona uno snippet da inserire | Esempi già pronti da inserire nel codice. |

### Oggetti e funzioni disponibili nel codice

|Oggetto/Funzione|Descrizione|
|--|--|
| `msg` (object) | Il msg corrente ricevuto dal nodo. |
| `getGAValue` (string GA, string DPT opz., bool readIfMissing opz.) | Restituisce il valore del GA, ad es. `'1/0/1'` o `'1/0/1 Bed table light'` (tutto dopo lo spazio viene ignorato). Con ETS importato, DPT è opzionale; altrimenti va specificato, per es. `'1.001'`. Per default, se il valore non è in cache, viene inviato un `GroupValue_Read` e la funzione attende la risposta. Passando `false` come terzo parametro, oppure come secondo se il DPT non serve, la funzione lavora in modalità solo-cache e restituisce `undefined` se il valore non è disponibile localmente. `getGAValue` è asincrona, quindi quando ti serve il valore reale devi usare `await getGAValue(...)`. Anche in modalità solo-cache va mantenuto `await`: senza `await` ottieni una Promise, non il valore del GA. |
| `setGAValue` (string GA, any value, string DPT opz.) | Imposta il valore del GA indicato. Valgono le stesse regole di notazione del GA; il valore può essere boolean/number/string; DPT opzionale con ETS, altrimenti obbligatorio. |
| `self` (any) | Imposta il valore del nodo corrente e lo invia anche al BUS KNX (es.: `self(false)`). Attenzione nell'handler "From KNX BUS to OUTPUT”, per evitare loop. |
| `toggle`() | Inverte il valore del nodo e lo invia al BUS. Stesse cautele di `self`. |
| `node` | Oggetto nodo. |
| `RED` | Oggetto RED di Node-RED. |
| `return (msg)` | È necessario `return msg;` per emettere il messaggio; `return;` non emette niente. |

### Dall'INPUT del flow al BUS KNX (esempi)

Invia al BUS solo se un altro GA ha valore opposto:

```javascript

const statusGA = await getGAValue('0/0/09','1.001');
if (msg.payload !== statusGA){
  return msg;
} else {
  return;
}
```

Se qualcuno accende una luce, accendi 0/1/8 e dopo 2 s spegni il nodo:

```javascript

if (msg.payload){
  setGAValue('0/1/8', true)
  setTimeout(function() { self(off); }, 2000);
}
return msg;
```

### Dal BUS KNX al PIN di USCITA del nodo (esempi)

Allega all'output anche la temperatura esterna letta da un altro GA:

```javascript

// msg.payload contiene la temperatura interna; aggiungi la esterna
msg.externalTemperature = await getGAValue('0/0/10'); // senza ETS: await getGAValue('0/0/10','9.001')
return msg;
```

Non emettere nulla se `msg.payload` e un altro GA sono entrambi false:

```javascript

const otherGA = await getGAValue('0/0/11','1.001');
if (msg.payload === false && otherGA === false){
  return; // non emettere
} else {
  return msg;
}
```

### Inputs

- **destination (string)**: indirizzo di gruppo di destinazione (solo 3-livelli), es. `1/1/0`
- **payload (any)**: valore da inviare (true/false/numero/stringa/oggetto)
- **event (string)**: `GroupValue_Write` (scrive sul BUS), `GroupValue_Response` (risponde sul BUS), `Update_NoWrite` (non invia al BUS, aggiorna solo il valore interno del nodo)
- **readstatus (boolean)**: invia un "Read" al BUS (usa sempre `true`)
- **dpt (string)**: per es. `1.001` (imposta il Datapoint)
- **writeraw (buffer)** + **bitlength (int)**: invio RAW verso il BUS (vedi esempio); `bitlength` è la lunghezza in bit del dato RAW (`bitlenght` resta accettato per retrocompatibilità)
- **resetRBE (boolean)**: resetta i filtri RBE interni (`msg.resetRBE = true`)
- **setConfig (json)**: cambia via msg il GA e il DPT del nodo (vedi sotto)

### Dettagli setConfig

Puoi cambiare la configurazione del nodo inviando `msg.setConfig`.
Rimane attiva fino al prossimo `setConfig` o fino a riavvio/redeploy.
Le proprietà `setGroupAddress` e `setDPT` sono entrambe obbligatorie.

**Impostare GA e DPT**

```javascript

var config= { setGroupAddress: "0/1/2", setDPT: "1.001" };
msg.setConfig = config;
return msg;
```

**Impostare GA e leggere il DPT dal file ETS**

```javascript

var config= { setGroupAddress: "0/1/2", setDPT: "auto" };
msg.setConfig = config;
return msg;
```

### Outputs

1. Uscita standard: `payload (string|number|object)` sul PIN 1.
2. Errori: `error (object)` sul PIN 2 con il dettaglio dell'errore.

### Dettagli messaggio in uscita

`msg.payload` contiene il valore del GA (valore dell'indirizzo di gruppo).
Esempio di msg completo:

```javascript

msg = {
  topic: "0/1/2",
  payload: false,
  previouspayload: true,
  payloadmeasureunit: "%",
  payloadsubtypevalue: "Start",
  devicename: "Lampada tavolo pranzo",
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

# MESSAGGIO DAL FLOW IN INGRESSO

## Controllare dispositivi KNX

Il nodo accetta msg dal flow da inviare al BUS KNX e invia msg al flow quando riceve telegrammi dal BUS.

Se hai impostato GA e DPT (manualmente o tramite autocompilazione da ETS), puoi anche sovrascrivere via msg alcuni parametri della finestra di configurazione.
Tutte le proprietà sotto sono opzionali, tranne `payload`.

- **msg.destination**: ad es. `0/0/1` (GA a 3 livelli da aggiornare)
- **msg.payload**: ad es. `true/false/21/"Hello"` (valore da inviare al BUS)
- **msg.event**:

`GroupValue_Write`: scrive sul BUS.

`GroupValue_Response`: invia una risposta sul BUS.

`Update_NoWrite`: non invia sul BUS, aggiorna solo il valore interno del nodo.

ATTENZIONE: con `msg.event = "Update_NoWrite"` tutti i nodi con lo stesso GA emetteranno un msg con `event: 'Update_NoWrite'` e `eventdesc` descrittivo.

Se vuoi emettere un "read”, usa `msg.readstatus = true`.

- **msg.readstatus = true**: emette un comando di lettura verso il BUS
- **msg.dpt**: per es. `1.001` (accetta anche `9`, `"9"`, `"DPT9.001"`)
- **msg.dpt = raw**: lascia i telegrammi in ingresso non decodificati; `msg.payload` sara' `null` e i byte saranno disponibili in `msg.knx.rawValue`. Per inviare RAW usa `msg.writeraw`
- **msg.writeraw** + **msg.bitlength**: invio RAW al BUS (vedi esempio sotto); se usi `writeraw`, il DPT impostato nel nodo viene ignorato
- **msg.resetRBE = true**: resetta i filtri RBE di input e output del nodo

## Cambiare la configurazione via msg

Puoi cambiare la configurazione del nodo inviando `msg.setConfig`.
[Vedi la pagina di esempio.](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample-setConfig)

---

# QUICK HOW TO

Altri esempi [qui](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**ACCENDERE UNA LAMPADA**

```javascript

msg.payload = true;
return msg;
```

**DIMMER ASSOLUTO DI UNA LAMPADA**

```javascript

msg.payload = 30;
return msg;
```

**INVIARE TESTO A UN DISPLAY**

```javascript

msg.payload = "Output Tem. 35°C";
return msg;
```

**LEGGERE LO STATO DI UNA LAVATRICE**

```javascript

// Invia una richiesta di lettura al BUS; seleziona l'opzione
// "React to response telegrams" per ricevere la risposta.
msg.readstatus = true;
return msg;
```

**INVIARE UN VALORE RAW AL BUS**
Inserisci un function node prima del nodo KNX-Ultimate e usa questo codice:

```javascript

// Esempio DPT 1: luce ON = Buffer<01> con bitlength = 1
msg.writeraw = Buffer.from('01', 'hex');
msg.bitlength = 1;
return msg;

// Esempio temperatura (DPT 9): 18.4 °C = Buffer<0730>
// msg.writeraw = Buffer.from('0730', 'hex');
// return msg;
```
