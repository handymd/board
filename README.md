<div align="center">

<img src="images/icon.svg" width="96" height="96" alt="">

# Board

**An open plain-text format for diagrams that you write as text and then arrange by hand.**

A board is a fenced block in a Markdown file, with one item a line: shapes, sticky notes, pictures, handwriting, mind maps and the lines between them. An app that doesn't know the format shows readable text.

English · [简体中文](README.zh-Hans.md)

[Website](https://handy.md/board) · [Playground](https://handy.md/board/playground) · [Specification](SPEC.md) · [Examples](examples/README.md)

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
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/feedback-dark.png"><img src="examples/feedback-light.png" width="330" alt="The board drawn: feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back."></picture>
</td>
</tr>
</table>

</div>

> **Status: draft of version 1.** [handy.md](https://handy.md), a Markdown notes app, reads, writes and draws it. This repository includes a JavaScript reader and a renderer that draws a board as an SVG. Details can change until version 1 is published.

### Try it locally

Use Node.js 22 or newer. No installation of packages is needed.

```sh
node tests/check.mjs
node src/cli.mjs examples/feedback.board > feedback.svg
node gallery/serve.mjs
```

Open the [read-only gallery](http://127.0.0.1:4173/) to compare the SVG preview with handy.md's reference pictures. The CLI also reads Board text from standard input. See [test coverage and limitations](tests/README.md).

For Obsidian, there is a free [read-only plugin](obsidian/README.md) that shows boards with this renderer.

**Use it:** [one board in three steps](#one-board-in-three-steps) · [what it can draw](#what-it-can-draw) · [the format in short](#the-format-in-short) · [when to use something else](#when-to-use-it-and-when-not)<br>
**Build on it:** [specification](SPEC.md) · [implementing it](#implementing-it) · [tests](tests) · [how it changes](#how-the-format-changes)

## One board in three steps

**1. Say what leads to what.** Four lines are a whole board. A name that only a line mentions becomes a box.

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
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/saturday/1-lines-dark.png"><img src="examples/saturday/1-lines-light.png" width="170" alt="Four boxes: weather leads to hike when dry and to museum in the rain, and both lead to dinner."></picture>
</td>
</tr>
</table>

**2. Say what things are.** Give a name a shape, a text and a color. The lines stay as they were.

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
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/saturday/2-shapes-dark.png"><img src="examples/saturday/2-shapes-light.png" width="270" alt="The same board with shapes: a diamond that asks for the weather, two rounded boxes, and dinner in a yellow capsule."></picture>
</td>
</tr>
</table>

**3. Move things where you want them.** An editor writes each position and size into the same lines, so the arrangement is kept. The last line is a sticky note, added on the way.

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

<picture><source media="(prefers-color-scheme: dark)" srcset="examples/saturday/3-arranged-dark.png"><img src="examples/saturday/3-arranged-light.png" width="560" alt="The same board arranged from left to right by hand, with a sticky note above it."></picture>

## What it can draw

Each scene below has its text beside the picture. The app arranges most of them. Where a name has a †, each thing says where it is, because places mean something there or no layout does it yet. [The index](examples/README.md) says how each is written.

<!-- scenes -->

### Flows and processes

<table><tr>
<td width="33%" valign="top"><b>Flow chart</b><br><br><a href="examples/flows.md#flow-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/feedback-dark.png"><img src="examples/feedback-light.png" width="250" alt="Feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back."></picture></a></td>
<td width="33%" valign="top"><b>Activity diagram</b><br><br><a href="examples/flows.md#activity-diagram"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/bookshop-dark.png"><img src="examples/bookshop-light.png" width="250" alt="An order is packed, invoiced and labelled at the same time, then checked for size."></picture></a></td>
<td width="33%" valign="top"><b>Decision tree</b><br><br><a href="examples/flows.md#decision-tree"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/way-to-go-dark.png"><img src="examples/way-to-go-light.png" width="250" alt="How to get there: on foot, by bus, by car or by bike, by distance, rain and bags."></picture></a></td>
</tr></table>

[Flow chart](examples/flows.md#flow-chart) · [Swimlanes](examples/flows.md#swimlanes) · [Activity diagram](examples/flows.md#activity-diagram) · [Business process](examples/flows.md#business-process) · [Decision tree](examples/flows.md#decision-tree) · [Release pipeline](examples/flows.md#release-pipeline) · [Data pipeline](examples/flows.md#data-pipeline) · [Value stream](examples/flows.md#value-stream) · [AI agent](examples/flows.md#ai-agent) · [Large flow chart](examples/flows.md#large-flow-chart)

### Software

<table><tr>
<td width="33%" valign="top"><b>Sequence diagram</b><br><br><a href="examples/software.md#sequence-diagram"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/sign-in-dark.png"><img src="examples/sign-in-light.png" width="250" alt="Signing in with a code sent by email, as messages between a user, an app and a server."></picture></a></td>
<td width="33%" valign="top"><b>Entity relationship diagram</b><br><br><a href="examples/software.md#entity-relationship-diagram"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/loans-dark.png"><img src="examples/loans-light.png" width="250" alt="The tables of a library: members, loans, copies, books and authors."></picture></a></td>
<td width="33%" valign="top"><b>C4 containers</b><br><br><a href="examples/software.md#c4-containers"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/containers-dark.png"><img src="examples/containers-light.png" width="250" alt="A cloud with a frontend and a backend in it, a browser and a phone outside, and a payment service."></picture></a></td>
</tr></table>

[Sequence diagram](examples/software.md#sequence-diagram) · [Class diagram](examples/software.md#class-diagram) · [Class diagram, arranged](examples/software.md#class-diagram-arranged)† · [Object diagram](examples/software.md#object-diagram) · [Entity relationship diagram](examples/software.md#entity-relationship-diagram) · [State diagram](examples/software.md#state-diagram) · [Use case diagram](examples/software.md#use-case-diagram) · [Component diagram](examples/software.md#component-diagram) · [Deployment diagram](examples/software.md#deployment-diagram) · [Architecture](examples/software.md#architecture) · [C4 containers](examples/software.md#c4-containers)† · [Microservices](examples/software.md#microservices) · [Robustness diagram](examples/software.md#robustness-diagram) · [Event model](examples/software.md#event-model) · [Requirements](examples/software.md#requirements) · [Git branches](examples/software.md#git-branches)† · [Packet](examples/software.md#packet) · [Syntax diagram](examples/software.md#syntax-diagram) · [Blocks](examples/software.md#blocks)

### Engineering and planning

<table><tr>
<td width="33%" valign="top"><b>Fishbone</b><br><br><a href="examples/engineering.md#fishbone"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/late-dark.png"><img src="examples/late-light.png" width="250" alt="Causes of late deliveries in six groups along a spine."></picture></a></td>
<td width="33%" valign="top"><b>Fault tree</b><br><br><a href="examples/engineering.md#fault-tree"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/no-light-dark.png"><img src="examples/no-light-light.png" width="250" alt="Why there is no light in a room: the bulb is dead, or the power cut and the battery is flat."></picture></a></td>
<td width="33%" valign="top"><b>Gantt chart</b><br><br><a href="examples/engineering.md#gantt-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/plan-dark.png"><img src="examples/plan-light.png" width="250" alt="A plan of eight weeks from research to launch."></picture></a></td>
</tr></table>

[Network](examples/engineering.md#network) · [Data flow diagram](examples/engineering.md#data-flow-diagram) · [Control loop](examples/engineering.md#control-loop)† · [Fault tree](examples/engineering.md#fault-tree) · [Fishbone](examples/engineering.md#fishbone)† · [Critical path](examples/engineering.md#critical-path) · [Gantt chart](examples/engineering.md#gantt-chart)† · [Roadmap](examples/engineering.md#roadmap) · [Floor plan](examples/engineering.md#floor-plan)† · [Labelled drawing](examples/engineering.md#labelled-drawing)†

### Mind maps

<table><tr>
<td width="33%" valign="top"><b>Trip</b><br><br><a href="examples/mind-maps.md#trip"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/kyoto-dark.png"><img src="examples/kyoto-light.png" width="250" alt="A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."></picture></a></td>
<td width="33%" valign="top"><b>Meeting notes</b><br><br><a href="examples/mind-maps.md#meeting-notes"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/meeting-dark.png"><img src="examples/meeting-light.png" width="250" alt="A team meeting: what was decided and what was dropped, two tasks, one of them done, and a question."></picture></a></td>
<td width="33%" valign="top"><b>Work breakdown</b><br><br><a href="examples/mind-maps.md#work-breakdown"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/shed-tasks-dark.png"><img src="examples/shed-tasks-light.png" width="250" alt="A garden shed broken down into plan, base, build and finish, with the plan and the digging done."></picture></a></td>
</tr></table>

[Trip](examples/mind-maps.md#trip)† · [Meeting notes](examples/mind-maps.md#meeting-notes) · [Book notes](examples/mind-maps.md#book-notes) · [Work breakdown](examples/mind-maps.md#work-breakdown) · [Weighing a choice](examples/mind-maps.md#weighing-a-choice) · [Study outline](examples/mind-maps.md#study-outline) · [Folders and files](examples/mind-maps.md#folders-and-files) · [Both sides of the root](examples/mind-maps.md#both-sides-of-the-root) · [Branches on both sides](examples/mind-maps.md#branches-on-both-sides)†

### Comparisons, cards and charts

<table><tr>
<td width="33%" valign="top"><b>Comparison</b><br><br><a href="examples/cards-and-charts.md#comparison"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/coast-dark.png"><img src="examples/coast-light.png" width="250" alt="A trip to the coast by train and by car compared: how long, what it costs, on the way, and coming home."></picture></a></td>
<td width="33%" valign="top"><b>Kanban</b><br><br><a href="examples/cards-and-charts.md#kanban"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/kanban-dark.png"><img src="examples/kanban-light.png" width="250" alt="Nine cards in four columns: to do, doing, to check and done."></picture></a></td>
<td width="33%" valign="top"><b>Bar chart</b><br><br><a href="examples/cards-and-charts.md#bar-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/reading-dark.png"><img src="examples/reading-light.png" width="250" alt="A bar chart of the books finished in each month from January to June, the most in June."></picture></a></td>
</tr></table>

[Comparison](examples/cards-and-charts.md#comparison) · [Kanban](examples/cards-and-charts.md#kanban) · [Retrospective](examples/cards-and-charts.md#retrospective) · [User journey](examples/cards-and-charts.md#user-journey) · [Key numbers](examples/cards-and-charts.md#key-numbers) · [Steps](examples/cards-and-charts.md#steps) · [Timeline](examples/cards-and-charts.md#timeline)† · [Milestones](examples/cards-and-charts.md#milestones) · [Bar chart](examples/cards-and-charts.md#bar-chart) · [Parts of a whole](examples/cards-and-charts.md#parts-of-a-whole) · [Treemap](examples/cards-and-charts.md#treemap)† · [Two sets of numbers](examples/cards-and-charts.md#two-sets-of-numbers)† · [Funnel](examples/cards-and-charts.md#funnel) · [Pyramid](examples/cards-and-charts.md#pyramid)† · [Iceberg](examples/cards-and-charts.md#iceberg)† · [Cycle](examples/cards-and-charts.md#cycle)† · [Quadrants](examples/cards-and-charts.md#quadrants)† · [Kinds of problem](examples/cards-and-charts.md#kinds-of-problem)† · [Value chain map](examples/cards-and-charts.md#value-chain-map)† · [Venn diagram](examples/cards-and-charts.md#venn-diagram)† · [Business model canvas](examples/cards-and-charts.md#business-model-canvas)† · [Recipe card](examples/cards-and-charts.md#recipe-card)†

### People and drawing by hand

<table><tr>
<td width="33%" valign="top"><b>Handwriting</b><br><br><a href="examples/people-and-drawings.md#handwriting"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/balcony-dark.png"><img src="examples/balcony-light.png" width="250" alt="Three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."></picture></a></td>
<td width="33%" valign="top"><b>Text and sticky notes</b><br><br><a href="examples/people-and-drawings.md#text-and-sticky-notes"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/birthday-dark.png"><img src="examples/birthday-light.png" width="250" alt="Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."></picture></a></td>
<td width="33%" valign="top"><b>Family tree</b><br><br><a href="examples/people-and-drawings.md#family-tree"><picture><source media="(prefers-color-scheme: dark)" srcset="examples/family-dark.png"><img src="examples/family-light.png" width="250" alt="A family tree of three generations."></picture></a></td>
</tr></table>

[Family tree](examples/people-and-drawings.md#family-tree) · [Organization chart](examples/people-and-drawings.md#organization-chart) · [Handwriting](examples/people-and-drawings.md#handwriting) · [Pictures](examples/people-and-drawings.md#pictures)† · [Text and sticky notes](examples/people-and-drawings.md#text-and-sticky-notes)† · [Placed nodes](examples/people-and-drawings.md#placed-nodes)† · [Routes and arrowheads](examples/people-and-drawings.md#routes-and-arrowheads)†

<!-- /scenes -->

### If you know Mermaid

[Every kind of diagram in Mermaid 13](examples/mermaid.md) has its answer:

| | |
|---|---|
| **The app arranges it** | flowchart, swimlanes, sequence, ZenUML, class, state, entity relationship, use case, requirement, architecture, block, agentflow, event modeling, packet, railroad, mindmap, TreeView, JSON and YAML, kanban, timeline, user journey, XY chart (bars only) |
| **You give the places** | C4, git graph, fishbone, Gantt, quadrant, Cynefin, Wardley, Venn, treemap |
| **Not drawn** | pie, radar, Sankey |

### What it doesn't draw

- **Charts from data.** A board has no axes, dates or line graphs. Bars are rectangles whose sizes you work out.
- **Symbols of a trade.** There are none for electric circuits, logic gates, piping or BPMN's events. Shapes with a text stand in for them.
- **Frames that fit themselves** around other nodes, such as a loop in a sequence diagram, a state inside a state, or a lane's outline. A rectangle you place does it by hand.
- **Crow's feet** at the end of a line. Write `1 : N` on it.

## The format in short

| You want | You write |
|---|---|
| A shape | `kind name "text"`, such as `cylinder db "Orders"` |
| A line between two | `a -> b "label"`, or `<-`, `<->` and `--` |
| A color or a style | options at the end: `fill=blue-soft` `color=red` `opacity=0.4` `dashed` `bold` |
| Another direction | `layout right`, or `down`, `up`, `left` |
| A picture | `image name src=assets/photo.jpg`, also an SVG; `opacity=0.4` fades it |
| A mind map | `mindmap name "- Root\n  - Branch"`, and `layout=both`, `left`, `down` or `up` for the way it grows |
| A sequence diagram | `layout sequence` |
| Things side by side, one under another, or in a grid | `row name: a b c`, `column name: a b c`, `grid name 3: a b c d e f` |
| Things that move together | `group name: a b c` |
| A fixed place and size | `rect a 40,20 150x56 "Text"` |
| A comment | `# at the start of a line` |

- **Common kinds:** `round-rect`, `rect`, `capsule`, `diamond`, `ellipse`, `cylinder`, `document`, `cloud`, `actor`, `note` and `text`. See [all 61 in one picture](SPEC.md#72-other-kinds).
- **Colors:** `gray`, `purple`, `blue`, `indigo`, `green`, `yellow`, `red` and `orange`, each also with `-soft`, so that a board can follow a light or a dark page. `#rrggbb` works too.
- **Habits from other tools work:** `a --> b`, `a -->|yes| b`, `a -> b: yes`, `a -> b -> c`, `box`, `db`.
- **Nothing is lost.** What a reader doesn't know or can't read stays in the text, and a line nobody changed is written back byte for byte.

The [specification](SPEC.md) has the rest.

## When to use it, and when not

| | Board | [Mermaid](https://mermaid.js.org) | [JSON Canvas](https://jsoncanvas.org) |
|---|---|---|---|
| Written as | a line for each item | a syntax for each kind of diagram | JSON |
| Who places things | the renderer, then you, anywhere | the renderer, or you by row and column | you, anywhere |
| Strokes drawn with a pen | yes | no | no |
| Pictures on it | yes | in flowcharts | yes |
| Other files and web pages on it | no | no | yes |
| Charts made from numbers and dates | no | yes | no |
| Where it is drawn today | handy.md | GitHub and many other places | Obsidian and other apps |

**Choose Board** when a diagram starts as a few lines of text, from you or from a language model, and you then want to arrange it, draw on it and keep it in a Markdown file.

**Choose Mermaid** for pie charts, for Gantt charts with real dates and the like, or when the diagram must show on GitHub today. **Choose JSON Canvas** to lay out files and web pages.

Version 1 leaves out frames, rotation, rich text and links on purpose. The specification says [how a later version can add them](SPEC.md#17-what-version-1-leaves-out).

## Writing boards with an AI app

This repository has a [skill](skills/board/SKILL.md) that teaches an AI app to write and change boards. An AI app can write a board without handy.md; seeing it drawn takes an app that draws boards.

- **Claude Code:** type `/plugin install board --marketplace handymd/board`.
- **Other apps that read skills:** copy the folder [`skills/board`](skills/board) to where the app keeps its skills.

## Implementing it

Start with a core reader, and add the rest as you need it:

| Level | What it does | Check it with |
|---|---|---|
| **Core reader** | reads every line, and keeps what it doesn't know | [`tests/read`](tests/README.md): 33 boards and what is read from each |
| **Core renderer** | also draws 16 kinds and the lines, and places what has no position | [`tests/render`](tests/render/README.md): 22 boards, what is drawn of each, and a script that checks it |
| **Full** | also draws 45 more kinds, mind maps, pictures, handwriting and sequence diagrams | the same tests, with none left out |

Layout is each renderer's own: two of them show the same nodes and lines, not the same pixels. If yours passes the tests of a level, say so by its name: "Board version 1, core renderer". The [conformance section](SPEC.md#16-conformance) defines the levels.

To draw a board as an SVG with the renderer here, with Node.js 22 or later:

```sh
node src/cli.mjs --background examples/feedback.board > feedback.svg
```

`--dark` draws it for a dark page, and `--page=#ffffff` sets the page's color, which also lies behind the labels of lines. A line that can't be read is reported as `file:line: error: why`. In a browser or a program, call `render(source, options)` from [`src/render.mjs`](src/render.mjs).

To try boards in a browser, run `node gallery/serve.mjs` and open <http://127.0.0.1:4173/playground/>: a board is drawn as you type, with what is wrong with each line, and is saved as an SVG or a PNG or shared as a link that holds the whole board. **Arrange by hand** opens it as a new note in [handy.md on the web](https://app.handy.md/app), where shapes are dragged; it needs no account.

### Implementations

| Name | Level | License |
|---|---|---|
| [handy.md](https://handy.md), a notes app | full, and an editor | closed source |
| [`src`](src), in JavaScript with no packages | full, to SVG | Apache 2.0 |

[Tell us about yours](../../issues/new?template=implementation.yml) to have it listed.

## How the format changes

handy.md started the format and looks after it. Changes are discussed in [issues](../../issues), in English or Chinese, and each one changes the specification and the tests together.

- **Until version 1 is published**, names and details can still change. Names that were in use stay readable.
- **After that**, a board written for version 1 stays valid. Later versions add kinds and options, which [earlier readers keep and pass over](SPEC.md#171-how-a-later-version-can-add-to-the-format).

Problems with the app belong in [its own repository](https://github.com/handymd/handy.md/issues).

## License

[Apache License 2.0](LICENSE). It covers everything in this repository, and doesn't grant rights to the handy.md name or icon.
