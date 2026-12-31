---
layout: wiki
title: "Device"
lang: fr
permalink: /wiki/fr-Device
translation_key: "Device"
---
## Réglages du nœud KNX Device

 Ce nœud vous permet de contrôler une adresse de groupe KNX, c'est le nœud le plus utilisé.

[<i class="fa fa-code"> </i> Ici, vous trouverez quelques échantillons](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

**Configuration**

En haut se trouvent la passerelle, l'adresse de groupe, le datapoint et le nom. Les autres options sont dans quatre onglets : **Envoi**, **Réception**, **Général** et **Fonction KNX**. Le bouton **?** à côté d'une option ouvre son explication.

|Propriété|Description|
|--|--|
| Passerelle | La passerelle KNX à utiliser. |
| Adresse de groupe | **3 niveaux** : saisissez l'adresse ou son nom, ou choisissez-la dans la liste ETS. **Flow**, **Global** et **$Env** : saisissez le nom de la variable qui contient l'adresse ; elle est lue au démarrage. **Mode universel** : le nœud travaille avec toutes les adresses de groupe. Si les adresses ETS sont dans la passerelle, un clic sur le champ ouvre la liste : saisissez du texte pour la filtrer par adresse, nom ou appareil. Vous pouvez aussi laisser le champ vide et le définir avec `msg.setConfig`. |
| Datapoint | Le datapoint de l'adresse de groupe. **Détails** montre comment écrire ses valeurs. |
| Nom | Le nom affiché dans le flow. |

## Onglet Envoi

|Propriété|Description|
|--|--|
| Type de télégramme | Le télégramme envoyé quand un message arrive à l'entrée. Pour commander un appareil, il faut Écriture. |
| Filtre RBE | Report by change : le nœud n'envoie au bus qu'une valeur différente de la précédente. Désactivez-le pour envoyer aussi des valeurs identiques. S'il est actif, « rbe » est ajouté au nom du nœud. |
| Envoyer périodiquement la valeur mémorisée à KNX (écriture cyclique) | Renvoie la dernière valeur du nœud à chaque intervalle, même si elle n'a pas changé et que le filtre RBE est actif. |
| Intervalle (secondes) | Secondes entre un envoi périodique et le suivant. |

## Onglet Réception

|Propriété|Description|
|--|--|
| Lire l'état au démarrage | Lit la valeur au démarrage de Node-RED et à chaque reconnexion de la passerelle : sur le bus KNX, dans le fichier des dernières valeurs connues, ou dans le fichier puis sur le bus. |
| Filtre RBE | Comme ci-dessus, pour les messages que le nœud envoie au flow : seulement quand la valeur change. |
| Réagir aux télégrammes d'écriture | Envoie un message au flow à chaque télégramme d'écriture (_write_). Reste normalement activé. |
| Réagir aux télégrammes de réponse | Une réponse est ce qu'un appareil envoie après une demande de lecture, par exemple celle du démarrage. |
| Réagir aux télégrammes de lecture | Un autre appareil demande la valeur de cette adresse. Activez-le si c'est Node-RED qui doit répondre avec sa propre valeur. |
| Envoyer automatiquement la valeur du nœud en réponse au bus | Avec la réaction à la lecture activée : Node-RED répond à la demande avec la valeur du nœud. |
| Si la valeur est inconnue, envoyer | La réponse à envoyer tant que le nœud n'a pas encore de valeur, par exemple 0 pour false. |
| Multiplier | Multiplie ou divise le nombre reçu. |
| Décimales | Arrondit le nombre. |
| Négatifs | Remplace un nombre négatif par zéro, ou enlève son signe moins. |

> 💾 Le moment où les valeurs des GA utilisées par **Lire l'état du début** (lecture depuis le fichier) sont écrits sur le disque dépend de la passerelle KNX (onglet Avancé, **Écriture sur disque**). Avec **Désactiver l'écriture**, ils restent uniquement en mémoire et sont perdus à chaque redémarrage de Node-RED. Voir [Configuration de la passerelle]({{ '/wiki/fr-Gateway-configuration' | relative_url }}).

## Onglet Général

|Propriété|Description|
|--|--|
| Topic | Le topic du message de sortie. S'il est vide, c'est l'adresse de groupe. |
| Transmettre le msg d'entrée | Envoie aussi à la sortie le message reçu à l'entrée, tel quel ou dans `msg.inputmessage`. |

### Bouton manuel

|Propriété|Description|
|--|--|
| Afficher le bouton manuel dans l’éditeur | Affiche un bouton sur le nœud dans le flow, pour envoyer une commande à la main sans nœud Inject. En mode universel, le bouton n'est pas affiché. |
| Action du bouton | Définit l’opération effectuée au clic. **Envoyer KNX Read** envoie un télégramme de lecture standard. **Toggle boolean** est disponible pour les datapoints 1.x et alterne les valeurs _true_/_false_. **Écrire une valeur personnalisée** envoie la valeur saisie (elle doit être compatible avec le datapoint configuré). |
| État initial du basculement | (Datapoints booléens uniquement) Définit la valeur initiale utilisée par le mode bascule. L’état est automatiquement synchronisé avec les télégrammes reçus du BUS. |
| Valeur personnalisée | Payload utilisé par le mode « Écrire une valeur personnalisée ». Vous pouvez saisir n’importe quel littéral JSON, par exemple `42`, `true`, `"texte"` ou `{ "red": 255 }`. |

## Onglet Fonction KNX

Vous pouvez utiliser JavaScript pour modifier le comportement du msg d'entrée provenant du flux et du télégramme de sortie envoyé au bus KNX. \
L'éditeur de code intégré fournit des objets et des fonctions utiles pour récupérer la valeur de toutes les adresses de groupe, à la fois avec le fichier ETS importé et sans (spécifiant le point de données). \
Le script s'appelle à chaque fois que le nœud reçoit un msg du flux ou un télégramme du bus KNX. \
S'il est activé, l'indication "f (x)" sera ajoutée au nom du nœud.

|Propriété|Description|
|--|--|
| Rechercher GA | Seulement avec les adresses ETS dans la passerelle. Cherchez l'adresse de groupe et appuyez sur **Insérer dans le code** : elle est ajoutée au code, prête pour `getGAValue`, par exemple `getGAValue('0/0/1 table nord lamp')`. |
| Sélectionnez un extrait à insérer | Des exemples prêts à insérer dans le code. |

### Liste d'objets et de fonctions communes que vous pouvez utiliser dans le code

| Objet ou fonction | Description |
|-|-|
| msg (objet) | L'objet MSG actuel reçu par le nœud. |
| getGAValue(String GA, String DPT facultatif, bool readIfMissing facultatif) | Obtenez la valeur de la GA spécifiée, par exemple **'1/0/1'** ou **'1/0/1 Light'** (le texte après un espace est ignoré). Avec le fichier ETS importé, vous pouvez également copier et coller le nom GA et GA directement dans le champ **Recherche GA**. **DPT** est facultatif avec ETS; sinon vous devez le spécifier (par exemple `'1.001'`). Par défaut, si la valeur n'est pas en cache, la fonction envoie un `GroupValue_Read` et attend la réponse. Passez `false` comme troisième paramètre, ou comme deuxième si aucun DPT n'est nécessaire, pour utiliser le mode cache uniquement et retourner `undefined` si la valeur n'est pas disponible localement. `getGAValue` est asynchrone: utilisez donc `await getGAValue(...)` quand vous avez besoin de la vraie valeur. Même en mode cache uniquement, gardez `await` : sans `await`, vous obtenez une Promise et non la valeur de la GA. |
| setGavalue (String ga, n'importe quelle valeur, chaîne facultative dpt) | Définissez la valeur de GA spécifiée, par exemple **'1/0/1'** ou **'1/0/1 Light'** (le texte après un espace est ignoré). Avec le fichier ETS importé, vous pouvez également copier et coller le nom GA et GA directement depuis le champ **Recherche GA**. La valeur est obligatoire; **dpt** est facultatif avec ETS. |
| self (toute valeur) | Définissez la valeur du nœud Currend et envoie également la valeur au bus KNX. Par exemple, _self (false) _. ATTENTION UTILISATION ** Self** Fonction dans le code Pin_ de sortie du bus KNX _From pour le nœud, car le code sera exécuté à chaque fois qu'un télégramme KNX est reçu, vous avez donc Coud ayant des boucles de récurrence. |
| basculer (rien) | Basculez la valeur du nœud Currend et envoie également la valeur au bus KNX. Par exemple, _toggle () _. ATTENTION en utilisant ** Toggle** Fonction dans le code Pin_ de sortie du bus KNX _From à la sortie du nœud, car le code sera exécuté à chaque fois qu'un télégramme KNX est reçu, de sorte que vous avez des boucles de récurrence. |
| Node (objet) | L'objet nœud. |
| Red (objet Node-Red) | L'objet rouge du nœud-rouge. |
| return (msg) | `Retour MSG obligatoire;`, si vous souhaitez émettre le message. Sinon, l'utilisation de `retour; 'n'émettra aucun message. |

### du bus KNX à la broche de sortie du nœud

Dans cet échantillon, nous enverrons le msg d'entrée au bus KNX uniquement si un autre GA a une valeur opposée. \
Nous allons allumer la lumière uniquement si son statut GA est éteint, et vice versa.

```javascript

const statusGA = await getGAValue('0/0/09','1.001');
if (msg.payload !== statusGA){ // "!==" means "not equal"
    return msg;
}else{
    // Both values are identical, so i don't send the msg.
    return;
}
```

Ici, si quelqu'un allume la lumière, nous allumons une autre lumière 0/1/8 et après 2 secondes, nous éteignons la lampe connectée au nœud.

```javascript

if (msg.payload){ 
    setGAValue('0/1/8',true)
    setTimeout(function() {
        self(off);
    }, 2000);
}
return msg;
```

### De KNX Bus à la broche ouput de Node

Dans cet échantillon, nous émettons l'objet MSG à l'écoulement, en ajoutant la valeur d'un autre GA à la sortie msg. \
Le msg ouput au flux aura également la température externe dans la propriété «msg.externaltemperature»

```javascript

// The current msg contains the internal temperature in the "msg.payload" property, but we want to emit the external temperature as well.
msg.externalTemperature = await getGAValue('0/0/10'); // En l'absence du fichier ETS: await getGAValue('0/0/10','9.001')
return msg;
```

Dans cet autre échantillon, nous n'émettons pas de msg au flux, au cas où msg.payload et une autre valeur GA sont tous deux faux.

```javascript

const otherGA = await getGAValue('0/0/11','1.001');
if (msg.payload === false && otherGA === false){
    // Both false, don't emit the msg to the flow.
    return;
}else{
    // Ok, emit it.
    return msg;
}
```

## Exemple de payload

Le bouton **Détails** à côté du datapoint montre ce qu'il faut écrire dans un nœud function pour commander ce nœud.

### entrées

- **destination (string)**: l'adresse du groupe de destination, par exemple `1/1/0` (seul le niveau 3 est autorisé)
- **payload (any)**: la charge utile à envoyer (par exemple `true` / `false` / number / string / object)
- **event (string)**: `GroupValue_Write` / `GroupValue_Response` / `Update_NoWrite` (`Update_NoWrite` met à jour la valeur interne et n'envoie rien au BUS)
- **readstatus (boolean)**: demande de lecture au bus (utiliser toujours `true`: `msg.readstatus = true`)
- **dpt (string)**: par exemple `1.001` (datapoint)
- **dpt = raw**: conserve les telegrammes entrants sans decodage ; `msg.payload` sera `null` et les octets seront disponibles dans `msg.knx.rawValue`. Pour envoyer du RAW, utilisez `msg.writeraw`
- **writeraw (buffer)** + **bitlength (int)**: envoi RAW au BUS (voir exemple) ; `bitlenght` reste accepte pour compatibilite
- **resetRBE (boolean)**: réinitialise les filtres RBE (`msg.resetRBE = true`)
- **setConfig (json)**: modifier GA et DPT par message (voir détails)

### Détails

`msg.setConfig`: Il est possible de modifier par programme la configuration du nœud KNX-ultime, en envoyant l'objet msg.setConfig au nœud.
La nouvelle configuration sera conservée jusqu'au prochain msg.setconfig ou jusqu'à redémarrage / redéployer.
Toutes les propriétés (_setGroupAddress_ et _setDpt_) ** sont obligatoires** .. \
Utilisez-le comme ça, dans un nœud Functon: ** Définissez GA et DPT** 

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to **auto** , the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "1.001"
};
msg.setConfig = config;
return msg;
```

** Définissez GA et lisez le point de données à partir du fichier ETS** 

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to "auto", the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "auto"
};
msg.setConfig = config;
return msg;
```

### sorties

1. Sortie standard: `payload` (string|number|object) sur le Pin 1
2. Erreurs: `error` (object) sur le Pin 2 (message d'erreur détaillé)

### Détails

`msg.payload` est utilisé comme charge utile de l'adresse du groupe (la valeur d'adresse du groupe).
Il s'agit plutôt d'un exemple de l'objet MSG complet.

```javascript

msg = {
    topic: "0/1/2" // (Contains the node's topic, for example "MyTopic". If the node's topic is not set, contains the Group Address, for example "0/1/2")
    payload: false 
    previouspayload: true // Previous node payload value.
    payloadmeasureunit: "%" // Payload's measure unit.
    payloadsubtypevalue: "Start" // Subtype's decoded value, for exampe, On/Off, Ramp/NoRamp, Start/Stop, Alarm/NoAlarm
    devicename: "Dinning table lamp" // If the node is in universal mode, it contains the full path (main, middle,name) of the group address name, otherwise, the node name.
    gainfo: { // Contains the details about the group address name and number. This object is only present if the node is set in universal mode and with the ETS file been imported. If something wrong, it contains the string "unknown".
        maingroupname:"Light actuators"
        middlegroupname:"First flow lights"
        ganame:"Table Light"
        maingroupnumber:"1"
        middlegroupnumber:"1"
        ganumber:"0"
    },
    echoed:true, // True if the msg is coming from the input PIN, otherwise false if the msg is coming form the KNX BUS.
    knx: { // This is a representation of the KNX BUS telegram, coming from BUS
        event: "GroupValue_Write" // (or "GroupValue_Response", or "GroupValue_Read")
        dpt: "1.001"
        dptdesc: "Humidity" // Payload's measure unit description
        source: "15.15.22"
        destination: "0/1/2" // Contains the Group Address
        rawValue: buffer[1]raw // (or null, if "GroupValue_Read")
            0: 0x0 // (This is the RAW undecoded value)
    }
}
```

 ** Exemple de charge utile** | Propriété | Description |

|-|-|
| Échantillon | Cela lui donnera un indice sur ce qu'il faut écrire dans un nœud de fonction externe, si vous souhaitez contrôler le nœud via un nœud de fonction Node-Red. |

### entrées

- **destination (string)**: l'adresse du groupe de destination, par exemple `1/1/0` (seul le niveau 3 est autorisé)
- **payload (any)**: la charge utile à envoyer (par exemple `true` / `false` / object)
- **event (string)**: `GroupValue_Write` / `GroupValue_Response` / `Update_NoWrite`
- **readstatus (boolean)**: demande de lecture au bus (`msg.readstatus = true`)
- **dpt (string)**: par exemple `1.001`
- **dpt = raw**: conserve les telegrammes entrants sans decodage ; `msg.payload` sera `null` et les octets seront disponibles dans `msg.knx.rawValue`. Pour envoyer du RAW, utilisez `msg.writeraw`
- **writeraw (buffer)** + **bitlength (int)**: envoi RAW au BUS (voir exemple) ; `bitlenght` reste accepte pour compatibilite
- **resetRBE (boolean)**: réinitialise les filtres RBE (`msg.resetRBE = true`)
- **setConfig (json)**: modifier GA et DPT (voir détails)

### Détails

`msg.setConfig`: Il est possible de modifier par programme la configuration du nœud KNX-ultime, en envoyant l'objet msg.setConfig au nœud.
La nouvelle configuration sera conservée jusqu'au prochain msg.setconfig ou jusqu'à redémarrage / redéployer.
Toutes les propriétés (_setGroupAddress_ et _setDpt_) **sont obligatoires**.\
Utilisez-le comme ça, dans un nœud Functon: ** Définissez GA et DPT** 

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to **auto** , the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "1.001"
};
msg.setConfig = config;
return msg;
```

** Définissez GA et lisez le point de données à partir du fichier ETS** 

```javascript

// Change the node properties as follows:
// setGroupAddress: set the new group address.
// setDPT: set the new Datapoint, as you can see in the dropdown list (the numeric part, for example "1.001", "237.600", etc...). If set to "auto", the datapoint will be read from the ETS file (if present).
var config= {
    setGroupAddress: "0/1/2",
    setDPT: "auto"
};
msg.setConfig = config;
return msg;
```

### sorties

1. Sortie standard
   : `payload` (string|number|object) sur le Pin 1

2. Erreurs
   : `error` (object) sur le Pin 2 (message d'erreur détaillé)

### Détails

`msg.payload` est utilisé comme charge utile de l'adresse du groupe (la valeur d'adresse du groupe).
Il s'agit plutôt d'un exemple de l'objet MSG complet.

```javascript

msg = {
    topic: "0/1/2" // (Contains the node's topic, for example "MyTopic". If the node's topic is not set, contains the Group Address, for example "0/1/2")
    payload: false 
    previouspayload: true // Previous node payload value.
    payloadmeasureunit: "%" // Payload's measure unit.
    payloadsubtypevalue: "Start" // Subtype's decoded value, for exampe, On/Off, Ramp/NoRamp, Start/Stop, Alarm/NoAlarm
    devicename: "Dinning table lamp" // If the node is in universal mode, it contains the full path (main, middle,name) of the group address name, otherwise, the node name.
    gainfo: { // Contains the details about the group address name and number. This object is only present if the node is set in universal mode and with the ETS file been imported. If something wrong, it contains the string "unknown".
        maingroupname:"Light actuators"
        middlegroupname:"First flow lights"
        ganame:"Table Light"
        maingroupnumber:"1"
        middlegroupnumber:"1"
        ganumber:"0"
    }
    knx: { // This is a representation of the KNX BUS telegram, coming from BUS
        event: "GroupValue_Write" // (or "GroupValue_Response", or "GroupValue_Read")
        dpt: "1.001"
        dptdesc: "Humidity" // Payload's measure unit description
        source: "15.15.22"
        destination: "0/1/2" // Contains the Group Address
        rawValue: buffer[1]raw // (or null, if "GroupValue_Read")
            0: 0x0 // (This is the RAW undecoded value)
    }
}
```

## Sortie du message de l'ensemble de nœuds comme "Mode universel (écoutez toutes les adresses de groupe)"

Ici, vous avez 2 options: Importer le fichier CVS ETS ou non. 

L'importation de votre fichier ETS est la méthode <b> Aboslute suggérée </b>. Si vous importez votre fichier ETS, le nœud fera automatiquement le décodage de points de données et vous donnera également le nom de l'appareil. 

Si vous n'importez pas l'ETS, le nœud sortira le télégramme brut et il essaie également de le décoder. 

```javascript

msg = {
    topic: "0/1/2" // (Contains the Group Address of the incoming telegram)
    payload: false // (Automatically decoded telegram. If you've <b>not imported the ETS file</b>, the node will try to decode the telegram <b>but you can obtain an erroneus value</b>)
    payloadmeasureunit: "%" // (payload's measure unit)
    payloadsubtypevalue: "Start" // (Subtype's decoded value, for exampe, On/Off, Ramp/NoRamp, Start/Stop, Alarm/NoAlarm.)
    devicename: "(First Floor->Dinning Room) Dinning table lamp" // (the node will output the complete path of your house, including the device name, or the node's name in case you've <b>not imported the ETS file</b> )) 
    knx: 
        event: "GroupValue_Write" // (or "GroupValue_Response", or "GroupValue_Read")
        dpt: "1.001" // (If you've <b>not imported the ETS file</b>, this represents the datapoint used to try to decode the telegram)
        dptdesc: "Humidity" // (payload's measure unit description)
        source: "15.15.22"
        destination: "0/1/2" // (Contains the Group Address of the incoming telegram, same as topic)
        rawValue: buffer[1]raw // (or null, if "GroupValue_Read")
            0: 0x0 // (This is the RAW undecoded value)
    }}
 
