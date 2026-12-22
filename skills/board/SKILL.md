---
name: board
description: Writes and edits boards, diagrams kept as plain text in a ```board code block of a Markdown file, which handy.md draws (flowcharts, architecture, sequence, class and state diagrams, trees, timelines, kanban walls, comparisons, simple charts, sticky notes). Use when the user asks for a board, when they want a diagram in a handy.md note, or when a Markdown file they want read or changed already has a ```board or ```mindmap block. Not for Markdown that GitHub or another app without boards will show, where Mermaid is drawn and a board is only text.
license: Apache-2.0
---

# Boards

A board is a fenced code block of a Markdown file, with one item on each line. handy.md draws it in the note, and the user can then move things by hand. An app that doesn't know boards shows the text.

Say what there is and what joins what. The app sizes each node to its text and places it.

````markdown
```board
capsule start "Feedback arrives"
diamond ok "Can we reproduce it?"
rect ask "Ask for details"
rect fix "Fix it" fill=yellow-soft
start -> ok
ok -> fix "yes"
ok -> ask "no"
ask -> ok
```
````

## The lines

- **A node** is `kind name "text"`.
  - The name is one word of letters, digits, `-` and `_`, in any script. Each is used once.
  - `\n` in the text starts a new line. Write `\"` for a quote.
  - Without a text, a node shows its name. `""` shows nothing.
- **A line** is `a -> b`, with `"a label"` after it if it needs one. The others are `<-`, `<->` and `--` (no arrowhead). `a -> b -> c` is two lines.
- **A name no node has** becomes a rounded box that shows the name. A simple diagram can be lines alone.
- **Options** come last: `fill=yellow-soft`, `color=red`, `size=18`, `bold`, `dashed`.
- **A comment** is a line that starts with `#`.

Common kinds:

| Kind | Use it for |
|---|---|
| `rect`, `round-rect` | a thing, a step |
| `capsule` | where a flow starts and ends |
| `diamond` | a decision |
| `cylinder`, `queue` | a database, a queue |
| `cloud` | something outside |
| `document` | a file or a form |
| `trapezoid` | a level of a funnel: a `column` of them, each with a size narrower than the one above. With `flip=v`, a level of a pyramid |
| `actor` | a person |
| `ellipse`, `circle` | a dot, a number, a set |
| `note` | a sticky note |
| `text` | words with no box: titles, labels |

## Choose the form

| The user wants | Write |
|---|---|
| A process, an architecture, a tree, states, a dependency graph | nodes and lines, as above |
| Who tells whom, in order | `layout sequence`, then each message as a line, from top to bottom |
| Classes or tables | a `rect` each with its members, and lines whose heads say the relation |
| Cards, a comparison, a kanban wall, steps, a timeline, a timetable, a simple chart | `row`, `column` and `grid` |
| A picture whose places mean something: overlapping circles, labels on a drawing, a floor plan | positions |
| A hierarchy of ideas | a ```` ```mindmap ```` block with a nested `- ` list. ```` ```mindmap layout=both ```` grows it to both sides, `layout=down` downwards |
| A picture the user has as a file | `image name "what is in it" src=assets/photo.png`, beside other nodes |
| Many numbers, or a precise chart | a Markdown table, not a board |

### Rows, columns and grids

They set out what no line joins. Don't join cards with lines to keep them together.

```board
text title "Weekend" bold size=20
row wall: todo done
column todo: h1 a b
column done: h2 c
text h1 "To do" bold
text h2 "Done" bold
rect a "Buy bread"
rect b "Post the letter" fill=yellow-soft
rect c "Mend the shelf"
```

- Their names are never shown. The title of a column is a text of its own, first in its column, with a name of its own.
- `row name: a b` sets members side by side, `column name: a b` one under another, and `grid name 3: a b c d e f` in three columns, row by row. A `.` is an empty place.
- The colon is needed. Members are the names of nodes, or of other rows, columns and grids. Each belongs to one only.
- They draw no frame.
- Options go before the colon: `gap=0`, `align=center` (left to right), `valign=bottom` (top to bottom).
- Keep a row to about five cards. A wider one is drawn smaller, and is hard to read on a phone.

A bar chart is a row of columns with `valign=bottom`, and each bar a `rect` with a size and no text:

