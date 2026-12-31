---
layout: wiki
title: "Gateway-configuration"
lang: it
permalink: /wiki/it-Gateway-configuration
translation_key: "Gateway-configuration"
---
# Configurazione del KNX Gateway

Questo nodo si collega al tuo gateway KNX: un'interfaccia o un router KNX/IP, oppure un adattatore seriale TP/FT1.2.

La finestra ha quattro schede: **Connessione**, **Indirizzi ETS**, **Nodi e stato** e **Avanzate**. Una riga sotto il nome riassume le scelte principali. Il pulsante **?** accanto a un'opzione ne apre la spiegazione.

## Scheda Connessione

**Gateway**

|Proprietà|Descrizione|
|--|--|
| Nome | Nome del nodo. |
| Gateway | Inserisci l'indirizzo IP/hostname del gateway KNX oppure il percorso seriale (es. `/dev/ttyUSB0`). Puoi anche scegliere un gateway rilevato dall'elenco: se selezioni una porta seriale FT1.2 il protocollo viene impostato su Serial FT1.2 e i parametri UART predefiniti vengono compilati automaticamente. |
| Protocollo | `Tunnel UDP` per interfacce KNX/IP, `Multicast UDP` per router KNX/IP, `Serial FT1.2` per interfacce TP/FT1.2 (selezionato automaticamente quando scegli una porta seriale). Lascia **Auto** per rilevare il protocollo più adatto. |
| Porta | Porta di connessione. Default: `3671`. Non utilizzata in modalità Serial FT1.2. |
| Modalità Serial FT1.2 | Definisce come inizializzare l'interfaccia Serial FT1.2: **KBerry/BAOS** abilita la sequenza specifica per moduli Weinzierl KBerry/BAOS (reset, modalità Link Layer/BAOS, nessun filtro GA), mentre **Standard FT1.2** usa un adattatore FT1.2 generico senza passi specifici per KBerry. Il default è KBerry/BAOS. |
| Indirizzo fisico | L'indirizzo KNX di questo gateway sul bus, per esempio 1.1.200. Non deve essere usato da un altro dispositivo. |
| Interfaccia locale | La scheda di rete usata per raggiungere il gateway. Se questo computer ne ha più di una, per esempio Ethernet e Wi-Fi, sceglila qui per non perdere telegrammi UDP. |
| Connetti all'avvio | Con **No**, il gateway resta scollegato finché un nodo Watchdog non riceve `msg.connectGateway = true`. Il valore predefinito è Sì. |

**Sicurezza**

|Proprietà|Descrizione|
|--|--|
| KNX Secure | Attivalo se il gateway o gli indirizzi di gruppo usano KNX Secure. Le chiavi sono nel file keyring esportato da ETS. |
| Credenziali | Scegli come fornire i dati KNX Secure: **File keyring ETS** (le chiavi Data Secure e, se presenti, le credenziali di tunnelling arrivano dal keyring), **Credenziali manuali** (solo KNX IP Tunnelling Secure con utente inserito a mano) oppure **File keyring + password tunnel manuale** (chiavi Data Secure dal keyring, utente/password del tunnel impostati manualmente). Ricorda: i telegrammi KNX Data Secure richiedono sempre un file keyring. |
| File Keyring / Password keyring | Il file keyring esportato da ETS e la password scelta durante l'esportazione. |
| IA del tunnel | L'indirizzo individuale del tunnel sicuro da usare. Con Auto, o con il campo vuoto, KNX Ultimate ne trova uno libero. |
| ID utente tunnel | Visibile quando sono attive credenziali manuali. ID opzionale dell'utente tunnel KNX Secure definito in ETS. |
| Password utente tunnel | Visibile quando sono attive credenziali manuali. Password dell'utente tunnel KNX Secure configurata in ETS. |

> **Nota su KNX Secure** \
> • _KNX Data Secure_ protegge i telegrammi sugli indirizzi di gruppo e richiede sempre un file keyring con le chiavi di gruppo.\
> • _KNX IP Tunnelling Secure_ protegge l'handshake della connessione tramite una password di commissioning, che può essere letta dal keyring oppure inserita manualmente in base alla modalità scelta.\
> • KNX/IP Secure (handshake del tunnel) si applica solo ai trasporti IP (Tunnel TCP / routing sicuro). KNX Data Secure protegge i telegrammi sugli indirizzi di gruppo e può essere usato sia su IP (tunnelling/routing) sia su TP via Serial FT1.2 quando è presente un file keyring ETS.

## Scheda Indirizzi ETS

Importa gli indirizzi di gruppo in uno di due modi: il progetto ETS, che porta anche i dispositivi, oppure la lista esportata in CSV o ESF.

