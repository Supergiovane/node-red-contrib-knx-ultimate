---
layout: wiki
title: "SceneController-Configuration"
lang: it
permalink: /wiki/it-SceneController-Configuration
translation_key: "SceneController-Configuration"
---

> Nella versione 8 usa **KNX Utility** e seleziona **Scene Controller**. Le impostazioni qui sotto descrivono questa funzione. Il vecchio nodo separato non è più incluso.
>
> [KNX Utility]({{ '/wiki/it-KNX-Utility' | relative_url }}) · [Aggiornare alla versione 8]({{ '/wiki/it-Migration-8' | relative_url }})

> 💾 Il momento in cui i dati delle scene salvate vengono scritti su disco dipende dal gateway KNX (scheda Avanzate, **Scrittura su disco**). Con **Disattiva scrittura** restano solo in memoria e vengono persi ad ogni riavvio di Node-RED. Vedi [Configurazione del gateway]({{ '/wiki/it-Gateway-configuration' | relative_url }}).


# Scene Controller

Il nodo Scene Controller si comporta come un dispositivo KNX di controllo scene: consente di salvare e richiamare una scena.

## Impostazioni del nodo

| Proprietà | Descrizione |
|--|--|
| Gateway | Gateway KNX selezionato. |
| Scene Recall | **Datapoint ** e**Trigger Value** . Indirizzo di gruppo per il richiamo scena (es. `0/0/1`). Il nodo reagisce ai telegrammi ricevuti su questa GA richiamando la scena. Il Datapoint è il DPT della GA di richiamo scena. Il Trigger Value è il valore che deve essere ricevuto per attivare il richiamo. Ricorda: per richiamare/salvare una scena con un comando DIM, inserisci nel Trigger Value l'oggetto corretto di dimming (`{decr_incr:1,data:5}` per alzare, `{decr_incr:0,data:5}` per abbassare). |
| Scene Save | **Datapoint ** e**Trigger Value** . Indirizzo di gruppo per il salvataggio scena (es. `0/0/2`). Il nodo reagisce ai telegrammi ricevuti salvando i valori correnti di tutti i dispositivi della scena in memoria non volatile. Il Datapoint è il DPT della GA di salvataggio. Il Trigger Value è il valore che deve essere ricevuto per attivare il salvataggio. Ricorda: per richiamare/salvare una scena con DIM usa l'oggetto di dimming come sopra. |
| Node name | Nome nodo (puoi indicare ad es. "Recall: <dispositivo> / Save: <dispositivo>"). |
| Topic | Topic del nodo. |

## Configurazione scena

Aggiungi i dispositivi alla scena, come faresti con un vero controllore scene KNX. Ogni riga rappresenta un dispositivo.

La scena salva automaticamente i nuovi valori degli attuatori della lista non appena arrivano dal BUS.

| Proprietà | Descrizione |
|--|--|
| Pulsante ADD | Aggiunge una riga. |
| Campi riga | 1) Indirizzo di gruppo 2) Datapoint 3) Valore di default per questo dispositivo nella scena (può essere sovrascritto da Scene Save). Sotto, il nome del dispositivo.
 Per inserire una pausa, scrivi **wait ** nel primo campo e un numero nell'ultimo campo, che rappresenta la durata (millisecondi), ad es. `2000`.
 Il comando**wait** accetta anche secondi, minuti o ore: aggiungi `s` (es. `12s`), `m` (es. `5m`) o `h` (es. `1h`). |
| GA di stato | Nel primo campo puoi scrivere anche il GA di comando, una virgola e il GA di stato, ad es. **1/1/1, 1/4/1**. La scena viene richiamata inviando i valori al GA di comando. Quando la scena viene salvata, il nodo invia una richiesta di lettura a ogni GA di stato e salva i valori ricevuti nelle risposte (attende al massimo 2 secondi: se un dispositivo non risponde, viene salvato l'ultimo valore ricevuto dal BUS). Il nodo aggiorna il valore anche ogni volta che il GA di stato cambia sul BUS. Il GA di stato deve avere lo stesso datapoint della riga. Senza virgola, la riga funziona come prima. |
| Pulsante Remove | Rimuove una riga/dispositivo. |

## Messaggi in uscita

```javascript

msg = {
  topic: "Scene Controller", // topic del nodo
  recallscene: true|false, // true se è stata richiamata una scena
  savescene: true|false, // true se è stata salvata una scena
  savevalue: true|false, // true se è stato salvato manualmente il valore di una GA di un attuatore della scena
  disabled: true|false // true se il controller scena è stato disabilitato via msg.disabled = true
}
```

---

## Messaggi di ingresso (INPUT)

Il nodo reagisce principalmente ai telegrammi KNX per richiamare/salvare le scene, ma puoi anche pilotarlo via msg. È possibile disabilitare i comandi provenienti dal BUS KNX e usare solo quelli dal flow.

**Richiama una scena**

```javascript

msg.recallscene = true;
return msg;
```

**Salva una scena**

```javascript

msg.savescene = true;
return msg;
```

**Salva il valore corrente di una GA**

La scena salva già automaticamente i valori aggiornati degli attuatori. A volte però è utile salvare come "valore reale di scena” il valore attuale di una GA diversa da quella prevista in scena (es. usare una GA di stato al posto di una GA di comando).

Esempio: un attuatore tapparella ha GA di comando e GA di stato; il valore certo della posizione è nella GA di stato "altezza assoluta”. Con questa GA puoi aggiornare le GA di comando degli attuatori presenti in scena.

> 💡 Più semplice: scrivi il GA di stato nella riga della scena, dopo il GA di comando e una virgola (ad es. `1/1/1, 1/4/1`). Vedi **GA di stato** nella configurazione della scena. Non serve nessun flow.

```javascript

// Salva lo stato (ad es. 70%) di una tapparella appartenente alla scena
msg.savevalue = true;
msg.topic = "0/1/1"; // GA
msg.payload = 70; // valore da salvare
return msg;
```

**Disabilita il Scene Controller**

Disabilita i comandi dal BUS KNX (i msg dal flow restano accettati). Utile ad esempio di notte se non vuoi richiamare/salvare scene da pulsanti reali.

```javascript

msg.disabled = true; // false per riabilitare
return msg;
```

## Vedi anche

[Sample Scene Controller](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Sample-Scene-Node)
