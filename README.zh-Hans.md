# Board

**一种开放的纯文本图表格式：先用文字写出来，再用手摆好。**

[English](README.md) | 简体中文

<table>
<tr>
<td>

````markdown
```board
capsule start "Feedback arrives"
diamond ok "Can we reproduce it?"
round-rect fix "Fix it"
round-rect ask "Ask for details"
capsule ship "Ship it" fill=yellow-soft
start -> ok
ok -> fix "yes" color=yellow
ok -> ask "no"
ask -> ok
fix -> ship color=yellow
```
````

</td>
<td>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/feedback-dark.png"><img src="examples/feedback-light.png" width="330" alt="画出来的画板：收到反馈后判断能否复现，能就修复并发布，不能就询问细节再回来判断。"></picture>
</td>
</tr>
</table>

画板（board）是 Markdown 文件里的一个代码块，一行写一样东西：形状、便签、手写笔迹、思维导图，以及它们之间的连线。不认识这种格式的应用，显示的也是读得懂的文字。

> **状态：第 1 版草案。** Markdown 笔记应用 [handy.md](https://handy.md) 能读、写和画这种格式。目前还没有别的实现；第 1 版正式发布前，细节仍可能改动。

**使用**：[三步画好一块板](#三步画好一块板) · [能画什么](#能画什么) · [语法速览](#语法速览) · [什么时候用，什么时候不用](#什么时候用什么时候不用)<br>
**实现**：[规范（英文）](SPEC.md) · [怎样实现](#怎样实现) · [测试](tests) · [格式怎样改动](#格式怎样改动)

## 三步画好一块板

**1. 写出什么通向什么。** 四行就是一块完整的画板。只在连线里出现的名字，会自动成为一个方框。

<table>
<tr>
<td>

```
weather -> hike "dry"
weather -> museum "rain"
hike -> dinner
museum -> dinner
```

</td>
<td>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/saturday/1-lines-dark.png"><img src="examples/saturday/1-lines-light.png" width="170" alt="四个方框：天气晴就去徒步，下雨就去博物馆，最后都去吃晚饭。"></picture>
</td>
</tr>
</table>

**2. 写出每样东西是什么。** 给名字配上形状、文字和颜色，原来的连线一个字也不用改。

<table>
<tr>
<td>

```
diamond weather "Saturday's weather?"
round-rect hike "Hike to the lake"
round-rect museum "The train museum"
capsule dinner "Dinner at Lina's" fill=yellow-soft
weather -> hike "dry"
weather -> museum "rain"
hike -> dinner
museum -> dinner
```

</td>
<td>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/saturday/2-shapes-dark.png"><img src="examples/saturday/2-shapes-light.png" width="270" alt="同一块画板加上了形状：菱形问天气，两个圆角方框，晚饭在黄色胶囊里。"></picture>
</td>
</tr>
</table>

**3. 把东西拖到你想要的地方。** 编辑器把位置和大小写进同样的几行里，摆好的样子就留住了。最后一行是顺手加的一张便签。

```
diamond weather 0,60 200x110 "Saturday's weather?"
round-rect hike 290,0 170x56 "Hike to the lake"
round-rect museum 290,174 170x56 "The train museum"
capsule dinner 550,87 170x56 "Dinner at Lina's" fill=yellow-soft
weather -> hike "dry"
weather -> museum "rain"
hike -> dinner
museum -> dinner
note boots 490,-90 150x110 "Bring dry socks!"
```

<picture><source media="(prefers-color-scheme: dark)" srcset="examples/saturday/3-arranged-dark.png"><img src="examples/saturday/3-arranged-light.png" width="560" alt="同一块画板，用手从左到右摆好，上方有一张便签。"></picture>

## 能画什么

<table>
<tr>
<td width="50%" valign="top">
<b>手写和手绘</b> · <a href="examples/balcony.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/balcony-dark.png"><img src="examples/balcony-light.png" width="390" alt="一幅手绘：三盆番茄、罗勒和薄荷，一个太阳，手写着星期天浇水。"></picture>
</td>
<td width="50%" valign="top">
<b>思维导图</b> · <a href="examples/kyoto.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/kyoto-dark.png"><img src="examples/kyoto-light.png" width="390" alt="京都旅行的思维导图，其中两个节点连到便签。"></picture>
</td>
</tr>
<tr>
<td valign="top">
<b>文字和便签</b> · <a href="examples/birthday.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/birthday-dark.png"><img src="examples/birthday-light.png" width="390" alt="生日计划：标题、四张便签、虚线框里的购物清单和一朵云。"></picture>
</td>
<td valign="top">
<b>流程图和架构图</b> · <a href="examples/shop.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/shop-dark.png"><img src="examples/shop-light.png" width="250" alt="一个商店系统的组成：顾客、API、两个各有数据库的服务，以及通向邮件的队列。"></picture>
</td>
</tr>
<tr>
<td valign="top">
<b>类图</b> · <a href="examples/playlist.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/playlist-dark.png"><img src="examples/playlist-light.png" width="340" alt="音乐播放器的类图。"></picture>
</td>
<td valign="top">
<b>状态图</b> · <a href="examples/sourdough.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/sourdough-dark.png"><img src="examples/sourdough-light.png" width="260" alt="酸面团的各个状态，从新建到烘烤。"></picture>
</td>
</tr>
<tr>
<td valign="top">
<b>对比和卡片</b> · <a href="examples/coast.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/coast-dark.png"><img src="examples/coast-light.png" width="390" alt="去海边坐火车还是开车：多久、花多少、路上、回来，逐项对比。"></picture>
</td>
<td valign="top">
<b>简单的图表</b> · <a href="examples/reading.board">源文字</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/reading-dark.png"><img src="examples/reading-light.png" width="320" alt="一月到六月每个月读完几本书的柱状图，六月最多。"></picture>
</td>
</tr>
</table>

[全部示例](examples/README.md)都附有源文字，还包括时序图、户型图、家谱、时间线、各种走线和箭头，以及一块有 31 个节点的大画板。图片由 handy.md 绘制。

## 语法速览

| 想要 | 这样写 |
|---|---|
| 一个形状 | `种类 名字 "文字"`，例如 `cylinder db "订单"` |
| 一条连线 | `a -> b "标签"`，也可以用 `<-`、`<->` 和 `--` |
| 颜色和样式 | 写在行末：`fill=blue-soft` `color=red` `opacity=0.4` `dashed` `bold` |
| 换个方向 | `layout right`，或 `down`、`up`、`left` |
| 时序图 | `layout sequence` |
| 几样东西横排、竖排或排成网格 | `row 名字: a b c`、`column 名字: a b c`、`grid 名字 3: a b c d e f` |
| 几样东西一起移动 | `group 名字: a b c` |
| 固定的位置和大小 | `rect a 40,20 150x56 "文字"` |
| 注释 | `# 写在一行的开头` |

- **常用种类**：`round-rect`、`rect`、`capsule`、`diamond`、`ellipse`、`cylinder`、`document`、`cloud`、`actor`、`note` 和 `text`。[一张图看全 61 种](SPEC.md#72-other-kinds)。
- **颜色**：`gray`、`purple`、`blue`、`indigo`、`green`、`yellow`、`red` 和 `orange`，每种都有加 `-soft` 的浅色。颜色用名字写，画板就能跟着页面的浅色或深色变化；也可以写 `#rrggbb`。
- **别的工具的写法也认**：`a --> b`、`a -->|yes| b`、`a -> b: yes`、`a -> b -> c`、`box`、`db`。
- **什么都不会丢。** 不认识或读不懂的内容会留在原文里；没有人改过的行，写回时一个字节也不变。

其余内容见[规范（英文）](SPEC.md)。

## 什么时候用，什么时候不用

| | Board | [Mermaid](https://mermaid.js.org) | [JSON Canvas](https://jsoncanvas.org) |
|---|---|---|---|
| 写法 | 一行一样东西 | 每种图一套语法 | JSON |
| 谁来摆放 | 先由渲染器排好，你再随意挪动 | 由渲染器排，或由你指定行和列 | 由你随意摆放 |
| 用笔画的笔迹 | 有 | 没有 | 没有 |
| 放文件和网页 | 不能 | 不能 | 能 |
| 数据和日期图表 | 没有 | 有 | 没有 |
| 现在哪里能显示 | handy.md | GitHub 等很多地方 | Obsidian 等应用 |

**适合用 Board**：一张图从几行文字开始，由你或大语言模型写出来，之后你还想亲手摆一摆、画几笔，并把它留在 Markdown 文件里。

**适合用 Mermaid**：甘特图、饼图这类图表，或者现在就要在 GitHub 上显示出来。**适合用 JSON Canvas**：要摆放的是文件、图片和网页。

第 1 版有意不包括图片、画框、旋转、富文本和链接。规范里写了[以后的版本可以怎样加上它们](SPEC.md#17-what-version-1-leaves-out)。

## 让 AI 应用写画板

这个仓库带一个 [skill](skills/board/SKILL.md)，教 AI 应用写画板、改画板。写的时候不需要 handy.md，要看到画出来的样子，需要一个能画画板的应用。

- **Claude Code**：输入 `/plugin install board --marketplace handymd/board`。
- **其他支持 skill 的应用**：把 [`skills/board`](skills/board) 文件夹复制到该应用存放 skill 的位置。

## 怎样实现

可以先做“核心读取”，再按需要往上加：

| 级别 | 做什么 | 用什么检查 |
|---|---|---|
| **核心读取**（core reader） | 读懂每一行，不认识的内容原样保留 | [`tests/read`](tests/README.md)：30 块画板，以及各自该读出什么 |
| **核心渲染**（core renderer） | 还能画 16 种形状和连线，并安排没写位置的东西 | [`tests/render`](tests/render/README.md)：21 块画板，各自该画出什么，以及检查脚本 |
| **完整**（full） | 还能画另外 45 种形状、思维导图、手写和时序图 | 同样的测试，一项也不跳过 |

怎样排版由各个渲染器自己决定：两个渲染器画出的节点和连线相同，像素不必相同。通过了某一级的测试，就可以用级别的名字说明，例如“Board version 1, core renderer”。各级别的定义见[规范第 16 节](SPEC.md#16-conformance)。

### 已有的实现

| 名称 | 级别 | 许可 |
|---|---|---|
| 笔记应用 [handy.md](https://handy.md) | 完整，并且能编辑 | 不开源 |

做了新的实现，请[告诉我们](../../issues/new?template=implementation.yml)，我们会列在这里。这个仓库还计划提供 TypeScript 写的解析器和渲染器，供网页和插件使用。

## 格式怎样改动

这个格式由 handy.md 发起和维护。改动在 [issue](../../issues) 里讨论，中文英文都可以；每次改动都会同时更新规范和测试。

- **第 1 版发布之前**，名字和细节仍可能改动，但用过的名字会一直读得懂。
- **发布之后**，按第 1 版写的画板一直有效。以后的版本只增加种类和选项，[旧的读取程序会原样保留它们，并跳过不认识的部分](SPEC.md#171-how-a-later-version-can-add-to-the-format)。

应用本身的问题，请到[它自己的仓库](https://github.com/handymd/handy.md/issues)反馈。

## 许可

[Apache License 2.0](LICENSE)，适用于这个仓库里的全部内容，但不授予使用 handy.md 名称和图标的权利。
