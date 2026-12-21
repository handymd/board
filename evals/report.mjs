// What a run says: node report.mjs out.jsonl [v]
import fs from "node:fs";
import { drawings } from "./tasks.mjs";
import { arms } from "./prompts.mjs";
const rows = fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map((l) => JSON.parse(l));
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), pc = (v) => (v * 100).toFixed(0).padStart(4) + "%";
const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
// range is where 95 in 100 means fall when the tasks are drawn again, since
// answers to one task are alike.
function range(perTask) {
  const m = Array.from({ length: 4000 }, () => mean(perTask.map(() => perTask[Math.floor(rand() * perTask.length)]))).sort((a, b) => a - b);
  return [m[100], m[3899]];
}
const per = (rs, f) => { const by = {}; for (const r of rs) (by[r.id] ??= []).push(+f(r)); return Object.fromEntries(Object.entries(by).map(([k, v]) => [k, mean(v)])); };
const draws = rows.filter((r) => r.group === "draw" && (process.argv[4] ? new RegExp(process.argv[4]).test(r.id) : true)), kind = Object.fromEntries(drawings.map((d) => [d.id, d]));
console.log(rows.length, "answers; models:", [...new Set(rows.flatMap((r) => r.models))].join(), "; $" + rows.reduce((s, r) => s + r.cost + (r.fix?.cost || 0), 0).toFixed(2), "; reader broke:", rows.filter((r) => r.broke).length, "; cut short:", rows.filter((r) => r.stop !== "end_turn").length);
console.log("\nDRAWING       n  readable  right  (95%)        after a fix  answer  thinking  input");
for (const a of arms) {
  const r = draws.filter((x) => x.arm === a); if (!r.length) continue;
  const p = per(r, (x) => x.right), [lo, hi] = range(Object.values(p));
  console.log(a.padEnd(13), String(r.length).padStart(3), pc(mean(r.map((x) => +x.valid))), pc(mean(r.map((x) => +x.right))), `(${pc(lo)} -${pc(hi)})`, pc(mean(r.map((x) => +(x.right || x.fix?.right || false)))), String(median(r.map((x) => x.output - (x.thinking || 0)))).padStart(9), String(median(r.map((x) => x.thinking || 0))).padStart(9), String(median(r.map((x) => x.input))).padStart(8));
}
console.log("\nboard less another, by task:");
for (const a of arms.filter((a) => a !== "board")) { const p = per(draws.filter((x) => x.arm === "board"), (x) => x.right), q = per(draws.filter((x) => x.arm === a), (x) => x.right); const d = Object.keys(p).filter((k) => k in q).map((k) => p[k] - q[k]), [lo, hi] = range(d); console.log(" ", a.padEnd(13), pc(mean(d)), `(${pc(lo)} to${pc(hi)})`); }
for (const by of ["kind", "lang", "size"]) { const vs = [...new Set(drawings.map((d) => d[by]))]; console.log("\n" + by.padEnd(13), vs.map((v) => v.padStart(6)).join("")); for (const a of arms) console.log(a.padEnd(13), vs.map((v) => pc(mean(draws.filter((r) => r.arm === a && kind[r.id][by] === v).map((r) => +r.right))).padStart(6)).join("")); }
for (const g of ["edit", "placed"]) {
  console.log(`\n${g.toUpperCase().padEnd(13)}   n  readable  done  side effects  (95%)  all right  answer thinking`);
  for (const a of arms) { const r = rows.filter((x) => x.group === g && x.arm === a); if (!r.length) continue; const s = per(r.filter((x) => x.valid), (x) => x.side.length > 0), [lo, hi] = range(Object.values(s)); console.log(a.padEnd(13), String(r.length).padStart(3), pc(mean(r.map((x) => +x.valid))), pc(mean(r.map((x) => +x.done))), pc(mean(r.filter((x) => x.valid).map((x) => +(x.side.length > 0)))), `(${pc(lo)} -${pc(hi)})`, pc(mean(r.map((x) => +x.right))), String(median(r.map((x) => x.output - (x.thinking || 0)))).padStart(7), String(median(r.map((x) => x.thinking || 0))).padStart(7)); }
}
if (process.argv[3]) for (const a of arms) { console.log("\n== " + a); for (const r of rows.filter((x) => x.arm === a && !x.right).sort((x, y) => (x.id < y.id ? -1 : 1))) console.log(r.id, r.rep, (r.valid ? "" : "UNREADABLE ") + (r.bad.length ? r.bad : r.side.concat(r.wrong)).slice(0, 3).join(" | ").slice(0, 230), r.bad.length > 3 ? `(+${r.bad.length - 3})` : "", r.fix ? "fix:" + r.fix.right : ""); }
