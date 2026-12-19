// Writes the pages of this folder from the .board files, and the list of
// scenes in the two READMEs at the top of the repository (between the lines
// <!-- scenes --> and <!-- /scenes -->). Run it after changing an example:
//
//   node examples/make-readme.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// A family of scenes: its page, its name in English and Chinese, the files
// whose pictures stand for it in the README, and its scenes: title, title in
// Chinese, file, the picture's width, what it shows, and its description for
// those who can't see it.
const families = [
  ["flows", "Flows and processes", "流程", ["feedback", "bookshop", "way-to-go"], [
    ["Flow chart", "流程图", "feedback", 330, "One path has a color, and the rest is left plain.", "Feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back."],
    ["Swimlanes", "泳道图", "swimlane", 640, "A `grid` with a row for each lane, and lines across it. No frames are drawn around the lanes.", "An order goes between a customer, a shop and a warehouse, each in a row of its own."],
    ["Activity diagram", "活动图", "bookshop", 420, "A `fork` is the bar where work splits, and where it joins.", "An order is packed, invoiced and labelled at the same time, then checked for size."],
    ["Business process", "业务流程（BPMN）", "restaurant", 620, "A circle starts it, a thick one ends it, and a diamond with a plus does two things at once. BPMN's other marks have no shapes of their own.", "An order in a restaurant: cook and pour at the same time, then serve."],
    ["Decision tree", "决策树", "way-to-go", 460, "Diamonds ask, rectangles answer.", "How to get there: on foot, by bus, by car or by bike, by distance, rain and bags."],
    ["Release pipeline", "发布流水线（CI/CD）", "release", 640, "`layout right`, with a `chevron` for each stage.", "Build, test, then production if it passed, or a fix if not."],
    ["Data pipeline", "数据管道", "data", 640, "The shape says what each part is: a cylinder, a document, a cloud, a queue.", "Customers, logs and a partner's API go through a queue and a cleaning step to a warehouse, a dashboard and alerts."],
    ["Value stream", "价值流图", "workshop", 640, "A box for each step and its time, a triangle for what waits between two.", "Saw, sand, paint and ship, with three days and one day of waiting."],
    ["AI agent", "AI Agent 流程", "agent", 460, "Lines that go back are led around the rest.", "A language model answers a question, or first uses a tool and reads its result."],
    ["Large flow chart", "大型流程图", "moving", 560, "31 nodes, and not one position.", "A large flow chart of moving house, from the first idea to the housewarming."],
  ]],
  ["software", "Software", "软件设计", ["sign-in", "loans", "containers"], [
    ["Sequence diagram", "时序图", "sign-in", 340, "`layout sequence` makes each line a message, from top to bottom. A text or a note that no line joins stands under it.", "Signing in with a code sent by email, as messages between a user, an app and a server."],
    ["Class diagram", "类图", "tracks", 440, "The arrowheads say how classes relate: a hollow triangle points to what a class is, a diamond sits at the one that has the others.", "A listener makes playlists, a playlist has tracks, and songs and episodes are tracks."],
    ["Class diagram, arranged", "手工排列的类图", "playlist", 520, "The same arrowheads, with a place for each class.", "The classes of a music player: playlists and albums have tracks, and songs and episodes are tracks."],
    ["Object diagram", "对象图", "weekend", 340, "Objects with their values, as a class diagram has classes.", "A playlist named Weekend with two songs."],
    ["Entity relationship diagram", "ER 图", "loans", 480, "Labels say how many. There are no crow's feet among the heads.", "The tables of a library: members, loans, copies, books and authors."],
    ["State diagram", "状态图", "sourdough", 380, "`start` and `end` are the dots.", "The states of a sourdough starter, from new to baked, with the ways back to hungry."],
    ["Use case diagram", "用例图", "library", 500, "Actors, ellipses, and dashed lines for what a case includes.", "A reader and a librarian, what each does in a library, and what needs signing in."],
    ["Component diagram", "组件图", "orders", 560, "`component-box` has UML's mark in its corner.", "A website and a phone app use an orders API, which uses a database, payments and a mailer."],
    ["Deployment diagram", "部署图", "servers", 260, "A `cube` is a machine, and its text says what runs on it.", "A phone, the edge, two servers and a database host."],
    ["Architecture", "架构图", "shop", 340, "The shape says what each part is: a cloud, a cylinder, a hexagon.", "The parts of a shop: customers, an API, two services with a database each, and a queue that leads to email."],
    ["C4 containers", "C4 容器图", "containers", 640, "Each frame is a rectangle with a dashed outline behind the parts, so everything has a place.", "A cloud with a frontend and a backend in it, a browser and a phone outside, and a payment service."],
    ["Microservices", "微服务", "services", 420, "Each service has a database, and a queue carries the events.", "A gateway, three services with a database each, and events that lead to email."],
    ["Robustness diagram", "健壮性图", "search-page", 480, "`boundary`, `control` and `entity` are shapes of their own.", "A reader uses a search page, which finds books and loans."],
    ["Event model", "事件模型", "booking", 640, "A color for each kind of step.", "Booking a room as a screen, a command, an event, a view and a screen."],
    ["Requirements", "需求图", "speed", 340, "What contains, satisfies and verifies a requirement is said on the lines.", "Two requirements on speed, an image server and a speed test."],
    ["Git branches", "Git 分支图", "branches", 640, "A lane for each branch, its name at the left. Commits are rings the same distance apart, and `curve` lines leave and join the main lane.", "A main branch, a feature that is merged, and a hotfix."],
    ["Packet", "报文格式", "udp", 620, "Rows with `gap=0`, and sizes that stand for the bits.", "The start of a UDP packet: ports, length, checksum and data."],
    ["Syntax diagram", "语法图", "number", 600, "Lines that skip a part or repeat it.", "How a number is written: a sign or none, digits, and a point with more digits or none."],
    ["Blocks", "框图", "parts", 460, "Two columns side by side, with lines between their members.", "What people see, a website and a phone app, beside what runs behind it, an API and a store."],
  ]],
  ["engineering", "Engineering and planning", "工程与计划", ["late", "no-light", "plan"], [
    ["Network", "网络拓扑", "office", 420, "Plain lines, with no arrowheads.", "An office network: the internet, a firewall, a router, two switches and what hangs on them."],
    ["Data flow diagram", "数据流图", "shopping", 300, "`data-store` is a line above and a line below, and an ellipse is a process.", "An order goes from a shopper through three processes, with two stores and a bank."],
    ["Control loop", "控制回路", "thermostat", 640, "The way back runs under the row, so each part has a place.", "A thermostat, a heater and a room, with a thermometer that leads back."],
    ["Fault tree", "故障树", "no-light", 460, "Hexagons with AND and OR. The gates have no shapes of their own.", "Why there is no light in a room: the bulb is dead, or the power cut and the battery is flat."],
    ["Fishbone", "鱼骨图", "late", 640, "Slanted lines between points, and a place for each text.", "Causes of late deliveries in six groups along a spine."],
    ["Critical path", "关键路径（PERT）", "shed", 480, "The longest way through is red and thick.", "Building a shed: plan, permit, base and build are on the critical path, and ordering wood isn't."],
    ["Gantt chart", "甘特图", "plan", 640, "Bars on a scale of weeks, each with a place: nothing here knows about dates.", "A plan of eight weeks from research to launch."],
    ["Roadmap", "路线图", "roadmap", 480, "A `grid` of four columns.", "Now, next and later for an app, its sync and its website."],
    ["Floor plan", "平面图", "flat", 560, "The furniture moves in groups, and the walls are locked.", "The floor plan of a flat, with its furniture."],
    ["Labelled drawing", "标注图", "bicycle", 480, "Shapes, lines between points, and a label for each part.", "A bicycle with its saddle, frame, handlebars, pedals and wheels named."],
  ]],
  ["mind-maps", "Mind maps", "思维导图", ["kyoto", "meeting", "shed-tasks"], [
    ["Trip", "旅行计划", "kyoto", 640, "The whole map is one node, and its text is a Markdown list. Lines join two of its branches to sticky notes.", "A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."],
    ["Meeting notes", "会议记录", "meeting", 500, "What was decided, what is to do, and what is still open. `- [ ]` and `- [x]` are tasks, and the words are Markdown.", "A team meeting: what was decided and what was dropped, two tasks, one of them done, and a question."],
    ["Book notes", "读书笔记", "book", 520, "A branch for each question.", "Notes on a book about sleep."],
    ["Work breakdown", "任务分解（WBS）", "shed-tasks", 420, "The numbers are part of the text, and the check boxes say how far it is.", "A garden shed broken down into plan, base, build and finish, with the plan and the digging done."],
    ["Weighing a choice", "权衡决定", "move", 500, "For, against, and what to find out first.", "Whether to move to the coast."],
    ["Study outline", "知识梳理", "cells", 380, "A subject and its parts.", "Animal, plant and bacteria cells."],
    ["Folders and files", "目录结构", "folder", 380, "Any tree of names does.", "A project with docs, src, tests and a README."],
    ["Both sides of the root", "两侧分布", "resolutions", 640, "`layout=both` grows the map to both sides of its root, and `split=3` puts its first three branches on the right. It can also grow to the left, down or up.", "A mind map of a year's plans, with three branches on each side of its root."],
    ["Branches on both sides", "两侧展开", "portugal", 640, "Made of nodes with places, where a mind map says `layout=both`.", "A holiday in Portugal in the middle, with three branches on each side and sticky notes."],
  ]],
  ["cards-and-charts", "Comparisons, cards and charts", "对比、卡片与图表", ["coast", "kanban", "reading"], [
    ["Comparison", "对比表", "coast", 460, "A `grid` of three columns, with `.` for the empty corner. No line joins the boxes, and none has a position.", "A trip to the coast by train and by car compared: how long, what it costs, on the way, and coming home."],
    ["Kanban", "看板", "kanban", 620, "A `row` of `column`s.", "Nine cards in four columns: to do, doing, to check and done."],
    ["Retrospective", "复盘便签墙", "retro", 600, "Columns of sticky notes.", "What went well, what went badly and what to try next."],
    ["User journey", "用户旅程", "journey", 620, "A `grid` with a row for what is done, thought and felt.", "Four stages of getting to know an app."],
    ["Key numbers", "关键数字", "year", 620, "A `row` of cards.", "Revenue, people, who stayed, and stars."],
    ["Steps", "步骤", "coffee", 620, "Each step is a `column`, and one chain joins the numbers.", "Coffee in five steps: grind, heat, bloom, pour and drink."],
    ["Timeline", "时间线", "company", 640, "A `grid` with the years in the middle row.", "A company from 2015 to 2025."],
    ["Milestones", "里程碑", "half-marathon", 640, "Written as one chain.", "A timeline from September to April."],
    ["Bar chart", "柱状图", "reading", 420, "A `row` of `column`s, set on one line by `valign=bottom`. A bar is a rectangle with a size.", "A bar chart of the books finished in each month from January to June, the most in June."],
    ["Parts of a whole", "占比条", "day", 620, "A `row` with `gap=0`, and widths that stand for hours.", "A day as one bar: sleep, work, meals, play and the rest."],
    ["Treemap", "矩形树图", "disk", 600, "Areas that stand for sizes, worked out by whoever writes the board.", "What fills a disk: photos, videos, apps, documents and the rest."],
    ["Two sets of numbers", "双向条形图", "cats-dogs", 620, "Bars that grow away from the middle.", "Cats and dogs compared in five numbers."],
    ["Funnel", "漏斗", "funnel", 500, "A `column` of trapezoids, each narrower.", "Visited, signed up, tried it and paid."],
    ["Pyramid", "金字塔", "pyramid", 620, "Trapezoids with `flip=v`, under a triangle.", "Five levels of working with data, from collecting it to automating."],
    ["Iceberg", "冰山图", "iceberg", 600, "A triangle above the water, a trapezoid below.", "What people see of a launch, and what is under the water."],
    ["Cycle", "循环图", "water", 520, "Curved lines between places on a circle.", "The water cycle in five steps."],
    ["Quadrants", "四象限", "effort", 600, "Four rectangles, with the items placed on them.", "Ideas by value and effort."],
    ["Kinds of problem", "Cynefin 框架", "kinds-of-problem", 520, "Four rectangles and an ellipse on top.", "Complex, complicated, chaotic and clear problems, and what to do with each."],
    ["Value chain map", "Wardley 地图", "tea", 600, "Places along two axes.", "A cup of tea and what it needs, from new to taken for granted."],
    ["Venn diagram", "韦恩图", "talents", 520, "`opacity=` lets the circles show through each other, and their texts stay dark.", "Three overlapping circles, useful, fun and paid, with teaching where all three meet."],
    ["Business model canvas", "商业画布", "roaster", 620, "Nine boxes, each with a place.", "The business of a coffee roaster."],
    ["Recipe card", "食谱卡片", "pancakes", 600, "Text in several sizes on one card. A text box narrower than its text wraps it.", "Lemon ricotta pancakes: what goes in, and four steps."],
  ]],
  ["people-and-drawings", "People and drawing by hand", "人物关系与手绘", ["balcony", "birthday", "family"], [
    ["Family tree", "家谱", "family", 520, "Names that no line declares are nodes too, so a tree is little more than its lines.", "A family tree of three generations."],
    ["Organization chart", "组织架构", "team", 480, "Plain lines, from the top down.", "A restaurant's director, three leads and five people."],
    ["Handwriting", "手写与手绘", "balcony", 460, "A pen whose width varies, a highlighter, and a group for each drawing. An editor writes these lines, not a person.", "Three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."],
    ["Pictures", "图片", "breakfast", 640, "An `image` names a file beside the board, here SVGs from [`pictures`](pictures). One is faded with `opacity=`.", "Making pancakes in three pictures, a bowl of batter, a pan and a stack with syrup, each with a sticky note, and a second stack that is faded."],
    ["Text and sticky notes", "文本与便签", "birthday", 560, "Text boxes, notes with pale colors of their own, and outlines.", "Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."],
    ["Placed nodes", "固定位置", "placed", 560, "Every node says where it is and how large.", "A sticky note leads to two boxes, and the boxes to an ellipse."],
    ["Routes and arrowheads", "连线与箭头", "ways-to-work", 600, "Straight, curved, rounded and sharp lines, and a route of its own with `via=`.", "Ways from home to work: on foot, by bike through the park, by bus, and past the bakery."],
  ]],
];