```board
row year valign=bottom: jan feb mar
column jan gap=6 align=center: n1 b1 m1
column feb gap=6 align=center: n2 b2 m2
column mar gap=6 align=center: n3 b3 m3
text n1 "4"
text n2 "2"
text n3 "6"
rect b1 52x96 "" fill=blue-soft
rect b2 52x48 "" fill=blue-soft
rect b3 52x144 "" fill=blue
text m1 "Jan"
text m2 "Feb"
text m3 "Mar"
```

### Frames

A frame round some nodes, such as a network or a team, is a `rect` with the title and `valign=top`, written before what stands in it. No frame fits itself, so give every node of the board a position and a size. What belongs in the frame lies wholly inside it, at least 40 under its top, and everything else lies outside.

```board
rect office 260,0 200x240 "Office" valign=top dashed
actor guest 0,50 70x68 "Guest"
rect desk 290,56 140x56 "Front desk"
cylinder files 290,164 140x56 "Files"
guest -> desk
desk -> files
```

### Sequence diagrams

```board
layout sequence
actor user "Person"
rect app "App"
rect api "Server"
user -> app "Sign in"
app -> api "Send a code"
api -> app "Sent" dashed
app -> app "Wait for it"
```

A reply is `dashed`. A line from a name to itself is what it does alone. A `note` or a `text` that no line joins stands under the diagram; there is no way to put one beside a message.

### Classes and tables

The line's head says the relation, so it needs no word for it:

| Relation | Line |
|---|---|
| B inherits from A | `b -> a end=triangle-open` |
| A owns its Bs | `a -- b start=diamond` |
| A refers to B | `a -> b` |
| A depends on B | `a -> b dashed` |

```board
rect user "User\n────\nid\nname" align=left
rect admin "Admin\n────\nlevel" align=left
rect order "Order\n────\nid\ntotal" align=left
admin -> user end=triangle-open
user -- order "1 : N" start=diamond
```

### Positions

Only when places mean something. After the name come `x,y` (the top left corner, with y growing downward) and then `widthxheight`. The text follows them.

```board
circle chess 0,0 200x200 "" fill=blue opacity=0.35
circle sing 120,0 200x200 "" fill=red opacity=0.35
text t1 20,85 90x28 "Play chess" align=center
text t2 210,85 90x28 "Sing" align=center
text both 125,85 70x28 "Ana" bold align=center
160,120 <- 160,240
text why 60,245 200x28 "She does both" align=center
```

- Keep the whole board within 680 wide, the width of a note, so that it is drawn at its own size.
- Text is 14 high unless `size=` says otherwise: allow about 8 for each Latin letter and 14 for each Chinese, Japanese or Korean character, plus 28 for a box's edges. A text wraps in a node that has a size. Leave it the height: a `text` grows past its bottom, and a shape cuts what doesn't fit.
- Give every node a position, or none. Check that no two boxes overlap unless they are meant to.
- `opacity=` fades the fill and the outline, not the text. A line between two points is straight.

## Color

Every node is drawn in ink on paper, and the shape says what it is. Color is for what the reader should look at: give one node, or one path, `fill=yellow-soft` and its lines `color=yellow`, and leave the rest plain. Use names rather than `#rrggbb`, so that the board follows a light or a dark page.

## Changing a board that is there

- **Leave the lines you don't need to change exactly as they are**, down to the spacing. This includes lines you can't read.
- A line with a position was placed by hand. Keep it. In a board where the nodes have positions, give a new node one too, beside what it belongs to and clear of the rest.
- `ink` lines are handwriting, and `group` lines say what moves together. Keep both. When you remove a node, remove its name from its group, row, column or grid, and the lines that join it.
- To rename what a node shows, change its text, not its name.

## Before you finish

Read the block once more for these, the usual mistakes:

1. The size comes **before** the text: `rect bar 52x96 "Jan"`, not `rect bar "Jan" 52x96`.
2. Every row, column and grid has a name and a colon.
3. No name is used twice, and every name in a line or a row is spelled as the node has it. A misspelled one appears as an extra box.
4. A text with spaces is in quotes, and the quotes are closed.
5. A line between nodes takes `color=`, not `fill=`.
6. The fence is ```` ```board ````, with nothing else after it.

If a handy.md tool wrote the note for you, look at `problems` in its answer: it names each line that couldn't be read, and why.

For every kind, color, option and head, and for boards with mind maps or pictures in them, read [references/reference.md](references/reference.md). For a kind of diagram that isn't here, find it among [77 scenes with their texts](https://github.com/handymd/board/blob/main/examples/README.md). The whole specification is at [github.com/handymd/board](https://github.com/handymd/board/blob/main/SPEC.md).
