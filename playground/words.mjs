export const words = {
  en: {
    title: "Board · Playground",
    examples: "Examples",
    source: "The board's text",
    prompt: "Copy AI prompt",
    copy: "Copy Markdown",
    svg: "SVG",
    png: "PNG",
    share: "Copy link",
    fix: "Copy for AI to fix",
    empty: "Write a board on the left, or choose an example.",
    fit: "Fit",
    full: "100%",
    dark: "Dark",
    light: "Light",
    other: "中文",
    problems: (n) => (n === 1 ? "1 problem" : n + " problems"),
    copied: "Copied",
    linked: "Link copied. The board is in the link itself, and no server stores it.",
    prompted: "Prompt copied. Paste it into an AI app, say what to draw, and paste the answer here.",
    asked: "Copied. Paste it into the AI app that wrote the board.",
    refused: "The browser did not allow copying.",
    long: "This board is too long for a link.",
    broken: "This link holds no board that can be read.",
    missing: "This example could not be loaded.",
    nopng: "The picture could not be made.",
  },
  zh: {
    title: "Board · 试用",
    examples: "示例",
    source: "画板的文本",
    prompt: "复制 AI 提示词",
    copy: "复制 Markdown",
    svg: "SVG",
    png: "PNG",
    share: "复制链接",
    fix: "复制给 AI 修正",
    empty: "在左边写画板，或选一个示例。",
    fit: "适应窗口",
    full: "100%",
    dark: "深色",
    light: "浅色",
    other: "English",
    problems: (n) => n + " 处问题",
    copied: "已复制",
    linked: "链接已复制。画板就在链接里，没有服务器保存它。",
    prompted: "提示词已复制。粘贴到 AI 应用里，写上要画什么，再把回答粘贴回这里。",
    asked: "已复制。粘贴给写这块画板的 AI 应用。",
    refused: "浏览器不允许复制。",
    long: "这块画板太长，放不进链接。",
    broken: "这个链接里没有能读的画板。",
    missing: "这个示例没能打开。",
    nopng: "没能生成图片。",
  },
};

// The example in the prompt is read by tests/playground.mjs, so it stays right.
export const prompt = `Draw a diagram as a "board": plain text with one item on each line. Answer with one code block that starts with \`\`\`board and nothing else.

The lines:
- A node: kind name "text". The name is one word (letters, digits, - and _) and is used once. \\n in the text starts a new line, and \\" is a quote.
- A line between nodes: a -> b "label". The label is optional. Others: a <- b, a <-> b, a -- b (no arrowhead).
- Say what there is and what joins what. Leave positions and sizes out: they are worked out.
- Options come last: fill=yellow-soft, color=red, bold, dashed, size=18.
- A comment starts with #.

Kinds: rect, round-rect (a step), capsule (start and end), diamond (a decision), cylinder (a database), queue, cloud, document, actor (a person), ellipse, circle, note (a sticky note), text (words with no box).
Colors: gray, red, orange, yellow, green, blue, purple. Add -soft for fills: blue-soft. Use one color, for what matters.

The first line can say how it flows: layout down, layout right, or layout sequence. In a sequence, each line between nodes is a message, from top to bottom.

Cards, tables and kanban walls have no lines between nodes. Set them out with rows, columns and grids:
row wall: todo done
column todo: a b
grid table 3: a b c d e f

An example:
\`\`\`board
capsule start "Feedback arrives"
diamond ok "Can we reproduce it?"
rect ask "Ask for details"
rect fix "Fix it" fill=yellow-soft
start -> ok
ok -> fix "yes"
ok -> ask "no"
ask -> ok
\`\`\`

Write the texts in the language of the request. What to draw: `;

export const correction = (list, board) => `Some lines of this board can't be read or have words with no effect:

${list.map((p) => `- line ${p.line}: ${p.message}`).join("\n")}

Put them right, change nothing else, and answer with the whole board in one code block that starts with \`\`\`board.

${board}`;
