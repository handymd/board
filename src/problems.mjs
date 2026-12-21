// What is wrong with a board, line by line, said so that whoever wrote it, a
// person or a language model, can put it right. An error is a line nobody can
// read. A warning is a word that is kept and has no effect.
import { read, kindOf } from "./read.mjs";
import { aliases, kinds, colors } from "./vocabulary.mjs";

const all = [...kinds, "image", "mindmap", "ink", "row", "column", "grid", "group", "layout"];
const messages = {
  en: {
    quote: () => 'A quote is not closed. Write \\" for a quote inside a text.',
    mermaid: (a) => `This looks like Mermaid. In a board it is: ${a}`,
    frame: () => "A board has no frames that fit themselves. Leave this line out, or place a rect behind the nodes.",
    layout: () => "The layout is one of down, right, up, left and sequence.",
    noname: (a) => `A name is missing. Write: ${a} name "text"`,
    name: (a) => `"${a}" can't be a name. A name is one word of letters, digits, - and _.`,
    taken: (a, b) => `The name "${a}" is already used on line ${b}. Each name is used once.`,
    colon: (a) => `A colon and a space come before the names. Write: ${a}: a b c`,
    columns: () => "A grid says how many columns it has. Write: grid name 3: a b c",
    end: () => "A line joins two names. Write: a -> b",
    ink: () => "The points of this stroke can't be read.",
    size: (a) => `"${a}" can't be read. After the name come a position such as 40,80, a size such as 120x60, then the text in quotes.`,
    line: () => 'This line can\'t be read. A node is: rect name "text". A line is: a -> b "label".',
    kind: (a, b) => `There is no kind "${a}", so it is drawn as a rectangle.` + (b ? ` Did you mean ${b}?` : ""),
    color: (a, b) => `There is no color "${a}".` + (b ? ` Did you mean ${b}?` : " Use a name such as blue-soft, or #rrggbb."),
    option: (a) => `"${a}" has no effect here.`,
    src: () => "A picture needs its file. Write: src=picture.png",
  },
  zh: {
    quote: () => '引号没有配对。文字里要用引号时写成 \\"。',
    mermaid: (a) => `这像是 Mermaid 的写法。在画板里写成：${a}`,
    frame: () => "画板没有自动包住内容的框。删掉这一行，或在节点后面放一个 rect。",
    layout: () => "layout 后面写 down、right、up、left 或 sequence。",
    noname: (a) => `缺少名字。写成：${a} 名字 "文字"`,
    name: (a) => `“${a}”不能当名字。名字是一个词，只用文字、数字、- 和 _。`,
    taken: (a, b) => `名字“${a}”在第 ${b} 行用过了，每个名字只能用一次。`,
    colon: (a) => `成员前面要有冒号和空格。写成：${a}: a b c`,
    columns: () => "grid 要写明有几列。写成：grid 名字 3: a b c",
    end: () => "连线要连接两个名字。写成：a -> b",
    ink: () => "读不懂这一笔的坐标。",
    size: (a) => `读不懂“${a}”。名字后面依次是位置（如 40,80）、大小（如 120x60）、引号里的文字。`,
    line: () => '读不懂这一行。节点写成：rect 名字 "文字"；连线写成：a -> b "标签"。',
    kind: (a, b) => `没有“${a}”这种形状，先画成矩形。` + (b ? `是不是想写 ${b}？` : ""),
    color: (a, b) => `没有“${a}”这种颜色。` + (b ? `是不是想写 ${b}？` : "可以用 blue-soft 这样的名字，或 #rrggbb。"),
    option: (a) => `“${a}”在这里不起作用。`,
    src: () => "图片要写明文件：src=picture.png",
  },
};

// near is the word of a list a misspelt one stands for, if one is close.
function near(word, list) {
  let best,
    least = word.length > 5 ? 3 : 2;
  for (const w of list) {
    let row = Array.from({ length: w.length + 1 }, (_, i) => i);
    for (let i = 1; i <= word.length; i++) {
      const next = [i];
      for (let j = 1; j <= w.length; j++)
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (word[i - 1] !== w[j - 1]));
      row = next;
    }
    if (row[w.length] < least) [best, least] = [w, row[w.length]];
  }
  return best;
}
const isName = (s) => /^[\p{L}\p{Nd}_-]+$/u.test(s ?? "");
const say = (s) => (s.length > 40 ? s.slice(0, 39) + "…" : s);

