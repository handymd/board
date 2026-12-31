# The Board format, version 1

**Status:** draft of version 1, 2026-12-19. It describes what [handy.md](https://handy.md) reads and writes. Details can change until version 1 is published.

**Contents**

1. [Introduction](#1-introduction)
2. [Conventions](#2-conventions)
3. [Where a board is written](#3-where-a-board-is-written)
4. [Lines and words](#4-lines-and-words)
5. [What a line is](#5-what-a-line-is)
6. [Nodes](#6-nodes)
7. [Kinds](#7-kinds)
8. [Lines between nodes](#8-lines-between-nodes)
9. [Groups](#9-groups)
10. [The layout line](#10-the-layout-line)
11. [Colors](#11-colors)
12. [Placing and sizing](#12-placing-and-sizing)
13. [Mistakes](#13-mistakes)
14. [Writing a board back](#14-writing-a-board-back)
15. [Extensions](#15-extensions)
16. [Conformance](#16-conformance)
17. [What version 1 leaves out](#17-what-version-1-leaves-out)
- [Appendix A. Grammar](#appendix-a-grammar)
- [Appendix B. Color values](#appendix-b-color-values)

## 1. Introduction

A board is a diagram written as text: shapes, text boxes, sticky notes and the lines between them, one item a line.

```board
layout right
capsule start "Feedback arrives"
diamond ok "Can we reproduce it?"
start -> ok
ok -> fix "yes"
ok -> ask "no"
```

A board can be written without positions. A renderer places the nodes by following the lines between them. Once someone arranges the board by hand, each node's line records its position and size, and the board keeps that arrangement.

The format has three aims:

1. **Easy to write**, for a person or a language model, without working out coordinates.
2. **Nothing is lost.** A reader keeps every line, including the lines it can't read and the parts of lines it doesn't know.
3. **Readable as text.** A board reads, searches and compares well in any text editor.

## 2. Conventions

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are to be read as described in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).

- A **reader** turns the text of a board into items.
- A **writer** turns items back into text: for example, an editor that saves a board after someone moves a shape.
- A **renderer** draws the items.

One program is often all three.

In examples, `⏎` is the end of a line where it matters.

## 3. Where a board is written

**In Markdown**, a board is the content of a fenced code block whose info string is `board`:

````markdown
```board
a -> b
```
````

An app that doesn't know the format shows the block as code, so the text stays readable.

**As a file**, a board has the extension `.board`. The text is UTF-8.

## 4. Lines and words

### 4.1 Lines

A line ends with LF or CRLF. A final line ending is optional and isn't part of the board.

Each line is one of these:

- **Blank:** empty, or only white space.
- **A comment:** its first characters other than white space are `#`, `%%` or `//`.
- **An item:** a node, a line between nodes, a group, a layout line, or a row, column or grid (section 5).

Comments and blank lines mean nothing, but a writer keeps them (section 14).

Items are drawn in the order of their lines, so a later item is drawn on top of an earlier one.

### 4.2 Words

A reader splits an item's line into words.

- Words are separated by white space (Unicode `White_Space`).
- A **quoted word** starts with `"` and ends at the next `"` that isn't escaped. It may contain white space. Inside it:
  - `\"` is a quote
  - `\\` is a backslash
  - `\n` is a line feed
  - `\r` is a carriage return
  - a backslash before any other character stands for that character
- A quote also ends a word that isn't quoted: `a"b"` is the two words `a` and `"b"`.
- A quoted word that isn't closed before the end of the line makes the line an error (section 13).

### 4.3 Names

A node, a group, or a row, column or grid has a **name**: one or more Unicode letters (category L), decimal digits (category Nd), `-` and `_`. Combining marks (category M) are not allowed, so a word such as `नमस्ते` is not a name.

- `a`, `api-1`, `user_db` and `甲` are names.
- `my.node`, `a b` and `"a"` are not.
- Names are case-sensitive: `A` and `a` are different nodes.

### 4.4 Numbers

A number is written in decimal: an optional `-`, digits, and an optional fraction, as in `12`, `-3.5` and `0.25`.

- A reader MUST accept this form. It MAY also accept others, such as `+5`, `.5`, `5.` and `1e3`. A writer writes only this form.
- A number MUST be finite.
- Positions and sizes are in **board units**, which are CSS pixels at 100%. `y` grows downward.

### 4.5 Values that are words

Values written as words (directions, routes, heads, alignments and the like) are lowercase, and a reader MUST accept them in lowercase. A reader MAY accept other cases.

Kinds and color names are read in any case (sections 7 and 11).

## 5. What a line is

A reader decides what an item's line is in this order:

1. **A line between nodes** (section 8), if the second word is an arrow and the third word is not quoted. This comes first so that a node named `group` or `layout` can start a line: `group -> b` joins the node `group` to `b`.
   Before deciding, the reader splits words written without spaces (section 8.6).
2. **A group** (section 9), if the first word is `group`.
3. **A layout line** (section 10), if the first word is `layout`, or the line is `direction` followed by a single word.
4. **A row, a column or a grid** (section 12.1), if the first word is `row`, `column` or `grid`.
5. **A node** (section 6), otherwise.

## 6. Nodes

```
kind name [x,y] [WxH] ["text"] [option ...]
```

```board
rect a
rect b "Some text"
rect c 40,20 150x56 "Placed and sized"
note d "A sticky note" fill=pink
```

### 6.1 The parts in order

1. **The kind**: what the node is (section 7). It MUST NOT be quoted, and MUST be made of the characters a name is made of (section 4.3). Otherwise the line is an error.
2. **The name** (section 4.3). Nodes, groups, rows, columns and grids share one set of names. A second line that uses a name already used is an error. The first line keeps the name.
3. **The position**, `x,y`, optional: the top left corner of the node's box.
4. **The size**, `WxH`, optional: the box's width and height. Both MUST be greater than 0.
5. **The text**, optional: one quoted word. It may hold several lines (`\n`).
   A line of only three or more dashes (`─`, `━`, `—` or `-`), as between a
   class's name and its members, may be drawn as a rule across the shape.
6. **Options**, in any order (section 6.3).

The position and the size can each be left out:

- `rect a 40,20` is placed and sized to its text.
- `rect a 150x56` is sized and placed by the renderer.

The renderer finds whatever is left out (section 12).

After the name, and the position and size if any, the next word must be one of these:

- the text, quoted
- an option with `=`
- one of the flags `dashed`, `dotted`, `bold`, `italic`, `underline`, `strike`, `locked` or `highlight`

Any other word there makes the line an error when the line gives no size, as the word was meant as a position or a size. A mind map with a position is the exception, since its size isn't written (section 15.3).

- `rect a here 10x10`, `rect a 0,0 big`, `rect a shadow` and `rect a Login` are errors. A text must be quoted.
- `rect a 0,0 10x10 shadow` is not an error. The word is an option that isn't read (section 13.2).

### 6.2 Text

A node shows its text. **A node with no position and no text shows its name.** So `rect a` shows `a`, and a board can be written as names alone. An empty text, `rect a ""`, shows nothing.

The text comes before the options. A quoted word after an option, or a second quoted word, is not read (section 13.2): `rect a bold "x"` shows `a`.

**The text is plain.** Marks such as `**` are shown as they are written. A mind map's list is the exception (section 15.3).

**A text breaks** at each `\n`, and where a line of it is wider than the room for it:

- **In a node with a size**, the room is the box, less the margins the renderer gives the kind. A renderer MUST wrap the text to it.
- **In a text box (`text`) with a size**, the room is the whole width of the box, and a renderer SHOULD wrap only a line that is more than a tenth wider than it. An editor writes a text box as wide as its text, and the same text in another app's font can be a little wider. It should not lose its last word to a line of its own.
- **In a node without a size**, the renderer chooses how wide the text gets before it wraps.

Text that is higher than its box:

- In a text box, it starts at the top of the box and goes on past the bottom. None of it is left out.
- In any other node, the renderer chooses. It SHOULD show that something is left out, if anything is. handy.md ends the last line that fits with `…`, and first sets the text of a sticky note without `size=` smaller.

Alignment:

- **Horizontal:** centered, except in a text box (`text`), where it is left-aligned.
- **Vertical:** middle.

### 6.3 Options

| Option | Values | Meaning |
|---|---|---|
| `fill=C` | a color (section 11) | the fill |
| `stroke=C` | a color | the outline |
| `color=C` | a color | the text's color |
| `opacity=N` | a number above 0, at most 1 | how opaque the fill and the outline are (default 1). The text isn't faded |
| `size=N` | a number > 0 | the font size, in board units |
| `width=N` | a number > 0 | the outline's width |
| `align=` | `left`, `center`, `right` | horizontal alignment of the text |
| `valign=` | `top`, `middle`, `bottom` | vertical alignment of the text |
| `dashed`, `dotted` | — | the outline's dash |
| `bold`, `italic`, `underline`, `strike` | — | the style of all the text |
| `flip=` | `h`, `v`, `hv` | the shape mirrored across, down, or both; its text is not mirrored |
| `locked` | — | an editor SHOULD NOT let the node be moved, resized, restyled or deleted by hand until it is unlocked |

- **`opacity=`** lets what lies behind show through: the overlap of two circles, or an area behind other nodes. Nodes are drawn in the order of their lines, so a later one lies over an earlier one.
  - The text stays as it is, to be read. A text with no `color=` SHOULD be one that reads on the faded fill: white on a strong blue, the ink on the same blue at 0.3.
  - It has no effect on a mind map. A picture is faded whole (section 15.5).
- A value MAY be quoted: `fill="#ff0000"` is `fill=#ff0000`.
- An option a reader doesn't know, or a value it can't use, is not an error. It is left out of the drawing, kept in the line and reported (section 13.2).

Defaults:

- **Font size:** the renderer's choice. handy.md uses 14, and 16 on sticky notes.
- **Outline width:** the renderer's choice.
- **Fill and outline:** see the kind (section 7) and section 11.

## 7. Kinds

A kind says what a node is: a shape's outline, a text box, or a sticky note.

### 7.1 Core kinds

A renderer MUST draw these, each as the shape its name says:

| Kind | Default fill | Shape |
|---|---|---|
| `text` | `none`, no outline | a text box |
| `note` | `yellow` (note colors) | a sticky note, no outline |
| `rect` | `card` | a rectangle |
| `round-rect` | `card` | a rectangle with rounded corners |
| `capsule` | `gray-soft` | a rectangle with fully rounded ends: where a flow starts and ends |
| `ellipse` | `gray-soft` | an ellipse |
| `diamond` | `card` | a diamond: a decision |
| `parallelogram` | `card` | a parallelogram: input or output |
| `trapezoid` | `card` | a trapezoid, wider at the top |
| `hexagon` | `card` | a hexagon |
| `triangle` | `card` | a triangle, pointing up |
| `cylinder` | `gray-soft` | a cylinder: a database |
| `queue` | `gray-soft` | messages one behind another: a queue |
| `document` | `card` | a page with a wavy bottom edge |
| `cloud` | `gray-soft` | a cloud: something outside |
| `actor` | `gray-soft` | a person |

### 7.2 Other kinds

These 45 kinds are an extension (section 15). A renderer that doesn't draw one MUST draw it as a `rect` of the same box. The default fill is `card` unless the table says otherwise.

| Kind | Shape |
|---|---|
| **Plain shapes** | |
| `pentagon`, `octagon`, `cross` | as their names say |
| `right-triangle` | a triangle with its right angle at the bottom left |
| `star`, `four-point-star`, `six-point-star` | a star with five, four and six points |
| `burst` | a star with many short points |
| `chevron` | an arrow-shaped band, notched on the left and pointed on the right: a stage of a process |
| `tag` | a rectangle pointed on the right |
| `forward-arrow`, `backward-arrow`, `double-arrow` | a thick arrow to the right, to the left, and both ways |
| `bubble`, `rect-bubble` | a speech bubble: an ellipse, and a rectangle |
| `pie`, `ring-sector` | a circle, and a ring, without its top right quarter; no text |
| `cube` | a box with its top and its right side showing |
| `collection` | a card with another behind it |
| `brace`, `brace-reverse` | a brace (`}`) at the left of the text, and one (`{`) at its right; fill `none` |
| **Flowcharts** | |
| `predefined-process` | a rectangle with a line down each side |
| `data-process` | a rectangle with a line across it, under its top |
| `manual-input` | a rectangle whose top slopes up to the right |
| `manual-operation` | a trapezoid, wider at the top |
| `delay` | a rectangle whose right end is round |
| `off-page-connector` | a rectangle pointed at the bottom |
| `annotation` | a page with its top right corner folded |
| `tape` | a circle with a line along its bottom to the right: data read in sequence |
| `data-store` | a line above and a line below; fill `none` |
| `data-store-open` | a rectangle open on the right |
| `data-store-divided` | a rectangle open on the right, with a line down it near the left |
| **States** | |
| `start` | a dot; fill `text`, no text |
| `end` | a dot in a ring; fill `text`, no text |
| `fork` | a bar, where a flow splits or joins; fill `text`, no text |
| **UML and robustness diagrams** | |
| `fragment` | a box with a tab across its top, as around part of a sequence diagram |
| `fragment-top` | the same, with the text in its top half |
| `component` | a box with two small boxes on its left side |
| `component-box` | a box with a component's icon in its top right corner |
| `provided-interface` | a circle on a line; no text |
| `required-interface` | a half circle on a line; no text |
| `assembly` | a provided interface in a required one; no text |
| `boundary` | a circle with a bar on its left |
| `control` | a circle with an arrowhead on its top |
| `entity` | a circle on a line |

This is how handy.md draws every kind (informative):

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="spec/kinds-dark.png">
  <img src="spec/kinds-light.png" width="760" alt="Every kind of node, drawn by handy.md, each with its name under it.">
</picture>

### 7.3 Other names for kinds

A reader MUST read a kind in any case: `Rect` is `rect`. It MUST also read these names as the kinds they stand for:

| Written | Read as |
|---|---|
| `stadium`, `pill` | `capsule` |
| `circle` | `ellipse`, as high as it is wide when sized to its text |
| `oval` | `ellipse` |
| `rectangle`, `box`, `square` | `rect` |
| `rounded`, `roundrect` | `round-rect` |
| `decision`, `rhombus` | `diamond` |
| `database`, `db` | `cylinder` |
| `person`, `user` | `actor` |
| `sticky` | `note` |

### 7.4 Kinds nobody knows

A kind a reader doesn't know is not an error.

- The node is drawn as a `rect`.
- The line keeps the kind's name, so a later version that knows it draws it.
- The reader reports the unknown kind (section 13.2).

### 7.5 Earlier names

Boards written before version 1 was final use other names for some kinds, most of them from [Feishu's whiteboard](https://www.feishu.cn), which handy.md's shapes follow. A reader MUST read the earlier names of the kinds it knows. A writer SHOULD NOT use them, except as section 14.1 allows.

| Written | Read as |
|---|---|
| `round-rect-2`, `flow-chart-round-rect-2` | `capsule` |
| `document-shape` | `document` |
| `mind-node-full-round-rect`, `mind-node-round-rect`, `mind-node-text` | `rect` |
| `flow-chart-round-rect`, `data-flow-round-rect`, `data-flow-round-rect-3`, `class-interface`, `object-life-line` | `round-rect` |
| `data-flow-ellipse` | `ellipse` |
| `flow-chart-diamond` | `diamond` |
| `flow-chart-parallelogram` | `parallelogram` |
| `flow-chart-hexagon` | `hexagon` |
| `flow-chart-cylinder`, `data-base` | `cylinder` |
| `horiz-cylinder` | `queue` |
| `actor-life-line` | `actor` |
| `classifier` | `predefined-process` |
| `flow-chart-trapezoid` | `manual-operation` |
| `flow-chart-mq` | `tape` |
| `delay-shape` | `delay` |
| `note-shape` | `annotation` |
| `data-store-2` | `data-store-divided` |
| `data-store-3` | `data-store-open` |
| `step` | `chevron` |
| `step-2` | `tag` |
| `star-2` | `burst` |
| `star-3` | `four-point-star` |
| `star-4` | `six-point-star` |
| `circular-ring` | `ring-sector` |
| `state-start` | `start` |
| `state-end` | `end` |
| `state-concurrence` | `fork` |
| `condition-shape` | `fragment` |
| `condition-shape-2` | `fragment-top` |
| `component-shape` | `component` |
| `component-shape-2` | `component-box` |
| `component-interface` | `provided-interface` |
| `component-required-interface` | `required-interface` |
| `component-assembly` | `assembly` |

The numbers in the earlier names don't count anything: `star-4` has six points, and `star-3` has four.

## 8. Lines between nodes

```
end arrow end ["label"] [option ...]
```

```board
a -> b
a.right -> b.left "yes" dashed
a <-> 300,100
```

### 8.1 Ends

| End | Meaning |
|---|---|
| `a` | the node `a`; the renderer chooses the side, the one facing the other end |
| `a.top`, `a.right`, `a.bottom`, `a.left` | that side's anchor, its middle for most kinds |
| `a.top@0.25` | a point on that side: from 0 to 1, left to right on the top and bottom, top to bottom on the left and right. The number MUST be greater than 0 and less than 1 |
| `x,y` | a free point on the board |
| `m/hotel`, `m/hotel.right` | the item named `hotel` of the mind map `m` (section 15.1) |
| `m/2`, `m/2.right` | the second node of the mind map `m`, the root being 0 (section 15.1) |

### 8.2 Arrows

| Arrow | Heads |
|---|---|
| `->` | at the end |
| `<-` | at the start |
| `<->` | at both |
| `--` | none |

A reader MUST also read these spellings, which Mermaid uses:

| Written | Read as |
|---|---|
| `-->` | `->` |
| `<--` | `<-` |
| `<-->` | `<->` |
| `---` | `--` |
| `-.->` | `->` `dashed` |
| `<-.-` | `<-` `dashed` |
| `<-.->` | `<->` `dashed` |
| `-.-` | `--` `dashed` |

### 8.3 Heads

The arrow puts an `arrow` head on each end it points to. The options `start=H` and `end=H` set the head at each end, and take precedence over the arrow.

The heads are:

- `none`
- `arrow`
- `triangle`, `triangle-open`
- `circle`, `circle-open`
- `diamond`, `diamond-open`

So these three lines are the same line between nodes:

- `a -- b end=triangle`
- `a -> b end=triangle`
- `a <- b start=none end=triangle`

### 8.4 Labels

A line between nodes has at most one label. A reader MUST read each of these as the label `yes`:

| Written | Origin |
|---|---|
| `a -> b "yes"` | the board's own form |
| `a -> b: yes` | D2 and PlantUML |
| `a -> b : yes` | |
| `a -> b label="yes"` | an option |
| `a -> b label=yes` | |
| `a -->\|yes\| b` | Mermaid |

- **After a colon**, the whole rest of the line is the label. Its words are joined by single spaces, and a quoted word adds its content. So `a -> b: not yet` is labelled `not yet`, and `a -> b: say "hi there"` is labelled `say hi there`.
- **In pipes**, the label may hold spaces: `a -->|not yet| b`. It may also be quoted: `a -->|"not yet"| b`.
- **A label in pipes is the line's own.** Another label after the line, as in `a -->|x| b "y"` or `a -->|x| b: y`, is a second label, which is not read (section 13.2).

### 8.5 Options

| Option | Values | Meaning |
|---|---|---|
| `elbow` | — | right angles with rounded corners: the default of a line that joins a node, and of one with a `via=` |
| `sharp` | — | right angles |
| `straight` | — | a straight line: the default between two points |
| `curve` | — | a curve |
| `via=x,y` | a point | a point the line passes through. Repeat it for each turn, in order. Editors write it to keep a route made by hand |
| `start=H`, `end=H` | a head (section 8.3) | the heads |
| `color=C` | a color (section 11) | the line's color |
| `width=N` | a number > 0 | the line's width |
| `dashed`, `dotted` | — | the line's dash |
| `label=` | text | the label (section 8.4) |

A line between two points, such as `40,200 -> 520,200`, joins no node: it is an axis, a rule or a pointer, and goes straight unless it names a route or has a `via=`. When one of its ends is a node, it is an `elbow`.

As on a node, an option a reader doesn't know, or a value it can't use, is left out of the drawing, kept and reported (section 13.2).

### 8.6 Written without spaces

A reader MUST split the ends and arrows of a line written without spaces:

- `a->b` is `a -> b`
- `a-->|yes|b` is `a -> b "yes"`

It splits only words that contain `<` or `>` (or `|` after an arrow), and only where an end is due. A name can hold hyphens, so `a-b->c-d` is `a-b -> c-d`, and `a--b` is a name, not a line.

### 8.7 Chains

A chain is a line with more than two ends: `a -> b -> c`. It is one line between each two neighbouring ends:

- `a -> b -> c` is `a -> b` and `b -> c`.
- The label and the options after the last end go with every line of the chain, as in D2: `a -> b -> c dashed` dashes both.
- A label in pipes goes with the line it follows: `a -->|yes| b -->|no| c`.
- A chain ends at a quoted word or at a colon. `a -> b: x -> y` is one line, labelled `x -> y`.

### 8.8 Names no node has

An end may name a node that no line declares.

- The board then has a `round-rect` of that name, showing its name, placed and sized by the renderer. So `a -> b` alone is a board of two nodes.
- No node is made for the name of a group, a row, a column or a grid.
- No node is made when the name belongs to a node whose line is an error (section 13.1). Such a line still takes the name it gives, as its second word, whatever is wrong after it: `rect e "open` takes the name `e`. The line between nodes then isn't drawn, and a renderer SHOULD say so.
- An `m/item` or `m/N` end (section 15.1) never makes a node, except `m/0`, which is `m`.

## 9. Groups

```
group name: member member ...
```

- A group names its members: nodes or other groups. They are selected and moved as one.
- The colon may stand apart: `group g : a b`.
- A group may have no members yet: `group g:`.
- A group's name is in the same set as the nodes' names (section 6.1).

A group draws nothing.

## 10. The layout line

```
layout down | right | up | left | sequence
```

It says which way the renderer lays out the nodes it places (section 12).

- `layout` alone is `layout down`.
- Only the first layout line of a board counts.

A reader MUST also read these, in any case, as Mermaid writes them:

| Written | Read as |
|---|---|
| `TD`, `TB`, `vertical` | `down` |
| `LR`, `horizontal` | `right` |
| `BT` | `up` |
| `RL` | `left` |
| `direction LR` (and so on) | `layout right` |

`layout sequence` is a sequence diagram (section 15.4).

Without a layout line, the renderer chooses. handy.md lays a board out downward, or to the right when that fits the page better.

## 11. Colors

Colors are names, so that a board follows a light or a dark page. Every name has a value in each appearance.

| Name | Meaning |
|---|---|
| `card` | raised paper, outlined. The default fill of most shapes |
| `gray-soft` | a quiet gray, outlined |
| `gray-mid` | a middle gray |
| `gray` | a strong gray, with white text |
| `text` | the ink, with page-colored text |
| `purple`, `blue`, `indigo`, `green`, `yellow`, `orange`, `red` | a strong hue |
| `purple-soft`, `blue-soft`, `indigo-soft`, `green-soft`, `yellow-soft`, `orange-soft`, `red-soft` | the hue faintly over the page, outlined in the hue |
| `mint`, `cyan`, `pink` | sticky-note colors; elsewhere the same pale colors |
| `none` | nothing: no fill, no outline |

Other forms:

- **`#rrggbb`** is a fixed color, the same in both appearances.
  - Text on it is white or the ink, whichever contrasts more. In the dark appearance, it is white or black.
  - A shape filled with it is outlined in black at 15% opacity.
- **`#rgb`** is read as `#rrggbb`: `#f80` is `#ff8800`.

Reading:

- A reader MUST read names and hex digits in any case, and writes them in lowercase.
- A name no color has, such as `lightblue`, is kept and drawn in the default color, and the reader reports it (section 13.2).

**Sticky notes** have their own pale colors: `yellow` (the default), `orange`, `green`, `mint`, `cyan`, `blue`, `purple`, `pink`, `red`. Their text is the ink in both appearances. On a note, a `-soft` name, and `indigo`, take the note color of their hue.

**Defaults:**

- A node's fill is its kind's (section 7).
- A node's outline goes with its fill (the "Outline" column of appendix B), and a strong fill has none. A named `stroke=` is drawn in the name's "Line" value.
- Text is the color that reads on the fill.
- A line between nodes with no color is a muted ink.

A renderer SHOULD use the values in appendix B, which are handy.md's, so that boards look alike between apps. It MAY use its own values when it keeps what each name means.

## 12. Placing and sizing

A renderer finds what a node's line leaves out:

- **A node without a size** is as large as its text needs. A `circle` is as high as it is wide.
- **A node without a position** is placed by the renderer. It lays out the nodes along the lines between them, the way the layout line says (section 10). Nodes that have a position stay where they are.

The method is up to each renderer. Two renderers SHOULD show the same nodes, lines and order, not the same pixels. A renderer SHOULD NOT let the nodes it places overlap each other or the placed ones, nor draw two lines between the same two nodes over each other, where one would hide the other's label.

Once a board is arranged by hand (a node moved, resized or added in an editor), a writer writes everything the layout decided, so that the board looks the same in any renderer:

- Every node's position and size. This includes the nodes that names made (section 8.8): they are written as node lines after the source's own lines.
- For a line between nodes that the layout routed back against the flow, the sides it leaves and enters by: `c -> a` may become `c.right -> a.right`.
- For a sequence diagram, what section 15.4 says.

It leaves out the lines of rows, columns and grids (section 12.1), which have no more to place, and would say that a card is in a column it was moved out of.

These lines change, so section 14's rule for unchanged lines doesn't keep them.

### 12.1 Rows, columns and grids

```
row    name [option ...]: member member ...
column name [option ...]: member member ...
grid   name columns [option ...]: member member ...
```

They set out nodes that no line joins: cards, a comparison, a timetable. They can be used together with lines between nodes.

```board
row week: todo doing done
column todo: t1 bread stamps
column doing: t2 shelf
column done: t3 letter
text t1 "To do" bold
text t2 "Doing" bold
text t3 "Done" bold
rect bread "Buy bread"
rect stamps "Buy stamps"
rect shelf "Put up the shelf"
rect letter "Write to Anna"
```

- **A row** sets its members side by side, from left to right, and **a column** one under another, from top to bottom.
- **A grid** fills its rows from left to right, with as many to a row as its number of columns, from 1 to 100: `grid g 3: a b c d e f` has two rows of three.
- **A member** is a node, or another row, column or grid. It may be declared on a later line.
  - A name that no line declares is a node of that name, as it is at the end of a line (section 8.8).
  - `.` is an empty place: `grid g 3: . mon tue am run swim`.
  - A name belongs to the first line that names it. Other lines that name it, or the same line a second time, are read, and don't place it again.
- **They place only what has no position.** A member with a position stays where it is, and the others close up as if it weren't named.
- They draw nothing, and don't make a group: each member is selected and moved on its own.
- In a sequence diagram they mean nothing.

Options stand between the name, or the number of columns, and the colon:

| Option | Value | Meaning |
|---|---|---|
| `gap=` | a number from 0 | the space between members. `gap=0` joins them, as the parts of one bar |
| `align=` | `left`, `center`, `right` | where a member goes that is narrower than its column |
| `valign=` | `top`, `middle`, `bottom` | where a member goes that is lower than its row. `valign=bottom` stands the bars of a chart on one line |

A renderer MUST keep the order: each member is wholly to the right of the one before it in its row, and wholly below the one above it in its column. The rest is its choice where the line doesn't say. A renderer SHOULD:

- make boxes sized to their text as wide as the others in their column, and as high as the others in their row, so that cards match
- leave room between two members that a line joins, for the line and its label
- lay out a row, a column or a grid as one thing when lines between nodes join it to something else, and otherwise one under another, in the order of the lines, or side by side after `layout right`

## 13. Mistakes

A reader MUST NOT drop anything a board's text holds. A mistake is one of two things.

### 13.1 Errors

A line that can't be read as an item is an **error**. The reader keeps the line exactly as written and draws nothing for it. A renderer SHOULD say how many lines are wrong, and why, with the line number.

These are errors:

- A quote that isn't closed.
- A node line with fewer than two words.
- A node line whose kind is quoted, or isn't a word of letters, digits, `-` and `_` (such as `[x]`).
- A name that isn't a name, such as `my.node`.
- A word where the position or the size belongs (section 6.1).
- A name used by an earlier node, group, row, column or grid.
- An end that isn't an end, a side that isn't a side (`a.middle`), or an `@` number that isn't between 0 and 1.
- A group without a colon, or with a member that isn't a name.
- A row, a column or a grid without a colon, with a member that is neither a name nor `.`, or a grid without its number of columns.
- A layout line with a direction it doesn't know, or with more than one word after `layout`.
- An `ink` node without a position and a size, or with a path that can't be drawn (section 15.2).

### 13.2 Parts not read

A line that can be read, but holds something the reader doesn't know or can't use, is drawn without that part. The part is kept in the line, so a board written by a later version, or by a language model, loses nothing. These parts are:

| Part | What is drawn |
|---|---|
| A kind the reader doesn't know | a `rect` |
| An option it doesn't know (`shadow`) | the node, the line or the row without it |
| A value it can't use (`align=middle`, `size=0`, `fill=#12`) | the default |
| A color name no color has (`fill=lightblue`) | the default color |
| A second text, or a text after an option | the first text |
| An option of another kind: of `ink` (`d=`, `w=`, `highlight`), `mindmap` (`layout=`, `split=`) or `image` (`src=`, `fit=`) on a shape, or a shape's option on `ink` | the node without it |
| `split=` on a mind map without `layout=both` | the map without it |
| No `src=` on an `image` | the picture's box, empty (section 15.5) |

A reader SHOULD report each of these. It is not an error, and a renderer SHOULD NOT show it as one. It matters most to whoever wrote the line, such as a language model writing a board through a tool.

**Line numbers** in reports count the board's lines from 1, from the first line inside the fence. A chain (section 8.7) is one line.

## 14. Writing a board back

When a writer writes a board back:

1. **A line whose item hasn't changed MUST be written exactly as it was**, byte for byte. This includes:
   - comments, blank lines and errors
   - other spellings (sections 7.3, 7.5 and 8)
   - parts that weren't read (section 13.2)
   So a board that nobody changed is written back identical.
2. **A line whose item changed** is written in the board's own form (section 14.1). Parts that weren't read are written after the rest of the line, as they were written. A color name no color has is the exception: it stays in its option, as in `fill=lightblue`.
3. **A chain** is written back as the one line it was while none of its lines between nodes has changed. Once one changes or is deleted, each of its lines is written on a line of its own.
4. **New items** are written after the last line, unless the editor puts them elsewhere.

Line endings belong to the file that holds the board. A writer SHOULD keep the ones the file uses, and MAY write them all as LF.

### 14.1 The board's own form

The board's own form is:

- **A node:** `kind name x,y WxH "text"`, then its options in this order:
  1. a picture's `src=` and `fit=`, or a mind map's `layout=` and `split=`. `fit=contain` and `layout=right`, which are what no option says, are left out
  2. `fill=`, `stroke=`, `color=`, `opacity=`, `size=`, `align=`, `valign=`
  3. `dashed` or `dotted`, then `width=`
  4. `bold`, `italic`, `underline`, `strike`
  5. `flip=`, `locked`
  6. the parts not read

  It omits:
  - the position and the size, while the board hasn't been arranged by hand and the line had none
  - options the line doesn't set. An option that is set is written, even when it equals the default, such as `fill=card`

  The kind is written by its own name, in lowercase: `box a` changed becomes `rect a …`. A `circle` is the exception, and is written `circle`, so that it stays as high as it is wide.

  A writer MAY write a kind by another name that section 7.3 or 7.5 gives it, when the board is also read by programs that don't know the kind's own name yet. handy.md does this for the kinds it has renamed: it writes `star-4`, which its earlier versions draw, and reads `six-point-star` too.
- **A stroke** (`ink`): `ink name x,y WxH`, then `highlight`, `color=`, `width=`, `opacity=`, `w=`, the parts not read, and `d=` last.
- **A line between nodes:** `from arrow to`, then:
  1. the route. `elbow` is written only on a line between two points, where every route is, so that an earlier reader draws the same line
  2. `"label"`
  3. each `via=`
  4. `start=` and `end=`, for heads other than `arrow` (the arrow says where those are)
  5. `color=`, the dash, `width=`
  6. the parts not read

  The arrow is `->`, `<-`, `<->` or `--`, depending on which ends have heads.
- **A group:** `group name: member member`.
- **A layout line:** `layout direction`.
- **Numbers** are written with at most two decimals, without trailing zeros, and never as `-0`. A size is at least `0.01`. An `@` number has at most three decimals.
- **Text** is quoted, with `"`, `\`, line feeds and carriage returns escaped as in section 4.2.
- **A row, a column or a grid:** `row name: member member`, with a grid's columns after its name, then `gap=`, `align=`, `valign=` and the parts not read before the colon: `grid name 3 gap=8: a b c`.
- **A node with no position and no text** is written with the text it shows, its name: `rect a` changed becomes `rect a "a"`. One that shows nothing is written with `""`.

## 15. Extensions

These are part of version 1, but a reader or renderer MAY leave them out (section 16). A reader that leaves an extension out still keeps its lines.

### 15.1 Parts of a mind map

An end can be one item of a mind map (section 15.3), by its name or by its number.

```board
mindmap trip 40,40 "- Trip\n  - Tickets\n  - Hotel ^hotel\n    - Kyoto"
rect b 400,40 "Booking"
trip/hotel -> b
```

- **`m/item`** is the item of the map `m` with that name. An item is named at the end of its first line, after white space: `- Hotel ^hotel` reads "Hotel" and is named `hotel`.
  - A name is made of letters, digits, `-` and `_`, and not of digits alone. Upper and lower case differ. Anything else after a `^` is text, as in `10 ^2`.
  - A name isn't part of the item's text and isn't shown.
  - `\^` at that place is a `^` that names nothing: `- Hotel \^hotel` reads "Hotel ^hotel". In the line, inside quotes, it is written `\\^`.
  - If two items of a map have the same name, the first has it.
- **`m/N`**, with digits alone, is the Nth node of the map, counting the list's items in order, with the root as 0. `m/0` is the same as `m`.
- If `m` isn't a mind map, `m/item` and `m/N` are `m`.
- If the map has no item of that name, or N is past its last node, the end is the root.

A number changes its meaning when an item is added before it, so a name is better in a board that people or programs edit as text. A writer that changes a map's list MUST keep the names of the items that stay, and MUST change the numbers so that each line stays on its item.

### 15.2 Hand-drawn strokes: `ink`

```
ink name x,y WxH [highlight] [color=C] [width=N] [opacity=N] [w=W,W,...] d=PATH
```

```board
ink s1 400,90 80x60 color=blue width=4 d=M0,0c10,0,20,10,30,20l5,5
```

A stroke drawn by hand is a node of kind `ink`. It MUST have a position and a size.

- **`d=`** is the stroke's center line as SVG path data, in one word and in the stroke's own units:
  - It starts with one `M x,y` (or `m`, which is the same, being relative to 0,0).
  - Then come `c` (cubic Bézier) and `l` (line) segments, relative. `C` and `L` (absolute) are read too, and number pairs after `M` are lines, as in SVG.
  - A path that is only `M` is a dot.
  - Coordinates MUST be within 10⁷.
  - A second `M`, a `Z`, or any other command makes the line an error.
- **The box** is the center line's box, grown on each side by half the widest width. Moving or resizing the stroke changes the box alone: a renderer maps the center line onto the box minus that margin.
- **`width=`** is the width in board units (default 2).
- **`color=`** is the color: `text` by default, `yellow` for a highlighter.
- **`opacity=`** is how opaque the ink is, as on a node (section 6.3). A highlighter's own opacity is multiplied by it.
  - A stroke's named colors are a pen's, stronger than fills. handy.md's values (light, dark) are:
    - `text` `#2b2f36` `#e8e8e8`
    - `gray` `#646a73` `#a6a6a6`
    - `gray-mid` `#bbbfc4` `#5f5f5f`
    - `purple` `#9f6ff1` `#8c55ec`
    - `blue` `#5083fb` `#3370eb`
    - `green` `#32a645` `#35872a`
    - `yellow` `#ffe928` `#9c8702`
    - `orange` `#ed6d0c` `#b85e1a`
    - `red` `#f54a45` `#d14642`
  - Other names have their values from appendix B.
- **`w=`** gives the width along the stroke, in percent of `width=`, each from 0 to 1000.
  - It has one number for the start, then three for each segment, as each segment's width is a cubic curve.
  - A count that doesn't match, or a number out of range, makes the line an error.
  - Without `w=`, the stroke is as wide all along.
- **`highlight`** draws the stroke as a highlighter: wide and see-through, darker only where two strokes overlap. handy.md draws it in its color's light value in both appearances, at 40% opacity in light and 35% in dark.
- A stroke takes no text and none of a shape's options.

### 15.3 Mind maps: `mindmap`

```
mindmap name [x,y] "list" [layout=WAY] [split=N] [option ...]
```

```board
mindmap trip 40,40 "- Trip\n  - Tickets\n  - Hotel\n    - Kyoto"
```

A mind map's text is a Markdown list, nested by indentation. An item can have a description on the lines under it, and a name, for lines between nodes (section 15.1).

- **The root** is the list's one top-level item. If there are several, the root is empty and they are its children. A text that isn't a list is a root alone.
- **An item's first line is its title, and the lines after it are its description.** Those are the lines that begin no item of their own, indented as far as the item's text. The same goes for the lines of a root that isn't a list.

  ```board
  mindmap trip 40,40 "- Trip\n  Five days in spring\n  - Tickets\n    Book by March\n  - Hotel"
  ```

  A renderer SHOULD draw the description under the title, smaller and fainter. handy.md sets it at size 12, in regular weight. The title and the description both start at the node's left, and the root keeps both in its middle.
- **An item's text is Markdown**, unlike the text of other nodes (section 6.2), so that a list can be moved between a note and a board:

  | In the item | What is shown |
  |---|---|
  | `**bold**`, `*italic*`, `~~struck~~`, `` `code` `` | the words without the marks. A renderer SHOULD draw them in that style |
  | `[words](address)`, `![words](file)` | the words. A renderer MAY make the link one that opens, and MAY draw the picture |
  | `- [ ]` and `- [x]` before the text | a check box, empty or checked. A renderer that draws none MUST show `[ ]` or `[x]` as text, so that what is done can be told from what isn't |
  | `1.` in place of `-` | an item like any other. A renderer MAY show the number |
  | `\*` and the like | the character itself. Inside quotes the backslash is written twice (section 4.2): `"- 2 \\* 3"` |

  Anything else, such as `$x^2$` or `#tag`, is shown as it is written, unless the renderer knows it. A writer MUST keep all of it in the list.
- **The position** is the root's top left corner.
- **The box** is where the map lays out, so it isn't written. A size, if written, isn't used, and isn't written back when the line changes.
- **`layout=`** is the way the map grows from its root:

  | Value | The branches are |
  |---|---|
  | `right` | to the right of the root, one under another. This is what a map without `layout=` does |
  | `left` | to its left |
  | `both` | on both sides of it |
  | `down` | below it, side by side |
  | `up` | above it |

  The branches keep the order of the list: from top to bottom, or from left to right.
- **`split=N`** says, with `layout=both`, how the branches are shared out: the first N are on the right, the rest on the left. N is a whole number, 0 or more; one past the last branch puts them all on the right. Without it the renderer shares them out, and SHOULD give the two sides about the same height.
- The rest of how the map is laid out is the renderer's choice. handy.md lays it out as it lays out a ```` ```mindmap ```` block in a note.

```board
mindmap trip 400,200 "- Trip\n  - Tickets\n  - Hotel\n  - Food\n  - Walks" layout=both split=2
```

A writer that moves a branch from one side to the other, or adds or takes away one, writes `split=`, so that the other branches stay on their sides.

A Markdown file can also have a mind map on its own, as a fenced code block whose info string starts with `mindmap`. Its content is the list, and `layout=` and `split=` can follow on the line of the fence:

````markdown
```mindmap layout=down
- Trip
  - Tickets
  - Hotel
```
````

### 15.4 Sequence diagrams: `layout sequence`

With `layout sequence`, the participants stand side by side in the order they are declared, with nodes made by names (section 8.8) last. Each line between two participants is a message from one to the other, drawn one under another in the order they are written.

**A participant** is a node without a position that either

- is an end of a line between nodes, whatever its kind, or
- is of a kind other than `text`, `note`, `fragment`, `fragment-top`, `mindmap` and `image`, and other than a kind the reader doesn't know. So a participant that nobody sends a message to yet is still one.

**The other nodes without a position** say something about the diagram and don't take part in it. They have no lifeline and no place among the participants. A renderer SHOULD place them beside or under the diagram, in the order they are declared, where they cover none of it.

```board
layout sequence
actor user "Person"
rect app "App"
user -> app "Signs in"
note later "Ask for a code the second time"
```

Here `later` is a note under or beside the diagram, not a third participant.

Once a sequence diagram is arranged by hand, a writer writes what the layout drew (section 12):

- Each message becomes a line between two free points.
- Each participant's lifeline is written as a line of its own.

```board
layout sequence
actor user "Person"
rect app "App"
user -> app "Signs in"
app -> user "Sends a code" dashed
```

### 15.5 Pictures: `image`

```
image name [x,y] [WxH] ["text"] src=PATH [fit=FIT] [option ...]
```

```board
image office 40,40 320x200 "The old office" src="assets/old office.png"
image logo 400,40 120x120 src=assets/logo.svg opacity=0.4
office -> logo
```

A picture from a file is a node of kind `image`. `picture` and `img` are read as `image`.

- **`src=`** is where the file is, written as the address of a Markdown image is:
  - a path from the folder of the file that holds the board, with `/` between its parts: `assets/office.png`
  - an address on the web: `https://example.com/office.png`
  - the file itself: `data:image/png;base64,…`

  A path or an address with a space in it is quoted, or has `%20` for the space. A picture without `src=` is drawn as one whose file is missing, and reported (section 13.2).
- **The formats** a renderer SHOULD draw are PNG, JPEG, GIF, WebP and SVG. Of a picture that moves it MAY draw the first frame alone. An SVG SHOULD be sharp at any zoom.
- **What is transparent** in the file is transparent on the board: what lies behind shows through, or the node's own `fill=`.
- **The size**, when the line gives none, is the picture's own: a pixel, or a unit of an SVG, is a board unit. A renderer MAY make a large one smaller, in its proportions. handy.md draws it at most 480 wide and high. The picture's own size is the size it is to be looked at, turned as a JPEG's EXIF data says.
- **`fit=`** is how the picture is put in a box of other proportions:

  | Value | Meaning |
  |---|---|
  | `contain` | all of it, as large as the box lets it be, in the middle (default) |
  | `cover` | the box filled, in the picture's proportions, and what doesn't fit cut off evenly |
  | `fill` | stretched to the box |
- **`opacity=`** fades the picture, with its fill and its outline.
- **`fill=`** is what shows behind the picture and **`stroke=`** an outline round the box, with `width=`, `dashed` and `dotted`. Without them it has neither.
- **`flip=`** mirrors the picture.
- **The text** says what is in the picture, for someone who can't see it, and for a program that reads the board as text. A renderer shows it only where it can't show the picture. A picture without a text doesn't show its name.
- **A file that can't be shown** (missing, not loaded yet, or of a format the renderer doesn't know) is no error. The box is drawn with something that stands for a picture, and the text.
- A renderer MAY leave pictures on the web unloaded until the person asks for them: loading one tells its server that the board is being read.
- Other options of section 6.3 that say how a text looks have nothing to do here.

A reader that leaves this extension out draws a `rect` of the picture's size with its text (section 7.4), so a writer SHOULD write both.

An editor that takes a picture from the clipboard, or a file dropped on the board, SHOULD write it as a file beside the board and name it in `src=`, rather than as `data:`, which makes the text unreadable.

### 15.6 Other kinds

The kinds of section 7.2.

## 16. Conformance

There are three levels:

1. **A core reader** reads every line as this specification says, including the other spellings, chains, and what isn't read (sections 4 to 14). It needn't know the extensions' meaning, but it keeps their lines: an `ink`, `mindmap` or `image` line is a node of a kind it doesn't know.
2. **A core renderer** is a core reader that draws the core kinds, lines between nodes with their heads, routes, labels and dashes, the colors, and places what a board leaves out.
3. **A full implementation** also covers every extension in section 15.

The [`tests/read`](tests/read) folder has a board for each topic of this specification, and the answer a reader gives for it. See [`tests/README.md`](tests/README.md).

The [`tests/render`](tests/render) folder has boards for renderers, with what any renderer draws of each, and a script that checks it. See [`tests/render/README.md`](tests/render/README.md).

## 17. What version 1 leaves out

This section is informative, except for the names it keeps free.

Version 1 is for diagrams. It leaves these out on purpose:

- **Part of a picture.** `fit=cover` cuts a picture to its box's proportions, evenly; which part of it shows can't be said (section 15.5).
- **Frames and sections.** A `group` draws nothing: it says what moves together. A `row`, a `column` and a `grid` draw nothing either. A drawn area with a title can be a large node on an earlier line, under the others.
- **Rotation.** A shape can be mirrored (`flip=`), not turned.
- **Rich text.** The styles of section 6.3 are for all of a node's text. One word can't be bold on its own.
- **Shapes of any outline.** The kinds are the ones of section 7, and a stroke of `ink` has no fill.
- **Loops, alternatives and notes** that keep their place among the messages of a sequence diagram.
- **Links** to a page or to another note.
- **The participants of a sequence diagram arranged by hand.** Its messages are then lines between points, which no longer say who sends what (section 15.4).

### 17.1 How a later version can add to the format

Section 13.2 is what makes room for later versions. A reader of version 1 draws a kind it doesn't know as a `rect`, leaves out an option it doesn't know, and keeps both in the line. So a later version can add two things without breaking the readers there are:

- **A new kind.** Its line SHOULD give a position, a size and a text that says something as it is, as that is what a reader of version 1 draws.
- **A new option**, `key=value`, on a node or on a line between nodes. What is drawn without it SHOULD still make sense.

A later version can't add the following without breaking version 1. A reader of version 1 takes the line as an error, and draws nothing for it:

- a new first word that isn't followed by a name, or a name with other characters in it
- another form of position, size or end
- a word after a group's colon that isn't a member
- a word of its own straight after the name of a node without a size, where section 6.1 allows only its flags
- another word on the layout line

### 17.2 What is kept free

Version 1 gives these kinds and options no meaning. Other programs SHOULD NOT use them for something of their own, so that a later version can define them as described here.

| Left out | Could be added as | A reader of version 1 draws |
|---|---|---|
| Part of a picture | an option `crop=x,y,w,h` on an `image`, in shares of the whole picture from 0 to 1 | the whole picture, as `fit=` says |
| Frames | a kind `frame`, its text the title: `frame f 0,0 600x400 "Backend"`. What is in it says so with an option, `in=f` | a rectangle under what is on it, its title in the middle |
| Rotation | an option `rotate=30`, in degrees, clockwise about the middle of the box, which is written as it is before it is turned | the shape upright |
| Rich text | an option `markup=markdown`, which says how to read the node's text | the text with its marks, such as `**plan**` |
| Who sends and receives a message, in a sequence diagram arranged by hand | options `from=user to=app` on the message's line, which is between two points by then (section 15.4) | the message, as a line between two points |
| Shapes of any outline | a kind `path`, with a position and a size, its outline in `d=` as SVG path data, with `Z` and more than one `M`, and filled: `path p 0,0 120x100 "Plot" d=M0,0L120,20L80,100Z fill=blue-soft`. An `ink` stays one open stroke (section 15.2) | a rectangle of that size, with its text |
| A note beside a message, in a sequence diagram | an option `over=app` or `over=user,app` on a `note` or a `text`, whose line stands between those of two messages | the note, beside or under the diagram |
| Loops and alternatives, in a sequence diagram | an option `messages=3` on a `fragment`: it goes round that many messages, from the next one on. Its text is the title | the fragment as a box with its title, beside or under the diagram |
| Links | an option `link=https://example.com`, on a node or a line between nodes | the node or the line, without its link |

[`tests/read/later.board`](tests/read/later.board) has a line of each. A reader of version 1 that passes it is ready for them.

## Appendix A. Grammar

This grammar is informative. Sections 4 to 10 decide. `SP` is white space, `WORD` a word that isn't quoted, `QUOTED` a quoted word.

```
board      = *(line EOL) [line]
line       = blank / comment / edge / group / layout / arrange / node
comment    = *SP ("#" / "%%" / "//") *any

node       = kind SP name [SP point] [SP size] [SP QUOTED] *(SP option)
kind       = 1*(letter / digit / "-" / "_")
name       = 1*(letter / digit / "-" / "_")
point      = number "," number
size       = number "x" number
option     = flag / key "=" (WORD / QUOTED)

edge       = end SP arrow SP end *(SP arrow SP end) [SP label] *(SP option)
end        = point / name ["/" (name / digits)] ["." side ["@" number]]
side       = "top" / "right" / "bottom" / "left"
arrow      = "->" / "<-" / "<->" / "--"
           / "-->" / "<--" / "<-->" / "---"
           / "-.->" / "<-.-" / "<-.->" / "-.-"
           / arrow "|" text "|"
label      = QUOTED / ":" *any / "label=" (WORD / QUOTED)

group      = "group" SP name [SP] ":" *(SP name)
arrange    = ("row" SP name / "column" SP name / "grid" SP name SP 1*digit) *(SP option)
             [SP] ":" *(SP (name / "."))
layout     = "layout" [SP direction] / "direction" SP direction
direction  = "down" / "right" / "up" / "left" / "sequence"
           / "TD" / "TB" / "LR" / "BT" / "RL" / "vertical" / "horizontal"
number     = ["-"] 1*digit ["." 1*digit]
```

## Appendix B. Color values

These are handy.md's values. In each cell, the first is the light appearance and the second the dark.

- **The page:** `#fffdf8` and `#000000`.
- **The ink:** `#1c1917` and `#efebe3`.
- **A line between nodes with no color:** `#898683` and `#7c7a76`.

| Name | Fill | Text on it | Outline | Line |
|---|---|---|---|---|
| `card` | `#ffffff` `#14120f` | `#1c1917` `#efebe3` | `#373432` `#d2cfc8` | `#898683` `#7c7a76` |
| `gray-soft` | `#efede8` `#111010` | `#1c1917` `#efebe3` | `#b6b4b0` `#4c4b49` | `#898683` `#7c7a76` |
| `gray-mid` | `#bbb9b5` `#484744` | `#1c1917` `#ffffff` | — | `#898683` `#7c7a76` |
| `gray` | `#767470` `#6c6a66` | `#ffffff` `#ffffff` | — | `#767470` `#6c6a66` |
| `text` | `#1c1917` `#efebe3` | `#fffdf8` `#000000` | — | `#1c1917` `#efebe3` |
| `purple-soft` | `#f2edf7` `#100e19` | `#1c1917` `#efebe3` | `#7a5af0` `#9e8cfc` | `#7a5af0` `#9e8cfc` |
| `blue-soft` | `#eaeff6` `#09101a` | `#1c1917` `#efebe3` | `#2b6fe0` `#5b9bff` | `#2b6fe0` `#5b9bff` |
| `indigo-soft` | `#ededf5` `#0e0f1a` | `#1c1917` `#efebe3` | `#4f5bd5` `#8b93ff` | `#4f5bd5` `#8b93ff` |
| `green-soft` | `#eaf3e9` `#08140e` | `#1c1917` `#efebe3` | `#2b9a66` `#4cc38a` | `#2b9a66` `#4cc38a` |
| `yellow-soft` | `#fff4da` `#2c220b` | `#8f5a00` `#ffc94d` | `#af882f` `#f5bc3f` | `#af882f` `#f5bc3f` |
| `orange-soft` | `#fdeee2` `#1a0e06` | `#1c1917` `#efebe3` | `#de651f` `#ff8b3e` | `#ea6a1f` `#ff8b3e` |
| `red-soft` | `#fcebe7` `#1a0a0b` | `#1c1917` `#efebe3` | `#e0464e` `#ff6369` | `#e0464e` `#ff6369` |
| `purple` | `#7a5af0` `#9e8cfc` | `#ffffff` `#1c1917` | — | `#7a5af0` `#9e8cfc` |
| `blue` | `#2b6fe0` `#5b9bff` | `#ffffff` `#1c1917` | — | `#2b6fe0` `#5b9bff` |
| `indigo` | `#4f5bd5` `#8b93ff` | `#ffffff` `#1c1917` | — | `#4f5bd5` `#8b93ff` |
| `green` | `#288459` `#4cc38a` | `#ffffff` `#1c1917` | — | `#2b9a66` `#4cc38a` |
| `yellow` | `#ffc53d` `#f5bc3f` | `#1c1917` `#1c1917` | `#af882f` `#f5bc3f` | `#af882f` `#f5bc3f` |
| `orange` | `#bd581f` `#ff8b3e` | `#ffffff` `#1c1917` | — | `#ea6a1f` `#ff8b3e` |
| `red` | `#c94048` `#ff6369` | `#ffffff` `#1c1917` | — | `#e0464e` `#ff6369` |
| `mint` | `#cdf7cc` `#cdf7cc` | ink | — | — |
| `cyan` | `#c9e8ef` `#c9e8ef` | ink | — | — |
| `pink` | `#f1c5e7` `#f1c5e7` | ink | — | — |

— means none: a strong fill has no outline. `mint`, `cyan` and `pink` are only fills.

Sticky notes, whose text is the ink in both appearances:

| Name | Note light | Note dark |
|---|---|---|
| `yellow` | `#fef1ce` | `#eacc7c` |
| `orange` | `#f5d1a7` | `#f5d1a7` |
| `green` | `#dff5e5` | `#9ad9a0` |
| `mint` | `#cdf7cc` | `#cdf7cc` |
| `cyan` | `#c9e8ef` | `#c9e8ef` |
| `blue` | `#d6dcf3` | `#99aae3` |
| `purple` | `#d3ccee` | `#c9bcfe` |
| `pink` | `#f1c5e7` | `#f1c5e7` |
| `red` | `#f6c8c8` | `#f6c8c8` |
