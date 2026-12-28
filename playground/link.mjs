// A board in a link, in the part after the #, which a browser keeps to itself
// and sends to no server.
const LONGEST = 200_000; // characters of a board a link may hold

const through = async (bytes, stream) => {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(),
    parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    // A short link can unpack to far more than any board.
    if ((size += value.length) > LONGEST * 4) {
      await reader.cancel();
      throw new RangeError("too long");
    }
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
};
export async function pack(source) {
  if (source.length > LONGEST) return null;
  const bytes = await through(new TextEncoder().encode(source), new CompressionStream("deflate-raw"));
  let raw = "";
  for (const b of bytes) raw += String.fromCharCode(b);
  return btoa(raw).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
// unpack is null for a link that holds no board.
export async function unpack(text) {
  try {
    const raw = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = await through(
      Uint8Array.from(raw, (c) => c.charCodeAt(0)),
      new DecompressionStream("deflate-raw"),
    );
    const source = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return source.length <= LONGEST ? source : null;
  } catch {
    return null;
  }
}

// fence is a board as the code block a Markdown file keeps it in, and unfence
// the board in what somebody pasted, such as an AI app's whole answer.
export function fence(source) {
  const longest = Math.max(2, ...(source.match(/^\s*`+/gm) ?? []).map((s) => s.trim().length));
  const mark = "`".repeat(longest + 1);
  return mark + "board\n" + source.replace(/\n*$/, "\n") + mark + "\n";
}
export function unfence(text) {
  const m = text.match(/^[ \t]*(`{3,}|~{3,})[ \t]*board\b[^\n]*\n([\s\S]*?)^[ \t]*\1[ \t]*$/m);
  return m ? m[2] : text;
}

// toArrange is the address that opens a board as a new note in handy.md on the
// web, where its shapes are dragged. The note is in the address, as in a link.
export async function toArrange(source) {
  const packed = await pack(fence(source));
  return packed === null ? null : "https://app.handy.md/app#new=" + packed;
}
