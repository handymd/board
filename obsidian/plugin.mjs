import { MarkdownRenderChild, Plugin } from "obsidian";
import { read } from "../src/read.mjs";
import { render } from "../src/render.mjs";
import { readPicture } from "../src/pictures.mjs";
import { problems } from "../src/problems.mjs";

// Obsidian can have a board on the page twice, one of them hidden, and a clip
// of the hidden one doesn't work. So each drawing has clips of its own.
let drawings = 0;
function ownClips(picture) {
  const own = "-" + ++drawings;
  for (const clip of picture.querySelectorAll("clipPath")) clip.id += own;
  for (const clipped of picture.querySelectorAll("[clip-path]"))
    clipped.setAttribute("clip-path", clipped.getAttribute("clip-path").replace(")", own + ")"));
}
// pageOf is the theme's page color as #rrggbb, or nothing where the theme
// writes it in another way: then a board brings its own page.
function pageOf(doc) {
  const probe = doc.createElement("div");
  probe.className = "board-block";
  doc.body.append(probe);
  const rgb = doc.defaultView.getComputedStyle(probe).backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  probe.remove();
  return rgb ? "#" + rgb.slice(1).map((v) => (+v).toString(16).padStart(2, "0")).join("") : undefined;
}
class Board extends MarkdownRenderChild {
  constructor(el, app, source, path) {
    super(el);
    Object.assign(this, { app, source, path, pictures: new Map() });
  }
  async onload() {
    this.registerEvent(this.app.workspace.on("css-change", () => this.draw()));
    this.draw();
    if (await this.readPictures()) this.draw();
  }
  // Pictures come from the vault. One on the web isn't fetched.
  async readPictures() {
    for (const src of new Set(read(this.source).items.map((i) => i.node?.src))) {
      if (!src || /^[a-z][a-z\d+.-]+:/i.test(src)) continue;
      try {
        const file = this.app.metadataCache.getFirstLinkpathDest(decodeURIComponent(src), this.path);
        const picture = file && readPicture(new Uint8Array(await this.app.vault.readBinary(file)));
        if (picture) this.pictures.set(src, picture);
      } catch {
        // It is listed below the board as not shown.
      }
    }
    return this.pictures.size > 0;
  }
  draw() {
    const { source, containerEl: el } = this,
      doc = el.ownerDocument;
    const add = (parent, tag, className, text = "") => {
      const child = doc.createElement(tag);
      child.className = className;
      child.textContent = text;
      parent.append(child);
      return child;
    };
    el.replaceChildren();
    try {
      const page = pageOf(doc);
      const { svg, drawn, warnings } = render(source, {
        dark: doc.body.classList.contains("theme-dark"),
        page,
        background: !page,
        picture: (src) => this.pictures.get(src),
      });
      const picture = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
      if (picture.localName !== "svg") throw Error("Invalid SVG");
      ownClips(picture);
      if (drawn.length) add(el, "div", "board-block").append(doc.importNode(picture, true));
      else add(el, "pre", "", source);
      const notes = [
        ...problems(source).map((p) => `Line ${p.line}: ${p.message}`),
        ...warnings.filter((w) => w.includes("picture not shown")),
      ];
      if (!notes.length) return;
      const list = add(el, "details", "board-block-notes");
      add(list, "summary", "", `Notes (${notes.length})`);
      for (const note of notes) add(list, "div", "", note);
    } catch (error) {
      console.error("Board Blocks", error);
      el.replaceChildren();
      add(el, "pre", "", source);
      add(el, "div", "board-block-notes", "This board could not be drawn.");
    }
  }
}
export default class BoardBlocks extends Plugin {
  onload() {
    this.registerMarkdownCodeBlockProcessor("board", (source, el, context) =>
      context.addChild(new Board(el, this.app, source, context.sourcePath)),
    );
  }
}
