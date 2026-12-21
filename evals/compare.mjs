// What a change to the prompt did: node compare.mjs before.jsonl after.jsonl
// Both are the board's answers to the same tasks, compared task by task.
import fs from "node:fs";
const load = (f) => fs.readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const [before, after] = [load(process.argv[2]), load(process.argv[3])];
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, pc = (v) => (v * 100).toFixed(1) + "%";
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const per = (rows, f) => { const by = {}; for (const r of rows) (by[r.id] ??= []).push(+f(r)); return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, mean(v)])); };
function show(name, b, a, f) {
  const p = per(b, f), q = per(a, f), ids = Object.keys(p).filter((k) => k in q), d = ids.map((k) => q[k] - p[k]);
  const m = Array.from({ length: 4000 }, () => mean(d.map(() => d[Math.floor(rand() * d.length)]))).sort((x, y) => x - y);
  console.log(name.padEnd(34), `${ids.length} tasks`.padEnd(10), pc(mean(ids.map((k) => p[k]))).padStart(7), "->", pc(mean(ids.map((k) => q[k]))).padStart(7), `  change ${pc(mean(d))} (${pc(m[100])} to ${pc(m[3899])})`);
}
const touched = /^(wall|arch2$|arch4$)/, board = (rows, g) => rows.filter((r) => r.arm === "board" && r.group === g);
const isNew = (r) => /^new/.test(r.id), right = (r) => r.right;
show("new walls and frames, right", after.filter((r) => r.arm === "board-old"), board(after, "draw").filter(isNew), right);
show("first walls and frames, right", board(before, "draw").filter((r) => touched.test(r.id)), board(after, "draw"), right);
show("every other drawing, right", board(before, "draw").filter((r) => !touched.test(r.id)), board(after, "draw"), right);
show("all first drawings, right", board(before, "draw"), board(after, "draw"), right);
for (const g of ["edit", "placed"]) { show(g + ", right", board(before, g), board(after, g), right); show(g + ", side effects", board(before, g), board(after, g), (r) => (r.side || []).length > 0); }
