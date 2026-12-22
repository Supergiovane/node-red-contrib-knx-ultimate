---
layout: wiki
title: "Upgrade to version 8"
lang: en
permalink: /wiki/Migration-8
translation_key: "Migration-8"
---

# Upgrade to version 8

[![Watch the video: upgrade KNX Ultimate to version 8](/node-red-contrib-knx-ultimate/assets/migration-8/video-en.jpg)](https://youtu.be/2oX9L9FF5Xc)

**▶ [Watch the video on YouTube: upgrade to version 8 in a few minutes](https://youtu.be/2oX9L9FF5Xc)**

These steps apply to any earlier version of KNX Ultimate, however old. Install version 8 directly: there is no intermediate version to install.

Version 8 no longer contains the old HUE, Matter and AI nodes or the separate KNX utility nodes (Staircase, Logger, WatchDog and the others). A guided migration converts them for you: utility nodes become **KNX Utility**, HUE and Matter nodes move to the separate `node-red-contrib-hue-ultimate` and `node-red-contrib-matter-ultimate` packages.

## Before you start

- Back up the entire Node-RED user directory: flows, credentials, settings and `knxultimatestorage`. A flow JSON export alone does not save Matter pairings.
- Version 8 requires Node.js 20.18.1 or later and Node-RED 3.1.1 or later.
- Replace or remove any `knxUltimateAI` and `knxUltimateAIHomeAssistant` node. The AI nodes cannot be converted automatically: their successor is the separate [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme) package. The migration stops before changing anything while they are present.

## How to upgrade

The screenshots follow a Node-RED installation upgraded from version 6.3.32 to 8.4.5. Before the upgrade, the flow contains a KNX Device node, old utility nodes (Staircase, WatchDog, Logger) and an old HUE node:

![Flow made with KNX Ultimate 6: KNX Device, Staircase, Hue lamp, WatchDog and Logger nodes](/node-red-contrib-knx-ultimate/assets/migration-8/01-v6-flow.png)

1. Install KNX Ultimate 8 from the Palette Manager or with npm, then restart Node-RED.

   ![Palette Manager showing node-red-contrib-knx-ultimate 6.3.32 with the button to update to 8.4.5](/node-red-contrib-knx-ultimate/assets/migration-8/02-palette-update.png)

   ![Node-RED asks to confirm the major version update](/node-red-contrib-knx-ultimate/assets/migration-8/03-update-confirm.png)

   ![Palette Manager confirms the update to 8.4.5 and asks to restart Node-RED](/node-red-contrib-knx-ultimate/assets/migration-8/04-updated-restart.png)

2. Open the Node-RED editor. A migration message appears when old nodes are found, including nodes shown as unknown.

   ![After the restart the editor shows KNX Ultimate 8 migration required; the old nodes appear as unknown](/node-red-contrib-knx-ultimate/assets/migration-8/05-migration-required.png)

3. Start the guided migration. It downloads a backup of your flows, installs HUE Ultimate and/or Matter Ultimate when needed, converts the nodes, performs a full Deploy and checks the saved result.

   ![Confirmation dialog with the Back up and complete migration button](/node-red-contrib-knx-ultimate/assets/migration-8/06-confirm-migration.png)

   ![KNX Ultimate 8 migration completed, with the Reload editor button](/node-red-contrib-knx-ultimate/assets/migration-8/07-migration-completed.png)

4. Reload the editor when asked.

   After the reload, the flow uses the new nodes and keeps its names and wires:

   ![The same flow after the migration: KNX Utility nodes and a HUE Ultimate node, with the original names and wires](/node-red-contrib-knx-ultimate/assets/migration-8/08-converted-flow.png)

Until you start the migration, the old nodes stay in the flow but are paused, while the rest of your flows keep running. This is expected: start the migration as soon as the editor offers it, and do not Deploy unknown nodes by hand first.

## What is kept

Node IDs, wires, groups and references to configuration nodes do not change. Credentials stay with the same configuration nodes. The KNX gateway is kept, and the HUE and Matter nodes use it for KNX integration. Keep the same Node-RED user directory and do not delete `knxultimatestorage/matter`: it contains the Matter pairing identities and fabrics.

## If the migration does not start

The migration stops before changing anything when it finds:

- `knxUltimateAI` or `knxUltimateAIHomeAssistant` nodes;
- a locked flow;
- unknown nodes that do not belong to KNX Ultimate;
- a user without permission to edit or Deploy flows;
- Palette Manager installation turned off in Node-RED.

Fix the cause shown in the message and start the migration again. Do not reinstall an older version and do not delete unknown nodes: they hold the settings the migration needs.

## Documentation

- [KNX Utility]({{ '/wiki/KNX-Utility' | relative_url }})
- [HUE Ultimate](https://supergiovane.github.io/node-red-contrib-hue-ultimate/en/index.html)
- [Matter Ultimate](https://supergiovane.github.io/node-red-contrib-matter-ultimate/en/index.html)
- [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)
