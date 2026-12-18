# Board

**An open plain-text format for diagrams that you write as text and then arrange by hand.**

English | [简体中文](README.zh-Hans.md)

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

A board is a fenced block in a Markdown file, with one item a line: shapes, sticky notes, handwriting, mind maps and the lines between them. An app that doesn't know the format shows readable text.

> **Status: draft of version 1.** [handy.md](https://handy.md), a Markdown notes app, reads, writes and draws it. There is no other implementation yet, and details can change until version 1 is published.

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

<table>
<tr>
<td width="50%" valign="top">
<b>Handwriting</b> · <a href="examples/balcony.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/balcony-dark.png"><img src="examples/balcony-light.png" width="390" alt="A drawing by hand: three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."></picture>
</td>
<td width="50%" valign="top">
<b>Mind maps</b> · <a href="examples/kyoto.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/kyoto-dark.png"><img src="examples/kyoto-light.png" width="390" alt="A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."></picture>
</td>
</tr>
<tr>
<td valign="top">
<b>Text and sticky notes</b> · <a href="examples/birthday.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/birthday-dark.png"><img src="examples/birthday-light.png" width="390" alt="Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."></picture>
</td>
<td valign="top">
<b>Flow charts and architecture</b> · <a href="examples/shop.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/shop-dark.png"><img src="examples/shop-light.png" width="250" alt="The parts of a shop: customers, an API, two services with a database each, and a queue that leads to email."></picture>
</td>
</tr>
<tr>
<td valign="top">
<b>Class diagrams</b> · <a href="examples/playlist.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/playlist-dark.png"><img src="examples/playlist-light.png" width="340" alt="A class diagram of a music player: playlists and albums have tracks, and songs and episodes are tracks."></picture>
</td>
<td valign="top">
<b>State diagrams</b> · <a href="examples/sourdough.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/sourdough-dark.png"><img src="examples/sourdough-light.png" width="260" alt="The states of a sourdough starter, from new to baked, with the ways back to hungry."></picture>
</td>
</tr>
<tr>
<td valign="top">
<b>Comparisons and cards</b> · <a href="examples/coast.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/coast-dark.png"><img src="examples/coast-light.png" width="390" alt="A trip to the coast by train and by car compared: how long, what it costs, on the way, and coming home."></picture>
</td>
<td valign="top">
<b>Simple charts</b> · <a href="examples/reading.board">text</a><br><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="examples/reading-dark.png"><img src="examples/reading-light.png" width="320" alt="A bar chart of the books finished in each month from January to June, the most in June."></picture>
</td>
</tr>
</table>

**[All the examples](examples/README.md)** have their text beside the picture: also a sequence diagram, a floor plan, a family tree, a timeline, routes and arrowheads, and a board of 31 nodes. handy.md drew the pictures.

## The format in short

| You want | You write |
|---|---|
| A shape | `kind name "text"`, such as `cylinder db "Orders"` |
| A line between two | `a -> b "label"`, or `<-`, `<->` and `--` |
| A color or a style | options at the end: `fill=blue-soft` `color=red` `opacity=0.4` `dashed` `bold` |
| Another direction | `layout right`, or `down`, `up`, `left` |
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
| Files and web pages on it | no | no | yes |
| Charts of numbers and dates | no | yes | no |
| Where it is drawn today | handy.md | GitHub and many other places | Obsidian and other apps |

**Choose Board** when a diagram starts as a few lines of text, from you or from a language model, and you then want to arrange it, draw on it and keep it in a Markdown file.

**Choose Mermaid** for Gantt charts, pie charts and the like, or when the diagram must show on GitHub today. **Choose JSON Canvas** to lay out files, pictures and web pages.

Version 1 leaves out pictures, frames, rotation, rich text and links on purpose. The specification says [how a later version can add them](SPEC.md#17-what-version-1-leaves-out).

## Writing boards with an AI app

This repository has a [skill](skills/board/SKILL.md) that teaches an AI app to write and change boards. An AI app can write a board without handy.md; seeing it drawn takes an app that draws boards.

- **Claude Code:** type `/plugin install board --marketplace handymd/board`.
- **Other apps that read skills:** copy the folder [`skills/board`](skills/board) to where the app keeps its skills.

## Implementing it

Start with a core reader, and add the rest as you need it:

| Level | What it does | Check it with |
|---|---|---|
| **Core reader** | reads every line, and keeps what it doesn't know | [`tests/read`](tests/README.md): 30 boards and what is read from each |
| **Core renderer** | also draws 16 kinds and the lines, and places what has no position | [`tests/render`](tests/render/README.md): 21 boards, what is drawn of each, and a script that checks it |
| **Full** | also draws 45 more kinds, mind maps, handwriting and sequence diagrams | the same tests, with none left out |

Layout is each renderer's own: two of them show the same nodes and lines, not the same pixels. If yours passes the tests of a level, say so by its name: "Board version 1, core renderer". The [conformance section](SPEC.md#16-conformance) defines the levels.

### Implementations

| Name | Level | License |
|---|---|---|
| [handy.md](https://handy.md), a notes app | full, and an editor | closed source |

[Tell us about yours](../../issues/new?template=implementation.yml) to have it listed. A parser and a renderer in TypeScript, for web pages and plugins, are planned here.

## How the format changes

handy.md started the format and looks after it. Changes are discussed in [issues](../../issues), in English or Chinese, and each one changes the specification and the tests together.

- **Until version 1 is published**, names and details can still change. Names that were in use stay readable.
- **After that**, a board written for version 1 stays valid. Later versions add kinds and options, which [earlier readers keep and pass over](SPEC.md#171-how-a-later-version-can-add-to-the-format).

Problems with the app belong in [its own repository](https://github.com/handymd/handy.md/issues).

## License

[Apache License 2.0](LICENSE). It covers everything in this repository, and doesn't grant rights to the handy.md name or icon.
