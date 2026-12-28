import { families } from "../examples/catalog.mjs";
import { read } from "../src/read.mjs";
import { render } from "../src/render.mjs";
import { readPicture } from "../src/pictures.mjs";
import { problems } from "../src/problems.mjs";
import { pack, unpack, fence, unfence, toArrange } from "./link.mjs";
import { words, prompt, correction } from "./words.mjs";

const $ = (s) => document.querySelector(s);
const root = document.documentElement,
  source = $("#source"),
  numbers = $("#numbers"),
  drawing = $("#drawing");
const FIRST = "feedback"; // the example a new visitor sees
const EXAMPLES = new URL("../examples/", import.meta.url); // beside this file, whatever the page's address
const LINE = 22; // a line's height in the editor, as style.css has it

// What a visitor chose and wrote is kept in this browser alone. Storage can be
// turned off, and the page works without it.
const kept = {
  get(key) {
    try {
      return localStorage.getItem("board." + key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("board." + key, value);
    } catch {}
  },
};
let language = kept.get("language") ?? (navigator.language.startsWith("zh") ? "zh" : "en"),
  dark = (kept.get("theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark",
  fit = true,
  found = [];
const pictures = new Map();
const t = (key) => words[language][key];

let quiet;
function say(text) {
  $("#said").textContent = text;
  $("#said").classList.add("on");
  clearTimeout(quiet);
  quiet = setTimeout(() => $("#said").classList.remove("on"), 3500);
}
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    say(done);
  } catch {
    say(t("refused"));
  }
}

const drawn = () => render(source.value, { dark, background: true, picture: (src) => pictures.get(src) });
function draw() {
  const text = source.value;
  const { svg, drawn: items } = drawn();
  drawing.innerHTML = items.length ? svg : "";
  $("#empty").hidden = items.length > 0;
  found = problems(text, language);
  const bad = new Map();
  for (const p of found) if (bad.get(p.line) !== "error") bad.set(p.line, p.error ? "error" : "warning");
  numbers.replaceChildren(
    ...text.split("\n").map((_, i) => {
      const n = document.createElement("div");
      n.textContent = i + 1;
      n.className = bad.get(i + 1) ?? "";
      return n;
    }),
  );
  numbers.scrollTop = source.scrollTop;
  $("#problems").hidden = !found.length;
  $("#count").textContent = t("problems")(found.length);
  $("#problems ol").replaceChildren(
    ...found.map((p) => {
      const row = document.createElement("li"),
        b = document.createElement("button"),
        n = document.createElement("b"),
        what = document.createElement("span");
      b.className = p.error ? "error" : "warning";
      n.textContent = p.line;
      what.textContent = p.message;
      b.append(n, what);
      b.onclick = () => goTo(p.line);
      row.append(b);
      return row;
    }),
  );
}
function goTo(line) {
  const lines = source.value.split("\n"),
    from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  source.focus();
  source.setSelectionRange(from, from + lines[line - 1].length);
  source.scrollTop = Math.max(0, (line - 1) * LINE - source.clientHeight / 3);
}
let frame;
const later = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
};
// put changes the text as typing would, so that undo brings the old one back.
function put(text, from = 0, to = source.value.length) {
  source.focus({ preventScroll: true });
  source.setSelectionRange(from, to);
  if (!document.execCommand("insertText", false, text)) {
    source.setRangeText(text, from, to, "end");
    later();
  }
}
function show(text) {
  source.value = text;
  source.scrollTop = 0;
  draw();
}

// The pictures of the examples are beside this page, so a board that uses them
// shows them, in a link too.
async function load(text) {
  for (const src of new Set(read(text).items.map((i) => i.node?.src))) {
    if (!/^pictures\/[\w-]+\.\w+$/.test(src ?? "") || pictures.has(src)) continue;
    try {
      const file = await fetch(new URL(src, EXAMPLES));
      if (file.ok) pictures.set(src, readPicture(new Uint8Array(await file.arrayBuffer())));
    } catch {}
  }
}
const known = families.flatMap((f) => f[4]);
async function example(id) {
  if (!known.some((s) => s[2] === id)) return null;
  try {
    const res = await fetch(new URL(id + ".board", EXAMPLES));
    if (!res.ok) return null;
    const text = await res.text();
    await load(text);
    return text;
  } catch {
    return null;
  }
}

