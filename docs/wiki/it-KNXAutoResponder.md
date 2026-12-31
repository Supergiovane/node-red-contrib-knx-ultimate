---
layout: wiki
title: "KNXAutoResponder"
lang: it
permalink: /wiki/it-KNXAutoResponder
translation_key: "KNXAutoResponder"
---

> Nella versione 8 usa **KNX Utility** e seleziona **AutoResponder**. Le impostazioni qui sotto descrivono questa funzione. Il vecchio nodo separato non è più incluso.
>
> [KNX Utility]({{ '/wiki/it-KNX-Utility' | relative_url }}) · [Aggiornare alla versione 8]({{ '/wiki/it-Migration-8' | relative_url }})

> 💾 Il momento in cui i valori memorizzati vengono scritti su disco dipende dal gateway KNX (scheda Avanzate, **Scrittura su disco**). Con **Disattiva scrittura** restano solo in memoria e vengono persi ad ogni riavvio di Node-RED. Vedi [Configurazione del gateway]({{ '/wiki/it-Gateway-configuration' | relative_url }}).


Questo nodo risponderà alle richieste di lettura del bus KNX.

Il nodo registra tutti i telegrammi trasmessi al bus KNX e memorizzano i valori in memoria.
Risponde quindi alle richieste di lettura inviando tale valore memorizzato al bus come richiesta.
Se l'indirizzo di gruppo da leggere non ha ancora valore, il nodo risponderà con un valore predefinito.
Il nodo risponderà solo agli indirizzi di gruppo specificati nel campo JSON **Rispondi a**.
Per impostazione predefinita, esiste un esempio pre-compilato nel testo JSON "Rispondi a", in cui puoi semplicemente cambiare/eliminare le cose. Assicurati **di non usarlo così com'è** !!!

**Configurazione**

| Proprietà | Descrizione |
|-|-|
|Gateway |Seleziona il gateway KNX da utilizzare |
|Rispondi a |Il nodo risponderà alle richieste di lettura provenienti dagli indirizzi di gruppo specificati in questo array JSON.Il formato è specificato di seguito.|

**Formato JSON**

Il JSON è **sempre** una serie di oggetti, contenente ciascuna direttiva. Ogni direttiva indica al nodo cosa fare.

| Proprietà | Descrizione |
|-|-|
|Nota | **Chiave `note` opzionale**, per promemoria. Non verrà utilizzato da nessuna parte. |
|ga |L'indirizzo di gruppo. Puoi anche usare i ".." Wildchars, per specificare una serie di indirizzi di gruppo. Il ".." può essere usato solo con il livello del terzo GA, es: **1/1/0..257**. Vedi i campioni sottostanti. |
|dpt |Il punto dati dell'indirizzo di gruppo, nel formato "1.001". È **opzionale** se il file CSV ETS è stato importato.|
|Predefinito |Il valore inviato al bus in risposta a una richiesta di lettura, quando il valore dell'indirizzo di gruppo non è stato ancora memorizzato dal nodo.|

**Cominciamo con una direttiva**

Il nodo AutoResponder risponderà alle richieste di lettura per l'indirizzo di gruppo 2/7/1. Se nessun valore è ancora in memoria, risponderà con _true_.
Il file CSV ETS deve essere stato importato, altrimenti è necessario aggiungere anche la chiave `"dpt":"1.001"`.

```json

[
    {
        "ga": "2/7/1",
        "default": true
    }
]
```

**Direttiva un po' più completa**

Il nodo AutoResponder risponderà alle richieste di lettura per l'indirizzo di gruppo a partire dal 3/1/1, al 3/1/22 incluso. Se nessun valore è ancora in memoria, risponderà con _false_.
C'è anche una chiave `note`, semplicemente come nota di promemoria. Non verrà utilizzato da nessuna parte.

```json

[
    {
        "note": "Virtual sensors coming from Hikvision AX-Pro",
        "ga": "3/1/1..22",
        "dpt": "1.001",
        "default": false
    }
]
```

**Direttive concatenanti**

Il nodo AutoResponder risponderà alle richieste di lettura per l'indirizzo di gruppo a partire dal 2/2/5, al 2/2/21 incluso. Se nessun valore è ancora in memoria, risponderà con un valore di 25.
Il nodo AutoResponder risponderà anche alle richieste di lettura per l'indirizzo di gruppo 2/4/22. Se nessun valore è ancora in memoria, risponderà con lo stato di stringa _sconosciuto!_.
Si prega di notare la **virgola** tra l'oggetto JSON di ciascuna direttiva.

```json

[
    {
        "note": "DALI garden virtual brightness %",
        "ga": "2/2/5..21"
        "default": 25
    },
    {
        "note": "Alarm armed status text",
        "ga": "2/4/22",
        "dpt": "16.001",
        "default": "Unknown status!"
    }
]
```
