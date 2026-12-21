// How often a line runs through a box it does not join, which the marks do not
// count: node through.mjs out.jsonl [tasks]
import fs from "node:fs";
import { form, block } from "./forms.mjs";
import { render } from "../src/render.mjs";
import { formatOf } from "./prompts.mjs";
const only = new RegExp(process.argv[3] || "."), n = {};
for (const r of fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map((l) => JSON.parse(l))) {
  const f = formatOf(r.arm);
  if (f === "mermaid" || r.group !== "draw" || !only.test(r.id) || !r.valid) continue;
  const s = block(r.answer, f), g = await form(s, f), boxes = g.nodes.filter((b) => b.box && !b.frame && !b.plain);
  const lines = f === "board" ? render(s).drawn.filter((x) => x.points && !x.own).map((x) => ({ ...x, from: x.from.split(".")[0], to: x.to.split(".")[0] })) : g.edges;
  const crossed = lines.filter((l) => boxes.some((b) => b.id !== l.from && b.id !== l.to && l.points.some((q, i) => i && Array.from({ length: 41 }, (_, k) => k / 40).some((t) => { const p = l.points[i - 1], x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; return x > b.box[0] + 3 && y > b.box[1] + 3 && x < b.box[0] + b.box[2] - 3 && y < b.box[1] + b.box[3] - 3; })))).length;
  const a = (n[r.arm] ??= { diagrams: 0, with: 0, lines: 0, through: 0 });
  a.diagrams++; a.with += crossed > 0; a.lines += lines.length; a.through += crossed;
}
console.table(n);
