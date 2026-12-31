---
title: 题库：从单文件 HTML 一路做到 APK
published: 2026-12-31
description: 一个考试题库的演进：为什么不 fork 老代码、怎么绕开 Gradle 打包、以及一个 JDK 25 踩出来的坑。
tags: [前端, Android, 工具]
category: 技术
draft: false
---

起点很土。要给一场考试刷题，最早的形态是 `tiku_v2.html`，32 KB，纯 HTML 加一段内联 JS，题目存在一个 JSON 数组里，翻页靠手动切 index。

这东西一路迭代到 `tiku_v5.4.html`，180 KB，还是一个文件——但已经有了错题本、收藏、编辑器、导入导出、刷题进度和每日连续天数。最后还打成了 APK，装手机上躺着刷。

## 为什么不 fork 老代码

版本推到 5.x 的时候，我想加一层交互增强（键盘快捷键、悬浮进度条、自动下一题）。最省事的做法是复制一份 `tiku_v5.3.html` 改成 v5.4，然后在里面改。

我没这么做。增强层是单独一个 `_v54/enhance.js`，包在 v5.3 外面：

```js
/* Runs after the original app script. Wraps a few globals instead
   of forking them, so all v5.3 behaviour (progress, wrong book,
   favorites, editor, import/export) stays intact. */
```

好处很实在：**每次升级只改增量层**，v5.3 的错题本、进度、导入导出逻辑一行都不用重看一遍；以后想升 v5.5，增强层还是那一份，改几个选择器就行。

坏处是要小心全局变量冲突——包装（wrap）一个函数意味着你得知道它原来干了什么，包括它顺手改了哪些全局状态。对单人维护的项目这个交换划算，团队协作里大概不划算。

## 打 APK 不走 Gradle

常规做法是 `ionic cap add android`，然后让 Gradle 去构建。但一个纯静态的 HTML 塞进 WebView，实在没必要拖一整套 Gradle 和 Android Gradle Plugin——那套东西动辄下载几个 G，换个 JDK 版本就报一堆不认识的错。

所以 `_android/build.ps1` 直接调 build-tools 的原生工具链：

```
aapt2 compile + link   →  生成 resources.ap_ 与 R.java
javac                  →  编译 MainActivity 与 R.java
d8                     →  class → classes.dex
zip                    →  把 dex 塞进 apk
zipalign               →  4 字节对齐
apksigner              →  签名
```

六步，每一步都是 build-tools 里现成的可执行文件，加起来不到 40 行 PowerShell。构建时间从"打开 Android Studio 等它同步"变成"按一下等五秒"。

## 一个踩出来的坑

这套手搓流程在换机器之后崩了。现象是 `d8` 直接 NPE：

```
Exception in thread "main" java.lang.NullPointerException
    at com.android.tools.r8.dex.ApplicationWriter...
```

排查半天才定位到：新机器装的是 **JDK 25**，`javac` 编出来的 class 文件版本比 d8 认识的新。而 build-tools **34.0.0** 里带的 d8 是 8.2.2，遇到不认识的 class 文件版本不是报"版本不支持"，而是直接空指针崩在 dex writer 里——错误信息完全指向不了真正的原因。

解决办法写进脚本注释了：**用 35.0.1 的 build-tools 驱动整条链，但编译目标仍然是 android-34**。

```powershell
$BT   = "$Sdk\build-tools\35.0.1"    # d8 / zipalign / apksigner 都从这拿
$PLAT = "$Sdk\platforms\android-34"  # 但 android.jar 和目标 SDK 还是 34
```

工具链版本和目标平台版本本来是两个独立的东西，被我一开始图省事焊在一起了。这类"看起来是一件事、实际是两件事"的耦合，在手写构建脚本时特别容易出现。

## 数据怎么存

题目、错题、进度都存在 `localStorage` 里，三个键分开：题库、错题本、进度与连续天数。

分开存而不是合成一个大对象，是因为它们的写入频率完全不同：刷一道题改的是进度（每秒都在写），错题本偶尔写，题库几乎不写。合成一个 JSON 就得每次都序列化整个题库，题目一多就卡。

导出是一键下载 JSON，导入是粘贴或选文件。没有云同步——因为这类工具的价值就在于"断网也能刷"。

## 几个小决定

- **进度能续**：点"继续刷题"回到上次那道，不是从头开始
- **顶部同时显示题目总数与错题总数**：知道自己还剩多少，比一个百分比更有推动力
- **编辑器只做增删改，不做富文本**：题干和选项都是纯文本，答案解析允许换行。富文本编辑器是个无底洞，题库不需要

:::note
如果你想做类似的东西：先用一个 HTML 文件把核心流程跑通（做题 → 判对错 → 记错题），确认自己真的会用，再去管打包和发布。见过太多一上来就搭 React 加状态管理、结果核心流程都没写完的项目。
:::
