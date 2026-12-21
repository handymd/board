// Every text of an answer is quoted in what is asked, and nothing else is.
import { drawings as D, edits, edited, parts } from "./tasks.mjs";
let bad = 0;
const say = (...a) => (bad++, console.log(...a));
for (const d of D) {
  const L = parts(d.e);
  const W = [...Object.values(d.n), ...L.map((x) => x.label).filter(Boolean), ...Object.keys(d.in || {}), ...Object.values(d.f || {}).flatMap((x) => x.split(" ")), ...(d.says || [])];
  for (const w of W) if (!d.ask.includes(`"${w}"`) && !d.ask.includes(`“${w}”`)) say(d.id, "not quoted:", w);
  for (const x of L) if (!d.n[x.from] || !d.n[x.to]) say(d.id, "bad line", x);
  const v = Object.values(d.n);
  if (new Set(v).size !== v.length) say(d.id, "a text twice");
  for (const m of d.ask.matchAll(/["“]([^"”]+)["”]/g)) if (!W.includes(m[1])) say(d.id, "not in the answer:", m[1]);
}
for (const e of edits) edited(e);
console.log(D.length, "drawings,", edits.length, "edits,", bad, "problems");
if (process.argv[2]) for (const e of edits) console.log(e.id, edited(e).ask);
process.exit(bad ? 1 : 0);
