// Zero-dependency static server for local preview: node scripts/serve.mjs [port] [root]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.argv[2] || process.env.PORT || 4321);
const root = process.argv[3] ? resolve(process.argv[3]) : resolve(dirname(fileURLToPath(import.meta.url)), "..");
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png",
  ".json": "application/json", ".mp4": "video/mp4", ".woff2": "font/woff2"
};

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = normalize(join(root, path.endsWith("/") ? path + "index.html" : path));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    // no-cache: the browser revalidates every file, so edits show on a normal reload
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" }).end(body);
  } catch {
    // SPA fallback: extensionless routes get index.html
    if (!extname(file)) {
      try { const html = await readFile(join(root, "index.html")); res.writeHead(200, { "Content-Type": types[".html"] }).end(html); return; } catch {}
    }
    res.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`Luna portfolio on http://localhost:${port}`));
