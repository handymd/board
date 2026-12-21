import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const types = {
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".board": "text/plain",
  ".md": "text/plain",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};
const port = Number(process.env.PORT ?? 4173);
createServer(async (req, res) => {
  const path = { "/": "/gallery/index.html", "/playground/": "/playground/index.html" }[req.url] ?? req.url;
  if (
    /^\/(?:gallery\/(?:index\.html|gallery\.mjs|style\.css)|playground\/(?:index\.html|[a-z]+\.mjs|style\.css)|src\/[\w-]+\.mjs|examples\/(?:catalog\.mjs|[\w-]+\.(?:board|png)|pictures\/[\w-]+\.svg)|SPEC\.md)$/.test(
      path,
    )
  ) {
    try {
      const bytes = await readFile(new URL(".." + path, import.meta.url));
      res.writeHead(200, {
        "Content-Type": types[extname(path)] + "; charset=utf-8",
        "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'",
      });
      res.end(bytes);
      return;
    } catch {}
  }
  res.writeHead(404).end();
}).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port + "/"));