// Each kind of diagram in Mermaid 13's documentation, what a board does for
// it, and what is left out. "no" says that a board doesn't draw it.
const mermaid = [
  ["Flowchart", "feedback", "Subgraphs have no frame unless you place a rectangle behind them"],
  ["Swimlanes", "swimlane", "Lanes have no frames"],
  ["Sequence diagram", "sign-in", "No loops, alternatives or activation bars. Notes stand under the diagram, not beside a message"],
  ["ZenUML", "sign-in", "As a sequence diagram"],
  ["Class diagram", "tracks", ""],
  ["State diagram", "sourdough", "No states inside states"],
  ["Entity relationship diagram", "loans", "Labels such as `1 : N` in place of crow's feet"],
  ["Use case diagram", "library", "The system's frame needs a place"],
  ["Requirement diagram", "speed", ""],
  ["Architecture", "shop", "Shapes in place of icons"],
  ["C4", "containers", "Frames need places"],
  ["Block diagram", "parts", ""],
  ["Agentflow", "agent", "No containers"],
  ["Event modeling", "booking", "One chain, without lanes"],
  ["Git graph", "branches", "Each commit needs a place"],
  ["Packet", "udp", "You work out the widths"],
  ["Railroad diagram", "number", ""],
  ["Mindmap", "meeting", ""],
  ["TreeView", "folder", "As a mind map"],
  ["JSON and YAML", "folder", "Only as a mind map you write: a board doesn't read data"],
  ["Ishikawa (fishbone)", "late", "Everything needs a place"],
  ["Kanban", "kanban", ""],
  ["Timeline", "company", ""],
  ["User journey", "journey", "A color in place of a score"],
  ["Gantt", "plan", "Bars need places, and nothing knows about dates"],
  ["Quadrant chart", "effort", "Items need places"],
  ["Cynefin", "kinds-of-problem", "Everything needs a place"],
  ["Wardley map", "tea", "Everything needs a place"],
  ["Venn diagram", "talents", "Circles need places"],
  ["Treemap", "disk", "You work out the areas"],
  ["XY chart", "reading", "Bars only, with heights you work out. No line graphs"],
  ["Pie chart", "day", "no: one bar in parts says the same"],
  ["Radar chart", "", "no"],
  ["Sankey diagram", "", "no"],
];

