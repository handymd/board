// How large a node without a size is: what its text needs.
import { specOf, shapeOf, isFigure, figureFull, FIGURE_GAP, FIGURE_NAME } from "./shapes.mjs";
import { layoutText, styleOf } from "./text.mjs";

export const MAX_TEXT = 220; // how wide a node's text is before it wraps
export const PAD_X = 14; // the room round it, each side
const PAD_Y = 9;
export const MIN_W = 72;
const MIN_H = 38,
  ROOM_X = 12, // how much larger than its text a shape's text box is
  ROOM_Y = 6,
  DOT = 28, // a flow's first and last dots
  FIGURE = 41, // how high a person's figure is
  DRUM = 52; // how high a cylinder is at the least
const even = (v) => Math.ceil(v / 2) * 2; // so that its middle is on a whole unit

// fit sizes n to its text, wrapped past most. made says that a sticky note is
// no smaller than notes are made.
export function fit(n, most = MAX_TEXT, made = true) {
  const { size: [dw, dh], least, noText } = specOf(n.kind);
  const set = (w, h) => {
    if (n.round) w = h = Math.max(w, h);
    [n.w, n.h] = [w, h];
  };
  if (n.kind === "start" || n.kind === "end") return set(DOT, DOT);
  if (!n.text || noText) return set(dw, dh);
  const style = styleOf(n);
  let block = layoutText(style);
  // A text box breaks at its newlines only.
  if (block.w > most && n.kind !== "text") block = layoutText({ ...style, width: most });
  const { w: tw, h: th } = block;
  if (isFigure(n.kind)) {
    // A long name makes the box wider, not the figure larger, so that two
    // people side by side are of one size.
    n.w = even(Math.max(n.kind === "actor" ? dw / 2 : dw, tw + ROOM_X));
    n.h = FIGURE + FIGURE_GAP + FIGURE_NAME;
    if (th > FIGURE_NAME + 1) n.h = even(figureFull(n.kind, n.w) + FIGURE_GAP + th);
    const lack = th - shapeOf(n.kind, n.w, n.h).text.h;
    if (lack > 0) n.h += even(lack);
    return;
  }
  if (n.kind === "text") {
    n.w = Math.ceil(tw + 1);
    n.h = Math.ceil(th);
    return;
  }
  let w = Math.max(tw + 2 * PAD_X, MIN_W),
    h = Math.max(th + 2 * PAD_Y, MIN_H);
  if (n.kind === "note" && made) [w, h] = [Math.max(w, dw), Math.max(h, dh)];
  if (n.kind === "cylinder") h = Math.max(h, DRUM);
  // Grown by what its text box lacks: in a few steps where that is a share of
  // the shape.
  for (let i = 0; i < 16; i++) {
    const { text } = shapeOf(n.kind, w, h);
    const lackW = tw + ROOM_X - text.w,
      lackH = th + ROOM_Y - text.h;
    if (lackW < 0.5 && lackH < 0.5) break;
    w += Math.max(lackW, 0);
    h += Math.max(lackH, 0);
  }
  set(even(Math.max(w, least[0])), even(Math.max(h, least[1])));
}
