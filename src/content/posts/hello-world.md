---
title: 你好，世界
published: 2026-12-30
description: 这个博客的第一篇文章，说说它为什么存在。
tags: [随笔]
category: 生活
draft: false
---

这里是 Zhangboi 的博客。

建这个站的原因很简单：想有个自己的地方放东西。社交平台上的内容会随着算法和平台政策消失，自己的站只要域名和构建还在，就一直在。

## 打算写什么

- 写代码时踩过的坑，尤其是那些搜半天搜不到的
- 做小游戏的过程记录
- 一些读过的书和想法

## 这个站怎么搭的

用 Astro + Fuwari 主题，托管在 Cloudflare Pages。全部是静态文件，没有数据库，也没有后台。写文章就是在 Markdown 文件里打字，然后推一次代码。

```bash
pnpm new-post my-article
pnpm build
```

就这样。简单的东西不容易坏。