```

## Message de sortie dans l'appareil virtuel

Ici, vous trouverez un échantillon de [Virtual Device](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device)

```javascript

{
   topic: '5/0/1',
   payload: true,
   devicename: 'Light Status',
   event: 'Update_NoWrite',
   eventdesc: "The value has been updated from another node and hasn't been received from KNX BUS",
   previouspayload: true
 }
 
```

---

# Message de flux d'entrée

## Contrôle des appareils KNX

Le nœud accepte le MSG de l'écoulement à envoyer au bus KNX et envoie MSG au flux dès que le message KNX arrive du bus. 

En supposant que vous avez fourni une adresse de groupe et un point de données au nœud, soit manuellement ou avec des champs de population automatique en sélectionnant votre appareil dans la liste de l'appareil après avoir importé le fichier ETS. 

Vous pouvez également remplacer un ou plusieurs paramètres définis dans la fenêtre de configuration KNX-ultimate. 

Toutes les propriétés ci-dessous sont facultatives, à l'exception de la charge utile. 
 ** msg.Destination** 

Par exemple, "0/0/1". Définissez l'adresse de groupe à 3 niveaux que vous voulez mettre à jour. ** msg.payload** 

Par exemple, true / false / 21 / "Bonjour". Définissez la charge utile que vous souhaitez envoyer au bus KNX. ** msg.event** 

"GroupValue \ _Write": écrit le télégramme au bus KNX. 

"GroupValue \ _Response": envoie un télégramme de réponse au bus KNX. 

"Update \ _Nowrite": envoie des rien au bus KNX, met à jour la valeur interne du nœud KNX-ultime. Ceci est utile si vous ne voulez stocker la valeur que dans le nœud et le lire plus tard avec une demande de lecture. 

ATTENTION: Dans le cas de _msg.event = "Update \ _Nowrite" _ Tous les nœuds avec la même adresse de groupe émettra à l'écoulement un msg comme ceci:

```javascript

