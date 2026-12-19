# Tests for renderers

Each `.board` file here is a board, and its `.json` file says what any renderer draws of it. Where things go is each renderer's choice, so no answer compares pixels or the positions a layout chose. An answer says which nodes and lines there are, in which order, with which heads and dashes, and what stays where it was put.

The answers were written by hand from the [specification](../../SPEC.md). handy.md's renderer meets all of them.

Colors, fonts, line widths and the exact outline of a shape aren't covered. The pictures in [`examples`](../../examples) and [`spec`](../../spec) show how handy.md draws them.

## Checking a renderer

1. For each `.board` file, lay the board out and write a report of what is drawn, `name.drawn.json`, into a folder of your own.
2. Run the script, which needs only Node.js:

   ```
   node tests/render/check.mjs my-reports
   ```

It prints what is wrong with each board, and ends with status 1 if anything is. A line that starts with `look:` is not a mistake by the specification, but is worth looking at: a line that goes through a node, or a label over one.

A renderer that leaves out an extension skips its boards: `--without=sequence,mindmap,ink`.

## The report

```json
{
  "drawn": [
    { "node": "a", "shape": "rect", "box": [0, 0, 120, 60], "text": "Soil", "dash": "solid" },
    { "from": "a", "to": "b", "points": [[60, 60], [60, 100]], "start": "none", "end": "arrow", "dash": "dashed", "label": "yes" }
  ]
}
```

`drawn` lists what is drawn, from the bottom to the top. Positions are in board units.

A **node** has:

- `node`: its name.
- `shape`: the kind it is drawn as, by any name the specification has for it. A kind the renderer doesn't know is drawn as `rect`.
- `box`: its left, top, width and height.
- `text`: the text it shows, all of it. Absent when it shows none.
- `textBox`, optional: the box around the text as it is set. With it, the script checks that a node sized to its text holds the text.
- `dash`: its outline, `solid`, `dashed` or `dotted`.
- `parts`, for a mind map: the box of each of its nodes, the root first.
- `highlight`, for `ink`: `true` for a highlighter.

A **line between nodes** has:

- `from` and `to`: its ends as the board writes them, such as `a`, `a.top@0.25`, `m/2.right` or `300,100`.
- `points`: the way it goes, from where it meets its first end to where it meets its last. For a straight or a right-angled line, its ends and turns, before any corner is rounded. For a curve, enough points along it to show its shape.
- `start` and `end`: its heads.
- `dash` and `label`.
- `labelBox`, optional: the box around the label.

An item the renderer adds of its own, such as a lifeline in a sequence diagram, has `"own": true` and isn't compared.

## The answer

`draws` lists the items in the order they are drawn. `"implied": true` marks a node that only lines name. The specification doesn't say where it comes in the order, so it may be anywhere in the report.

| Field | What is checked |
|---|---|
| `node`, `from`, `to` | Each item is drawn once, in this order, and nothing else is drawn |
| `shape`, `text`, `dash`, `start`, `end`, `label` | The report says the same. An answer without a `text` or a `label` means that none is shown |
| `at`, `size` | The node is where its line puts it, and as large |
| `square` | The node is as high as it is wide |
| `route`, `via` | An `elbow` or `sharp` line has only right angles, a `straight` one doesn't bend between its turns, a `curve` does. The line passes each `via` in order |
| `parts`, `root` | A mind map has this many nodes, none over another, with its root there |
| `flow`, `ahead` | In each pair, the second node is further that way than the first |
| `columns` | The participants of a sequence diagram stand in this order from left to right. Each message runs from under one to under the other, below the message before it |
| `cells` | Rows of names, with `null` for an empty place: each node is wholly to the right of the one before it in its row, and wholly below the one above it in its column |
| `needs` | The extensions the board uses |

The script also checks, on every board:

- A node the renderer placed is over no other node, placed by hand or not.
- A line starts and ends at its nodes: within 8 units of the node's box, as a head may stop short of it. On a rectangle, a rounded rectangle, a sticky note or a part of a mind map, it ends at the outline, and at the side and the point along it that the line names.

Positions and sizes may be off by half a unit.

## The boards

| Board | Covers |
|---|---|
| `names` | nodes that only lines name |
| `direction-down`, `-right`, `-up`, `-left` | the layout line |
| `placed` | new nodes among nodes placed by hand |
| `sizes` | a position or a size left out, `circle`, long and multi-line texts |
| `order` | what is drawn over what |
| `heads`, `dashes` | heads, dashes, and the arrows Mermaid uses |
| `routes`, `ends` | routes, `via=`, sides, `@`, free points |
| `labels` | the ways to write a label, and chains |
| `cycles` | a cycle, a node joined to itself, two lines between the same nodes, an island |
| `fan` | one node with sixteen others |
| `kinds` | every core kind, by its friendly name |
| `not-drawn` | errors, groups, and parts that aren't read |
| `sequence`, `mind-map`, `ink` | the extensions |
| `sequence-notes` | what stands in a sequence diagram without taking part in it |
