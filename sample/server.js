// The notes app in one process: serves the page and the notes API (/api/notes), with Postgres
// via DATABASE_URL. One app and one database, so it fits the smallest plan.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import pg from "pg";

const port = Number(process.env.PORT) || 3000;
const root = join(import.meta.dirname, "public");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
let ready = false;

// The database may start after us (both deploy together), so keep trying.
async function connect() {
  for (let i = 1; ; i++) {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS notes (
        id serial PRIMARY KEY,
        text text NOT NULL CHECK (length(text) BETWEEN 1 AND 500),
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
      ready = true;
      console.log("Connected to the database");
      return;
    } catch (err) {
      console.log(`Database not ready (try ${i}): ${err.message}`);
      await new Promise((r) => setTimeout(r, Math.min(i, 10) * 1000));
    }
  }
}

function send(res, status, body) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw new Error("Body too large");
  }
  return raw ? JSON.parse(raw) : {};
}

async function notes(req, res, path) {
  if (!ready) return send(res, 503, { error: "Database is starting, try again in a moment" });
  if (path === "/notes" && req.method === "GET") {
    const { rows } = await pool.query("SELECT id, text, created_at FROM notes ORDER BY id DESC LIMIT 100");
    return send(res, 200, rows);
  }
  if (path === "/notes" && req.method === "POST") {
    const { text } = await readJson(req);
    if (typeof text !== "string" || !text.trim() || text.length > 500)
      return send(res, 400, { error: "text must be 1-500 characters" });
    const { rows } = await pool.query("INSERT INTO notes (text) VALUES ($1) RETURNING id, text, created_at", [text.trim()]);
    return send(res, 201, rows[0]);
  }
  const m = path.match(/^\/notes\/(\d+)$/);
  if (m && req.method === "DELETE") {
    await pool.query("DELETE FROM notes WHERE id = $1", [Number(m[1])]);
    return send(res, 204, {});
  }
  send(res, 404, { error: "Not found" });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    // Up as soon as the page can be served; the notes wait for the database (503 until then)
    if (url.pathname === "/health") return send(res, 200, { ok: true, database: ready });
    if (url.pathname.startsWith("/api/")) return await notes(req, res, url.pathname.slice(4));

    const path = normalize(url.pathname === "/" ? "/index.html" : url.pathname);
    const file = await readFile(join(root, path)).catch(() => null);
    if (!file) return res.writeHead(404).end("Not found");
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
    res.end(file);
  } catch (err) {
    console.error(err);
    send(res, 500, { error: "Something went wrong" });
  }
});

server.listen(port, () => console.log(`Notes app on :${port}`));
connect();

for (const sig of ["SIGTERM", "SIGINT"])
  process.on(sig, () => server.close(() => pool.end().then(() => process.exit(0))));
