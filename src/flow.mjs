// Laying nodes out along the lines between them, after Sugiyama: lines against
// the flow are turned, each node is as many layers in as its longest way from a
// source, the layers are ordered to cross few lines, and the nodes are set as
// near what they are joined to as their order lets them. Of the ways that can
// be put on the page, the one drawn largest on it is taken: down or to the
// right when the board doesn't say, and folded into bands when it is long.
import { round } from "./geometry.mjs";
import { labelText } from "./text.mjs";
import { STUB } from "./route.mjs";

const { max, min, abs, ceil } = Math;
const GAP = 44, // between a layer and the next
  NEAR = 28, // between two nodes in a layer
  PASS = 16, // between a node and a line passing its layer
  OFF = 64, // under the nodes placed by hand
  BAND = 56, // between two bands of layers
  TRACK = 9, // between two lines going round to the next band
  LANE = 22, // between a band and a line going back round it
  SNAP = 20, // how far out of line two joined nodes are put in line
  GIVE = 4; // how much nearer a neighbour may come for it
// The page a board is shown on: text's column, and no higher than a picture.
export const WIDE = 680;
const HIGH = 640,
  READ_SMALL = 0.84; // drawn smaller, it is hard to read

const isAcross = (flow) => flow === "right" || flow === "left";
const scaleOf = ({ w, h }) => {
  const s = w > WIDE ? WIDE / w : 1;
  return h * s > HIGH ? HIGH / h : s;
};
const labelBox = (e) => (e.label ? labelText(e.label).box : { w: 0, h: 0 });

// freeOrigin is where the nodes the board places start: at 0,0, or under the
// ones placed by hand.
export function freeOrigin(nodes) {
  const fixed = nodes.filter((n) => !n.autoPlace);
  if (!fixed.length) return { x: 0, y: 0 };
  return { x: min(...fixed.map((n) => n.x)), y: max(...fixed.map((n) => n.y + n.h + OFF)) };
}

// layer places free. unit names the member of free that stands for a node in a
// row, a column or a grid.
export function layer(board, free, unit = new Map()) {
  const { plan, graph } = choose(board, free, unit);
  const real = graph.vs.map((v, i) => [v.n, plan.at[i]]).filter(([n]) => n);
  const origin = freeOrigin(board.nodes);
  const dx = round(origin.x - min(...real.map(([n, p]) => p.x - n.w / 2))),
    dy = round(origin.y - min(...real.map(([n, p]) => p.y - n.h / 2)));
  for (const [n, p] of real) {
    n.x = round(p.x + dx - n.w / 2);
    n.y = round(p.y + dy - n.h / 2);
  }
  const shift = (p) => ({ x: round(p.x + dx), y: round(p.y + dy) });
  graph.es.forEach(({ e }, i) => {
    const h = plan.hints[i];
    h.via = h.via.map(shift);
    if (h.label) h.label = shift(h.label);
    // A line to a node inside a row goes there by its own way.
    if (!unit.has(e.from.node) && !unit.has(e.to.node)) e.hint = h;
  });
}

function choose(board, free, unit) {
  const flows = board.flow ? [board.flow] : ["down", "right"];
  let best, graph,
    score = -Infinity;
  for (const [fi, flow] of flows.entries())
    // The leaves of a node side by side, or staggered along the flow.
    for (const tiers of [1, 2, 3]) {
      if (best && score >= 1 - 0.03 * fi - 0.04 * (tiers - 1)) break;
      const g = makeGraph(board, free, unit, flow, tiers);
      for (let bands = 1; bands <= 3; bands++) {
        let fits = false,
          more = true;
        for (const tight of [false, true]) {
          if (tight && fits) break;
          for (const waist of bands > 1 ? [false, true] : [false]) {
            const p = makePlan(g, flow, bands, tight, waist);
            if (p.bands < bands) {
              more &&= waist;
              continue;
            }
            const s = rate(p, fi, tiers, tight);
            if (!best || s > score + 1e-9) [best, score, graph] = [p, s, g];
            fits ||= scaleOf(p.box) >= 1;
          }
        }
        if (fits || !more) break;
      }
    }
  return { plan: best, graph };
}
// rate is how good a plan is: how large it is drawn, less what makes it harder
// to follow.
function rate(p, fi, tiers, tight) {
  const scale = scaleOf(p.box);
  let s = scale - 0.15 * (p.bands - 1) - 0.03 * fi - 0.04 * (tiers - 1);
  if (scale < READ_SMALL) s -= READ_SMALL - scale;
  s -= 0.05 * max(p.hops - (p.bands - 1), 0) + 0.3 * p.stray;
  const along = isAcross(p.flow) ? p.box.w : p.box.h;
  for (const w of p.told) s -= 0.05 * min(w.round / along, 1) * (1 + w.label / 100);
  return tight ? s - 0.05 : s;
}