{
  topic: '5/0/1',
  payload: true,
  devicename: 'Light Status',
  event: 'Update_NoWrite',
  eventdesc: "The value has been updated from another node and hasn't been received from KNX BUS",
  previouspayload: true
}

```

Si vous souhaitez émettre une commande "lire", veuillez utiliser "ReadStatus" à la place (voir ci-dessous). 
 ** msg.readstatus = true** 

Émettez une commande "lire" au bus. ** msg.dpt** 

Par exemple "1.001". Définit le <b> datapoint </b>. (Vous pouvez l'écrire dans ces formats: 9, "9", "9.001" ou "DPT9.001") ** msg.writeraw ** 
**msg.bitlength** 

Écrit des données brutes au bus KNX. Veuillez voir ci-dessous un exemple. 
 ** MSG.RESETRBE** 
 PASS MSG.RESETRBE = VRAI À un nœud de périphérique, pour réinitialiser à la fois l'entrée et la sortie du filtre RBE sur ce nœud particulier. 

## modifier par programme la configuration du nœud via MSG

Il est possible de modifier par programme la configuration du nœud KNX-ultimate, en envoyant un objet msg.setConfig au nœud. 

[Veuillez consulter ici l'exemple de page.](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample-setConfig)

# Quick comment faire

Vous pouvez plus d'échantillons [ici](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome) ** Allumez une lampe** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Absolute dim a lampe** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = 30; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Envoyer du texte à un affichage** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.payload = "Output Tem. 35°C"; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Lisez l'état de la machine à laver** 

```javascript

