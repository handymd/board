// Marks the kept answers again, after the scoring was changed:
//   node rescore.mjs out.jsonl
import fs from "node:fs";
import { drawings, edits, edited } from "./tasks.mjs";
import * as W from "./write.mjs";
import { formatOf } from "./prompts.mjs";
import { block } from "./forms.mjs";
import { score, scoreEdit } from "./score.mjs";
const file = process.argv[2], rows = fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l));
let changed = 0;
for (const r of rows) {
  const f = formatOf(r.arm), e = edits.find((x) => x.id === r.id), d = drawings.find((x) => x.id === r.id), x = e && edited(e);
  const mark = (s) => (e ? scoreEdit(e, x, W[f](x.base, { colored: true, placed: e.placed }), s, f) : score(d, s, f));
  for (const t of [r, r.fix].filter(Boolean)) {
    const s = await mark(block(t.answer, f)), was = t.right;
    Object.assign(t, { valid: s.valid, right: s.right, bad: s.bad, ...(e ? { done: s.done, side: s.side, wrong: s.wrong } : {}), warnings: s.g.warnings, broke: s.g.broke });
    if (was !== t.right) { changed++; console.log(r.id, r.arm, r.rep, was, "->", t.right, s.bad.slice(0, 2)); }
  }
}
fs.writeFileSync(file, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
console.log(rows.length, "answers,", changed, "marks changed");
