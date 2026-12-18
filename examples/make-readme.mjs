// Writes README.md in this folder: each example's picture with its text, as
// the .board files have it. Run it after changing an example:
//
//   node examples/make-readme.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Title, file, the picture's width, what it shows, and its description for
// those who can't see it. A long text is folded.
const parts = [
  ["Diagrams written without positions", [
    ["A flow chart", "feedback", 330, "One path has a color, and the rest is left plain.", "Feedback arrives, a decision asks whether it can be reproduced; yes leads to fixing and shipping it, no to asking for details and back."],
    ["An architecture diagram", "shop", 340, "The shape says what each part is: a cloud, a cylinder, a hexagon.", "The parts of a shop: customers, an API, two services with a database each, and a queue that leads to email."],
    ["A sequence diagram", "sign-in", 340, "`layout sequence` makes each line a message, from top to bottom.", "Signing in with a code sent by email, as messages between a user, an app and a server."],
    ["A state diagram", "sourdough", 380, "`start` and `end` are the dots.", "The states of a sourdough starter, from new to baked, with the ways back to hungry."],
    ["A family tree", "family", 520, "Names that no line declares are nodes too, so a tree is little more than its lines.", "A family tree of three generations."],
    ["A timeline", "half-marathon", 640, "Written as one chain.", "A timeline from September to April."],
    ["A comparison", "coast", 460, "A `grid` of three columns, with `.` for the empty corner. No line joins the boxes, and none has a position.", "A trip to the coast by train and by car compared: how long, what it costs, on the way, and coming home."],
    ["A bar chart", "reading", 420, "A `row` of `column`s, set on one line by `valign=bottom`. A bar is a rectangle with a size.", "A bar chart of the books finished in each month from January to June, the most in June."],
    ["A large board", "moving", 560, "31 nodes, and not one position.", "A large flow chart of moving house, from the first idea to the housewarming."],
  ]],
  ["Boards arranged by hand", [
    ["Placed nodes", "placed", 560, "Every node says where it is and how large.", "A sticky note leads to two boxes, and the boxes to an ellipse."],
    ["Text, sticky notes and colors", "birthday", 560, "Text boxes, notes with pale colors of their own, and outlines.", "Plans for a birthday: a title, four sticky notes, a shopping list with a dashed outline, and a cloud."],
    ["Routes and arrowheads", "ways-to-work", 600, "Straight, curved, rounded and sharp lines, and a route of its own with `via=`.", "Ways from home to work: on foot, by bike through the park, by bus, and past the bakery."],
    ["A class diagram", "playlist", 520, "The arrowheads say how classes relate.", "The classes of a music player: playlists and albums have tracks, and songs and episodes are tracks."],
    ["Overlaps", "talents", 520, "`opacity=` lets the circles show through each other, and their texts stay dark. A line between two points is straight.", "Three overlapping circles, useful, fun and paid, with teaching where all three meet."],
    ["Groups", "flat", 560, "The furniture moves in groups, and the walls are locked.", "The floor plan of a flat, with its furniture."],
    ["A mind map", "kyoto", 640, "The whole map is one node, and its text is a Markdown list. Lines join two of its branches to sticky notes.", "A mind map of a trip to Kyoto, with lines from two of its nodes to sticky notes."],
    ["Handwriting", "balcony", 460, "A pen whose width varies, a highlighter, and a group for each drawing. An editor writes these lines, not a person.", "Three pots with tomatoes, basil and mint, the sun, and handwriting that says to water on Sunday, with Sunday highlighted."],
  ]],
];

const FOLD = 20; // a text of more lines than this is folded

let out = `# Examples

<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->

Each board is a file of its own here, with its picture for a light and a dark page. handy.md drew the pictures. [One board in three steps](../README.md#one-board-in-three-steps) is in [\`saturday\`](saturday).
`;
for (const [heading, boards] of parts) {
  out += `\n## ${heading}\n`;
  for (const [title, name, width, shows, alt] of boards) {
    const text = readFileSync(join(here, `${name}.board`), "utf8").trimEnd();
    out += `\n### ${title}\n\n${shows}\n\n<picture><source media="(prefers-color-scheme: dark)" srcset="${name}-dark.png"><img src="${name}-light.png" width="${width}" alt="${alt}"></picture>\n\n`;
    const code = "```\n" + text + "\n```\n";
    const lines = text.split("\n").length;
    out += lines > FOLD ? `<details>\n<summary>The text of <code>${name}.board</code>, ${lines} lines</summary>\n\n${code}\n</details>\n` : `[\`${name}.board\`](${name}.board)\n\n${code}`;
  }
}
writeFileSync(join(here, "README.md"), out);
