# Board reference

What [SKILL.md](../SKILL.md) leaves out. The [specification](https://github.com/handymd/board/blob/main/SPEC.md) has the rest.

## Lines of a board

| Line | Meaning |
|---|---|
| `kind name [x,y] [WxH] ["text"] [options]` | a node |
| `end arrow end ["label"] [options]` | a line between nodes |
| `row name [options]: members`, `column name [options]: members`, `grid name N [options]: members` | members side by side, one under another, in N columns |
| `group name: members` | what moves as one; it draws nothing |
| `layout down`, `layout right`, `layout up`, `layout left` | which way a diagram flows. Leave it out unless the direction matters |
| `layout sequence` | a sequence diagram |
| `mindmap name [x,y] "- Root\n  - Child" [layout=…]` | a mind map as one node |
| `image name [x,y] [WxH] "what is in it" src=PATH [fit=…]` | a picture from a file |
| `ink name x,y WxH … d=…` | handwriting. An editor writes it; don't write or change one |
| `# …` | a comment |

## Kinds

**Any app that draws boards draws these:** `text`, `note`, `rect`, `round-rect`, `capsule`, `ellipse`, `diamond`, `parallelogram` (input or output), `trapezoid` (wider at the top), `hexagon`, `triangle`, `cylinder`, `queue`, `document`, `cloud`, `actor`.

**handy.md draws these too**, and another app may draw them as a `rect`:

- **Plain:** `pentagon`, `octagon`, `cross`, `right-triangle`, `star`, `four-point-star`, `six-point-star`, `burst`, `chevron` (a stage of a process), `tag`, `forward-arrow`, `backward-arrow`, `double-arrow`, `bubble`, `rect-bubble`, `pie`, `ring-sector`, `cube`, `collection`, `brace`, `brace-reverse`
- **Flowcharts:** `predefined-process`, `data-process`, `manual-input`, `manual-operation`, `delay`, `off-page-connector`, `annotation`, `tape`, `data-store`, `data-store-open`, `data-store-divided`
- **States:** `start`, `end`, `fork`
- **UML and robustness diagrams:** `fragment`, `fragment-top`, `component`, `component-box`, `provided-interface`, `required-interface`, `assembly`, `boundary`, `control`, `entity`

`circle`, `box`, `square`, `database`, `db`, `person`, `user`, `decision`, `pill` and `sticky` are read as the kinds they stand for.

## A node's options

| Option | Values |
|---|---|
| `fill=`, `stroke=`, `color=` | a color: the fill, the outline, the text |
| `opacity=` | above 0, at most 1: the fill and the outline |
| `size=` | the font size; 14 by default, 16 on a note |
| `width=` | the outline's width |
| `align=` | `left`, `center`, `right` |
| `valign=` | `top`, `middle`, `bottom` |
| `dashed`, `dotted` | the outline |
| `bold`, `italic`, `underline`, `strike` | the text |
| `flip=` | `h`, `v`, `hv`: the shape mirrored, not its text |
| `locked` | not to be changed by hand |

## Colors

- **Strong:** `purple`, `blue`, `indigo`, `green`, `yellow`, `orange`, `red`, `gray`, `text` (the ink)
- **Pale:** each hue and `gray` with `-soft`, such as `blue-soft`
- **Others:** `card` (paper, the usual fill), `gray-mid`, `none`
- **Notes** have pale colors of their own: `yellow` (the usual one), `orange`, `green`, `mint`, `cyan`, `blue`, `purple`, `pink`, `red`
- `#rrggbb` is the same on a light and a dark page

## A line's options

| Option | Values |
|---|---|
| `"label"` | the label; `a -> b: label` and `a -->\|label\| b` are read too |
| `dashed`, `dotted`, `width=`, `color=` | how it is drawn |
| `elbow`, `sharp`, `straight`, `curve` | the route. `elbow` is usual, and `straight` between two points |
| `start=`, `end=` | a head: `none`, `arrow`, `triangle`, `triangle-open`, `circle`, `circle-open`, `diamond`, `diamond-open` |
| `via=x,y` | a point it passes through; once for each |

An end is a node's name, `a.right` for one of its sides (`top`, `right`, `bottom`, `left`), or a point, `300,100`.

## Funnels and pyramids

A `trapezoid` is wider at the top. A funnel is a column of them, each narrower than the one above. In a pyramid each is wider, with `flip=v`.

```board
column funnel gap=6 align=center: a b c
trapezoid a 360x48 "Visited 4,200"
trapezoid b 260x48 "Signed up 610"
trapezoid c 160x48 "Paid 95"
```

## One bar in parts

```board
text title "Where the day goes" bold
row day gap=0: sleep work rest
rect sleep 200x48 "Sleep 8 h" fill=indigo-soft
rect work 225x48 "Work 9 h" fill=blue-soft
rect rest 175x48 "Rest 7 h" fill=green-soft
```

## Mind maps in a board

Give an item a name with ` ^name` at its end, which isn't shown, to join it with a line.

```board
mindmap trip 0,0 "- Trip\n  - Tickets\n  - Hotel ^hotel"
note n 320,60 160x90 "Book before May"
trip/hotel -- n
```

`layout=` is the way it grows: `right` (the usual one), `left`, `both`, `down` or `up`. With `layout=both`, `split=2` puts the first two branches on the right and the rest on the left; leave it out to have them shared out evenly.

An item's text is Markdown: `**bold**`, `*italic*`, `~~struck~~` and `` `code` `` show as such, a link shows its words, and `- [ ] Tickets` and `- [x] Hotel` are tasks with a check box. The text of any other node is plain, and shows such marks as they are written.

A mind map on its own is simpler as a block of its own. Its options go on the line of the fence:

````markdown
```mindmap layout=both
- Trip
  - Tickets
  - Hotel
    - Kyoto
```
````

## Pictures

```board
image office 0,0 320x200 "The old office" src="assets/old office.png"
image logo 360,0 96x96 "The logo" src=assets/logo.svg opacity=0.4
office -> logo
```

- `src=` is a path from the folder of the note, or an address on the web. Name only a file that is there: one that isn't is drawn as an empty box. Quote a path with spaces.
- PNG, JPEG, GIF, WebP and SVG. What is transparent in the file shows what lies behind.
- The text says what is in the picture. It isn't shown.
- Without a size it is as large as the file says, at most 480 wide and high.
- `fit=contain` (the usual one) shows all of it in its box, `cover` fills the box and cuts off the rest, `fill` stretches it.
- `fill=`, `stroke=`, `width=`, `flip=` and `locked` work as on a shape.
