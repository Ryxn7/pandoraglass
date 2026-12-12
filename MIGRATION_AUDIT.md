# Migration audit: Lovable Cloud → own Supabase + Vercel

Audited 2026-12-13 against `main` @ `92b5598`. No code was changed.

**Current setup (from `.lovable/plan.md` and config):**
GoDaddy DNS → Cloudflare Workers (SSR site, built from GitHub `Ryxn7/pandoraglass`) → Lovable Cloud (a managed Supabase project, ref `rfeqkijkecfhmmfrizvl`) → Resend (email from `noreply@pandoraglass.ca`).

**Stack:** TanStack Start (React 19, SSR, file routes in `src/routes`), Vite 7, Tailwind 4, `@supabase/supabase-js` 2.105, Supabase Edge Functions (Deno) for the two public forms.

---

## 1. Database: tables, columns, RLS

Source: the 3 files in `supabase/migrations/`, cross-checked against `src/integrations/supabase/types.ts` (they match: 9 tables, 1 enum, 1 RPC function).

Legend: **Used** = the app code reads or writes it today.

### `user_roles`: Used (admin gate)
| column | type |
|---|---|
| id | uuid PK, default `gen_random_uuid()` |
| user_id | uuid, FK → `auth.users(id)` on delete cascade |
| role | `app_role` enum (`'admin' \| 'user'`) |
| created_at | timestamptz default now() |
| | UNIQUE (user_id, role) |

RLS on. Policies:
- `Users view own roles`: SELECT, `auth.uid() = user_id OR has_role(auth.uid(),'admin')`
- `Admins manage roles`: ALL, admin only
- `Only admins can write roles`: **RESTRICTIVE**, ALL, `TO authenticated, anon`, admin only (added in migration 3)

Used by: `src/routes/admin.tsx:30` (client reads own role), `src/lib/admin.functions.ts` (service role: count/insert/delete admin rows).

### `gallery_collections`: Used (public gallery + admin)
id uuid PK · slug text UNIQUE NOT NULL · title text NOT NULL · description text · cover_image_url text · sort_order int default 0 · created_at · updated_at

Explicit GRANTs: SELECT to `anon`; SELECT/INSERT/UPDATE/DELETE to `authenticated`; ALL to `service_role`.
RLS: `Collections public read` (SELECT true), `Admins manage collections` (ALL, admin).
Trigger: `update_gallery_collections_updated_at`. Seeded with 4 rows (frameless-showers, glass-railings, mirrors, storefronts).

Used by: `src/routes/gallery.tsx:49`, `src/routes/gallery_.$slug.tsx:94`, `src/components/admin/CollectionsManager.tsx`, `src/components/admin/GalleryManager.tsx:54`.

### `gallery_items`: Used (public gallery + admin)
id uuid PK · title text NOT NULL · description text · image_url text NOT NULL · category text (unused) · collection_slug text (added in migration 2, indexed, **no FK**) · sort_order int · created_at · updated_at

RLS: `Gallery public read` (SELECT true), `Admins manage gallery` (ALL, admin). Trigger `trg_gallery_updated`.

Used by: `src/routes/gallery_.$slug.tsx:95`, `src/components/admin/GalleryManager.tsx` (select, insert, update title/collection_slug/sort_order, delete).

### `quote_requests`: Used (written by edge function, read in /admin)
id · name NOT NULL · email NOT NULL · phone · project_type · dimensions · details · status text default `'new'` · created_at

RLS: `Admins view quotes` (SELECT), `Admins update quotes` (UPDATE), `Admins delete quotes` (DELETE). The public INSERT policy was **dropped** in migration 3: inserts now go only through the `submit-quote` edge function with the service role.

Used by: `supabase/functions/submit-quote` (insert), `src/routes/admin.tsx:116` (select).

### `contact_messages`: Used (written by edge function, read in /admin)
id · name NOT NULL · email NOT NULL · phone · message NOT NULL · created_at

RLS: `Anyone create message` (INSERT true; **still open**, unlike quotes), `Admins view messages` (SELECT), `Admins delete messages` (DELETE).

