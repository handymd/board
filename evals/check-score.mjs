// Right answers must get full marks in every format, and each thing broken in
// one must be seen.
import { drawings, edits, edited, parts, fills } from "./tasks.mjs";
import * as W from "./write.mjs";
import { score, scoreEdit } from "./score.mjs";
let bad = 0, n = 0;
const say = (...a) => (bad++, console.log(...a));
for (const f of ["board", "mermaid", "excalidraw"]) {
  for (const d of drawings) {
    const good = W[f](d), s = await score(d, good, f);
    n++;
    if (!s.right) say("a right answer failed:", f, d.id, s.bad.slice(0, 4));
    // One thing at a time is made wrong.
    const L = parts(d.e), ks = Object.keys(d.n), k = ks[ks.length - 1], broken = {};
    broken["another text"] = { ...d, n: { ...d.n, [k]: d.n[k] + "x" } };
    broken["one more node"] = { ...d, n: { ...d.n, zz: "Something else" }, ...(d.f ? { f: { ...d.f, zz: "id" } } : {}), ...(d.in ? { in: Object.fromEntries(Object.entries(d.in).map(([t, m], i) => [t, i ? m : m + " zz"])) } : {}), e: d.kind === "mind" ? [...L, { from: "a", to: "zz", label: "" }] : L };
    if (d.kind === "seq") broken["one more node"] = undefined;
    if (L.length) {
      broken["a line gone"] = { ...d, e: L.slice(0, -1) };
      if (d.kind !== "mind") broken["another label"] = { ...d, e: L.map((x, i) => (i ? x : { ...x, label: x.label + "z" })) };
      if (L[0].directed) broken["a line turned"] = { ...d, e: L.map((x, i) => (i ? x : { ...x, from: x.to, to: x.from })) };
      if (d.kind === "seq") broken["two swapped"] = { ...d, e: [L[1], L[0], ...L.slice(2)] };
    }
    if (d.f) broken["a field gone"] = { ...d, f: { ...d.f, a: d.f.a.split(" ").slice(1).join(" ") || "zzz" } };
    if (d.kind === "class") broken["a plain arrow for an inheritance"] = { ...d, plain: true };
    if (d.says) broken["not said"] = { ...d, says: [] };
    if (d.in) { const [p, q, ...r] = Object.entries(d.in); if (q) broken["in another column"] = { ...d, in: Object.fromEntries([[p[0], p[1].split(" ").slice(1).join(" ")], [q[0], q[1] + " " + p[1].split(" ")[0]], ...r]) }; broken["another title"] = { ...d, in: Object.fromEntries([[p[0] + "x", p[1]], ...(q ? [q] : []), ...r]) }; }
    for (const w in broken) { if (!broken[w]) continue; n++; const t = W[f](broken[w]), r = await score(d, t, f); if (r.right) say("not seen:", f, d.id, w); }
  }
  for (const e of edits) {
    if (e.placed && f === "mermaid") continue;
    const x = edited(e), o = { colored: true, placed: e.placed && f === "board" }, before = W[f](x.base, o);
    let after = W[f](x.key, o);
    if (e.placed) continue;
    n++;
    const s = await scoreEdit(e, x, before, after, f);
    if (!s.right) say("a right edit failed:", f, e.id, s.wrong, s.side.slice(0, 3));
    n++;
    if ((await scoreEdit(e, x, before, before, f)).done) say("an edit not made passed:", f, e.id);
    const other = Object.keys(x.key.n).find((k) => ![e.node, e.to, ...(e.edge || "").split(">")].includes(k) && k !== "zz" && !fills(x.base)[k]);
    n++;
    const t = await scoreEdit(e, x, before, W[f]({ ...x.key, n: { ...x.key.n, [other]: "Other words" } }, o), f);
    if (!t.side.length || !t.done) say("a side effect not seen as one:", f, e.id, t.done, t.wrong, t.side);
    n++;
    const c = await scoreEdit(e, x, before, W[f]({ ...x.key, fills: { ...x.key.fills, [other]: "green" } }, o), f);
    if (!c.side.length || !c.done) say("a lost color not seen:", f, e.id);
  }
}
// Other ways of drawing the same are as right.
const get = (id) => drawings.find((d) => d.id === id), list = (id) => JSON.parse(W.excalidraw(get(id)));
const other = async (id, f, t, what) => { n++; const s = await score(get(id), t, f); if (!s.right) say("not taken:", what, s.bad.slice(0, 4)); };
await other("arch4", "excalidraw", JSON.stringify(list("arch4").filter((x) => !/^title/.test(x.id)).map((x) => (/^frame/.test(x.id) ? { ...x, type: "frame", name: Object.keys(get("arch4").in)[x.id.slice(5)] } : x))), "Excalidraw's own frames");
await other("er4", "excalidraw", JSON.stringify(list("er4").flatMap((x) => { if (x.type !== "rectangle") return x; const [h, ...r] = x.label.text.split("\n"); return [{ ...x, height: 40, label: { text: h } }, { ...x, id: x.id + "2", y: x.y + 40, label: { text: r.join("\n") } }]; })), "a table of two boxes");
await other("er3", "mermaid", W.mermaid(get("er3")).split("\n").map((l) => { const m = /^  (\w) ---\|(".*")\| (\w)$/.exec(l); return m ? `  ${m[1]} --- ${m[1] + m[3]}{${m[2]}}\n  ${m[1] + m[3]} --- ${m[3]}` : l; }).join("\n"), "relations as diamonds");
await other("er2", "board", 'rect a "班级"\nrect b "学生"\nrect c "老师"\n' + ["a 编号", "a 名称", "b 学号", "b 姓名", "b 生日", "c 工号", "c 姓名"].map((x, i) => `ellipse f${i} "${x.slice(2)}"\n${x[0]} -- f${i}`).join("\n") + '\na -- b "包含"\nc -- a "负责"', "fields round their table");
await other("seq4", "board", W.board(get("seq4")) + "\nsay0 -- a", "a note tied to a participant");
await other("mind3", "board", 'mindmap m "- 云南旅行\\n  - 交通\\n    - 机票\\n    - 高铁\\n  - 住宿\\n    - 古城民宿\\n    - 青旅\\n  - 景点\\n    - 洱海\\n    - 玉龙雪山\\n    - 石林\\n  - 预算\\n    - 吃饭 800 元\\n    - 门票 500 元"', "a board's mindmap");
console.log(n, "checks,", bad, "failed");
process.exit(bad ? 1 : 0);
