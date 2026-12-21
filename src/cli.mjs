// node src/cli.mjs [--dark] [--page=#rrggbb] [--background] [file.board] > board.svg
//
// Reads standard input without a file. Pictures are read from the folder the
// board is in, and only from there: one on the web isn't fetched.
import { readFileSync, realpathSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { render } from "./render.mjs";
import { readPicture } from "./pictures.mjs";

const args = process.argv.slice(2),
  file = args.find((a) => !a.startsWith("--")),
  page = args.find((a) => /^--page=#[\da-f]{6}$/i.test(a))?.slice(7),
  unknown = args.find((a) => a.startsWith("--") && !["--dark", "--background"].includes(a) && a !== "--page=" + page);
if (unknown) {
  console.error("Unknown option " + unknown + "\nusage: node src/cli.mjs [--dark] [--page=#rrggbb] [--background] [file.board]");
  process.exit(2);
}
const folder = realpathSync(file ? dirname(file) : ".");
function picture(src) {
  if (/^[a-z][a-z\d+.-]+:/i.test(src)) return null;
  try {
    const path = realpathSync(resolve(folder, decodeURIComponent(src)));
    return path.startsWith(folder.endsWith(sep) ? folder : folder + sep) ? readPicture(readFileSync(path)) : null;
  } catch {
    return null;
  }
}
const { svg, warnings } = render(readFileSync(file ?? 0, "utf8"), {
  dark: args.includes("--dark"),
  page,
  background: args.includes("--background"),
  picture,
});
for (const warning of warnings) console.error(warning);
console.log(svg);