// Example of a function that sends a read status message to the KNX-Ultimate
// Issues a read request to the KNX bus. You'll expect a 'response' from the bus. You need to select the **React to response telegrams** option.
// The node will react to the KNX Response telegram coming from the BUS.
msg.readstatus = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**Envoyez la valeur brute au bus** 

Pour envoyer une valeur RAW au bus KNX, utilisez les proprietes _ **writeraw** _ et _**bitlength** _ de l'entree msg. 

Dans ce cas, le _datapoint_ que vous définissez dans la fenêtre de propriété sera ignoré. 

Grapez un nœud de fonction devant KNX-ultime et collez son code:

```javascript

// If you encode the values by yourself, you can write raw buffers with writeraw.
// The bitlength is necessary for datapoint types where the bitlength does not equal the buffer bytelength * 8. This is the case for dpt 1 (bitlength 1), 2 (bitlength 2) and 3 (bitlength 4).
// Write raw buffer to a groupaddress with dpt 1 (e.g light on = value true = Buffer<01>) with a bitlength of 1
msg.writeraw = Buffer.from('01', 'hex'); // Put '00' instead of '01' to switch off the light.
msg.bitlength = 1;
return msg;

// Temperature sample (uncomment below and comment above)
// Write raw buffer to a groupaddress with dpt 9 (e.g temperature 18.4 °C = Buffer<0730>) without bitlength
// msg.writeraw = Buffer.from('0730', 'hex');
// msg.bitlength = 1;
// return msg;

```

