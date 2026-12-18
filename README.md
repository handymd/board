# Board

**A plain-text format for boards: shapes, sticky notes and the lines between them, in a fenced block of a Markdown file.**

You say what there is and what joins what. Whatever draws the board works out where things go. Once you move things by hand, their positions are written into the same text.

> **Status: draft of version 1.** The format is in use in [handy.md](https://handy.md), a Markdown notes app. Read the [specification](SPEC.md). Details can still change until version 1 is published. There is no standalone parser or renderer yet.

## An example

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

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/feedback-dark.png">
  <img src="examples/feedback-light.png" width="420" alt="The board drawn: feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back.">
</picture>

## Why another format

- **Written without coordinates.** A person or a language model writes the nodes and the lines, and no positions.
- **Still yours to arrange.** Drag a shape, and the board keeps where you put it. The same text holds both kinds of board.
- **Readable as it is.** One item a line, so it can be read, searched and compared in any text editor. An app that doesn't know the format shows a code block.

[Mermaid](https://mermaid.js.org) describes many more kinds of diagram, and lays them out for you. [JSON Canvas](https://jsoncanvas.org) stores cards that you place. Board is for diagrams that start as text and are then arranged by hand.

## The format in short

One item a line. Later lines are drawn on top. `#` starts a comment line.

| Line | Form |
|---|---|
| A node | `kind name "text"` |
| A line between nodes | `name -> name "label"` |
| A direction | `layout down`, `right`, `up`, `left` or `sequence` |
| A group | `group name: member member` |

**Nodes.** A name is letters, digits, `-` and `_`, in any script. A node without a text shows its name. Common kinds are `round-rect`, `rect`, `capsule`, `diamond`, `ellipse`, `circle`, `cylinder`, `parallelogram`, `hexagon`, `document`, `cloud`, `actor`, `note` and `text`. In a text, `\n` is a new line.

**Lines.** The arrows are `->`, `<-`, `<->` and `--`. A name that no node line declares becomes a rounded box that shows its name, so `a -> b` alone is a board.

**Options** follow the text:

| Option | Values |
|---|---|
| `fill=` `stroke=` `color=` | `gray`, `purple`, `blue`, `indigo`, `green`, `yellow`, `red` or `orange`, each also with `-soft`; or `#rrggbb` |
| `dashed` `dotted` | on an outline or a line |
| `bold` `italic` `size=18` `align=left` | on a node's text |
| `start=` `end=` | a line's heads: `none`, `arrow`, `triangle`, `triangle-open`, `circle`, `circle-open`, `diamond`, `diamond-open` |

Colors are names, so that a board can follow a light or a dark page.

**Positions** are optional. A node that was placed has its top left corner and its size after its name: `rect a 40,20 150x56 "Text"`.

**Habits are welcome.** A reader also takes Mermaid's `-->` and `a -->|yes| b`, `a->b`, `a -> b: yes`, chains such as `a -> b -> c`, other names for kinds (`box`, `db`, `circle`) and `direction LR`.

**Nothing is lost.** A kind, an option or a color that a reader doesn't know is kept in the line, and the rest of the line is drawn. A line that can't be read is kept as it is. A board that nobody changed is written back byte for byte.

The [specification](SPEC.md) has the rest.

## More examples

| Board | What it shows |
|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/shop-dark.png"><img src="examples/shop-light.png" width="380" alt="The parts of a shop: customers, an API, two services with a database each, and a queue that leads to email."></picture> | An architecture diagram.<br>[`shop.board`](examples/shop.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/sign-in-dark.png"><img src="examples/sign-in-light.png" width="380" alt="A sequence diagram of signing in with a code sent by email."></picture> | A sequence diagram.<br>[`sign-in.board`](examples/sign-in.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/placed-dark.png"><img src="examples/placed-light.png" width="380" alt="A board arranged by hand: a sticky note leads to two boxes, and the boxes to an ellipse."></picture> | Placed by hand.<br>[`placed.board`](examples/placed.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/balcony-dark.png"><img src="examples/balcony-light.png" width="380" alt="A drawing by hand: three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."></picture> | Handwriting: a pen whose width varies, a highlighter, and a group for each drawing.<br>[`balcony.board`](examples/balcony.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/kyoto-dark.png"><img src="examples/kyoto-light.png" width="380" alt="A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."></picture> | A mind map: one `mindmap` node, whose text is a list. Lines join two of its parts to sticky notes.<br>[`kyoto.board`](examples/kyoto.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/birthday-dark.png"><img src="examples/birthday-light.png" width="380" alt="Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."></picture> | Text boxes, sticky notes, colors and outlines.<br>[`birthday.board`](examples/birthday.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/ways-to-work-dark.png"><img src="examples/ways-to-work-light.png" width="380" alt="Home and work joined by a bus line with right angles, a curve through a park, a dotted straight line and a line by the bakery."></picture> | Every route, turns made by hand, and heads.<br>[`ways-to-work.board`](examples/ways-to-work.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/flat-dark.png"><img src="examples/flat-light.png" width="380" alt="The plan of a flat: three rooms with furniture in them."></picture> | Placed by hand. Groups keep furniture together, and the walls are locked.<br>[`flat.board`](examples/flat.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/sourdough-dark.png"><img src="examples/sourdough-light.png" width="300" alt="A state diagram of a sourdough starter: hungry, fed, ripe, asleep in the fridge."></picture> | A state diagram.<br>[`sourdough.board`](examples/sourdough.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/playlist-dark.png"><img src="examples/playlist-light.png" width="380" alt="A class diagram of a music player: playlists and albums have tracks, and songs and episodes are tracks."></picture> | A class diagram.<br>[`playlist.board`](examples/playlist.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/family-dark.png"><img src="examples/family-light.png" width="380" alt="A family tree of three generations."></picture> | A tree, written as little more than its lines.<br>[`family.board`](examples/family.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/half-marathon-dark.png"><img src="examples/half-marathon-light.png" width="380" alt="A timeline from September to April."></picture> | A timeline, written as a chain.<br>[`half-marathon.board`](examples/half-marathon.board) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/moving-dark.png"><img src="examples/moving-light.png" width="380" alt="A large flow chart of moving house, from the first idea to the housewarming."></picture> | A large board: 31 nodes, and no positions.<br>[`moving.board`](examples/moving.board) |

The pictures were drawn by handy.md.

## What there is

- **[The specification](SPEC.md)**, version 1. It has a core of 16 kinds that is quick to implement, and extensions: 63 more kinds, mind maps, handwriting and sequence diagrams.
- **[Test files](tests)**: 22 boards with the answer a reader gives for each, so that an implementation can check itself.
- **[Tests for renderers](tests/render)**: 20 boards with what any renderer draws of each, wherever it puts things, and a script that checks a renderer against them.
- **[Examples](examples)**: 14 boards, each with its picture in a light and a dark appearance.

Automatic layout is left to each renderer: two of them should show the same nodes and lines, not the same pixels.

## What is planned

- **A parser and a renderer** in TypeScript, for web pages and plugins.

## Taking part

[Open an issue](../../issues) to ask about the format, suggest a change or tell us about an implementation. English and Chinese are both fine. Problems with the handy.md app belong in [its own repository](https://github.com/handymd/handy.md/issues).

## License

[Apache License 2.0](LICENSE). It covers everything in this repository, and doesn't grant rights to the handy.md name or icon.
