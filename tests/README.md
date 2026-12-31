# Test files

Run `node tests/check.mjs` at the repository root with Node.js 22 or later. No packages or network access are required.

- Check the kind, alias and light color tables against SPEC.md. Run `node tests/vocabulary.mjs` to refresh them after a specification change.
- Compare the bundled reader with all the read answers, including canonical spelling, line numbers, ignored options and implied names. Re-read each canonical line and check unchanged input byte for byte. The reader retains the original lines for this purpose. It has no edit API.
- Run [boundary and randomized checks](#boundary-and-native-checks) with a fixed seed.
- Check that every line that can't be read, or has a word with no effect, is given a reason in English and Chinese, and that the playground's links and AI prompt hold boards that read back.
- Parse every example, check the two reference PNG signatures, and generate SVG. Every example must draw without a warning, and no line's label may lie on the text of another node. The gallery shows handy.md reference thumbnails. Its SVG tab uses the same `render` as the CLI, with no network fetches for embedded images.
- Compare item order for every render board, and check the geometry of all 22 using the [renderer checker](render/README.md). Then confirm the checker rejects malformed, missing and deliberately incorrect reports.
- Check that a line goes round the nodes it doesn't join, on boards made for it and on random ones, and that no other line changes. On a board with a great many such lines the last ones may still go through a node, so that drawing stays quick. handy.md itself doesn't go round them yet, so such a line looks different there.
- The renderer draws every kind, mind maps, pictures, handwriting and sequence diagrams. Text widths come from a table of the Figtree font, with estimates for other scripts, so a viewer without that font shows text a little wider or narrower than its shape was made for. Pass `measure` to use real widths. A picture on the web isn't fetched: a sign stands in its place, with a warning. Passing the tests does not establish pixel fidelity.
- Check that a mind map's items are drawn as a title and its description, in the sizes, places and colors handy.md gives them, and that no line of them begins with a mark that closes or ends with one that opens.

To check another reader, run `node tests/check.mjs my-reports`. Supply one `NAME.read.json` per `read/NAME.board` with the fields described below plus a top-level `source` string containing the unchanged board as written back by that reader. CRLF and LF compare equally and one final line ending is optional. Use the full answers including extensions. This mode only checks reader reports against the fixtures.


Each `.board` file in [`read`](read) is a board. Each one covers a topic of the [specification](../SPEC.md). Its `.json` file is the answer a reader gives for it. The answers were made by handy.md's reader, and handy.md's own tests check it against them.

A reader passes a file when it reads every line as the answer says, and writes the board back unchanged.

## Boundary and native checks

`node tests/random.mjs` runs without Go. The normal suite and CI include it. The default seed is 45133. Each stream generates 1,000 inputs: syntax shared with earlier readers, combinations of valid and invalid v1 constructs, and character insertions, replacements and deletions. Failures print the stream, index, seed and escaped input. Override the seed and the number **per stream** to replay or extend a run:

```sh
BOARD_SEED=104729 BOARD_CASES=2000 node tests/random.mjs
```

[boundary.jsonl](boundary.jsonl) has one input and its native reader report per line. These are data, independent of the JavaScript parser. The native reports were captured from 8f109300, and the JavaScript reader gives the same ones. The tests also check unchanged source, deterministic parsing, line numbers, finite geometry, positive box sizes and canonical spellings for generated grammar cases.

For live comparisons, `tests/native.mjs` runs the same inputs through handy.md's own reader and compares the answers. handy.md's source is closed, so only its maintainers can run these; everyone else has the snapshots in `boundary.jsonl` and the expected answers in `read/` and `render/`, which the normal suite checks. The runner needs a local clone of handy.md's source and its Go toolchain. The path defaults to `../handymd-native`. With `--ref`, the runner creates and removes a temporary detached worktree from a locally available revision. Omit the flag to use the current checkout. A Go test overlay loads the adapter, without copying app code into this repository.

```sh
node tests/native.mjs ../handymd-native --ref=8f109300 --fixtures
node tests/native.mjs ../handymd-native --legacy
BOARD_DIFF=/tmp/board-diff.json node tests/native.mjs ../handymd-native --ref=origin/main
```

- **Fixed regression suite** (`--fixtures`): run native TestConformance and TestRenderAnswers against this repository, compare all example and fixture reader reports directly, then check the boundary snapshots for both readers. Set `BOARD_CAPTURE` to a new file path to capture native answers for review. It will not overwrite an existing file.
- **Legacy** (`--legacy`): for checkouts predating the conformance exporter, compare canonical lines, error status and source retention on shared syntax only.
- **Strict differential** (default): includes the two native tests, all fixed cases and all three generated streams. Every difference gives a nonzero exit, including known differences. `BOARD_DIFF` receives all mismatches with both reports. Native source comparisons normalize CRLF and omit one final LF, following the native Format contract. The bridge omits layout-generated sequence lifelines, which are edges without a source line. Implicit nodes and user messages are compared.

### Known differences at 8f109300

None in the fixed cases, nor with the seeds 45133 and 104729. Other seeds can reach a few, each from a damaged mind map or drawing. Those found:

| Input | Native behavior | JavaScript behavior | Seed, case |
|---|---|---|---|
| `mindmap m` with no text | No text, and none written | Its name is its text, as for other nodes | 7, mutations/106 |
| A mind map item broken onto a line that is not a list item | Names no items | Keeps the name of the first | 7, mutations/929 |
| `mindmap m 0,0 40x.0` | Reads the mind map and ignores the parts after its position | The line is an error | 99991, mutations/340 |
| `ink` with `w=10_00` | Keeps the widths as written | The line is an error | 99991, mutations/434 |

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
- Its options, when they are set: `fill`, `stroke`, `color`, `opacity`, `fontSize`, `align`, `valign`, `dash`, `width`, `bold`, `italic`, `underline`, `strike`, `flip`, `locked`.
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
