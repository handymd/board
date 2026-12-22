# How well a model writes boards

These programs ask a model to draw and edit diagrams as a board, as Mermaid and as Excalidraw, and mark the answers. No model does any marking.

## What was measured

Claude Haiku 5.5 at medium effort, five answers to each task, December 2026. It is one small model: nothing here says how other models do.

- **48 drawings**: flowcharts, architecture, sequence, entity relationship and class diagrams, mind maps and kanban walls, half in Chinese and half in English. Twelve of them, walls and frames in `new-tasks.mjs`, were written after the prompt was changed for walls and frames, and before it was tried on them.
- **24 edits** that change one thing, and **8 edits** of a diagram with positions.

Inheritance needs a triangle for its head. An answer is right when it can be read, and its nodes, lines, directions, labels, fields, frames and columns are those of the request. An edit has a side effect when anything else changed.

| Drawings right the first time | The first 36 tasks | The 12 new tasks |
|---|---|---|
| Board, the prompt before | 71% | 3% |
| Board, the prompt now | 94% | 100% |
| Mermaid, with a prompt | 91% | 100% |
| Mermaid, with no instructions | 91% | 95% |
| Excalidraw, with its MCP server's sheet | 96% | 98% |

The first 36 tasks include the walls and frames the prompt was changed for, so the 94% flatters it. The 12 new ones are the fair test of the change, and there the prompt now does as well as Mermaid, not better.

What the board prompt still gets wrong is the class diagram: all ten answers drew inheritance as a plain arrow, because the prompt doesn't mention `end=triangle-open`. The skill does.

All three formats did 99% or more of the edits right, with side effects in 1% or fewer.

## What the marks don't show

- **Lines through boxes.** `through.mjs` counts them. When the answers were given, half of the framed boards had a line through a box it doesn't join, as frames need positions and the renderer kept out of the two ends only. It now goes round what is in the way, and the same answers have none. Excalidraw had none on the new tasks. Mermaid isn't measured.
- **Looks.** Nothing says whether a diagram is pleasant to read.
- **The tasks and the format have the same authors.**

## Run it

Needs the `claude` command, signed in. Every answer is a paid call.

```bash
npm install
node check-tasks.mjs    # the requests say what their answer keys hold
node check-score.mjs    # right answers pass in every format, and broken ones don't
node run.mjs out.jsonl --reps=5
node report.mjs out.jsonl
node compare.mjs before.jsonl after.jsonl
```

`EXCALIDRAW_SERVER` is the path of `src/server.ts` from [excalidraw-mcp](https://github.com/excalidraw/excalidraw-mcp), whose instructions are read from there and not kept here. `OLD_WORDS` is the path of an earlier `playground/words.mjs`, and adds it as `board-old`. `CLAUDE_BIN` is another `claude`, and `EVAL_CWD` an empty folder to run it in.