Used by: `supabase/functions/submit-contact` (insert), `src/routes/admin.tsx:135` (select).

### `profiles`: Not read by the app
id · user_id uuid UNIQUE FK → auth.users · display_name · created_at · updated_at
RLS: self-or-admin SELECT, self UPDATE, self INSERT. Populated automatically by the `on_auth_user_created` trigger.

### `categories`, `products`, `orders`: **Dead, left over from the removed shop** (commit `3fa082d`)
No references anywhere in `src/` (confirmed by grep). `/products` pages render static content from `src/content/products.ts`.
- `categories`: id, slug UNIQUE, name, description, sort_order, timestamps. Public read, admin write. Seeded with 4 hardware categories.
- `products`: id, category_id FK, slug UNIQUE, name, description, price_cents, image_url, in_stock, sort_order, timestamps. Public read, admin write.
- `orders`: id, customer_name/email/phone, fulfillment, shipping_address, items jsonb, subtotal_cents, total_cents, status, notes, timestamps. Admin SELECT/UPDATE/DELETE; public INSERT dropped in migration 3.

### Functions, triggers, enum
- `public.app_role` enum: `admin`, `user`
- `public.has_role(_user_id uuid, _role app_role) → boolean`: `SECURITY DEFINER`, `search_path = public`. Every admin policy depends on it.
- `public.update_updated_at_column()`: trigger fn, used on profiles, categories, products, gallery_items, gallery_collections, orders
- `public.handle_new_user()`: `SECURITY DEFINER`, trigger `on_auth_user_created` AFTER INSERT on `auth.users` → inserts into `profiles`

**Migration note:** all three migration files can be replayed as-is on a fresh project (`supabase db push`). The live Lovable DB may have drifted from these files if changes were ever made outside migrations; there's no way to verify that from the repo.

---

## 2. Storage

One bucket: **`media`**, `public = true` (created in migration 1).

Policies on `storage.objects`:
- `Public read media`: SELECT where `bucket_id = 'media'` (also lets anyone **list** the bucket)
- `Admins upload / update / delete media`: admin only

Paths written by the app:
- `gallery/{timestamp}-{i}-{safeName}`: `GalleryManager.tsx:137`
- `collections/{timestamp}-{safeName}`: `CollectionsManager.tsx:66`

The app stores the **full public URL** (`https://rfeqkijkecfhmmfrizvl.supabase.co/storage/v1/object/public/media/...`) in `gallery_items.image_url` and `gallery_collections.cover_image_url`. After the files move, every one of those values must be rewritten to the new project's URL.

No file-size or MIME limits are set on the bucket. Deleting a photo or collection in /admin removes the DB row only; **the file stays in storage**.

The 4 static fallback covers (`src/assets/*.jpg`) are bundled with the site, not in storage.

---

## 3. Edge functions and the secrets they read

Both live in `supabase/functions/`, share `_shared/cors.ts`, and import from `esm.sh` (supabase-js 2.45.0, zod 3.23.8). `supabase/config.toml` contains only `project_id`, so **`verify_jwt` is at its default (true)** for both.

| Function | Called from | Does | Reads |
|---|---|---|---|
| `submit-quote` | `src/routes/quote.tsx:27` via `supabase.functions.invoke` | zod-validates, inserts `quote_requests` with service role, then sends 2 emails via Resend: notification to `pandoraglassinc@gmail.com` (reply-to = customer) + confirmation to the customer | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (both auto-injected by Supabase), **`RESEND_API_KEY`** (must be set by you) |
| `submit-contact` | `src/routes/contact.tsx:25` | zod-validates, inserts `contact_messages` with service role. **Sends no email.** | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |

Hardcoded in `_shared/cors.ts`:
- `ALLOWED_ORIGINS`: `pandoraglass.ca`, `www.pandoraglass.ca`, `localhost:8080`, `localhost:5173`, plus any `*.lovable.app` / `*.lovableproject.com`
- From address: `Pandora Glass <noreply@pandoraglass.ca>`
- `INTERNAL_NOTIFY_TO = "pandoraglassinc@gmail.com"`

