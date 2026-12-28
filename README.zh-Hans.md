<div align="center">

<img src="images/icon.svg" width="96" height="96" alt="">

# Board

**一种开放的纯文本图表格式：先用文字写出来，再用手摆好。**

画板（board）是 Markdown 文件里的一个代码块，一行写一样东西：形状、便签、图片、手写笔迹、思维导图，以及它们之间的连线。不认识这种格式的应用，显示的也是读得懂的文字。

[English](README.md) · 简体中文

[网站](https://handy.md/zh/board) · [在线试画](https://handy.md/board/playground) · [规范（英文）](SPEC.md) · [示例（英文）](examples/README.md)

<br>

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

</div>

> **状态：第 1 版草案。** Markdown 笔记应用 [handy.md](https://handy.md) 能读、写和画这种格式。仓库提供 JavaScript 读取器，以及把画板画成 SVG 的渲染器。第 1 版正式发布前，细节仍可能改动。

### 在本地试用

使用 Node.js 22 或更高版本，无需安装依赖。下面三条命令分别运行测试、生成 SVG 和启动示例画廊。

```sh
node tests/check.mjs
node src/cli.mjs examples/feedback.board > feedback.svg
node gallery/serve.mjs
```

启动后打开[只读示例画廊](http://127.0.0.1:4173/)，可查看源码、对照 SVG 预览和 handy.md 参考图。命令行也支持从标准输入读取 Board 文本。时序图、手绘、图片、思维导图和扩展形状仅提供简化预览，详见[测试范围](tests/README.md)。

在 Obsidian 里，可以用免费的[只读插件](obsidian/README.md)显示 Board，用的就是这个仓库的渲染器。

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

下面每个场景都附有图和源文字，大多数由应用自动排好。名字后面有 † 的，每样东西都写明了位置：要么位置本身有含义，要么还没有合适的自动排版。每个场景怎样写，见[索引](examples/README.md)（英文）。

<!-- scenes -->

### 流程

<table><tr>
<td width="33%" valign="top"><b>流程图</b><br><br><a href="examples/flows.md#flow-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/feedback-dark.png"><img src="examples/feedback-light.png" width="250" alt="Feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back."></picture></a></td>
<td width="33%" valign="top"><b>活动图</b><br><br><a href="examples/flows.md#activity-diagram"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/bookshop-dark.png"><img src="examples/bookshop-light.png" width="250" alt="An order is packed, invoiced and labelled at the same time, then checked for size."></picture></a></td>
<td width="33%" valign="top"><b>决策树</b><br><br><a href="examples/flows.md#decision-tree"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/way-to-go-dark.png"><img src="examples/way-to-go-light.png" width="250" alt="How to get there: on foot, by bus, by car or by bike, by distance, rain and bags."></picture></a></td>
</tr></table>

[流程图](examples/flows.md#flow-chart) · [泳道图](examples/flows.md#swimlanes) · [活动图](examples/flows.md#activity-diagram) · [业务流程（BPMN）](examples/flows.md#business-process) · [决策树](examples/flows.md#decision-tree) · [发布流水线（CI/CD）](examples/flows.md#release-pipeline) · [数据管道](examples/flows.md#data-pipeline) · [价值流图](examples/flows.md#value-stream) · [AI Agent 流程](examples/flows.md#ai-agent) · [大型流程图](examples/flows.md#large-flow-chart)

### 软件设计

<table><tr>
<td width="33%" valign="top"><b>时序图</b><br><br><a href="examples/software.md#sequence-diagram"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/sign-in-dark.png"><img src="examples/sign-in-light.png" width="250" alt="Signing in with a code sent by email, as messages between a user, an app and a server."></picture></a></td>
<td width="33%" valign="top"><b>ER 图</b><br><br><a href="examples/software.md#entity-relationship-diagram"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/loans-dark.png"><img src="examples/loans-light.png" width="250" alt="The tables of a library: members, loans, copies, books and authors."></picture></a></td>
<td width="33%" valign="top"><b>C4 容器图</b><br><br><a href="examples/software.md#c4-containers"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/containers-dark.png"><img src="examples/containers-light.png" width="250" alt="A cloud with a frontend and a backend in it, a browser and a phone outside, and a payment service."></picture></a></td>
</tr></table>

[时序图](examples/software.md#sequence-diagram) · [类图](examples/software.md#class-diagram) · [手工排列的类图](examples/software.md#class-diagram-arranged)† · [对象图](examples/software.md#object-diagram) · [ER 图](examples/software.md#entity-relationship-diagram) · [状态图](examples/software.md#state-diagram) · [用例图](examples/software.md#use-case-diagram) · [组件图](examples/software.md#component-diagram) · [部署图](examples/software.md#deployment-diagram) · [架构图](examples/software.md#architecture) · [C4 容器图](examples/software.md#c4-containers)† · [微服务](examples/software.md#microservices) · [健壮性图](examples/software.md#robustness-diagram) · [事件模型](examples/software.md#event-model) · [需求图](examples/software.md#requirements) · [Git 分支图](examples/software.md#git-branches)† · [报文格式](examples/software.md#packet) · [语法图](examples/software.md#syntax-diagram) · [框图](examples/software.md#blocks)

### 工程与计划

<table><tr>
<td width="33%" valign="top"><b>鱼骨图</b><br><br><a href="examples/engineering.md#fishbone"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/late-dark.png"><img src="examples/late-light.png" width="250" alt="Causes of late deliveries in six groups along a spine."></picture></a></td>
<td width="33%" valign="top"><b>故障树</b><br><br><a href="examples/engineering.md#fault-tree"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/no-light-dark.png"><img src="examples/no-light-light.png" width="250" alt="Why there is no light in a room: the bulb is dead, or the power cut and the battery is flat."></picture></a></td>
<td width="33%" valign="top"><b>甘特图</b><br><br><a href="examples/engineering.md#gantt-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/plan-dark.png"><img src="examples/plan-light.png" width="250" alt="A plan of eight weeks from research to launch."></picture></a></td>
</tr></table>

[网络拓扑](examples/engineering.md#network) · [数据流图](examples/engineering.md#data-flow-diagram) · [控制回路](examples/engineering.md#control-loop)† · [故障树](examples/engineering.md#fault-tree) · [鱼骨图](examples/engineering.md#fishbone)† · [关键路径（PERT）](examples/engineering.md#critical-path) · [甘特图](examples/engineering.md#gantt-chart)† · [路线图](examples/engineering.md#roadmap) · [平面图](examples/engineering.md#floor-plan)† · [标注图](examples/engineering.md#labelled-drawing)†

### 思维导图

<table><tr>
<td width="33%" valign="top"><b>旅行计划</b><br><br><a href="examples/mind-maps.md#trip"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/kyoto-dark.png"><img src="examples/kyoto-light.png" width="250" alt="A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."></picture></a></td>
<td width="33%" valign="top"><b>会议记录</b><br><br><a href="examples/mind-maps.md#meeting-notes"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/meeting-dark.png"><img src="examples/meeting-light.png" width="250" alt="A team meeting: what was decided and what was dropped, two tasks, one of them done, and a question."></picture></a></td>
<td width="33%" valign="top"><b>任务分解（WBS）</b><br><br><a href="examples/mind-maps.md#work-breakdown"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/shed-tasks-dark.png"><img src="examples/shed-tasks-light.png" width="250" alt="A garden shed broken down into plan, base, build and finish, with the plan and the digging done."></picture></a></td>
</tr></table>

[旅行计划](examples/mind-maps.md#trip)† · [会议记录](examples/mind-maps.md#meeting-notes) · [读书笔记](examples/mind-maps.md#book-notes) · [任务分解（WBS）](examples/mind-maps.md#work-breakdown) · [权衡决定](examples/mind-maps.md#weighing-a-choice) · [知识梳理](examples/mind-maps.md#study-outline) · [目录结构](examples/mind-maps.md#folders-and-files) · [两侧分布](examples/mind-maps.md#both-sides-of-the-root) · [两侧展开](examples/mind-maps.md#branches-on-both-sides)†

### 对比、卡片与图表

<table><tr>
<td width="33%" valign="top"><b>对比表</b><br><br><a href="examples/cards-and-charts.md#comparison"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/coast-dark.png"><img src="examples/coast-light.png" width="250" alt="A trip to the coast by train and by car compared: how long, what it costs, on the way, and coming home."></picture></a></td>
<td width="33%" valign="top"><b>看板</b><br><br><a href="examples/cards-and-charts.md#kanban"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/kanban-dark.png"><img src="examples/kanban-light.png" width="250" alt="Nine cards in four columns: to do, doing, to check and done."></picture></a></td>
<td width="33%" valign="top"><b>柱状图</b><br><br><a href="examples/cards-and-charts.md#bar-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/reading-dark.png"><img src="examples/reading-light.png" width="250" alt="A bar chart of the books finished in each month from January to June, the most in June."></picture></a></td>
</tr></table>

[对比表](examples/cards-and-charts.md#comparison) · [看板](examples/cards-and-charts.md#kanban) · [复盘便签墙](examples/cards-and-charts.md#retrospective) · [用户旅程](examples/cards-and-charts.md#user-journey) · [关键数字](examples/cards-and-charts.md#key-numbers) · [步骤](examples/cards-and-charts.md#steps) · [时间线](examples/cards-and-charts.md#timeline)† · [里程碑](examples/cards-and-charts.md#milestones) · [柱状图](examples/cards-and-charts.md#bar-chart) · [占比条](examples/cards-and-charts.md#parts-of-a-whole) · [矩形树图](examples/cards-and-charts.md#treemap)† · [双向条形图](examples/cards-and-charts.md#two-sets-of-numbers)† · [漏斗](examples/cards-and-charts.md#funnel) · [金字塔](examples/cards-and-charts.md#pyramid)† · [冰山图](examples/cards-and-charts.md#iceberg)† · [循环图](examples/cards-and-charts.md#cycle)† · [四象限](examples/cards-and-charts.md#quadrants)† · [Cynefin 框架](examples/cards-and-charts.md#kinds-of-problem)† · [Wardley 地图](examples/cards-and-charts.md#value-chain-map)† · [韦恩图](examples/cards-and-charts.md#venn-diagram)† · [商业画布](examples/cards-and-charts.md#business-model-canvas)† · [食谱卡片](examples/cards-and-charts.md#recipe-card)†

### 人物关系与手绘

<table><tr>
<td width="33%" valign="top"><b>手写与手绘</b><br><br><a href="examples/people-and-drawings.md#handwriting"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/balcony-dark.png"><img src="examples/balcony-light.png" width="250" alt="Three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."></picture></a></td>
<td width="33%" valign="top"><b>文本与便签</b><br><br><a href="examples/people-and-drawings.md#text-and-sticky-notes"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/birthday-dark.png"><img src="examples/birthday-light.png" width="250" alt="Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."></picture></a></td>
<td width="33%" valign="top"><b>家谱</b><br><br><a href="examples/people-and-drawings.md#family-tree"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/family-dark.png"><img src="examples/family-light.png" width="250" alt="A family tree of three generations."></picture></a></td>
</tr></table>

[家谱](examples/people-and-drawings.md#family-tree) · [组织架构](examples/people-and-drawings.md#organization-chart) · [手写与手绘](examples/people-and-drawings.md#handwriting) · [图片](examples/people-and-drawings.md#pictures)† · [文本与便签](examples/people-and-drawings.md#text-and-sticky-notes)† · [固定位置](examples/people-and-drawings.md#placed-nodes)† · [连线与箭头](examples/people-and-drawings.md#routes-and-arrowheads)†

<!-- /scenes -->

### 如果你熟悉 Mermaid

[Mermaid 13 的每一种图](examples/mermaid.md)都有对应的说明：

| | |
|---|---|
| **应用自动排好** | 流程图、泳道图、时序图、ZenUML、类图、状态图、ER 图、用例图、需求图、架构图、框图、Agentflow、事件模型、报文格式、语法图、思维导图、目录树、JSON 和 YAML、看板、时间线、用户旅程、XY 图（只有柱状） |
| **要自己写位置** | C4、Git 分支图、鱼骨图、甘特图、四象限、Cynefin、Wardley 地图、韦恩图、矩形树图 |
| **画不了** | 饼图、雷达图、桑基图 |

### 画不了什么

- **由数据生成的图表**：画板没有坐标轴、日期和折线图。柱子就是矩形，大小要自己算。
- **行业专用符号**：没有电路、逻辑门、管道仪表和 BPMN 事件的符号，只能用带文字的形状代替。
- **自动包住内容的框**：例如时序图里的循环、状态里的子状态、泳道的边框。可以自己放一个矩形。
- **鸦脚箭头**：在线上写 `1 : N` 代替。

## 语法速览

| 想要 | 这样写 |
|---|---|
| 一个形状 | `种类 名字 "文字"`，例如 `cylinder db "订单"` |
| 一条连线 | `a -> b "标签"`，也可以用 `<-`、`<->` 和 `--` |
| 颜色和样式 | 写在行末：`fill=blue-soft` `color=red` `opacity=0.4` `dashed` `bold` |
| 换个方向 | `layout right`，或 `down`、`up`、`left` |
| 图片 | `image 名字 src=assets/photo.jpg`，SVG 也可以；`opacity=0.4` 让它变淡 |
| 思维导图 | `mindmap 名字 "- 根\n  - 分支"`，再用 `layout=both`、`left`、`down` 或 `up` 指定往哪边长 |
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
| 放图片 | 能 | 流程图里能 | 能 |
| 放别的文件和网页 | 不能 | 不能 | 能 |
| 由数据和日期生成图表 | 不能 | 能 | 不能 |
| 现在哪里能显示 | handy.md | GitHub 等很多地方 | Obsidian 等应用 |

**适合用 Board**：一张图从几行文字开始，由你或大语言模型写出来，之后你还想亲手摆一摆、画几笔，并把它留在 Markdown 文件里。

**适合用 Mermaid**：饼图、带真实日期的甘特图这类图表，或者现在就要在 GitHub 上显示出来。**适合用 JSON Canvas**：要摆放的是文件和网页。

第 1 版有意不包括画框、旋转、富文本和链接。规范里写了[以后的版本可以怎样加上它们](SPEC.md#17-what-version-1-leaves-out)。

## 让 AI 应用写画板

这个仓库带一个 [skill](skills/board/SKILL.md)，教 AI 应用写画板、改画板。写的时候不需要 handy.md，要看到画出来的样子，需要一个能画画板的应用。

- **Claude Code**：输入 `/plugin install board --marketplace handymd/board`。
- **其他支持 skill 的应用**：把 [`skills/board`](skills/board) 文件夹复制到该应用存放 skill 的位置。

## 怎样实现

可以先做“核心读取”，再按需要往上加：

| 级别 | 做什么 | 用什么检查 |
|---|---|---|
| **核心读取**（core reader） | 读懂每一行，不认识的内容原样保留 | [`tests/read`](tests/README.md)：33 块画板，以及各自该读出什么 |
| **核心渲染**（core renderer） | 还能画 16 种形状和连线，并安排没写位置的东西 | [`tests/render`](tests/render/README.md)：22 块画板，各自该画出什么，以及检查脚本 |
| **完整**（full） | 还能画另外 45 种形状、思维导图、图片、手写和时序图 | 同样的测试，一项也不跳过 |

怎样排版由各个渲染器自己决定：两个渲染器画出的节点和连线相同，像素不必相同。通过了某一级的测试，就可以用级别的名字说明，例如“Board version 1, core renderer”。各级别的定义见[规范第 16 节](SPEC.md#16-conformance)。

用这里的渲染器把画板画成 SVG，需要 Node.js 22 或更新的版本：

```sh
node src/cli.mjs --background examples/feedback.board > feedback.svg
```

`--dark` 按深色页面来画；`--page=#ffffff` 指定页面颜色，连线标签的底色也用它。读不懂的行会报告成 `文件:行号: error: 原因`。在浏览器或程序里，调用 [`src/render.mjs`](src/render.mjs) 的 `render(source, options)`。

想在浏览器里试，运行 `node gallery/serve.mjs`，打开 <http://127.0.0.1:4173/playground/>：边写边画，每一行有什么问题都会说明，可以存成 SVG 或 PNG，也可以分享成一个装着整块画板的链接。点**手动调整**，画板会在 [handy.md 网页版](https://app.handy.md/app)里新建成一篇笔记，在那里拖动图形，不用注册。

### 已有的实现

| 名称 | 级别 | 许可 |
|---|---|---|
| 笔记应用 [handy.md](https://handy.md) | 完整，并且能编辑 | 不开源 |
| [`src`](src)，JavaScript，不依赖任何包 | 完整，输出 SVG | Apache 2.0 |

做了新的实现，请[告诉我们](../../issues/new?template=implementation.yml)，我们会列在这里。

## 格式怎样改动

这个格式由 handy.md 发起和维护。改动在 [issue](../../issues) 里讨论，中文英文都可以；每次改动都会同时更新规范和测试。

- **第 1 版发布之前**，名字和细节仍可能改动，但用过的名字会一直读得懂。
- **发布之后**，按第 1 版写的画板一直有效。以后的版本只增加种类和选项，[旧的读取程序会原样保留它们，并跳过不认识的部分](SPEC.md#171-how-a-later-version-can-add-to-the-format)。

应用本身的问题，请到[它自己的仓库](https://github.com/handymd/handy.md/issues)反馈。

## 许可

[Apache License 2.0](LICENSE)，适用于这个仓库里的全部内容，但不授予使用 handy.md 名称和图标的权利。
