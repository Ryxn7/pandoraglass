// Export data from the OLD (pre-migration) Supabase project into backup/old/.
//
// Old project URL + publishable key come from OLD_SUPABASE_URL / OLD_SUPABASE_PUBLISHABLE_KEY
// in .env.local, or else from backup/old/env.old (the .env saved before it was switched
// to the new project). If OLD_ADMIN_ACCESS_TOKEN is set in .env.local (copied from a
// signed-in /admin session on the old site), it also exports the admin-only tables and
// lists the media bucket as that admin.
//
// Usage: node scripts/migration/export-old.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readEnvFile, headers } from "./env.mjs";

const NEW_REF = "oxknasyvvsvifxanxvla";
const saved = readEnvFile("backup/old/env.old");
const local = readEnvFile(".env.local");
const OLD_URL = local.OLD_SUPABASE_URL || saved.SUPABASE_URL;
const OLD_KEY = local.OLD_SUPABASE_PUBLISHABLE_KEY || saved.SUPABASE_PUBLISHABLE_KEY;
const TOKEN = local.OLD_ADMIN_ACCESS_TOKEN;

if (!OLD_URL || !OLD_KEY) {
  console.error("Old project URL/key not found: set OLD_SUPABASE_URL and OLD_SUPABASE_PUBLISHABLE_KEY in .env.local.");
  process.exit(1);
}
if (OLD_URL.includes(NEW_REF)) {
  console.error("The 'old' URL points at the NEW project; refusing to export from it.");
  process.exit(1);
}

const OUT = "backup/old";
mkdirSync(OUT, { recursive: true });

// Admin requests: publishable key as apikey, the admin's JWT as the bearer.
const authHeaders = TOKEN ? { apikey: OLD_KEY, Authorization: `Bearer ${TOKEN}` } : headers(OLD_KEY);

async function exportTable(table, h) {
  const res = await fetch(`${OLD_URL}/rest/v1/${table}?select=*&order=created_at.asc`, {
    headers: { ...h, Prefer: "count=exact" },
  });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`);
  const rows = await res.json();
  const total = res.headers.get("content-range")?.split("/")[1];
  writeFileSync(join(OUT, `${table}.json`), JSON.stringify(rows, null, 2));
  console.log(`${table}: ${rows.length} rows exported (server count ${total})`);
  return rows.length;
}

async function listAll(prefix, h) {
  const files = [];
  for (let offset = 0; ; offset += 100) {
    const res = await fetch(`${OLD_URL}/storage/v1/object/list/media`, {
      method: "POST",
      headers: { ...h, "Content-Type": "application/json" },
      body: JSON.stringify({ prefix, limit: 100, offset }),
    });
    if (!res.ok) throw new Error(`list ${prefix}: HTTP ${res.status} ${await res.text()}`);
    const page = await res.json();
    for (const e of page) {
      const path = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.id === null) files.push(...(await listAll(path, h))); // folder
      else files.push(path);
    }
    if (page.length < 100) break;
  }
  return files;
}

const counts = {};
counts.gallery_collections = await exportTable("gallery_collections", headers(OLD_KEY));
counts.gallery_items = await exportTable("gallery_items", headers(OLD_KEY));

if (TOKEN) {
  counts.quote_requests = await exportTable("quote_requests", authHeaders);
  counts.contact_messages = await exportTable("contact_messages", authHeaders);
} else {
  console.log("quote_requests / contact_messages: skipped (no OLD_ADMIN_ACCESS_TOKEN in .env.local)");
}

const files = await listAll("", authHeaders);
console.log(`media bucket: ${files.length} files listed (${TOKEN ? "as admin" : "as anon"})`);
let downloaded = 0;
for (const path of files) {
  const res = await fetch(`${OLD_URL}/storage/v1/object/public/media/${path}`);
  if (!res.ok) { console.error(`download failed ${path}: ${res.status}`); continue; }
  const dest = join(OUT, "media", path);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  downloaded++;
}
counts.media_files = downloaded;
writeFileSync(join(OUT, "media-files.json"), JSON.stringify(files, null, 2));
writeFileSync(join(OUT, "counts.json"), JSON.stringify(counts, null, 2));
console.log("counts:", counts);
