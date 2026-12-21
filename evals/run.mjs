// Asks a model for every diagram, each in a process of its own:
//   node run.mjs out.jsonl [--reps=5] [--only=flow1,…] [--arms=board,…] [--jobs=8]
// A run that stopped goes on where it was.
import fs from "node:fs";
import { spawn } from "node:child_process";
import { drawings, edits, edited } from "./tasks.mjs";
import * as W from "./write.mjs";
import * as P from "./prompts.mjs";
import { block } from "./forms.mjs";
import { score, scoreEdit } from "./score.mjs";

const opt = Object.fromEntries(process.argv.slice(3).map((a) => a.replace(/^--/, "").split("=")));
const file = process.argv[2], reps = +(opt.reps || 5), jobs = +(opt.jobs || 8), only = opt.only?.split(","), arms = opt.arms?.split(",");
const model = opt.model || "claude-haiku-5-5", effort = opt.effort || "medium", bin = process.env.CLAUDE_BIN || "claude", cwd = process.env.EVAL_CWD;

function ask(prompt) {
  return new Promise((done) => {
    const env = { ...process.env }; delete env.CLAUDE_EFFORT;
    const p = spawn(bin, ["-p", "--model", model, "--effort", effort, "--system-prompt", "You are a helpful assistant.", "--tools", "", "--safe-mode", "--disable-slash-commands", "--no-session-persistence", "--output-format", "json"], { cwd, env });
    let out = "", err = "";
    const stop = setTimeout(() => p.kill(), 240000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("close", () => {
      clearTimeout(stop);
      try {
        const r = JSON.parse(out);
        if (r.is_error || typeof r.result !== "string") return done({ failed: String(r.result || r.subtype).slice(0, 300) });
        const u = r.usage, models = Object.keys(r.modelUsage);
        done({ answer: r.result, stop: r.stop_reason, models, input: u.input_tokens + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0), output: u.output_tokens, thinking: u.output_tokens_details?.thinking_tokens ?? null, cost: r.total_cost_usd, ms: r.duration_api_ms });
      } catch { done({ failed: (err || out || "no answer").slice(0, 300) }); }
    });
    p.stdin.end(prompt);
  });
}

const todo = [];
for (let rep = 1; rep <= reps; rep++) {
  for (const d of drawings) for (const arm of P.arms) todo.push({ id: d.id, group: "draw", arm, rep, prompt: P.drawPrompt(arm, d.ask), mark: (s, f) => score(d, s, f) });
  for (const e of edits) for (const arm of e.placed ? ["board", "excalidraw"] : ["board", "mermaid-bare", "excalidraw"]) {
    const x = edited(e), f = P.formatOf(arm), before = W[f](x.base, { colored: true, placed: e.placed });
    todo.push({ id: e.id, group: e.placed ? "placed" : "edit", arm, rep, prompt: P.editPrompt(arm, x.ask, before), mark: (s, f) => scoreEdit(e, x, before, s, f) });
  }
}
const seen = new Set(fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l); return [r.id, r.arm, r.rep].join(); }) : []);
const queue = todo.filter((t) => (!only || only.includes(t.id)) && (!arms || arms.includes(t.arm)) && !seen.has([t.id, t.arm, t.rep].join()));
console.log(queue.length, "to ask");
let fails = 0, cost = 0, n = 0;
const marks = (s) => ({ valid: s.valid, right: s.right, bad: s.bad, ...(s.side ? { done: s.done, side: s.side, wrong: s.wrong } : {}), warnings: s.g.warnings, broke: s.g.broke });
async function worker() {
  while (queue.length && fails < 10) {
    const t = queue.shift(), f = P.formatOf(t.arm);
    let r = await ask(t.prompt);
    for (let i = 0; r.failed && i < 2; i++) { await new Promise((d) => setTimeout(d, 4000 * (i + 1))); r = await ask(t.prompt); }
    if (r.failed) { fails++; fs.appendFileSync(file + ".errors", JSON.stringify({ id: t.id, arm: t.arm, rep: t.rep, ...r }) + "\n"); continue; }
    const row = { id: t.id, group: t.group, arm: t.arm, rep: t.rep, ...r, ...marks(await t.mark(block(r.answer, f), f)) };
    if (!row.valid) {
      const again = await ask(P.fixPrompt(t.prompt, r.answer, row.bad));
      if (!again.failed) row.fix = { ...again, ...marks(await t.mark(block(again.answer, f), f)) };
    }
    fs.appendFileSync(file, JSON.stringify(row) + "\n");
    cost += r.cost + (row.fix?.cost || 0);
    if (++n % 50 === 0) console.log(n, "done, $" + cost.toFixed(3));
  }
}
await Promise.all(Array.from({ length: jobs }, worker));
console.log(n, "asked, $" + cost.toFixed(3), fails ? fails + " failed" : "");
process.exit(fails ? 1 : 0);