const FOLD = 20; // a text of more lines than this is folded
const NOTE = "<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->";

const source = (name) => readFileSync(join(here, `${name}.board`), "utf8").trimEnd();
const anchor = (title) => title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-");
const picture = (name, width, alt, dir = "") =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${dir}${name}-dark.png"><img src="${dir}${name}-light.png" width="${width}" alt="${alt}"></picture>`;

// How a board is written: with a position for its nodes, with rows, columns
// or grids, or with neither. A mind map alone is none of these.
function way(name) {
  const lines = source(name).split("\n");
  if (lines.every((l) => /^mindmap /.test(l))) return "list";
  if (lines.some((l) => /^ink /.test(l))) return "pen";
  if (lines.some((l) => !/^(mindmap|ink|#)/.test(l) && /^[\w-]+ [\p{L}\p{N}_-]+ -?[\d.]+,-?[\d.]+/u.test(l))) return "places";
  if (lines.some((l) => /^(row|column|grid) /.test(l))) return "rows";
  return "lines";
}
const ways = { lines: "Lines", rows: "Rows and columns", places: "Places", list: "A list", pen: "A pen" };

const all = new Map();
for (const [page, , , , scenes] of families) for (const s of scenes) all.set(s[2], { page, title: s[0], alt: s[5] });
for (const f of readdirSync(here)) {
  const name = f.replace(/\.board$/, "");
  if (f.endsWith(".board") && name !== "saturday" && !all.has(name)) throw new Error(`${f} is in no family`);
}
for (const name of all.keys()) for (const t of ["light", "dark"]) if (!existsSync(join(here, `${name}-${t}.png`))) throw new Error(`${name} has no ${t} picture`);

const to = (name, dir = "") => `${dir}${all.get(name).page}.md#${anchor(all.get(name).title)}`;

for (const [page, heading, , , scenes] of families) {
  let out = `# ${heading}\n\n${NOTE}\n\n[All the families](README.md)\n`;
  for (const [title, , name, width, shows, alt] of scenes) {
    const text = source(name), lines = text.split("\n").length, code = "```\n" + text + "\n```\n";
    out += `\n## ${title}\n\n${shows}\n\n${picture(name, width, alt)}\n\n`;
    out += lines > FOLD ? `<details>\n<summary>The text of <code>${name}.board</code>, ${lines} lines</summary>\n\n${code}\n</details>\n` : `[\`${name}.board\`](${name}.board)\n\n${code}`;
  }
  writeFileSync(join(here, `${page}.md`), out);
}

let index = `# Examples

${NOTE}

${all.size} scenes, each a file of its own here, with its picture for a light and a dark page. handy.md drew the pictures. [One board in three steps](../README.md#one-board-in-three-steps) is in [\`saturday\`](saturday).

The last column says how a board is written:

- **Lines:** what there is and what joins what. The app finds the places.
- **Rows and columns:** \`row\`, \`column\` and \`grid\` set things out. The app finds the places.
- **A list:** a mind map. The app finds the places.
- **Places:** each thing says where it is, because that means something, or because no layout does it yet.
- **A pen:** strokes, which an editor writes.

If you know Mermaid, see [its kinds of diagram, one by one](mermaid.md).
`;
for (const [page, heading, , , scenes] of families) {
  index += `\n## [${heading}](${page}.md)\n\n| Scene | What to see in it | Written with |\n|---|---|---|\n`;
  for (const [title, , name, , shows] of scenes) index += `| [${title}](${to(name)}) | ${shows} | ${ways[way(name)]} |\n`;
}
writeFileSync(join(here, "README.md"), index);

const isNot = (m) => /^no(:|$)/.test(m[2]);
let table = `# Mermaid's diagrams as boards

${NOTE}

The ${mermaid.length} kinds of diagram in the documentation of Mermaid 13, and what a board does for each. A board doesn't have a syntax for each kind: the same few lines draw all of them, and you can move and change what they draw. Where the last column is empty, the plain form of the diagram is there. Mermaid has more options for most.

handy.md turns a flowchart, a sequence diagram, a state diagram and a mindmap written in Mermaid into a board. The others are written anew.

| Mermaid | As a board | Written with | What differs |
|---|---|---|---|
`;
for (const m of mermaid) {
  const no = isNot(m), rest = m[2].replace(/^no:? ?/, "");
  table += `| ${m[0]} | ${no ? (m[1] ? `no, but [${all.get(m[1]).title.toLowerCase()}](${to(m[1])})` : "no") : `[${all.get(m[1]).title}](${to(m[1])})`} | ${m[1] ? ways[way(m[1])] : ""} | ${no ? (rest ? rest[0].toUpperCase() + rest.slice(1) : "Use Mermaid") : m[2]} |\n`;
}
writeFileSync(join(here, "mermaid.md"), table);

// The READMEs: for each family three pictures and every scene by name.
for (const [file, zh] of [["README.md", false], ["README.zh-Hans.md", true]]) {
  let out = "";
  for (const [page, heading, headingZh, shown, scenes] of families) {
    out += `\n### ${zh ? headingZh : heading}\n\n<table><tr>\n`;
    for (const name of shown) {
      const s = scenes.find((x) => x[2] === name);
      out += `<td width="33%" valign="top"><b>${zh ? s[1] : s[0]}</b><br><br><a href="${to(name, "examples/")}">${picture(name, 250, s[5], "examples/")}</a></td>\n`;
    }
    out += "</tr></table>\n\n";
    const item = ([title, titleZh, name]) => {
      const l = `[${zh ? titleZh : title}](${to(name, "examples/")})`;
      return way(name) === "places" ? `${l}†` : l;
    };
    out += scenes.map(item).join(" · ") + "\n";
  }
  const path = join(here, "..", file), text = readFileSync(path, "utf8");
  const a = text.indexOf("<!-- scenes -->"), b = text.indexOf("<!-- /scenes -->");
  if (a < 0 || b < a) throw new Error(`${file} has no place for the scenes`);
  writeFileSync(path, text.slice(0, a) + "<!-- scenes -->\n" + out + "\n" + text.slice(b));
}
console.log(`${all.size} scenes, ${mermaid.length} kinds of Mermaid, ${mermaid.filter(isNot).length} not drawn`);
