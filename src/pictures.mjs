// Pictures from files. The renderer opens nothing itself: whoever calls it
// gives it a picture(src) that returns { href, width, height }, which
// readPicture makes from a file's bytes.
const text = (bytes, from, to) => String.fromCharCode(...bytes.subarray(from, to));

// readPicture is a PNG, JPEG, GIF, WebP or SVG as a data: URL with its size,
// or null for anything else.
export function readPicture(bytes) {
  const found = sniff(bytes);
  if (!found || !(found.width > 0 && found.height > 0)) return null;
  let raw = "";
  for (let i = 0; i < bytes.length; i += 8192) raw += text(bytes, i, i + 8192);
  return { href: "data:" + found.type + ";base64," + btoa(raw), width: found.width, height: found.height };
}
// readData is the picture of a data: address.
export function readData(src) {
  const m = src.match(/^data:image\/[\w.+-]+(?:;[\w=-]+)*?(;base64)?,(.*)$/is);
  if (!m) return null;
  try {
    const raw = m[1] ? atob(m[2]) : unescape(encodeURIComponent(decodeURIComponent(m[2])));
    return readPicture(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}
function sniff(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length > 24 && text(b, 1, 4) === "PNG") return { type: "image/png", width: v.getUint32(16), height: v.getUint32(20) };
  if (b.length > 10 && text(b, 0, 4) === "GIF8") return { type: "image/gif", width: v.getUint16(6, true), height: v.getUint16(8, true) };
  if (b.length > 30 && text(b, 0, 4) === "RIFF" && text(b, 8, 12) === "WEBP") {
    const type = "image/webp",
      form = text(b, 12, 16);
    if (form === "VP8X") return { type, width: 1 + (v.getUint32(24, true) & 0xffffff), height: 1 + (v.getUint32(26, true) >>> 8) };
    if (form === "VP8L") {
      const bits = v.getUint32(21, true);
      return { type, width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
    return { type, width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let turned = false;
    for (let i = 2; i + 9 < b.length && b[i] === 0xff; i += 2 + v.getUint16(i + 2)) {
      const mark = b[i + 1];
      if (mark === 0xe1) turned = turned || exifTurn(b.subarray(i + 4, i + 2 + v.getUint16(i + 2)));
      if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) {
        const size = [v.getUint16(i + 7), v.getUint16(i + 5)];
        const [width, height] = turned ? size.reverse() : size;
        return { type: "image/jpeg", width, height };
      }
    }
    return null;
  }
  const head = new TextDecoder().decode(b.subarray(0, 4096)),
    tag = head.match(/^(?:\s|\ufeff|<\?.*?\?>|<!--.*?-->|<!DOCTYPE[^>]*>)*<svg\b([^>]*)>/is)?.[1];
  if (tag === undefined) return null;
  const size = (name) => {
    const m = tag.match(new RegExp("\\s" + name + "\\s*=\\s*[\"']\\s*([\\d.]+)(?:px)?\\s*[\"']", "i"));
    return m ? +m[1] : undefined;
  };
  const box = tag.match(/\sviewBox\s*=\s*["']([^"']*)["']/i)?.[1].trim().split(/[\s,]+/).map(Number);
  let [width, height] = [size("width"), size("height")];
  if (box?.length === 4 && box[2] > 0 && box[3] > 0) {
    width ??= height ? (height * box[2]) / box[3] : box[2];
    height ??= (width * box[3]) / box[2];
  }
  return { type: "image/svg+xml", width: width ?? 300, height: height ?? 150 };
}
// exifTurn tells whether a photo is to be looked at on its side.
function exifTurn(b) {
  if (b.length < 14 || text(b, 0, 4) !== "Exif") return false;
  const v = new DataView(b.buffer, b.byteOffset + 6, b.byteLength - 6),
    little = v.getUint16(0) === 0x4949;
  const at = v.getUint32(4, little);
  if (at + 2 > v.byteLength) return false;
  for (let i = 0, p = at + 2; i < v.getUint16(at, little) && p + 12 <= v.byteLength; i++, p += 12)
    if (v.getUint16(p, little) === 0x0112) return v.getUint16(p + 8, little) >= 5;
  return false;
}