**Mettez à jour la valeur du nœud sans l'envoyer au bus** 

```javascript

msg.event = "Update_NoWrite";
msg.payload = true;
return msg;

```

## Contrôle des périphériques KNX avec le nœud réglé sur "Mode universel (écoutez toutes les adresses de groupe)"

Ici, vous avez 2 options: Importer le fichier CVS ETS ou non. 

L'importation de votre fichier ETS est la méthode <b> Aboslute suggérée </b>. Si vous importez votre fichier ETS, il vous suffit de définir la charge utile pour être transmise. Le nœud fera automatiquement le codage de DataPoint. 

Si vous n'importez pas l'ETS CSV, vous devez également passer le type de point de données au nœud. 
**Éteignez une lampe <u>avec le fichier</u> ETS importé** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.event = "GroupValue_Write";
msg.destination = "0/0/1"; // Set the destination 
msg.payload = false; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

**Éteignez une lampe <u>sans</u> ETS importé** 

```javascript

// Example of a function that sends a message to the KNX-Ultimate
msg.event = "GroupValue_Write";
msg.destination = "0/0/1"; // Set the destination 
msg.dpt = "1.001"; 
msg.payload = false; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

** Lisez l'état de tous les périphériques KNX <u> avec </u> ets Fichier importé** 

Vous ne pouvez pas émettre une demande de lecture à tous les groupes si vous n'importez pas votre fichier ETS, car le nœud ne peut pas savoir sur les appareils pour envoyer la demande de lecture.

```javascript

