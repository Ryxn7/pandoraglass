// Import backup/old/* into the NEW Supabase project (oxknasyvvsvifxanxvla).
//
// - Copies every image referenced by gallery_items.image_url and
//   gallery_collections.cover_image_url (currently on Imgur) into the new `media`
//   bucket: gallery/<name> and collections/<name>, keeping a local copy in
//   backup/old/images/.
// - Upserts rows with the image URLs rewritten to the new project's storage host.
// - Safe to re-run: uploads use x-upsert, rows upsert on their unique keys.
//
// Needs SUPABASE_SECRET_KEY (new project) in .env.local.
// Usage: node scripts/migration/import-new.mjs
//        node scripts/migration/import-new.mjs --only=quote_requests,contact_messages
//   --only upserts just those tables (no images, gallery untouched). Use it for the
//   final sync before cutover so gallery edits made on the new site aren't overwritten.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { readEnvFile, headers } from "./env.mjs";

const NEW_REF = "oxknasyvvsvifxanxvla";
const NEW_URL = `https://${NEW_REF}.supabase.co`;
const KEY = readEnvFile(".env.local").SUPABASE_SECRET_KEY;
if (!KEY) { console.error("SUPABASE_SECRET_KEY missing from .env.local"); process.exit(1); }

const IN = "backup/old";
const IMG = join(IN, "images");
mkdirSync(IMG, { recursive: true });
const load = (t) => JSON.parse(readFileSync(join(IN, `${t}.json`), "utf8"));

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
if (onlyArg) {
  const allowed = ["quote_requests", "contact_messages"];
  const tables = onlyArg.slice("--only=".length).split(",").filter(Boolean);
  const bad = tables.filter((t) => !allowed.includes(t));
  if (bad.length || !tables.length) {
    console.error(`--only accepts: ${allowed.join(", ")}`);
    process.exit(1);
  }
  for (const t of tables) {
    const rows = load(t);
    const res = await fetch(`${NEW_URL}/rest/v1/${t}`, {
      method: "POST",
      headers: headers(KEY, { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify(rows),
    });
    if (!res.ok) throw new Error(`${t}: HTTP ${res.status} ${await res.text()}`);
    console.log(`${t}: ${rows.length} rows upserted`);
  }
  process.exit(0);
}

const collections = load("gallery_collections");
const items = load("gallery_items");
const quotes = load("quote_requests");
const messages = load("contact_messages");

const publicUrl = (path) => `${NEW_URL}/storage/v1/object/public/media/${path}`;
const isOurs = (u) => u?.startsWith(`${NEW_URL}/`);

/** Fetch an external image once (cached on disk), upload it to `media/<folder>/<name>`. */
async function copyImage(url, folder) {
  const name = new URL(url).pathname.split("/").pop();
  const local = join(IMG, name);
  let body, type;
  if (existsSync(local)) {
    body = readFileSync(local);
  } else {
    const res = await fetch(url, { redirect: "manual", headers: { "User-Agent": "Mozilla/5.0 (migration script)" } });
    if (res.status !== 200) throw new Error(`download ${url}: HTTP ${res.status} ${res.headers.get("location") ?? ""}`);
    type = res.headers.get("content-type");
    if (!type?.startsWith("image/")) throw new Error(`download ${url}: not an image (${type})`);
    body = Buffer.from(await res.arrayBuffer());
    writeFileSync(local, body);
  }
  type ??= name.endsWith(".png") ? "image/png" : name.endsWith(".webp") ? "image/webp" : "image/jpeg";
  const path = `${folder}/${name}`;
  const up = await fetch(`${NEW_URL}/storage/v1/object/media/${path}`, {
    method: "POST",
    headers: headers(KEY, { "Content-Type": type, "x-upsert": "true", "Cache-Control": "max-age=31536000" }),
    body,
  });
  if (!up.ok) throw new Error(`upload ${path}: HTTP ${up.status} ${await up.text()}`);
  return publicUrl(path);
}

async function rest(method, path, body, prefer) {
  const res = await fetch(`${NEW_URL}/rest/v1/${path}`, {
    method,
    headers: headers(KEY, { "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path}: HTTP ${res.status} ${await res.text()}`);
  return res;
}

// 1. Images
const urlMap = {};
let uploaded = 0;
for (const c of collections) {
  if (c.cover_image_url && !isOurs(c.cover_image_url)) {
    const nu = await copyImage(c.cover_image_url, "collections");
    urlMap[c.cover_image_url + " (cover)"] = nu;
    c.cover_image_url = nu;
    uploaded++;
  }
}
for (const it of items) {
  if (!isOurs(it.image_url)) {
    const nu = await copyImage(it.image_url, "gallery");
    urlMap[it.image_url] = nu;
    it.image_url = nu;
    uploaded++;
  }
}
mkdirSync("backup/new", { recursive: true });
writeFileSync("backup/new/url-map.json", JSON.stringify(urlMap, null, 2));
console.log(`images: ${uploaded} uploaded to media/`);

// 2. Rows. Collections first (gallery_items.collection_slug references their slug).
await rest("POST", "gallery_collections?on_conflict=slug", collections, "resolution=merge-duplicates,return=minimal");
// Remove the starter collections seeded by migration 2 that the old site doesn't have.
const keep = collections.map((c) => c.slug);
await rest("DELETE", `gallery_collections?slug=not.in.(${keep.join(",")})`, null, "return=minimal");
await rest("POST", "gallery_items", items, "resolution=merge-duplicates,return=minimal");
await rest("POST", "quote_requests", quotes, "resolution=merge-duplicates,return=minimal");
await rest("POST", "contact_messages", messages, "resolution=merge-duplicates,return=minimal");
writeFileSync("backup/new/gallery_collections.json", JSON.stringify(collections, null, 2));
writeFileSync("backup/new/gallery_items.json", JSON.stringify(items, null, 2));
console.log("rows: upserted collections, items, quotes, messages");
