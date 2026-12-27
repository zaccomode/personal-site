// Copies content/ into the database: a one-time import of the old site's
// projects and the Medium posts. Anything already in the database is left alone,
// so running it again never undoes an edit made in the signed-in area.
//   node scripts/import-content.mjs --local   images are served from content/images
//   CDN_TOKEN=… node scripts/import-content.mjs   images are uploaded to the CDN
import { createHash, randomUUID } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { d1, requireDatabase } from "./db.mjs";

const local = process.argv.includes("--local");
const CDN_API = "https://media.isaacshea.com/api";
const BUCKET = "personal-site";
const content = new URL("../content/", import.meta.url);
const token = process.env.CDN_TOKEN;

if (!local) requireDatabase();
if (!local && !token) {
  console.error("Set CDN_TOKEN to an upload token from media.isaacshea.com/admin.");
  process.exit(1);
}

const uploaded = new Map();

/** The address to store for a file in content/images, ending in #WIDTHxHEIGHT. */
async function imageUrl(name) {
  const known = uploaded.get(name);
  if (known) return known;
  const bytes = readFileSync(new URL(`images/${name}`, content));
  if (bytes.toString("latin1", 1, 4) !== "PNG") throw new Error(`${name} isn't a PNG`);
  const size = `#${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
  let url = `/content/images/${name}`;
  if (!local) {
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const query = new URLSearchParams({ bucket: BUCKET, create: "true", filename: name });
    const response = await fetch(`${CDN_API}/images/${sha256}?${query}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "image/png" },
      body: bytes,
    });
    if (!response.ok) throw new Error(`${name}: ${response.status} ${await response.text()}`);
    ({ url } = await response.json());
    console.log(`Uploaded ${name}`);
  }
  uploaded.set(name, url + size);
  return url + size;
}

async function readPost(file) {
  const source = readFileSync(new URL(`posts/${file}`, content), "utf8");
  const [, title, date, text] =
    /^---\ntitle: (".*")\ndate: (\d{4}-\d{2}-\d{2})\n---\n\n([\s\S]*)$/.exec(source) ?? [];
  if (!title) throw new Error(`${file} needs a title and a date`);
  let body = text.trimEnd();
  for (const [path, name] of body.matchAll(/\.\.\/images\/([\w-]+\.png)/g)) {
    body = body.replace(path, await imageUrl(name));
  }
  return { slug: file.replace(/\.md$/, ""), title: JSON.parse(title), date, body };
}

const now = new Date().toISOString();
const batch = [];

for (const file of readdirSync(new URL("posts/", content)).filter((f) => f.endsWith(".md"))) {
  const post = await readPost(file);
  batch.push({
    sql: `INSERT INTO posts (id, slug, title, body, status, published_on, created_at, updated_at)
          VALUES (?, ?, ?, ?, 'published', ?, ?, ?) ON CONFLICT (slug) DO NOTHING`,
    params: [randomUUID(), post.slug, post.title, post.body, post.date, now, now],
  });
}

const projects = JSON.parse(readFileSync(new URL("projects.json", content), "utf8"));
const position = { major: 0, minor: 0 };
for (const project of projects) {
  batch.push({
    sql: `INSERT INTO projects (id, slug, kind, name, tagline, description, image_url, image_alt,
            links, status, position, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', CAST(? AS INTEGER), ?, ?)
          ON CONFLICT (slug) DO NOTHING`,
    params: [
      randomUUID(),
      project.slug,
      project.kind,
      project.name,
      project.tagline,
      project.description ?? "",
      project.image ? await imageUrl(project.image) : "",
      project.imageAlt ?? "",
      JSON.stringify(project.links),
      String(position[project.kind]++),
      now,
      now,
    ],
  });
}

d1(["raw"], ["--body", JSON.stringify({ batch })], { local });
console.log(`Imported ${batch.length} items; any already in the database were left as they were.`);
