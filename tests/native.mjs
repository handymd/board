import { execFileSync } from "node:child_process";
import {
  realpathSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { read } from "../src/read.mjs";
import { vectors, boundary, common, generated, mutations, seed } from "./corpus.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const checkout = realpathSync(args.find((s) => !s.startsWith("--")) ?? join(root, "../handymd-native"));
const ref = args.find((s) => s.startsWith("--ref="))?.slice(6);
const fixtures = args.includes("--fixtures");
const git = (...argv) => execFileSync("git", ["-C", checkout, ...argv], { encoding: "utf8" }).trim();
const legacy = process.argv.includes("--legacy");
const get = (p) => readFileSync(p, "utf8");
if (legacy && fixtures) throw Error("Choose either --legacy or --fixtures");
if (!existsSync(join(checkout, "board/format.go"))) throw Error("Expected a handymd-native checkout");
const scratch = realpathSync(mkdtempSync(join(tmpdir(), "board-native-")));
const native = ref ? join(scratch, "checkout") : checkout;
let attached = false;
try {
  if (ref) {
    const commit = git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}");
    git("worktree", "add", "--quiet", "--detach", native, commit);
    attached = true;
  }
  if (!legacy && !existsSync(join(native, "board/conformance_test.go")))
    throw Error("This checkout predates TestConformance. Use --legacy or --ref=origin/main.");
  console.log(
    "Native revision",
    execFileSync("git", ["-C", native, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(),
  );
  const sources = [],
    names = [];
  function add(label, stream) {
    let i = 0;
    for (const src of stream) {
      sources.push(src);
      names.push(label + "/" + i++);
    }
  }
  if (!fixtures) add("shared", common());
  if (!legacy) add("boundary", boundary);
  if (!legacy && !fixtures) {
    add("generated", generated());
    add("mutations", mutations());
  }
  if (!legacy) {
    for (const dir of ["examples", "examples/saturday", "tests/read", "tests/render"]) {
      for (const file of readdirSync(join(root, dir))
        .filter((f) => f.endsWith(".board"))
        .sort()) {
        names.push(dir + "/" + file);
        sources.push(get(join(root, dir, file)));
      }
    }
  }
  // Use the app's own conformance exporter when present. The previous
  // reader only exposes the canonical syntax and the error flag per line.
  const adapter = legacy
    ? `
func differentialReport(b *Board) []string {
 lines := []string{}
 for _, l := range b.Lines {
  if l.Err != nil { lines = append(lines,"!"); continue }
  if s := l.canonical(false); s != "" { lines = append(lines,s) }
 }
 return lines
}`
    : `
func differentialReport(b *Board) json.RawMessage {
 // The native exporter expects all implied lines to be nodes.
 // Generated sequence lifelines have no source item.
 copy := *b
 copy.Lines = nil
 for _, l := range b.Lines {
  if l.implied && l.Edge != nil { continue }
  copy.Lines = append(copy.Lines,l)
 }
 return answerOf(&copy)
}`;
  const overlay = join(scratch, "overlay.json"),
    bridge = join(scratch, "bridge_test.go");
  writeFileSync(bridge, get(join(root, "tests/native_test.go")) + adapter);
  writeFileSync(
    overlay,
    JSON.stringify({ Replace: { [join(native, "board/board_differential_test.go")]: bridge } }),
  );
  const input = join(scratch, "in.json"),
    output = join(scratch, "out.jsonl");
  writeFileSync(input, JSON.stringify(sources));
  const tests = legacy ? "TestBoardDifferential" : "TestBoardDifferential|TestConformance|TestRenderAnswers";
  execFileSync("go", ["test", "-count=1", "-overlay", overlay, "./board", "-run", "^(" + tests + ")$"], {
    cwd: native,
    stdio: "inherit",
    env: {
      ...process.env,
      BOARD_INPUT: input,
      BOARD_OUTPUT: output,
      BOARD_TESTS: join(root, "tests/read"),
      BOARD_RENDER: join(root, "tests/render"),
      BOARD_ANSWERS: "",
    },
  });
  const rows = get(output).trimEnd().split("\n");
  if (rows.length !== sources.length) throw Error("Incomplete native report");
  if (process.env.BOARD_CAPTURE && !legacy) {
    const records = sources.flatMap((source, i) =>
      names[i].startsWith("boundary/") ? [{ source, expected: JSON.parse(rows[i]).report }] : [],
    );
    writeFileSync(process.env.BOARD_CAPTURE, records.map((r) => JSON.stringify(r)).join("\n") + "\n", {
      flag: "wx",
    });
  }
  const differences = [];
  for (const [i, src] of sources.entries()) {
    const { write, ...result } = read(src);
    const js = legacy ? result.items.map((item) => item.written ?? "!") : result;
    const original = src.replaceAll("\r\n", "\n").replace(/\n$/, "");
    const go = JSON.parse(rows[i]);
    if (fixtures && names[i].startsWith("boundary/")) {
      const vector = vectors[i];
      if (
        isDeepStrictEqual(js, vector.board ?? vector.expected) &&
        isDeepStrictEqual(go.report, vector.expected) &&
        write() === src &&
        go.source === original
      )
        continue;
      throw Error("Boundary snapshot changed: " + names[i] + " " + JSON.stringify(src));
    }
    if (write() !== src || go.source !== original || !isDeepStrictEqual(js, go.report)) {
      differences.push({
        name: names[i],
        src,
        js,
        go: go.report,
        ...(go.source !== original ? { formatted: go.source } : {}),
      });
    }
  }
  if (fixtures)
    console.log(
      vectors.length,
      "boundary snapshots verified, including",
      vectors.filter((v) => v.board).length,
      "documented numeric differences",
    );
  console.log(
    legacy ? "Legacy syntax" : "Native v1",
    "seed",
    seed,
    sources.length - (fixtures ? vectors.length : 0),
    "direct comparisons,",
    differences.length,
    "differences",
  );
  if (process.env.BOARD_DIFF)
    writeFileSync(process.env.BOARD_DIFF, JSON.stringify(differences, null, 2) + "\n");
  if (differences.length) {
    for (const d of differences.slice(0, 3)) console.error(JSON.stringify(d).slice(0, 1800));

    process.exitCode = 1;
  }
} finally {
  if (attached) git("worktree", "remove", native);
  rmSync(scratch, { recursive: true, force: true });
}
