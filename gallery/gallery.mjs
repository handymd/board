import { families } from "../examples/catalog.mjs";
import { read } from "../src/read.mjs";
import { render } from "../src/render.mjs";
import { readPicture } from "../src/pictures.mjs";
const $ = (s) => document.querySelector(s);
const scenes = families.flatMap(([category, , , , items]) =>
  items.map(([en, zh, id, , , alt]) => ({ category, en, zh, id, alt })),
);
let active = "",
  request = 0;
function filter() {
  const q = $("input").value.trim().toLowerCase();
  const matches = scenes.filter(
    (s) => (!active || s.category === active) && [s.zh, s.en, s.id].join(" ").toLowerCase().includes(q),
  );
  $("#total").textContent = matches.length;
  $("#grid").replaceChildren(
    ...matches.map((s) => {
      const card = document.createElement("button");
      card.className = "card";
      card.innerHTML = '<img loading="lazy"><div><b></b><span></span><em>↗</em></div>';
      card.querySelector("img").src = "/examples/" + s.id + "-light.png";
      card.querySelector("img").alt = s.alt;
      card.querySelector("b").textContent = s.zh;
      card.querySelector("span").textContent = s.en;
      card.onclick = () => (location.hash = s.id);
      return card;
    }),
  );
  if (!matches.length) $("#grid").textContent = "没有匹配的示例，请换个关键词。";
  for (const b of $("nav").children) b.setAttribute("aria-pressed", b.value === active);
}
for (const [id, , zh] of [["", "", "全部"], ...families]) {
  const b = document.createElement("button");
  b.textContent = zh;
  b.value = id;
  b.onclick = () => {
    active = id;
    filter();
  };
  $("nav").append(b);
}
$("input").oninput = filter;
const modal = $("dialog");
async function openScene() {
  const ticket = ++request;
  const s = scenes.find((s) => s.id === location.hash.slice(1));
  if (!s) {
    modal.close();
    return;
  }
  const path = "/examples/" + s.id;
  const res = await fetch(path + ".board");
  if (!res.ok) throw Error("无法加载示例");
  const source = await res.text();
  const pictures = new Map();
  for (const src of new Set(read(source).items.map((i) => i.node?.src))) {
    if (!/^pictures\/[\w-]+\.\w+$/.test(src ?? "")) continue;
    const file = await fetch("/examples/" + src);
    if (file.ok) pictures.set(src, readPicture(new Uint8Array(await file.arrayBuffer())));
  }
  if (ticket !== request) return;
  const { svg, warnings } = render(source, { picture: (src) => pictures.get(src), background: true });
  $("dialog strong").textContent = s.zh;
  $("code").textContent = s.id + ".board";
  $("pre").textContent = source;
  $("#try").href = "/playground/#x=" + s.id;
  $("#copy").textContent = "复制源码";
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(source);
      $("#copy").textContent = "已复制";
    } catch {
      $("#copy").textContent = "请手动复制";
    }
  };
  function show(live) {
    $("#live").setAttribute("aria-pressed", live);
    $("#reference").setAttribute("aria-pressed", !live);
    $("small").textContent = live
      ? warnings.length
        ? "有内容没能画出：" + warnings.join("；")
        : "由 .board 源码实时生成"
      : "handy.md 渲染的参考图片";
    if (live) $("figure").innerHTML = svg;
    else {
      const img = new Image();
      img.src = path + "-light.png";
      img.alt = s.alt;
      $("figure").replaceChildren(img);
    }
  }
  $("#live").onclick = () => show(true);
  $("#reference").onclick = () => show(false);
  show(!warnings.length);
  modal.showModal();
}
$("#close").onclick = () => modal.close();
modal.onclose = () => history.replaceState(null, "", location.pathname);
window.onhashchange = openScene;
filter();
openScene();