// makeGraph puts free in layers. A line between two layers further apart takes
// a place in each it passes, as a node does.
function makeGraph(board, free, unit, flow, tiers) {
  const index = new Map(free.map((n, i) => [n.id, i]));
  const vs = free.map((n) => ({ n, rank: 0, up: [], dn: [] }));
  const es = [];
  for (const e of board.edges) {
    let u = index.get(unit.get(e.from.node) ?? e.from.node),
      v = index.get(unit.get(e.to.node) ?? e.to.node);
    if (u === undefined || v === undefined || u === v) continue;
    // A line with a head at its start alone points back.
    const flip = e.end === "none" && /^(arrow|triangle)/.test(e.start);
    if (flip) [u, v] = [v, u];
    es.push({ u, v, e, flip, back: false, chain: [] });
  }
  // Lines against the flow come back to a node the walk is still under.
  const leaving = vs.map(() => []);
  for (const e of es) leaving[e.u].push(e);
  const state = vs.map(() => 0);
  const walk = (first) => {
    const stack = [[first, 0]];
    state[first] = 1;
    while (stack.length) {
      const top = stack.at(-1),
        e = leaving[top[0]][top[1]++];
      if (!e) state[stack.pop()[0]] = 2;
      else if (state[e.v] === 1) e.back = true;
      else if (state[e.v] === 0) {
        state[e.v] = 1;
        stack.push([e.v, 0]);
      }
    }
  };
  vs.forEach((_, i) => state[i] || walk(i));

  const indeg = vs.map(() => 0),
    next = vs.map(() => []);
  for (const e of es) {
    const [a, c] = e.back ? [e.v, e.u] : [e.u, e.v];
    next[a].push(c);
    indeg[c]++;
  }
  const left = [...indeg],
    queue = [...vs.keys()].filter((i) => !left[i]);
  for (let k = 0; k < queue.length; k++)
    for (const c of next[queue[k]]) {
      vs[c].rank = max(vs[c].rank, vs[queue[k]].rank + 1);
      if (!--left[c]) queue.push(c);
    }
  // A source is no further from what it leads to than it need be.
  vs.forEach((v, i) => {
    if (!indeg[i] && next[i].length) v.rank = min(...next[i].map((c) => vs[c].rank)) - 1;
  });
  if (tiers > 1)
    vs.forEach((_, i) => {
      const leaves = next[i].filter((c) => !next[c].length && indeg[c] === 1);
      if (leaves.length > 1) leaves.forEach((c, k) => (vs[c].rank += k % tiers));
    });
  // A layer too broad for the page has the nodes nothing leads on from
  // staggered.
  const side = isAcross(flow) ? "h" : "w",
    limit = isAcross(flow) ? HIGH : WIDE;
  for (let r = 0; r < vs.length + 8; r++) {
    const row = [...vs.keys()].filter((i) => vs[i].rank === r);
    if (!row.length && r > 0) break;
    const total = row.reduce((sum, i) => sum + vs[i].n[side] + NEAR, 0),
      last = row.filter((i) => !next[i].length),
      over = min(ceil(total / limit), 4);
    if (over > 1 && last.length > over) last.forEach((i, k) => (vs[i].rank += k % over));
  }
  // Of the lines from one node to another the first goes straight, and the
  // others round.
  const straight = new Set();
  for (const e of es) {
    const { from, to, via } = e.e;
    if (e.back || from.side || to.side || via.length) continue;
    const ends = [from, to].map((x) => x.node + "/" + (x.part ?? 0));
    const key = (e.flip ? ends.reverse() : ends).join(" ");
    if (straight.has(key)) e.back = true;
    straight.add(key);
  }
  const join = (a, c) => {
    vs[a].dn.push(c);
    vs[c].up.push(a);
  };
  for (const e of es) {
    if (e.back) continue;
    let at = e.u;
    for (let r = vs[e.u].rank + 1; r < vs[e.v].rank; r++) {
      const d = vs.push({ n: null, rank: r, up: [], dn: [] }) - 1;
      join(at, d);
      e.chain.push(d);
      at = d;
    }
    join(at, e.v);
  }
  const layers = Array.from({ length: vs.reduce((m, v) => max(m, v.rank + 1), 0) }, () => []);
  const seen = new Set();
  for (let i = 0; i < vs.length; i++) {
    if (vs[i].up.length) continue;
    const stack = [i];
    while (stack.length) {
      const k = stack.pop();
      if (seen.has(k)) continue;
      seen.add(k);
      layers[vs[k].rank].push(k);
      stack.push(...[...vs[k].dn].reverse());
    }
  }
  return { vs, es, layers: orderLayers(vs, layers) };
}

