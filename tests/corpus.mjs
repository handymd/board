import { readFileSync } from "node:fs";
// Keep the seed and case index in failure messages. Each stream is independent.
export const seed = Number(process.env.BOARD_SEED ?? 0xb04d);
export const count = Number(process.env.BOARD_CASES ?? 1000);
if (
  !Number.isSafeInteger(seed) ||
  seed < 0 ||
  seed > 0xffffffff ||
  !Number.isSafeInteger(count) ||
  count < 1 ||
  count > 100000
)
  throw Error("Invalid BOARD_SEED or BOARD_CASES");

function picker(s) {
  return (values) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return values[Math.floor((values.length * s) / 4294967296)];
  };
}

// Captured from native f94c91af. Three explicitly documented cases have
// separate Board expectations to keep canonical numeric values valid.
export const vectors = readFileSync(new URL("./boundary.jsonl", import.meta.url), "utf8")
  .trimEnd()
  .split("\n")
  .map((s) => JSON.parse(s));
export const boundary = vectors.map((v) => v.source);

export function* common() {
  const pick = picker(seed);
  for (let i = 0; i < count; i++) {
    const kind = pick(["rect", "ellipse", "diamond", "note", "text", "triangle"]);
    const coord = () => pick(["0", "-25", "12.5", "480", "0.01"]);
    const name = pick(["a", "甲", "x-1", "node_2"]);
    const label = pick(["hello", "双语", "A\\nB", 'a \\"quote\\"', "back\\\\slash"]);
    const style = pick(["fill=blue", "dashed", "bold", "stroke=red", "width=2", "italic", "align=left"]);
    const arrow = pick(["->", "<-", "<->", "--"]);
    const end = pick(["b", "b.left", "b.top@0.25", "100,200"]);
    const route = pick(["straight", "elbow", "sharp", "curve"]);
    yield [
      "# shared syntax",
      kind + " " + name + " " + coord() + "," + coord() + ' 120x60 "' + label + '" ' + style,
      'rect b 260,120 100x40 "B"',
      name + " " + arrow + " " + end + " " + route + ' "ok"',
    ].join("\n");
  }
}

export function* generated() {
  const pick = picker(seed ^ 0x5812);
  const options = [
    "fill=red",
    "fill=#ABC",
    "opacity=0.5",
    "size=12",
    "width=0",
    "dash=unknown",
    "extra=1",
    "bold",
    "flip=h",
    "align=middle",
    "dotted",
    "color=teal",
  ];
  for (let i = 0; i < count; i++) {
    const kind = pick([
      "rect",
      "circle",
      "actor",
      "box",
      "note",
      "cloud",
      "diamond",
      "flow-chart-cylinder",
      "capsule",
      "unknown",
    ]);
    const pos = pick(["", "0,0", "-5,12.24 80x40", "40x40", "0,0 0x1", "broken", "NaN,1"]);
    const style = pick(options) + " " + pick(options);
    const edge = pick([
      "a -> b",
      "a->b->c",
      "a -->|label| b",
      "a.top@0.1 <- b",
      "a -> b.wrong",
      "10,20 -- 40,80",
      "a <-> b",
    ]);
    const suffix = pick([
      "",
      "dotted",
      "via=10,20",
      "start=triangle",
      "color=#fff",
      "sharp",
      '"x"',
      "broken=1",
      "end=none",
      '"open',
    ]);
    const layout = pick([
      "layout right",
      "layout TD",
      "layout sideways",
      "row r: a b",
      "grid g 2: a . b",
      "%% comment",
      "group g: a b",
    ]);
    yield [layout, kind + " a " + pos + ' "hello" ' + style, edge + " " + suffix, 'rect b "B"'].join(
      pick(["\n", "\r\n"]),
    );
  }
}
export function* mutations() {
  const pick = picker(seed ^ 0xc0de);
  const alphabet = Array.from('xy甲中09 -,./@"\\:|#<>\n\t=+_*%💡');
  for (let i = 0; i < count; i++) {
    const chars = Array.from(pick(boundary));
    for (let j = 0, n = pick([1, 2, 3, 8, 16]); j < n; j++) {
      const index = pick([...chars.keys(), chars.length]);
      chars.splice(index, pick([0, 1]), pick(alphabet));
    }
    yield chars.join("");
  }
}
