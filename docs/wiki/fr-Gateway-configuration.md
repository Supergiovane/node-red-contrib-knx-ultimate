---
layout: wiki
title: "Gateway-configuration"
lang: fr
permalink: /wiki/fr-Gateway-configuration
translation_key: "Gateway-configuration"
---
# Configuration de la passerelle KNX

Ce nœud se connecte à votre passerelle KNX : une interface ou un routeur KNX/IP, ou un adaptateur série TP/FT1.2.

La fenêtre a quatre onglets : **Connexion**, **Adresses ETS**, **Nœuds et état** et **Avancé**. Une ligne sous le nom résume les choix principaux. Le bouton **?** à côté d'une option ouvre son explication.

## Onglet Connexion

**Passerelle**

|Propriété|Description|
|--|--|
| Nom | Nom du nœud. |
| Gateway | Saisissez l'adresse ou le nom d'hôte KNX/IP, ou un chemin série (par exemple `/dev/ttyUSB0`). La liste propose aussi les passerelles KNX/IP et les ports série FT1.2 trouvés : si vous choisissez un port série, le protocole passe à Serial FT1.2 avec ses réglages par défaut. |
| Protocole | _Tunnel UDP_ et _Tunnel TCP_ sont pour les interfaces KNX/IP, _Multicast_ pour les routeurs KNX/IP, _Serial FT1.2_ pour les interfaces TPUART/TP (choisi automatiquement avec un port série). Laissez **Auto** pour déduire le protocole de l'adresse. |
| Port | Le port. La valeur par défaut est 3671. |
| Mode Serial FT1.2 | Définit comment l’interface série FT1.2 est initialisée : **KBerry/BAOS** active la séquence spécifique pour les modules Weinzierl KBerry/BAOS (reset, mode Link Layer/BAOS, aucun filtre de GA), tandis que **Standard FT1.2** utilise un adaptateur FT1.2 générique sans étapes spécifiques à KBerry. La valeur par défaut est KBerry/BAOS. |
| Adresse physique | L'adresse KNX de cette passerelle sur le bus, par exemple 1.1.200. Elle ne doit pas être utilisée par un autre appareil. |
| Interface locale | L'interface réseau utilisée pour joindre la passerelle. Si cet ordinateur en a plusieurs, par exemple Ethernet et Wi-Fi, choisissez-la ici pour ne pas perdre de télégrammes UDP. |
| Connecter au démarrage | Avec **Non**, la passerelle reste déconnectée jusqu'à ce qu'un nœud Watchdog reçoive `msg.connectGateway = true`. Par défaut : Oui. |

**Sécurité**

|Propriété|Description|
|--|--|
| KNX Secure | Activez-le si la passerelle ou les adresses de groupe utilisent KNX Secure. Les clés se trouvent dans le fichier keyring exporté depuis ETS. |
| Identifiants | D'où viennent les données KNX Secure : du **fichier de clés ETS** (clés Data Secure et, s'ils y sont, identifiants du tunnel), des **identifiants manuels** (seulement KNX IP Tunnelling Secure) ou des deux (clés du fichier, utilisateur et mot de passe du tunnel saisis à la main). Les télégrammes KNX Data Secure ont toujours besoin du fichier de clés. |
| Fichier de clés / Mot de passe du keyring | Le fichier de clés exporté depuis ETS et le mot de passe choisi lors de l'exportation. |
| IA du tunnel | L'adresse individuelle du tunnel sécurisé à utiliser. Avec Auto, ou si le champ est vide, KNX Ultimate en trouve un libre. |
| ID utilisateur du tunnel | Facultatif. Identifiant de l'utilisateur du tunnel KNX Secure, défini dans ETS. Visible avec les identifiants manuels. |
| Mot de passe utilisateur du tunnel | Mot de passe de l'utilisateur du tunnel KNX Secure, défini dans ETS. Visible avec les identifiants manuels. |