|Proprietà|Descrizione|
|--|--|
| Progetto ETS (.knxproj) | **Importa .knxproj...** legge il progetto ETS (da ETS 4 in poi) e riempie la lista degli indirizzi di gruppo. Le liste degli indirizzi di gruppo nei nodi mostrano poi, per ogni indirizzo, anche i dispositivi collegati con stanza, oggetto di comunicazione e flag (**C** comunicazione, **R** lettura, **W** scrittura, **T** trasmissione, **U** aggiornamento, **I** lettura all'avvio), e puoi cercare con uno qualsiasi di questi testi. Il file viene letto dal browser e non viene caricato altrove; nel gateway si salvano solo gli indirizzi di gruppo e i dettagli dei dispositivi. Se il progetto è protetto da password, l'editor la chiede; la password non viene salvata. Dopo una modifica in ETS, importa di nuovo il progetto. |
| Lista CSV o ESF | Incolla il contenuto del file CSV o ESF esportato da ETS, oppure scrivi il suo percorso, per esempio _/home/pi/mycsv.csv_. Dopo l'importazione di un progetto, qui trovi la lista ricavata dal progetto. |
| Senza datapoint | Cosa fare con gli indirizzi di gruppo senza datapoint nel progetto o nella lista ETS: bloccare l'importazione, saltarli, o importarli con un finto datapoint 1.001. |

## Scheda Nodi e stato

|Proprietà|Descrizione|
|--|--|
| Aggiornamento | Ogni quanto si aggiorna lo stato sotto i nodi. Con un ritardo, si vede solo l'ultimo stato di ogni intervallo. |
| Data e ora | Scegli come visualizzare la data/ora nel badge di stato dei nodi (utile su sistemi in cui non è possibile configurare il locale, ad es. Home Assistant OS). |
| Formato | Sigle: `YYYY` `YY` `MMM` `MM` `DD` `HH` `mm` `ss` `A` `a` `Z`. Scrivi il testo fisso tra parentesi quadre, per esempio `[ore]`. |
| Lingua | Lingua del nome del mese, per esempio it-IT o en-GB. Se è vuota, vale quella del sistema. |
| Anteprima | Mostra come apparirà lo stato con il formato scelto. |
| Mostra le bubble di stato accanto ai nodi | Disegna una piccola bubble colorata accanto a ogni nodo KNX Device nell'editor. La bubble riflette l'ultimo stato live ricevuto dal gateway e si attenua quando il dato diventa stantio. Utile durante commissioning e debug. Default: disabilitato. |

## Scheda Avanzate

**Telegrammi**

|Proprietà|Descrizione|
|--|--|
| Pausa tra invii | Pausa tra un telegramma e il successivo. Il bus KNX trasporta al massimo 50 telegrammi al secondo: 25-50 ms vanno bene. Aumentala a 200-500 ms se il gateway è remoto, su una connessione lenta. |
| Pausa tra letture | All'avvio e a ogni riconnessione, le richieste di lettura partono una alla volta con questa pausa, così gli altri telegrammi non restano in attesa dietro di loro. Aumentala se il bus è lento durante la lettura dei valori; 0 le invia tutte insieme. |
| Ignora i telegrammi ripetuti (flag R) | Scarta i telegrammi che il bus ripete perché è mancata una conferma. |

**Conferme (ACK)**

|Proprietà|Descrizione|
|--|--|
| Sopprimi richiesta ACK sul bus | ACK del bus. Se attivo, i telegrammi inviati al bus KNX (Tunnel UDP, Multicast e Serial FT1.2) non chiedono più conferma ai dispositivi che li ricevono. Con Tunnel UDP e "Attendi ACK del tunnelling" su Automatico, il nodo smette anche di attendere la conferma dell'interfaccia. Attivalo solo se la tua interfaccia lo richiede, ad esempio alcune interfacce KNX/IP vecchie o Weinzierl, eibPORT e Loxone. Default: disattivato. |
| Attendi ACK del tunnelling | ACK dell'interfaccia. Con Tunnel UDP il nodo attende che l'interfaccia KNX/IP confermi ogni telegramma: un telegramma non confermato viene inviato ancora una volta, poi la connessione viene chiusa e riaperta. Automatico attende solo se "Sopprimi richiesta ACK sul bus" è disattivato, come nelle versioni precedenti. Sì attende sempre, No non attende mai. I gateway eibPORT e Loxone richiedono "Sopprimi richiesta ACK sul bus" attivo insieme a Sì. |

**Scrittura su disco**

|Proprietà|Descrizione|
|--|--|
| Frequenza | Stabilisce ogni quanto KNX Ultimate scrive su disco i propri file: valori dei GA, scene dello Scene Controller, valori dell'AutoResponder, file del Logger e storico del Viewer. Utile per ridurre l'usura delle schede SD. I file vengono scritti solo se il loro contenuto è cambiato. **Priorità freschezza** (default) salva le modifiche ogni 5 secondi. **Equilibrato** le salva solo alla connessione o disconnessione del gateway, e quando Node-RED si arresta o il gateway viene ridistribuito. **Disattiva scrittura** non scrive mai su disco: i dati restano solo in memoria e, ad ogni riavvio di Node-RED, vengono persi tutti i valori correnti dei GA e i dati salvati dai nodi KNX Ultimate. **Intervallo personalizzato** salva le modifiche all'intervallo scelto, da 5 secondi a 30 giorni, e quando Node-RED si arresta o il gateway viene ridistribuito. |
| Intervallo di scrittura | Visibile con **Intervallo personalizzato**. Valore e unità (secondi, minuti, ore, giorni) dell'intervallo di scrittura. |

> Quando la scrittura è disattivata, i nodi KNX Ultimate che usano i file (Device con lettura iniziale da file, Scene Controller, AutoResponder, Logger con salvataggio su file, Viewer) mostrano un promemoria nel loro editor.

**Log**

|Proprietà|Descrizione|
|--|--|
| Livello | Livello di log per il debug. Default: "Error". Il log non è interessato dalla gestione disk-wearing. |

# Lavorare con i file ETS CSV o ESF

Invece di creare un nodo per ogni GA da controllare, puoi importare il file ETS di indirizzi di gruppo in formato CSV (consigliato) o ESF (da v1.1.35, utile con ETS Inside). ETS supportata: v4+.

Da v1.4.18 puoi anche indicare direttamente il percorso al file nel campo (es.: `/home/pi/mycsv.csv`).

Con **Universal mode (listen to all Group Addresses)** il nodo diventa I/O universale, consapevole di Datapoint, GA e nomi dispositivi. Invia un `payload` al nodo e lui codifica col DPT corretto; viceversa, decodifica i telegrammi in arrivo usando il DPT dell'ETS.

Da v1.1.11 puoi usare la modalità universale anche senza file ETS: invia al nodo un messaggio con tipo DPT e valore. Alla ricezione da BUS, il nodo emette anche il RAW e prova a decodificare senza DPT.

Nota: il file CSV contiene DPT precisi con sottotipo; l'ESF è più semplice e non include il sottotipo. Se puoi, preferisci il CSV: l'ESF può generare valori errati; controlla e correggi eventuali DPT dopo l'import. Da v1.4.1 è possibile importare anche a runtime via msg (nodo WatchDog).

Video: <a href="https://youtu.be/egRbR_KwP9I"><img src='https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/yt.png'></a>

- **Import ETS CSV Group Addresses** ATTENZIONE: nel nome del GA non devono esserci caratteri di tabulazione. **If Group Address has no Datapoint** > Se in ETS un GA non ha DPT, puoi: interrompere l'import, saltare il GA, oppure aggiungere il GA con DPT fittizio e continuare. **Come esportare l'elenco GA in formato CSV da ETS**

> In ETS seleziona l'elenco GA, click destro → Esporta indirizzi di gruppo. Nella finestra di export imposta:

> Output Format: CSV

> CSV Format: 1/1 Name/Address

> Export with header line: spuntato

> CSV Separator: Tabulator

> Poi incolla qui il contenuto del file.

> Il file deve contenere i Datapoint per ogni GA. Il nodo analizza il file e mostra risultati nel DEBUG di Node-RED.

> Esiti possibili: **ERROR** (manca DPT → import interrotto) e **WARNING** (manca sottotipo → aggiunto default, ma va verificato). Il sottotipo è il numero dopo il punto, es. `5.001`.

> I campi devono essere racchiusi tra virgolette `"`.

**Come esportare l'elenco GA in formato ESF da ETS**

> In ETS seleziona il progetto, icona export (freccia in su), scegli formato ESF (non `.knxprod`). Copia e incolla nel campo "ETS group address list" del gateway.

    <table style="font-size:12px">
        <tr><th colspan="2" style="font-size:14px">Significato colori stato nodo</th></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greendot.png"></td><td>Reagisci a telegrammi di scrittura</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greenring.png"></td><td>Protezione da riferimenti circolari (<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target="_blank">vedi pagina</a>)</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluedot.png"></td><td>Reagisci a telegrammi di risposta</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluering.png"></td><td>Invio automatico del valore del nodo come risposta al BUS (<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device" target="_blank">Virtual Device</a>)</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greudot.png"></td><td>Reagisci a telegrammi di lettura</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/greyring.png"></td><td>Filtro RBE: nessun telegramma è stato inviato</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/reddot.png"></td><td>Errore o disconnesso</td></tr>
        <tr><td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/redring.png"></td><td>Nodo DISABILITATO per riferimento circolare (<a href="https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target="_blank">vedi pagina</a>)</td></tr>
    </table>