function translate() {
  root.lang = language === "zh" ? "zh-Hans" : "en";
  document.title = t("title");
  for (const e of document.querySelectorAll("[data-text]")) e.textContent = t(e.dataset.text);
  for (const e of document.querySelectorAll("[data-title]")) e.title = t(e.dataset.title);
  for (const e of document.querySelectorAll("[data-label]")) e.setAttribute("aria-label", t(e.dataset.label));
  $("#language").textContent = t("other");
  $("#size").textContent = t(fit ? "full" : "fit");
  $("#theme").textContent = t(dark ? "light" : "dark");
  const zh = language === "zh";
  $("#examples").replaceChildren(
    new Option(t("examples"), ""),
    ...families.map(([, en, name, , list]) => {
      const group = document.createElement("optgroup");
      group.label = zh ? name : en;
      group.append(...list.map((s) => new Option(zh ? s[1] : s[0], s[2])));
      return group;
    }),
  );
}
function look() {
  root.classList.toggle("dark", dark);
  drawing.classList.toggle("fit", fit);
  translate();
  draw();
}

function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
async function png() {
  const { svg } = drawn(),
    url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // Twice as large, or less for a board no canvas would hold.
    const k = Math.min(2, 8000 / Math.max(img.naturalWidth, img.naturalHeight)),
      canvas = document.createElement("canvas");
    canvas.width = Math.ceil(img.naturalWidth * k);
    canvas.height = Math.ceil(img.naturalHeight * k);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw new Error("no picture");
    save(blob, "board.png");
  } catch {
    say(t("nopng"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

source.addEventListener("input", () => {
  kept.set("draft", source.value);
  later();
});
source.addEventListener("scroll", () => (numbers.scrollTop = source.scrollTop));
source.addEventListener("paste", (e) => {
  // An AI app's answer has the board in a code block, often with words around.
  const text = e.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n"),
    board = unfence(text);
  if (board === text) return;
  e.preventDefault();
  put(board);
});
$("#examples").onchange = async (e) => {
  const id = e.target.value;
  e.target.value = "";
  if (!id) return;
  const text = await example(id);
  if (text === null) say(t("missing"));
  else {
    put(text);
    source.setSelectionRange(0, 0);
    source.scrollTop = 0;
  }
};
$("#prompt").onclick = () => copy(prompt, t("prompted"));
$("#fix").onclick = () => copy(correction(problems(source.value), fence(source.value)), t("asked"));
$("#copy").onclick = () => copy(fence(source.value), t("copied"));
$("#svg").onclick = () => save(new Blob([drawn().svg], { type: "image/svg+xml" }), "board.svg");
$("#png").onclick = png;
$("#share").onclick = async () => {
  const packed = await pack(source.value);
  if (packed === null) say(t("long"));
  else copy(location.href.split("#")[0] + "#b=" + packed, t("linked"));
};
$("#arrange").onclick = async () => {
  if (!source.value.trim()) return say(t("empty"));
  // The tab opens in the click itself: after the wait, a browser may refuse it.
  const tab = window.open("", "_blank"),
    address = await toArrange(source.value);
  if (address === null) {
    tab?.close();
    return say(t("long"));
  }
  if (!tab) return location.assign(address);
  tab.opener = null;
  tab.location.replace(address);
};
$("#size").onclick = () => {
  fit = !fit;
  look();
};
$("#theme").onclick = () => {
  dark = !dark;
  kept.set("theme", dark ? "dark" : "light");
  look();
};
$("#language").onclick = () => {
  language = language === "zh" ? "en" : "zh";
  kept.set("language", language);
  look();
};

// open shows what the address asks for: #b= a board, #x= an example, else what
// was being written here. A board that came in a link becomes the draft only
// once it is changed.
async function open() {
  const [, key, value] = location.hash.match(/^#(b|x)=([\w-]+)$/) ?? [];
  let text = null;
  if (key) {
    text = key === "b" ? await unpack(value) : await example(value);
    if (text === null) say(t(key === "b" ? "broken" : "missing"));
  }
  text ??= kept.get("draft") ?? (await example(FIRST)) ?? "";
  await load(text);
  show(text);
}
window.onhashchange = open;
look();
open();