// Example of a function that sends a read status message to the KNX-Ultimate
// Issues a read request to the KNX bus. You'll expect a 'response' from the bus. You need to select the **React to response telegrams** option.
// The node will react to the KNX Response telegram coming from the BUS.
msg.readstatus = true; // issues a write or response (based on the options <b>Telegram type</b> above) to the KNX bus
return msg;

```

## Voir aussi

- [Configuration de la passerelle](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Gateway-configuration)
- [Protection des références circulaires et protection contre les inondations](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections)
- _Sample_
  - [Échantillons](https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-SamplesHome)

    <Table Style = "Font-Size: 12px">
        <tr>
        <th Colspan = "2" style = "Font-Size: 14px"> Couleurs d'état du nœud Explication </th>
        </tr>
        <tr>
        <td> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greendot.png"> </ img> </ td>
        <TD> réagir aux télégrammes d'écriture </td>
        </tr>
        <tr>
            <td> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greenring.png"> </ img> </ td>
            <TD> Protection de référence circulaire. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" Target = "_ Blank"> Voir cette page. </a> </ td>
        </tr>
        <tr>
<td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/bluedot.png" alt="Blue status dot" /></td>
        <TD> réagir aux télégrammes de réponse. </td>
        </tr>
        <tr>
            <td> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/bluering.png"> </img> </td>
            <TD> Auto Envoi de la valeur du nœud comme réponse au bus. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/-Sample---Virtual-Device" cible = "_ Blank"> Voir le périphérique virtuel. </a> </ td>
        </tr>
        <tr>
            <td> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greudot.png"> </ img> </ td>
            <TD> réagir aux télégrammes de lecture. </td>
        </tr>
        <tr>
            <td> <img src = "https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/master/img/greyring.png"> </ img> </ td>
            <TD> Filtre RBE: aucun télégramme n'a été envoyé. </td>
        </tr>
        <tr>
            <td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/reddot.png" alt="Red status dot" /></td>
            <td> Erreur ou déconnecté. </td>
        </tr>
        <tr>
            <td><img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-knx-ultimate/master/img/redring.png" alt="Red status ring" /></td>
            <TD> Node désactivé en raison d'une référence circulare. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" Target = "_ Blank"> Voir cette page. </a> </ td>
        </tr>
    </ table>