> **L'essentiel sur KNX Secure** \
> • _KNX Data Secure_ protège les télégrammes des adresses de groupe et a **toujours** besoin d'un fichier de clés.\
> • _KNX IP Tunnelling Secure_ protège l'établissement de la connexion avec un mot de passe, qui vient du fichier de clés ou est saisi à la main.\
> • KNX/IP Secure ne concerne que les transports IP (Tunnel TCP / routage sécurisé). KNX Data Secure fonctionne sur IP et aussi sur TP via Serial FT1.2, avec un fichier de clés ETS.

## Onglet Adresses ETS

Importez les adresses de groupe de l'une des deux façons : le projet ETS, qui apporte aussi les appareils, ou la liste exportée en CSV ou ESF.

|Propriété|Description|
|--|--|
| Projet ETS (.knxproj) | **Importer .knxproj...** lit le projet ETS (à partir d'ETS 4) et remplit la liste d'adresses de groupe. Les listes d'adresses de groupe des nœuds affichent alors aussi, pour chaque adresse, les appareils liés avec la pièce, l'objet de communication et les drapeaux (**C** communication, **R** lecture, **W** écriture, **T** transmission, **U** mise à jour, **I** lecture à l'initialisation), et vous pouvez chercher avec n'importe lequel de ces textes. Le fichier est lu par le navigateur et n'est pas téléversé ; seuls les adresses de groupe et les détails des appareils sont enregistrés dans la passerelle. Si le projet est protégé par un mot de passe, l'éditeur le demande ; il n'est pas enregistré. Après une modification dans ETS, importez de nouveau le projet. |
| Liste CSV ou ESF | Collez le contenu du fichier CSV ou ESF exporté depuis ETS, ou écrivez son chemin, par exemple _/home/pi/mycsv.csv_. Après l'importation d'un projet, la liste qui en est tirée s'affiche ici. |
| Sans point de données | Que faire des adresses de groupe sans point de données dans le projet ou la liste ETS : arrêter l'importation, les ignorer, ou les importer avec un faux point de données 1.001. |

## Onglet Nœuds et état

|Propriété|Description|
|--|--|
| Mise à jour | Fréquence de mise à jour de l'état sous les nœuds. Avec un délai, seul le dernier état de chaque intervalle est affiché. |
| Date et heure | Choisissez comment l’horodatage est affiché dans le badge de statut (utile quand le locale du système ne peut pas être configuré). |
| Format | Codes : `YYYY` `YY` `MMM` `MM` `DD` `HH` `mm` `ss` `A` `a` `Z`. Écrivez le texte fixe entre crochets, par exemple `[à]`. |
| Langue | Langue du nom du mois, par exemple fr-FR ou en-GB. Si le champ est vide, celle du système est utilisée. |
| Aperçu | Montre l'aspect de l'état avec le format choisi. |
| Afficher les bulles d'état à côté des nœuds | Affiche une petite bulle colorée à côté de chaque nœud KNX Device dans l'éditeur. La bulle reflète le dernier état en direct reçu depuis le gateway et s'atténue lorsque les données deviennent obsolètes. Utile pendant la mise en service et le débogage. Valeur par défaut : désactivé. |

## Onglet Avancé

**Télégrammes**

|Propriété|Description|
|--|--|
| Pause entre les envois | Pause entre un télégramme et le suivant. KNX transporte au maximum 50 télégrammes par seconde : 25-50 ms conviennent. Augmentez-la à 200-500 ms si la passerelle est distante, sur une connexion lente. |
| Pause entre les lectures | Au démarrage et à chaque reconnexion, les demandes de lecture partent une à la fois avec cette pause, afin que les autres télégrammes n'attendent pas derrière elles. Augmentez-la si le bus est lent pendant la lecture des valeurs ; 0 les envoie toutes ensemble. |
| Ignorer les télégrammes répétés (flag R) | Ignore les télégrammes que le bus répète faute d'acquittement. |

**Acquittements (ACK)**

|Propriété|Description|
|--|--|
| Supprimer la demande d'ACK sur le bus | ACK du bus. Si coché, les télégrammes envoyés au bus KNX (Tunnel UDP, Multicast et Serial FT1.2) ne demandent plus d'acquittement aux appareils qui les reçoivent. Avec Tunnel UDP et « Attendre l'ACK du tunnelling » sur Automatique, le nœud cesse aussi d'attendre la confirmation de l'interface. Activez-le seulement si votre interface l'exige, par exemple certaines interfaces KNX/IP anciennes ou Weinzierl, eibPORT et Loxone. Par défaut : décoché. |
| Attendre l'ACK du tunnelling | ACK de l'interface. Avec Tunnel UDP, le nœud attend que l'interface KNX/IP confirme chaque télégramme : un télégramme non confirmé est envoyé une fois de plus, puis la connexion est fermée et rouverte. Automatique n'attend que si « Supprimer la demande d'ACK sur le bus » est décoché, comme dans les versions précédentes. Oui attend toujours, Non jamais. Les passerelles eibPORT et Loxone nécessitent « Supprimer la demande d'ACK sur le bus » coché avec Oui. |

**Écriture sur disque**

|Propriété|Description|
|--|--|
| Fréquence | Définit la fréquence à laquelle KNX Ultimate écrit ses fichiers sur le disque : valeurs des GA, scènes du Scene Controller, valeurs de l'AutoResponder, fichier du Logger et historique du Viewer. Utile pour réduire l'usure des cartes SD. Les fichiers ne sont écrits que si leur contenu a changé. **Priorité à la fraîcheur** (par défaut) enregistre les modifications toutes les 5 secondes. **Équilibré** les enregistre uniquement à la connexion ou à la déconnexion de la passerelle, ainsi qu'à l'arrêt de Node-RED ou au redéploiement de la passerelle. **Désactiver l'écriture** n'écrit jamais sur le disque : les données restent uniquement en mémoire et, à chaque redémarrage de Node-RED, toutes les valeurs actuelles des GA et les données enregistrées par les nœuds KNX Ultimate sont perdues. **Intervalle personnalisé** enregistre les modifications à l'intervalle choisi, de 5 secondes à 30 jours, ainsi qu'à l'arrêt de Node-RED ou au redéploiement de la passerelle. |
| Intervalle d'écriture | Visible avec **Intervalle personnalisé**. Valeur et unité (secondes, minutes, heures, jours) de l'intervalle d'écriture. |

> Lorsque l'écriture est désactivée, les nœuds KNX Ultimate qui utilisent des fichiers (Device avec lecture initiale depuis un fichier, Scene Controller, AutoResponder, Logger avec enregistrement dans un fichier, Viewer) affichent un rappel dans leur éditeur.

**Journal**

|Propriété|Description|
|--|--|
| Niveau | Niveau de journalisation, utile pour le débogage. La valeur par défaut est "Error". Le journal n'est pas concerné par la gestion de l'usure du disque. |

# Travailler avec le fichier ETS CSV ou ESF

Au lieu de créer un nœud KNX-ultime pour chaque adresse de groupe à contrôler, vous pouvez importer votre fichier d'adresses de groupe CSV ETS ou, à partir de V 1.1.35, un fichier ESF également (si, par exemple, vous n'avez qu'ETS à l'intérieur). Versions ETS prises en charge: ETS 4 et à partir. 

À partir de la version 1.4.18, vous pouvez également entrer simplement le chemin d'accès au fichier dans ce champ (par exemple: /home/pi/mycsv.csv). 

Grâce à cela, le nœud KNX-ultime où vous avez sélectionné **Mode universel (écoutez toutes les adresses de groupe)** , devient un nœud d'entrée / sortie universel, conscient de tous les points de données, des adresses de groupe et du nom de l'appareil (ex: lampe de salon). Envoyez simplement la charge utile au nœud KNX-ultime, et il le codera avec le bon point de données et l'enverra dans le bus. De même, lorsque le nœud KNX-ultime reçoit un télégramme du bus, il offre une charge utile décodée droite à l'aide du point de données spécifié dans le fichier ETS CSV ou ESF.

À partir de **version 1.1.11 ** , vous pouvez utiliser**Mode universel (écoutez toutes les adresses de groupe) ** Option sans avoir besoin d'un fichier ETS CSV ou ESF importé. Vous devez transmettre un message au nœud, contenant le type de point de données et une valeur. Dès que le nœud reçoit un télégramme de KNX Bus, il sortira une valeur brute et à côté, il essaiera de décoder la valeur sans connaître le type de point de données. 
**Remarque** : _ETS Adresse du groupe CSV Fichier exporté_ est la meilleure option, car il contient des points de données précis avec sous-type. _ETS ESF Exporté File_ est plus simple et il n'a pas le sous-type. 

Si vous pouvez utiliser les deux, veuillez préférer le fichier exporté de l'adresse du groupe CSV * ***, car l'ESF peut conduire à une fausse valeur de sortie. Veuillez vérifier manuellement et éventuellement ajuster les points de données chaque fois que vous importez le fichier** ESF**. 
 à partir de la version 1.4.1 Vous pouvez également importer des adresses de groupe également à l'exécution, via MSG, en utilisant le nœud de surveillance. 

> Vous pouvez travailler avec un mélange de nœuds KNX-ultime, certains avec le mode ** Universal (écoutez toutes les adresses de groupe)** Vérifié et d'autres non. Vous êtes absolument libre!

<a href = "https://youtu.be/egrbr_kwp9i"> <img src = 'https://raw.githubusercontent.com/supergiovane/node-red-contrib-knx-ultimate/masmg/yt.png'> </a>

- ** ETS CSV Group Adresses List Import ** _**Attention: il ne doit pas y avoir de caractères de tabulation au nom de l'adresse du groupe ** _**Si l'adresse du groupe n'a pas de point de données ** > Si une adresse de groupe n'a pas de point de données dans l'ETS, vous pouvez sélectionner pour arrêter et interrompre l'intégralité du processus d'importation, pour sauter l'adresse du groupe affectée ou pour ajouter l'adresse du groupe affectée avec un faux point de données et continuer l'importation. 
**Comment exporter les ETS -> CSV <- Liste des adresses de groupe** > Sur ETS, cliquez sur la liste des adresses de groupe, puis cliquez avec le bouton droit, puis sélectionnez «Exporter des adresses de groupe». Dans la fenêtre d'exportation, sélectionnez ces options: 

>
> ** Format de sortie** : CSV 

>
> ** Format CSV** : 1/1 nom / adresse 

>
> ** Exportation avec ligne d'en-tête** : vérifié 

>
> ** CSV Séparateur** : Tabulator. 

>
> Collez ensuite le contenu du fichier ici. 

>
> Notez que le fichier ETS CSV doit contenir les points de données pour chaque adresse de groupe. 

>
> Le nœud analyse votre fichier CSV ETS avant de l'utiliser et vous indiquera les résultats dans l'onglet de débogage de la page Node-Red. 

>
> Le résultat peut être de deux types: ** Erreur ** et**avertissement** 

>
> ** L'erreur** se produit lorsqu'un point de données n'est pas spécifié pour une adresse de groupe. Il s'agit d'une erreur critique et arrête le processus d'importation du fichier ETS CSV. 

>
> ** L'avertissement** se produit lorsque le sous-type d'un Datapoint n'est pas spécifié. Dans ce cas, l'analyseur de nœud y ajoutera un par défaut, mais vous avertit que vous montrez et corrigez le point de données, en ajoutant un sous-type. Un sous-type est le nombre restant à droite du "." dans un point de données (ex: 5.001). 

>
> Remarque: les champs doivent être entourés de ** "** par exemple: 

>> "ACTUATEURS LIGHTS" "0 / - / -" "" "" "" "" "" Car "
 ** Comment exporter les ETS -> ESF <- Liste des adresses de groupe**

> Sur la fenêtre ETS, sélectionnez votre projet, puis cliquez sur l'icône d'exportation (l'icône avec la flèche vers le haut) 

>
> Sélectionnez pour exporter le projet au format ESF (pas le .knxprod par défaut) 

>
> Copiez ensuite le contenu du fichier et collez-le dans le champ de la liste d'adresses de groupe de passerelle "ETS".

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
            <TD> Protection de référence circulaire. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target = "_ blanc"> voir cette page. </a> </ td>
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
            <TD> Node désactivé en raison d'une référence circulare. <a href = "https://supergiovane.github.io/node-red-contrib-knx-ultimate/wiki/Protections" target = "_ blanc"> voir cette page. </a> </ td>
        </tr>
    </ table>
