// Local-only helper: serves the renderer page and writes the images it posts back.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "..", "..");
const PORT = 4600;

const PAGE = `<!doctype html><meta charset="utf-8"><title>Clay studio</title>
<style>body{margin:0;padding:24px;background:#E3BFB3;font:14px system-ui;color:#3C2F3A;display:flex;flex-wrap:wrap;gap:16px}canvas{max-width:640px}#status{width:100%}</style>
<div id="status">rendering</div>
<script type="importmap">{"imports":{
"three":"/node_modules/three/build/three.module.js",
"three/examples/jsm/":"/node_modules/three/examples/jsm/",
"@/lib/design-tokens":"/src/lib/design-tokens.ts",
"/src/components/three/clay":"/src/components/three/clay.ts",
"/src/components/three/pose":"/src/components/three/pose.ts"}}</script>
<script type="module" src="/scripts/clay-studio/studio.js"></script>`;

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  try {
    if (req.method === "POST" && url.pathname === "/save") {
      const name = url.searchParams.get("name") ?? "";
      if (!/^[a-z0-9-]+\.(webp|png)$/.test(name)) throw new Error("bad name");
      const asked = url.searchParams.get("folder");
      const folder = asked === "projects" || asked === "services" ? asked : "clay";
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      await writeFile(join(root, "public", folder, name), Buffer.concat(chunks));
      return res.end("ok");
    }
    if (url.pathname === "/") {
      res.setHeader("content-type", "text/html");
      return res.end(PAGE);
    }
    const path = normalize(url.pathname);
    if (!/^[\\/](node_modules[\\/]three|src|scripts[\\/]clay-studio)[\\/]/.test(path)) throw new Error("not served");
    if (path.endsWith(".webp")) {
      res.setHeader("content-type", "image/webp");
      return res.end(await readFile(join(root, path)));
    }
    let body = await readFile(join(root, path), "utf8");
    if (path.endsWith(".ts")) body = stripTypeScriptTypes(body);
    res.setHeader("content-type", "text/javascript");
    res.setHeader("cache-control", "no-store");
    res.end(body);
  } catch (error) {
    res.statusCode = 404;
    res.end(String(error));
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Clay studio on http://localhost:${PORT}`));
