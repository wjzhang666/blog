---
title: 用 Cloudflare Pages 部署静态站点
published: 2026-12-30
description: 从零把 Astro 项目挂到自定义域名上的完整步骤。
tags: [Cloudflare, 部署]
category: 技术
draft: false
---

记录一遍从本地项目到线上域名的完整流程，下次换站能直接照做。

## 一、本地构建

确认 `pnpm build` 能在本地跑通，产物在 `dist/` 目录。这一步不通过，后面全是白费。

## 二、推到 GitHub

Pages 支持直接连仓库自动构建。推到 GitHub 后，在 Cloudflare 后台 Pages → Create a project → Connect to Git，选中仓库。

构建配置：

| 项目 | 值 |
| --- | --- |
| 框架预设 | Astro |
| 构建命令 | `pnpm build` |
| 输出目录 | `dist` |

## 三、绑定自定义域名

进入项目的 Custom domains，填上自己的域名。如果域名已经托管在同一个 Cloudflare 账号下，它会自动建一条 CNAME 并签发证书，不用手动去 DNS 页面加记录。

> 注意：不要同时手工加一条 A 记录和一条同名 CNAME，会报 1016 冲突。

## 四、验证

```bash
curl -I https://zhangboi.dpdns.org
```

返回 `200` 且响应头里有 `server: cloudflare` 就说明链路通了。
