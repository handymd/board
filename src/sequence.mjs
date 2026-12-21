// A sequence diagram: who takes part in a row, a dashed line down from each,
// and each line of the board a message across, under the one before it. What
// takes no part, as a text no line joins, stands under it all.
import { round } from "./geometry.mjs";
import { labelText, LABEL_WIDE } from "./text.mjs";
import { STUB } from "./route.mjs";
import { WIDE } from "./flow.mjs";

const GAP = 36, // between two participants, at the least
  FIRST = 34, // from the participants to the first message
  ROW = 38, // from a message to the next
  SELF = 20, // how high a message to oneself is, and how far out it goes
  TAIL = 20, // the lifelines past the last message
  ASIDE = 24;
const says = new Set(["text", "note", "fragment", "fragment-top", "mindmap", "image"]);

function under(nodes, y, most) {
  let x = 0,
    high = 0;
  for (const n of nodes) {
    if (x > 0 && x + n.w > most) {
      y += high + ASIDE;
      x = high = 0;
    }
    n.x = round(x);
    n.y = round(y);
    x += n.w + ASIDE;
    high = Math.max(high, n.h);
  }
}
export function sequence(board, free) {
  const joined = new Set(board.edges.flatMap((e) => [e.from.node, e.to.node]));
  const aside = (n) => (says.has(n.kind) || n.unknown) && !joined.has(n.id);
  const asides = free.filter(aside),
    parts = free.filter((n) => !aside(n));
  if (!parts.length) return under(asides, 0, WIDE);
  const col = new Map(parts.map((n, i) => [n.id, i]));
  const messages = board.edges
    .filter((e) => col.has(e.from.node) && col.has(e.to.node))
    .map((e) => ({ e, from: col.get(e.from.node), to: col.get(e.to.node) }));

  // The participants are as far apart as the labels between them need, set
  // narrower while the diagram is wider than the page.
  let x, wide;
  const label = (e) => (e.label ? labelText(e.label, undefined, wide).box : { w: 0, h: 0 });
  const push = (from, lack) => {
    if (lack > 0) for (let i = from; i < x.length; i++) x[i] += lack;
  };
  for (wide of [LABEL_WIDE, 160, 130, 104]) {
    x = [0];
    for (let i = 1; i < parts.length; i++) x[i] = x[i - 1] + (parts[i - 1].w + parts[i].w) / 2 + GAP;
    for (let span = 1; span < parts.length; span++)
      for (const m of messages) {
        const lo = Math.min(m.from, m.to),
          hi = Math.max(m.from, m.to);
        if (hi - lo === span) push(hi, label(m.e).w + 2 * STUB - (x[hi] - x[lo]));
      }
    for (const m of messages)
      if (m.from === m.to && m.from + 1 < parts.length)
        push(m.from + 1, SELF + label(m.e).w + 16 - (x[m.from + 1] - x[m.from]));
    if (x.at(-1) + parts[0].w / 2 + parts.at(-1).w / 2 <= WIDE) break;
  }
  const head = Math.max(...parts.map((n) => n.h)),
    left = Math.min(...parts.map((n, i) => x[i] - n.w / 2));
  parts.forEach((n, i) => {
    x[i] = round(x[i] - left);
    n.x = round(x[i] - n.w / 2);
    n.y = round(head - n.h);
  });
  let y = head + FIRST;
  messages.forEach(({ e, from, to }, k) => {
    const { w, h } = label(e),
      half = Math.max(h / 2, 10);
    y = round(k ? y + half : y);
    e.hint = { wide };
    if (from === to) {
      const [a, b] = [x[from], x[from] + SELF];
      e.hint.at = [{ x: a, y }, { x: a, y: y + SELF }];
      e.hint.via = [{ x: b, y }, { x: b, y: y + SELF }];
      if (w) e.hint.label = { x: round(b + 6 + w / 2), y: y + SELF / 2 };
      y += SELF;
    } else e.hint.at = [{ x: x[from], y }, { x: x[to], y }];
    y += half + ROW - 20;
  });
  const end = round(y + TAIL - (ROW - 20));
  under(asides, end + ASIDE, Math.max(parts.at(-1).x + parts.at(-1).w, WIDE));
  board.lifelines = parts.map((n, i) => ({
    own: true,
    from: { node: n.id, side: "bottom" },
    to: { at: { x: x[i], y: end } },
    via: [], start: "none", end: "none", route: "straight", dash: "dashed", color: "gray-mid",
  }));
}