function whyNot(line, first) {
  const bare = line.replace(/"(?:\\.|[^"\\])*"/gu, '""');
  if (bare.replaceAll('""', "").includes('"')) return ["quote"];
  const box = line.match(/^([\p{L}\p{Nd}_-]+)\s*(\[|\(+|\{)[[(/]*"?([^"\])}]*)/u);
  if (box && !/^""/.test(box[3]))
    return ["mermaid", `${{ "[": "rect", "{": "diamond" }[box[2]] ?? "round-rect"} ${box[1]} "${say(box[3].trim())}"`];
  if (line === "end") return ["frame"];
  if (/^sequenceDiagram\b/.test(line)) return ["mermaid", "layout sequence"];
  if (/(?:^|\s)(?:<?-{1,3}>?|<?-\.->?)(?:[\s|]|$)/.test(bare)) return ["end"];
  const [word, second] = bare.split(/\s+/);
  if (word === "layout" || word === "direction") return ["layout"];
  const holds = ["row", "column", "grid", "group"].includes(word),
    id = holds ? second?.split(":")[0] : second?.split('"')[0];
  if (!id) return isName(word) ? ["noname", say(word)] : ["line"];
  if (!isName(id)) return isName(word) ? ["name", say(id)] : ["line"];
  if (first.has(id)) return ["taken", say(id), first.get(id)];
  if (holds) {
    if (!/:(?:\s|$)/.test(bare)) return ["colon", say(line.split(/\s+/).slice(0, word === "grid" ? 3 : 2).join(" "))];
    if (word === "grid" && !/^grid\s+\S+\s+\d+/.test(bare)) return ["columns"];
    return ["line"];
  }
  if (kindOf(word) === "ink") return ["ink"];
  const odd = bare.split(/\s+/).slice(2).find((w) => !/^(?:-?[\d.]+,-?[\d.]+|(?!0+x)[\d.]+x(?!0+$)[\d.]+)$/.test(w));
  return odd && odd !== '""' ? ["size", say(odd)] : ["line"];
}
function warningsOf(item) {
  const o = item.node ?? item.edge ?? item.arrange,
    out = [];
  if (/^(?:graph|flowchart)$/i.test(o.kind) && /^(?:TD|TB|BT|LR|RL)$/i.test(o.name))
    return [["mermaid", "layout " + ({ LR: "right", RL: "left", BT: "up" }[o.name.toUpperCase()] ?? "down")]];
  if (o.kind === "subgraph") return [["frame"]];
  if (item.node && !all.includes(o.kind))
    out.push(["kind", say(o.kind), near(o.kind.toLowerCase(), [...all.slice(0, -5), ...Object.keys(aliases)])]);
  if (o.kind === "image" && !o.src) out.push(["src"]);
  for (const key of ["fill", "stroke", "color"]) {
    const c = o[key];
    if (c && c !== "none" && !c.startsWith("#") && !Object.hasOwn(colors, c)) out.push(["color", say(c), near(c, Object.keys(colors))]);
  }
  for (const w of o.extra?.match(/(?:"(?:\\.|[^"\\])*"|[^\s"])+/gu) ?? []) {
    const [, key, value] = w.match(/^(fill|stroke|color)=(.*)$/) ?? [];
    out.push(key && item.node ? ["color", say(value)] : ["option", say(w)]);
  }
  return out;
}

// problems lists what is wrong with a board, in the order of its lines:
// { line, error, code, message }.
export function problems(source, language = "en") {
  const words = messages[language] ?? messages.en,
    lines = source.split("\n"),
    first = new Map(),
    out = [];
  const add = (line, error, [code, ...args]) => out.push({ line, error, code, message: words[code](...args) });
  for (const item of read(source).items) {
    if (item.error) add(item.line, true, whyNot(lines[item.line - 1].trim(), first));
    else if (item.ignored) for (const w of warningsOf(item)) add(item.line, false, w);
    const o = item.node ?? item.arrange ?? item.group;
    if (o && !first.has(o.name)) first.set(o.name, item.line);
  }
  return out;
}