// orderLayers puts each node where the middle of what it is joined to is, down
// the layers and back up, and keeps the order with the fewest crossings.
function orderLayers(vs, layers) {
  const ord = [];
  const number = (l) => l.forEach((i, k) => (ord[i] = k));
  const crossings = () => {
    let n = 0;
    for (const l of layers) {
      const joins = l.flatMap((i) => vs[i].dn.map((c) => [ord[i], ord[c]]));
      if (joins.length > 1500) continue;
      for (let i = 0; i < joins.length; i++)
        for (let j = i + 1; j < joins.length; j++)
          if ((joins[i][0] - joins[j][0]) * (joins[i][1] - joins[j][1]) < 0) n++;
    }
    return n;
  };
  const sort = (l, side) => {
    const key = new Map(
      l.map((i) => {
        const to = vs[i][side];
        return [i, to.length ? to.reduce((s, c) => s + ord[c], 0) / to.length : ord[i]];
      }),
    );
    l.sort((a, c) => key.get(a) - key.get(c));
    number(l);
  };
  const copy = () => layers.map((l) => [...l]);
  layers.forEach(number);
  let best = copy(),
    least = crossings();
  for (let it = 0; it < 12 && least > 0; it++) {
    if (it % 2 === 0) for (let r = 1; r < layers.length; r++) sort(layers[r], "up");
    else for (let r = layers.length - 2; r >= 0; r--) sort(layers[r], "dn");
    const n = crossings();
    if (n < least) [best, least] = [copy(), n];
  }
  return best;
}
// alignLayer moves a layer's nodes as near where each wants to be as their
// order and gaps allow: the least squares, pooling neighbours that would pass
// each other.
function alignLayer(pos, l, gap, want) {
  const off = [0],
    pools = [];
  l.forEach((i, k) => {
    if (k) off[k] = off[k - 1] + gap(l[k - 1], i);
    pools.push([(want(i) ?? pos[i]) - off[k], 1]);
    while (pools.length > 1 && pools.at(-2)[0] / pools.at(-2)[1] > pools.at(-1)[0] / pools.at(-1)[1]) {
      const [sum, n] = pools.pop();
      pools.at(-1)[0] += sum;
      pools.at(-1)[1] += n;
    }
  });
  let k = 0;
  for (const [sum, n] of pools) for (let i = 0; i < n; i++, k++) pos[l[k]] = sum / n + off[k];
}
// straighten puts a node nearly in line with one it is joined to in line with
// it, where its neighbours leave it the room.
function straighten(pos, vs, layers, gap) {
  const snap = (l, k, to) => {
    const i = l[k];
    let best = SNAP + 1,
      at = 0;
    for (const j of to) if (abs(pos[j] - pos[i]) < best) [best, at] = [abs(pos[j] - pos[i]), pos[j]];
    if (best < 0.01 || best > SNAP) return;
    if (k > 0 && at - pos[l[k - 1]] < gap(l[k - 1], i) - GIVE) return;
    if (k + 1 < l.length && pos[l[k + 1]] - at < gap(i, l[k + 1]) - GIVE) return;
    pos[i] = at;
  };
  for (const l of layers) l.forEach((i, k) => snap(l, k, vs[i].up));
  for (const l of [...layers].reverse())
    l.forEach((i, k) => {
      if (!vs[i].up.some((j) => abs(pos[j] - pos[i]) < 0.01)) snap(l, k, vs[i].dn);
    });
}