**To redeploy:** `supabase functions deploy submit-quote submit-contact`, then `supabase secrets set RESEND_API_KEY=...`. The Resend key lives in Lovable Cloud today; you'll need it from Resend (or make a new one), because Lovable won't show it.

**Check before cutover:** with `verify_jwt = true` the gateway expects the `Authorization` header to be a JWT. The browser sends the anon key there. That works with the **legacy JWT anon key**, but the newer `sb_publishable_...` keys are not JWTs. If the new project uses the new keys, set `verify_jwt = false` for these two functions in `config.toml`. They're meant to be public anyway.

---

## 4. Auth and /admin

**Method:** email + password only (`src/routes/auth.tsx`). Sign-up is **open to anyone** and sends a confirmation email with `emailRedirectTo = window.location.origin + "/admin"`. No OAuth, no magic links.

**Session:** browser-side, stored in `localStorage` (`client.ts`). There is no cookie or SSR session, so /admin is gated **client-side only**:
1. `admin.tsx` loads → `getSession()`; no session → redirect to `/auth`
2. reads `user_roles` for that user → not admin → shows "Not authorized" + **"Claim admin (first-user only)"** button
3. admin → shows Gallery / Collections / Quotes / Messages tabs, all of which talk to Supabase directly from the browser with the user's JWT. **RLS is the real protection**, and it's correct for those tables.

**Server function `claimFirstAdmin`** (`src/lib/admin.functions.ts`):
- runs on the SSR server (Cloudflare Worker today)
- `attachSupabaseAuth` (`auth-attacher.ts`, registered in `src/start.ts`) adds the bearer token to server-fn calls; `requireSupabaseAuth` (`auth-middleware.ts`) verifies it with `auth.getClaims()`
- then uses the **service role** client (`client.server.ts`) to grant `admin` only if zero admins exist

**Admin account migration:** password hashes in `auth.users` can't be exported from Lovable Cloud without DB access. Plan to recreate the admin user on the new project and insert its `user_roles` row by SQL.

