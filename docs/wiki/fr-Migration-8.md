---
layout: wiki
title: "Passer à la version 8"
lang: fr
permalink: /wiki/fr-Migration-8
translation_key: "Migration-8"
---

# Passer à la version 8

[![Voir la vidéo : passer KNX Ultimate à la version 8](/node-red-contrib-knx-ultimate/assets/migration-8/video-en.jpg)](https://youtu.be/2oX9L9FF5Xc)

**▶ [Regardez la vidéo sur YouTube (en anglais) : passer à la version 8 en quelques minutes](https://youtu.be/2oX9L9FF5Xc)**

Ces étapes s’appliquent à toute version précédente de KNX Ultimate, même très ancienne. Installez directement la version 8 : aucune version intermédiaire n’est à installer.

La version 8 ne contient plus les anciens nœuds HUE, Matter et IA, ni les nœuds Utility séparés (Staircase, Logger, WatchDog et les autres). Une migration guidée les convertit pour vous : les nœuds Utility deviennent **KNX Utility**, les nœuds HUE et Matter passent dans les packages séparés `node-red-contrib-hue-ultimate` et `node-red-contrib-matter-ultimate`.

## Avant de commencer

- Sauvegardez tout le répertoire utilisateur de Node-RED : flows, identifiants, réglages et `knxultimatestorage`. Un simple export JSON des flows ne sauvegarde pas les appairages Matter.
- La version 8 nécessite Node.js 20.18.1 ou plus récent et Node-RED 3.1.1 ou plus récent.
- Remplacez ou supprimez les nœuds `knxUltimateAI` et `knxUltimateAIHomeAssistant`. Les nœuds IA ne peuvent pas être convertis automatiquement : leur successeur est le package séparé [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme). Tant qu’ils sont présents, la migration s’arrête avant de modifier quoi que ce soit.

## Comment mettre à niveau

Les captures d’écran suivent une installation Node-RED mise à niveau de la version 6.3.32 à la 8.4.5. Avant la mise à niveau, le flow contient un nœud KNX Device, d’anciens nœuds Utility (Staircase, WatchDog, Logger) et un ancien nœud HUE :

![Flow créé avec KNX Ultimate 6 : nœuds KNX Device, Staircase, lampe Hue, WatchDog et Logger](/node-red-contrib-knx-ultimate/assets/migration-8/01-v6-flow.png)

1. Installez KNX Ultimate 8 depuis le Palette Manager ou avec npm, puis redémarrez Node-RED.

   ![Palette Manager avec node-red-contrib-knx-ultimate 6.3.32 et le bouton de mise à jour vers la 8.4.5](/node-red-contrib-knx-ultimate/assets/migration-8/02-palette-update.png)

   ![Node-RED demande de confirmer la mise à jour de version majeure](/node-red-contrib-knx-ultimate/assets/migration-8/03-update-confirm.png)

   ![Le Palette Manager confirme la mise à jour vers la 8.4.5 et demande de redémarrer Node-RED](/node-red-contrib-knx-ultimate/assets/migration-8/04-updated-restart.png)

2. Ouvrez l’éditeur Node-RED. Un message de migration apparaît lorsque d’anciens nœuds sont trouvés, y compris ceux affichés comme inconnus.

   ![Après le redémarrage, l’éditeur affiche KNX Ultimate 8 migration required ; les anciens nœuds apparaissent comme inconnus](/node-red-contrib-knx-ultimate/assets/migration-8/05-migration-required.png)

3. Lancez la migration guidée. Elle télécharge une sauvegarde des flows, installe HUE Ultimate et/ou Matter Ultimate si nécessaire, convertit les nœuds, effectue un Deploy complet et vérifie le résultat enregistré.

   ![Fenêtre de confirmation avec le bouton Back up and complete migration](/node-red-contrib-knx-ultimate/assets/migration-8/06-confirm-migration.png)

   ![KNX Ultimate 8 migration completed, avec le bouton Reload editor](/node-red-contrib-knx-ultimate/assets/migration-8/07-migration-completed.png)

4. Rechargez l’éditeur lorsque c’est demandé.

   Après le rechargement, le flow utilise les nouveaux nœuds et conserve noms et liaisons :

   ![Le même flow après la migration : nœuds KNX Utility et un nœud HUE Ultimate, avec les noms et liaisons d’origine](/node-red-contrib-knx-ultimate/assets/migration-8/08-converted-flow.png)

Tant que vous n’avez pas lancé la migration, les anciens nœuds restent dans le flow mais sont à l’arrêt ; le reste des flows continue de fonctionner. C’est normal : lancez la migration dès que l’éditeur la propose et ne faites pas d’abord un Deploy manuel des nœuds inconnus.

## Ce qui est conservé

Les ID des nœuds, les liaisons, les groupes et les références aux nœuds de configuration ne changent pas. Les identifiants restent associés aux mêmes nœuds de configuration. La passerelle KNX est conservée, et les nœuds HUE et Matter l’utilisent pour l’intégration KNX. Gardez le même répertoire utilisateur Node-RED et ne supprimez pas `knxultimatestorage/matter` : il contient les identités d’appairage et les fabrics Matter.

## Si la migration ne démarre pas

La migration s’arrête avant de modifier quoi que ce soit lorsqu’elle trouve :

- des nœuds `knxUltimateAI` ou `knxUltimateAIHomeAssistant` ;
- un flow verrouillé ;
- des nœuds inconnus qui n’appartiennent pas à KNX Ultimate ;
- un utilisateur sans droit de modifier les flows ou de faire un Deploy ;
- l’installation via le Palette Manager désactivée dans Node-RED.

Corrigez la cause indiquée dans le message et relancez la migration. Ne réinstallez pas une version précédente et ne supprimez pas les nœuds inconnus : ils contiennent les réglages dont la migration a besoin.

## Documentation

- [KNX Utility]({{ '/wiki/fr-KNX-Utility' | relative_url }})
- [HUE Ultimate](https://supergiovane.github.io/node-red-contrib-hue-ultimate/fr/index.html)
- [Matter Ultimate](https://supergiovane.github.io/node-red-contrib-matter-ultimate/fr/index.html)
- [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)