// makePlan puts a graph on the board along flow, folded into bands at even
// lengths, or, with waist, where the fewest lines cross.
function makePlan({ vs, es, layers }, flow, bands, tight, waist) {
  const [layerGap, near, pass] = tight ? [36, 14, 10] : [GAP, NEAR, PASS];
  const ranks = layers.length,
    across = isAcross(flow);
  // Each node's breadth across the flow and its depth along it.
  const breadth = vs.map(({ n }) => (n ? (across ? n.h : n.w) : 0)),
    deep = vs.map(({ n }) => (n ? (across ? n.w : n.h) : 0));

  // A label goes on its line's own last stretch, by the node it comes to; of
  // lines that come to one node from several, by the node it leaves; else
  // between them. That node is given the room the label takes.
  const ins = vs.map(() => 0),
    outs = vs.map(() => 0);
  for (const e of es) if (e.e.label && !e.back) outs[e.u]++, ins[e.v]++;
  const wide = [...breadth];
  const tags = es.map((e) => {
    if (!e.e.label || e.back) return "";
    const tag = ins[e.v] <= 1 ? "to" : outs[e.u] === 1 ? "from" : "between";
    const at = tag === "to" ? e.v : tag === "from" ? e.u : e.chain[0];
    if (at !== undefined) wide[at] = max(wide[at], labelBox(e.e)[across ? "h" : "w"] + 8);
    return tag;
  });

  // Across the flow: each layer packed, then pulled toward what it is joined to.
  const pos = vs.map(() => 0);
  const gap = (i, j) => (wide[i] + wide[j]) / 2 + (vs[i].n && vs[j].n ? near : pass);
  for (const l of layers) {
    let x = 0;
    l.forEach((i, k) => (pos[i] = x += k ? gap(l[k - 1], i) : 0));
    for (const i of l) pos[i] -= x / 2;
  }
  const mean = (of) => (of.length ? of.reduce((s, i) => s + pos[i], 0) / of.length : undefined);
  for (let k = 0; k < 4; k++) {
    for (let r = 1; r < ranks; r++) alignLayer(pos, layers[r], gap, (i) => mean(vs[i].up));
    for (let r = ranks - 2; r >= 0; r--) alignLayer(pos, layers[r], gap, (i) => mean(vs[i].dn));
  }
  straighten(pos, vs, layers, gap);

  // Along the flow: a layer is as deep as its deepest node, with a wider gap
  // after it where lines are labelled.
  const depth = Array(ranks).fill(0),
    room = Array(ranks).fill(layerGap),
    start = Array(ranks).fill(0);
  vs.forEach((v, i) => (depth[v.rank] = max(depth[v.rank], deep[i])));
  for (const e of es) {
    if (!e.e.label || e.back) continue;
    const { w, h } = labelBox(e.e);
    let need = layerGap + 28;
    if (across) need = max(need, w + 2 * STUB + 8);
    else if (h > 30) need = max(need, 2 * h + 16);
    for (let r = vs[e.u].rank; r < vs[e.v].rank; r++) room[r] = max(room[r], need);
  }
  for (let r = 1; r < ranks; r++) start[r] = start[r - 1] + depth[r - 1] + room[r - 1];

  let first = [0];
  const span = (a, b) => start[b - 1] + depth[b - 1] - start[a];
  if (bands > 1) {
    const share = span(0, ranks) / bands;
    if (waist) first = waistCuts(vs, es, ranks, bands, span, share * 1.3);
    else
      for (let r = 1; r < ranks; r++)
        if (first.length < bands && span(first.at(-1), r + 1) > share * 1.05) first.push(r);
  }
  const nb = first.length,
    bandOf = Array.from({ length: ranks }, (_, r) => first.findLastIndex((f) => f <= r)),
    band = (i) => bandOf[vs[i].rank];
  const lo = Array(nb).fill(Infinity),
    hi = Array(nb).fill(-Infinity);
  vs.forEach((_, i) => {
    lo[band(i)] = min(lo[band(i)], pos[i] - breadth[i] / 2);
    hi[band(i)] = max(hi[band(i)], pos[i] + breadth[i] / 2);
  });
  // The lines against the flow go back round their band, the shortest nearest,
  // each in a lane with the room its label takes.
  const lane = es.map(() => 0),
    used = Array(nb).fill(0),
    reach = (e) => abs(vs[e.u].rank - vs[e.v].rank);
  const backs = [...es.keys()].filter((i) => es[i].back && band(es[i].u) === band(es[i].v));
  backs.sort((a, c) => reach(es[a]) - reach(es[c]));
  for (const i of backs) {
    const k = band(es[i].u),
      half = across ? 0 : labelBox(es[i].e).w / 2;
    lane[i] = used[k] + LANE + half;
    used[k] = lane[i] + half;
  }
  // The lines from a band to the next go round by the gap between them, each on
  // a track of its own.
  const stopsOf = (e) => [e.u, ...e.chain, e.v];
  const track = new Map(),
    tracks = Array(nb).fill(0),
    hops = new Set();
  es.forEach((e, i) => {
    if (e.back) return;
    const stops = stopsOf(e);
    for (let k = 0; k + 1 < stops.length; k++)
      if (band(stops[k]) !== band(stops[k + 1])) track.set(i + " " + k, tracks[band(stops[k])]++);
    for (let k = band(e.u); k < band(e.v); k++) hops.add(k + " " + e.u);
  });
  const bandGap = (k) => BAND + TRACK * max(tracks[k] - 1, 0);
  const top = [0];
  for (let k = 1; k < nb; k++) top[k] = top[k - 1] + hi[k - 1] - lo[k - 1] + used[k - 1] + bandGap(k - 1);
  const side = (i) => top[band(i)] + pos[i] - lo[band(i)], // across the flow
    run = (r) => start[r] - start[first[bandOf[r]]], // where a layer begins, along it
    point = {
      down: (along, over) => ({ x: over, y: along }),
      up: (along, over) => ({ x: over, y: -along }),
      right: (along, over) => ({ x: along, y: over }),
      left: (along, over) => ({ x: -along, y: over }),
    }[flow];
  const at = vs.map((v, i) => point(run(v.rank) + depth[v.rank] / 2, side(i)));
  const [leave, enter, around] = {
    down: ["bottom", "top", "right"],
    up: ["top", "bottom", "right"],
    right: ["right", "left", "bottom"],
    left: ["left", "right", "bottom"],
  }[flow];

  // goBack takes a line round by its lane: straight from its node where nothing
  // of its layer is between, else by the gap after the layer, or before it.
  function goBack(e, i) {
    const h = { from: around, to: around, via: [], back: true };
    if (!lane[i]) return h;
    const k = band(e.u),
      over = top[k] + hi[k] - lo[k] + lane[i],
      [from, to] = e.flip ? [e.v, e.u] : [e.u, e.v];
    const clear = (n) => !layers[vs[n].rank].some((j) => j !== n && vs[j].n && pos[j] > pos[n]);
    const mid = (n) => run(vs[n].rank) + depth[vs[n].rank] / 2;
    if (clear(from)) h.via.push(point(mid(from), over));
    else {
      const o = run(vs[from].rank) + depth[vs[from].rank] + STUB;
      h.from = leave;
      h.via.push(point(o, side(from)), point(o, over));
    }
    if (clear(to)) h.via.push(point(mid(to), over));
    else {
      const o = run(vs[to].rank) - STUB;
      h.to = enter;
      h.via.push(point(o, over), point(o, side(to)));
    }
    return h;
  }
  const told = [];
  // goOn takes a line with the flow through the places it has in the layers it
  // passes, turning in the gaps between them.
  function goOn(e, i) {
    const h = { from: leave, to: enter, via: [] },
      stops = stopsOf(e);
    for (let k = 0; k + 1 < stops.length; k++) {
      const a = stops[k],
        c = stops[k + 1],
        ra = vs[a].rank,
        rc = vs[c].rank;
      if (bandOf[ra] !== bandOf[rc]) {
        const b = bandOf[ra],
          t = track.get(i + " " + k),
          n = tracks[b];
        const o = run(ra) + depth[ra] + STUB + TRACK * t,
          into = -STUB - TRACK * (n - 1 - t),
          over = top[b] + hi[b] - lo[b] + used[b] + bandGap(b) / 2 + TRACK * (t - (n - 1) / 2);
        h.via.push(point(o, side(a)), point(o, over), point(into, over), point(into, side(c)));
        if (e.e.label) {
          told.push({ round: o - into, label: labelBox(e.e).w });
          h.label = point(o - ((o - into) * (t + 1)) / (n + 1), over);
        }
        continue;
      }
      // Where it turns: halfway, or with a label by one end, a stub from the
      // other.
      const outA = run(ra) + (depth[ra] + deep[a]) / 2,
        inC = run(rc) + (depth[rc] - deep[c]) / 2;
      let mid = run(ra) + depth[ra] + room[ra] / 2;
      if (tags[i] === "between") {
        if (!e.chain.length) h.label = point(mid, (side(a) + side(c)) / 2);
        else if (k === 0) h.label = point(run(rc) + depth[rc] / 2, side(c));
      } else if (tags[i] === "to" && k + 2 === stops.length) {
        if (across) mid = run(ra) + depth[ra] + STUB;
        h.label = point(mid + (inC - mid) * 0.42, side(c));
      } else if (tags[i] === "from" && k === 0) {
        if (across) mid = run(rc) - STUB;
        h.label = point(outA + (mid - outA) * 0.5, side(a));
      }
      if ((e.chain.length || h.label) && abs(side(a) - side(c)) > 0.5)
        h.via.push(point(mid, side(a)), point(mid, side(c)));
    }
    if (e.flip) {
      [h.from, h.to] = [enter, leave];
      h.via.reverse();
    }
    return h;
  }
  const hints = es.map((e, i) => (e.back ? goBack(e, i) : goOn(e, i)));

  // What it takes: the nodes, the lines' turns, and the labels in the lanes.
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (x, y, w, h) => {
    [x0, y0, x1, y1] = [min(x0, x - w), min(y0, y - h), max(x1, x + w), max(y1, y + h)];
  };
  vs.forEach(({ n }, i) => n && add(at[i].x, at[i].y, n.w / 2, n.h / 2));
  hints.forEach((h, i) => {
    const half = lane[i] && !across ? labelBox(es[i].e).w / 2 : 0;
    for (const q of h.via) add(q.x, q.y, half, 0);
  });
  return {
    flow, bands: nb, at, hints, told,
    hops: hops.size,
    stray: es.filter((e) => e.back && band(e.u) !== band(e.v)).length,
    box: { w: x1 - x0, h: y1 - y0 },
  };
}
// waistCuts is the first layer of each band, cut so that the fewest lines cross
// with no band longer than most, and of those cuts the most even.
function waistCuts(vs, es, ranks, bands, span, most) {
  const cross = Array(ranks + 1).fill(0),
    seen = new Set();
  for (const e of es) {
    const a = vs[e.u].rank,
      b = vs[e.v].rank;
    for (let c = min(a, b) + 1; c <= max(a, b); c++) {
      const key = c + " " + e.u;
      if (e.back) cross[c] += 4;
      else if (!seen.has(key)) {
        seen.add(key);
        cross[c]++;
      }
    }
  }
  let best = null;
  const attempt = (cuts) => {
    if (cuts.length < bands) {
      for (let c = cuts.at(-1) + 1; c < ranks; c++) attempt([...cuts, c]);
      return;
    }
    const long = max(...cuts.map((a, i) => span(a, cuts[i + 1] ?? ranks))),
      n = cuts.slice(1).reduce((s, a) => s + cross[a], 0);
    if (long <= most && (!best || n < best.n || (n === best.n && long < best.long))) best = { cuts, n, long };
  };
  attempt([0]);
  return best?.cuts ?? [0];
}