**Supabase Auth settings to configure on the new project** (Lovable configured these for you; they're not in the repo):
- Site URL = `https://pandoraglass.ca`; redirect URLs: prod domain + Vercel preview pattern + `http://localhost:*`
- Email confirmation on/off (the UI assumes it's on: "Check your inbox to confirm")
- Disable sign-ups once the admin exists (see problems list)
- Custom SMTP (e.g. Resend) if you want auth emails to come from your domain. The built-in sender is heavily rate-limited.

---

## 5. Environment variables

`.env` (committed to git) currently holds:

| Var | Used in | Side | Notes |
|---|---|---|---|
| `VITE_SUPABASE_URL` | `src/integrations/supabase/client.ts:8` | browser (baked in at build) | required |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `client.ts:9` | browser (baked in at build) | required; anon/publishable key, safe to expose |
| `VITE_SUPABASE_PROJECT_ID` | nowhere | n/a | unused |
| `SUPABASE_URL` | `client.ts:8` (SSR fallback), `auth-middleware.ts:12`, `client.server.ts:9` | server | required at runtime |
| `SUPABASE_PUBLISHABLE_KEY` | `client.ts:9` (SSR fallback), `auth-middleware.ts:13` | server | required at runtime |
| `SUPABASE_PROJECT_ID` | nowhere | n/a | unused |

**Not in `.env`, but read by the code:**

| Var | Used in | Side | Notes |
|---|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | `client.server.ts:10` (only via `claimFirstAdmin`) | SSR server | **Secret.** Per `.lovable/plan.md` "no secret keys live" on Cloudflare, so the Claim-admin button probably errors in production today. Must be a server-only env var on Vercel, never `VITE_`-prefixed. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | both edge functions | Supabase | auto-injected by Supabase, nothing to set |
| `RESEND_API_KEY` | `_shared/cors.ts` `resendSend()` | Supabase edge secret | must be set with `supabase secrets set` |
| `import.meta.env.DEV` | `src/router.tsx:30` | build | Vite built-in |

**Vercel env vars needed:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` only if `claimFirstAdmin` is kept.

---

## 6. Build and deploy setup

- **Package manager:** bun (`bun.lockb`, binary; `bunfig.toml` sets `saveTextLockfile = false`). No `package-lock.json`.
- **Scripts:** `dev` = `vite dev`, `build` = `vite build`, `preview`, `lint`, `format`.
- **`vite.config.ts`:** one line, `defineConfig()` from `@lovable.dev/vite-tanstack-config`. That package quietly bundles: `tanstackStart`, `viteReact`, `tailwindcss`, `tsConfigPaths`, the **Cloudflare plugin (build only)**, Lovable's `componentTagger` (dev only), `VITE_*` injection, the `@` alias, React/TanStack dedupe, Lovable error-logger plugins, and sandbox port/host detection.
- **`wrangler.jsonc`:** worker name `pandoraglass`, `compatibility_date 2025-09-24`, `nodejs_compat`, entry `@tanstack/react-start/server-entry`. Cloudflare builds from GitHub on push (per `plan.md`).
- **`vercel.json`:** a single SPA rewrite `/(.*) → /index.html`. **This is wrong for this app.** It's SSR, and there is no `index.html` in the repo. It looks like a stale leftover and would break routing on Vercel.
- **`nitro` `3.0.260603-beta`** is a direct dependency (pinned beta). Nitro is what TanStack Start uses to target hosts like Vercel.
- **Routing:** `src/routeTree.gen.ts` is generated by the TanStack router plugin at dev/build time.

**What Vercel needs (direction, not done):** replace the Lovable wrapper with an explicit `vite.config.ts` (tanstackStart + viteReact + tailwindcss + tsconfigPaths + the Nitro Vite plugin, which auto-selects the Vercel preset), drop `@cloudflare/vite-plugin` and `wrangler.jsonc`, delete `vercel.json` (or replace it with nothing SPA-specific), and regenerate the lockfile (see below). Then confirm `vite build` emits `.vercel/output`.

---

## 7. Lovable-specific packages and code

| Item | Where | Action |
|---|---|---|
| `@lovable.dev/vite-tanstack-config` 2.12.0 (devDep) | `package.json`, `vite.config.ts` | replace with explicit Vite config |
| `bun.lockb` resolves **all 621 packages** from `europe-west1-npm.pkg.dev/lovable-core-prod/sandbox-npm-cache` | `bun.lockb` | delete and regenerate against the public npm registry (Vercel/CI may not be able to reach Lovable's mirror) |
| `@cloudflare/vite-plugin`, `wrangler.jsonc` | `package.json`, root | remove when moving to Vercel |
| CORS allow-list for `*.lovable.app`, `*.lovableproject.com` | `supabase/functions/_shared/cors.ts:9` | replace with your Vercel domains |
| "Connect Supabase in Lovable Cloud" error strings + "auto-generated, do not edit" headers | `src/integrations/supabase/client.ts`, `client.server.ts`, `auth-attacher.ts`, `auth-middleware.ts` | now yours to edit; update messages |
| `.lovable/plan.md` | `.lovable/` | delete or keep as history |
| `supabase/config.toml` → `project_id = "rfeqkijkecfhmmfrizvl"` | config | point at the new project ref |
| package name `tanstack_start_ts` | `package.json` | cosmetic: rename to `pandoraglass` |

The `componentTagger` dev plugin is pulled in by the Lovable config, not imported directly, so it goes away with that package.

---

## 8. Data you need to move off Lovable Cloud

You don't have DB or dashboard access on Lovable Cloud, so plan the export around what the keys allow (or ask Lovable support for a `pg_dump` first; that's the cleanest route if they'll provide one):

| Data | How to get it out |
|---|---|
| `gallery_collections`, `gallery_items` | public read: export via REST with the anon key |
| `quote_requests`, `contact_messages` | admin-only read: export via REST using a signed-in admin's access token |
| `media` bucket files | public: list via Storage API and download each object |
| `auth.users` (admin login) | not exportable; recreate the account |
| `categories`/`products`/`orders`/`profiles` | dead or derivable; skip unless `orders` has history you want |

After import, rewrite the old project host in `image_url` / `cover_image_url` to the new one.

---

## 9. Problems and weak spots I'd fix

Ordered by how much they matter, most important first.

1. **Admin takeover window on the new project.** On a fresh DB there are zero admins, sign-up is open, and the first person to sign up and press "Claim admin" owns the site. Fix: create your admin user, insert its `user_roles` row by SQL, **delete `claimFirstAdmin` and the button**, and **disable public sign-ups** in Supabase Auth. That also removes the only use of the service-role key in the web app.
2. **Form endpoints can be abused.** No captcha and no rate limit; CORS only restricts browsers, not scripts. `submit-quote` sends a confirmation email to **any address the caller supplies**, so a script can make `noreply@pandoraglass.ca` mail strangers and wreck your Resend reputation. Fix: add Cloudflare Turnstile or hCaptcha verified inside the function, plus a simple per-IP or per-email rate limit.
3. **Stored image URLs point at the old project.** Every gallery photo and cover breaks the moment Lovable Cloud goes away unless the URLs are rewritten. Better long-term: store the storage *path* and build the URL at render time.
4. **`vercel.json` will break the site on Vercel** (SPA rewrite on an SSR app). Delete it as part of the Vercel config work.
5. **Lockfile tied to Lovable's private npm mirror.** Regenerate it.
6. **`.env` is committed and not in `.gitignore`.** It only holds public keys today, but it's one paste away from leaking a service-role key. Add `.env*` to `.gitignore`, commit a `.env.example`, and keep real values in Vercel.
7. **Edge-function JWT check vs. new API keys.** If the new project uses `sb_publishable_` keys, both forms will 401 until `verify_jwt = false` is set for them.
8. **Collections linked by slug text with no foreign key.** Deleting a collection says "photos inside will become unassigned", but they keep the dead `collection_slug`, so they **disappear from every filter except "All"** (`GalleryManager.tsx:64`). Editing a collection's slug orphans its photos the same way. Fix: FK `gallery_items.collection_slug → gallery_collections.slug ON UPDATE CASCADE ON DELETE SET NULL` (or switch to `collection_id uuid`).
9. **Storage leaks and has no limits.** Deleted photos and covers leave files behind; no size/MIME limits on `media`; public SELECT lets anyone list every file. Fix: remove the object on delete, set bucket `file_size_limit` + `allowed_mime_types`, and drop the list-all policy (public URLs still work on a public bucket without it).
10. **Contact form doesn't notify you.** Messages only show up if you open /admin. Probably worth an email like the quote form sends.
11. **`contact_messages` still has a public INSERT policy** even though inserts go through the edge function. Drop it, matching what was done for quotes.
12. **Dead schema** from the removed shop: `products`, `categories` (+ seed rows), `orders`, and arguably `profiles` with its signup trigger. Drop them in a new migration so the schema matches the app.
13. **Restrictive `user_roles` policy is `FOR ALL`,** so it also blocks SELECT for non-admins and makes `Users view own roles` dead. Harmless, but confusing; scope it to `INSERT, UPDATE, DELETE`.
14. **Hardcoded config in edge functions** (notify email, from-address, origin list). Move to function secrets/env so changing them doesn't need a code edit.
15. **Admin UI gaps:** quotes have a `status` column but no way to change it; no delete for quotes or messages; lists use `any`; no pagination. Collection reorder fires one UPDATE per row.
16. **Pinned beta dependency** (`nitro 3.0.260603-beta`) and `esm.sh` imports in Deno functions pinned to an old supabase-js (2.45). Move functions to `npm:` specifiers and recheck the Nitro version when rewriting the Vite config.
17. **Auth emails** will come from Supabase's rate-limited default sender unless you configure custom SMTP (Resend works).
