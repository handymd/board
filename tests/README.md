# Test files

Each `.board` file in [`read`](read) is a board. Each one covers a topic of the [specification](../SPEC.md). Its `.json` file is the answer a reader gives for it. The answers were made by handy.md's reader, and handy.md's own tests check it against them.

A reader passes a file when it reads every line as the answer says, and writes the board back unchanged.

## The answer

```json
{
  "items": [
    {
      "line": 3,
      "edge": {
        "from": { "node": "a", "side": "top", "along": 0.25 },
        "to": { "at": [300, 100] },
        "start": "none",
        "end": "arrow",
        "route": "elbow",
        "label": "yes"
      },
      "written": "a.top@0.25 -> 300,100 \"yes\""
    }
  ],
  "implied": ["b"]
}
```

`items` lists the board's items in order. Comments and blank lines are left out.

Each item has:

- **`line`**: the line of the board it was read from, counted from 1. A chain (`a -> b -> c`) gives several items with the same line.
- **One of these:**
  - `node`
  - `edge`, a line between nodes
  - `group`, with `name` and `members`
  - `layout`, the direction
  - `arrange`, a row, a column or a grid: `way` (`row`, `column` or `grid`), `name`, `members`, with `.` for an empty place, and `columns` for a grid, and `gap`, `align`, `valign` and `extra` when they are set
  - `error: true`, for a line that is an error (section 13.1). Why it is an error isn't compared: readers word it in their own way.
- **`ignored`**: how many parts of the line were not read (section 13.2), when there are any. In a chain, the parts after the last end go with every line, but they are counted once, on the first item.
- **`written`**: the item in the board's own form (section 14.1), as a writer writes it once it has changed. This is the form for a board not yet arranged by hand, so a node that had no position is written without one. The kind is the kind's own name; a writer that uses another of its names, as section 14.1 allows, is right too.

A **node** has:

- `kind` and `name`. The kind is the one the line is read as, by its own name (sections 7.1 and 7.2), or as written when the reader doesn't know it.
- `at`: its position, for a mind map its root's. Absent when the line has none.
- `size`. Absent when the line has none.
- `text`: what the node shows. For a node with no position and no text, that is its name. Absent when it shows nothing.
- Its options, when they are set: `fill`, `stroke`, `color`, `fontSize`, `align`, `valign`, `dash`, `width`, `bold`, `italic`, `underline`, `strike`, `flip`, `locked`.
- For `mindmap` only: `items`, the names its items have (section 15.1) and the number of the node each is on. Only for a reader that reads mind maps.
- For `mindmap` also: `layout`, when it is not `right`, and `split`.
- For `image` only: `src`, and `fit`, when it is not `contain`.
- For `ink` only: `highlight`, `d`, `w`.
- `extra`: the parts not read, as written.

An **edge** has:

- `from` and `to`. An end is either `{ "node", "side", "along", "part" }`, with only what the end gives (`part` is the number or the name after the `/`), or `{ "at": [x, y] }`.
- `start` and `end`: the heads.
- `route`.
- `label`, `via`, `color`, `dash`, `width` and `extra`, when they are set.

**`implied`** names the nodes that lines between nodes, rows, columns and grids made, because no line declares them (sections 8.8 and 12.1).

Numbers are rounded to two decimals.

## Checking a reader

For each `.board` file, read it, and for each item compare:

- `line` and what the item is
- its fields
- the number of parts not read
- `written`

Then compare `implied`. Last, write the board back without changing anything: it must equal the file, apart from the final line ending.
