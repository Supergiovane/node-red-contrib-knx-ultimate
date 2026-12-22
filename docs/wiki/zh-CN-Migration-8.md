---
layout: wiki
title: "升级到第 8 版"
lang: zh-CN
permalink: /wiki/zh-CN-Migration-8
translation_key: "Migration-8"
---

# 升级到第 8 版

[![观看视频：将 KNX Ultimate 升级到第 8 版](/node-red-contrib-knx-ultimate/assets/migration-8/video-en.jpg)](https://youtu.be/2oX9L9FF5Xc)

**▶ [在 YouTube 上观看视频（英语）：几分钟完成升级到第 8 版](https://youtu.be/2oX9L9FF5Xc)**

以下步骤适用于 KNX Ultimate 的任何旧版本，无论多旧。直接安装第 8 版即可，无需安装任何中间版本。

第 8 版不再包含旧的 HUE、Matter 和 AI 节点，也不再包含独立的 KNX Utility 功能节点（Staircase、Logger、WatchDog 等）。引导式迁移会自动转换它们：Utility 节点变为 **KNX Utility**，HUE 和 Matter 节点转入独立软件包 `node-red-contrib-hue-ultimate` 和 `node-red-contrib-matter-ultimate`。

## 开始之前

- 备份整个 Node-RED 用户目录：流程、凭据、设置和 `knxultimatestorage`。仅导出流程 JSON 不会保存 Matter 配对。
- 第 8 版需要 Node.js 20.18.1 或更高版本，以及 Node-RED 3.1.1 或更高版本。
- 替换或删除所有 `knxUltimateAI` 和 `knxUltimateAIHomeAssistant` 节点。AI 节点无法自动转换，其后继是独立软件包 [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)。只要这些节点仍然存在，迁移会在修改任何内容之前停止。

## 如何升级

以下截图记录了一个 Node-RED 安装从 6.3.32 版升级到 8.4.5 版的过程。升级前，流程包含一个 KNX Device 节点、旧的 Utility 节点（Staircase、WatchDog、Logger）和一个旧的 HUE 节点：

![使用 KNX Ultimate 6 创建的流程：KNX Device、Staircase、Hue 灯、WatchDog 和 Logger 节点](/node-red-contrib-knx-ultimate/assets/migration-8/01-v6-flow.png)

1. 通过 Palette Manager 或 npm 安装 KNX Ultimate 8，然后重启 Node-RED。

   ![Palette Manager 显示 node-red-contrib-knx-ultimate 6.3.32 及升级到 8.4.5 的按钮](/node-red-contrib-knx-ultimate/assets/migration-8/02-palette-update.png)

   ![Node-RED 要求确认主版本升级](/node-red-contrib-knx-ultimate/assets/migration-8/03-update-confirm.png)

   ![Palette Manager 确认已升级到 8.4.5，并提示重启 Node-RED](/node-red-contrib-knx-ultimate/assets/migration-8/04-updated-restart.png)

2. 打开 Node-RED 编辑器。发现旧节点（包括显示为未知的节点）时，会出现迁移提示。

   ![重启后编辑器显示 KNX Ultimate 8 migration required；旧节点显示为未知节点](/node-red-contrib-knx-ultimate/assets/migration-8/05-migration-required.png)

3. 启动引导式迁移。它会下载流程备份，按需安装 HUE Ultimate 和/或 Matter Ultimate，转换节点，执行完整 Deploy 并检查保存结果。

   ![带有 Back up and complete migration 按钮的确认对话框](/node-red-contrib-knx-ultimate/assets/migration-8/06-confirm-migration.png)

   ![KNX Ultimate 8 migration completed，带有 Reload editor 按钮](/node-red-contrib-knx-ultimate/assets/migration-8/07-migration-completed.png)

4. 按提示重新加载编辑器。

   重新加载后，流程使用新节点，并保留名称和连线：

   ![迁移后的同一流程：KNX Utility 节点和一个 HUE Ultimate 节点，保留原有名称和连线](/node-red-contrib-knx-ultimate/assets/migration-8/08-converted-flow.png)

在启动迁移之前，旧节点仍留在流程中，但处于暂停状态；其余流程照常运行。这是正常现象：编辑器一提示就启动迁移，不要先手动 Deploy 未知节点。

## 保留的内容

节点 ID、连线、分组以及对配置节点的引用均保持不变。凭据仍与原来的配置节点关联。KNX 网关保持不变，HUE 和 Matter 节点通过它实现 KNX 集成。请保留同一个 Node-RED 用户目录，不要删除 `knxultimatestorage/matter`：其中保存着 Matter 配对身份和 fabric。

## 迁移无法启动时

迁移在发现以下情况时，会在修改任何内容之前停止：

- `knxUltimateAI` 或 `knxUltimateAIHomeAssistant` 节点；
- 已锁定的流程；
- 不属于 KNX Ultimate 的未知节点；
- 没有编辑流程或执行 Deploy 权限的用户；
- Node-RED 中禁用了 Palette Manager 安装。

根据提示中的原因处理后，重新启动迁移。不要重新安装旧版本，也不要删除未知节点：它们保存着迁移所需的设置。

## 文档

- [KNX Utility]({{ '/wiki/zh-CN-KNX-Utility' | relative_url }})
- [HUE Ultimate](https://supergiovane.github.io/node-red-contrib-hue-ultimate/zh-CN/index.html)
- [Matter Ultimate](https://supergiovane.github.io/node-red-contrib-matter-ultimate/zh-CN/index.html)
- [Cerebrum Ultimate](https://github.com/Supergiovane/node-red-contrib-cerebrum-ultimate#readme)
