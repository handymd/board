import { readFileSync } from "node:fs";
import { render } from "./render.mjs";
const { svg, warnings } = render(readFileSync(process.argv[2] ?? 0, "utf8"));
for (const warning of warnings) console.error(warning);
console.log(svg);
