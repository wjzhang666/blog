# zhangwujian 的博客

基于 [Fuwari](https://github.com/saicaca/fuwari)（Astro 主题）搭建的个人博客，部署目标为 Cloudflare Pages，域名 `zhangboi.dpdns.org`。

## 本地开发

```bash
pnpm install        # 安装依赖
pnpm dev            # 开发服务器 http://127.0.0.1:4321
pnpm build          # 构建到 dist/（含 Pagefind 搜索索引）
pnpm preview        # 预览构建结果
```

> 本模板在 `package.json` 里用 `preinstall` 强制要求 pnpm，用 npm/yarn 安装会被拒绝。

## 写文章

```bash
pnpm new-post 文章文件名
```

生成的文件在 `src/content/posts/`，frontmatter 格式：

```yaml
---
title: 标题
published: 2026-12-30
description: 摘要，会显示在列表和 SEO 里
tags: [标签1, 标签2]
category: 分类
draft: false        # true 则草稿不发布
---
```

## 站点配置

所有站点级配置集中在 `src/config.ts`：

- `siteConfig.title` / `subtitle` —— 站名与副标题
- `siteConfig.lang` —— 已设为 `zh_CN`
- `siteConfig.themeColor.hue` —— 主题色相，0–360
- `siteConfig.banner` —— 首页横幅图，`src/assets/images/demo-banner.png` 可直接替换
- `profileConfig` —— 头像、昵称、简介、社交链接
- `navBarConfig` —— 顶部导航

站点 URL 在 `astro.config.mjs` 的 `site` 字段，已设为 `https://zhangboi.dpdns.org/`，影响 RSS 和 sitemap 的绝对地址。

## 部署到 Cloudflare Pages

### 方式一：连 GitHub 自动构建（推荐）

1. 把本目录推到 GitHub 仓库；
2. Cloudflare 后台 → Workers & Pages → Create → Pages → Connect to Git，选仓库；
3. 构建配置：

   | 项 | 值 |
   | --- | --- |
   | Framework preset | Astro |
   | Build command | `pnpm build` |
   | Build output directory | `dist` |
   | 环境变量 | `NODE_VERSION` = `20` 或更高 |

4. 部署完成后进 Settings → Custom domains，填 `zhangboi.dpdns.org`。
   域名已托管在同一 Cloudflare 账号下时会自动创建 CNAME 并签发证书，**不要**再去 DNS 页面手动加 A 记录，否则会冲突（1016）。

### 方式二：直接上传 dist

```bash
pnpm build
npx wrangler pages deploy dist --project-name=zhangboi-blog
```

## 验证部署

```bash
curl -I https://zhangboi.dpdns.org
```

返回 `200` 且响应头含 `server: cloudflare` 即链路正常。

## 目录结构要点

```
src/
  config.ts              站点配置（改这里）
  content/posts/         文章 Markdown
  assets/images/         横幅、头像等资源
public/                  静态文件（favicon、robots.txt）
astro.config.mjs         site URL、集成与构建配置
```

## 已知事项

- Cloudflare 免费版走境外节点，大陆访问延迟通常在 200–400ms，属正常现象。
- `dpdns.org` 是免费二级域名，**无法备案**，因此不能用于国内主机；留在此架构下没有这个问题。
- Pagefind 对中文不做词干提取，搜索按原词匹配，功能正常但不会做同根词扩展。
