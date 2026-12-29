// Local development server: serves public/ and the api/ functions, no dependencies.
// Usage: SARVAM_API_KEY=your_key node scripts/dev-server.mjs   (then open http://localhost:3000)
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const publicDir = join(root, "public");
const port = Number(process.env.PORT) || 3000;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
};
const routes = ["bridge", "speak", "prep", "remember", "translate", "transcribe", "config"];

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const m = url.pathname.match(/^\/api\/([a-z]+)$/);
    if (m && routes.includes(m[1])) {
      const mod = await import(join(root, "api", `${m[1]}.js`));
      return mod.default(req, res);
    }
    const rel = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
    try {
      const file = await readFile(join(publicDir, rel));
      res.writeHead(200, { "Content-Type": types[extname(rel)] || "application/octet-stream" });
      res.end(file);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  })
  .listen(port, () => console.log(`Paalam running at http://localhost:${port}`));
