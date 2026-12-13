# Cutover: pandoraglass.ca → new Supabase + rebuilt Worker

> **Done 2026-12-13.** `main` is live as Worker version `40a6c21c`; live quote and contact forms
> tested. Steps 9 and 10 are done (v2 Worker and the Worker `RESEND_API_KEY` secret deleted, v2
> hostname removed from CORS). The one-off scripts in step 5 were removed afterwards; they are in
> git history at commit `bb90595` if ever needed. Only step 11 remains.

How to switch the live site from the Lovable build (old Supabase project) to the `migration`
branch (new Supabase project `oxknasyvvsvifxanxvla`), and how to back out.

## Where things stand (2026-12-13)

| | Today | After cutover |
|---|---|---|
| Live Worker | `pandoraglass`, version `cae372f5-97df-46c7-b9da-1a0e58c530d8` | `pandoraglass`, built from `main` |
| Builds | Workers Builds from `Ryxn7/pandoraglass`: production branch `main`, non-production branch builds **on** | unchanged |
| Domain | `pandoraglass.ca` + `www` → Cloudflare zone → `pandoraglass` Worker | unchanged (no DNS work) |
| Database | Old Lovable Supabase (`rfeqkijkecfhmmfrizvl`) | New Supabase (`oxknasyvvsvifxanxvla`) |
| Test copy | `pandoraglass-v2` at https://pandoraglass-v2.ryan406.workers.dev | deleted |

The new Supabase project is ready: schema, data, images, edge functions, function secrets,
Auth settings and the admin account are done. Only the website code needs to move.

## Before cutover (no effect on the live site)

1. **Test on `pandoraglass-v2`.** On https://pandoraglass-v2.ryan406.workers.dev: browse the
   gallery, sign in at `/auth` and use `/admin` (upload, rename, reorder, delete a test photo),
   submit one quote and one contact message. Both should arrive in /admin and email
   `pandoraglassinc@gmail.com` + the sender. Requires `pandoraglass-v2.ryan406.workers.dev` in the
   Turnstile widget's hostnames.
2. **Set build variables on the `pandoraglass` Worker.** Dashboard → Workers & Pages →
   `pandoraglass` → Settings → Build → **Build variables and secrets**. Add (all public):
   ```
   VITE_SUPABASE_URL=https://oxknasyvvsvifxanxvla.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_VNSDzu5tKGy7YtQG62eiWg_hhTu_iyh
   VITE_TURNSTILE_SITE_KEY=0x4AAAAAAGs3gx8X-rIiN4IC
   ```
   These are baked into the browser bundle at build time. `.env` is not committed, so without
   them the built site cannot reach Supabase. Saving them only affects future builds.
3. **Check the build settings** on the same page: build command `npm run build`, deploy command
   `npx wrangler deploy`, root directory `/`. Lovable may have set a `bun` command; bun files are
   gone and the repo now uses npm (`package-lock.json`). Node comes from `.node-version` (24).

## Cutover

4. **Rename the Worker back** on the `migration` branch, in `wrangler.jsonc`:
   `"name": "pandoraglass-v2"` → `"name": "pandoraglass"`. Commit.
   Do this before pushing: with non-production builds on, any pushed commit is built against
   the `pandoraglass` Worker, and a name mismatch makes Cloudflare's bot open a rename PR.
5. **Push `migration` and open a PR into `main`.** The push creates a *preview* version of
   `pandoraglass` (non-production build). That doesn't change what pandoraglass.ca serves, and it's a
   free final check: the PR's check shows the build result and a preview URL.
   Preview URLs are not on the CORS/Turnstile list, so forms won't submit there. Browsing works.
6. **Last data sync (quotes and messages only).** Anything submitted on the live site since the
   2026-12-13 export went to the old database. Right before merging: get a fresh
   `OLD_ADMIN_ACCESS_TOKEN` (same browser-console steps as before), run
   `node scripts/migration/export-old.mjs` (it reads the old project's URL/key from
   `backup/old/env.old`, so keep `backup/` until after cutover), then
   `node scripts/migration/import-new.mjs --only=quote_requests,contact_messages`.
   Don't re-run the full import without `--only`: it would overwrite gallery edits made on the
   new site with the old data. Rows upsert by id, so repeats are harmless.
7. **Merge the PR into `main`.** Workers Builds builds `main` and deploys it to `pandoraglass`;
   pandoraglass.ca switches within about a minute.
8. **Verify on pandoraglass.ca:** pages load; the gallery shows images from
   `oxknasyvvsvifxanxvla.supabase.co`; one quote and one contact submission succeed with both emails;
   `/admin` works. In the dashboard, check that `pandoraglass.ca` and `www` are still listed under
   the Worker's **Domains & Routes**. `wrangler deploy` leaves domains it isn't configured with
   in place, but confirm it.

## Rollback

Dashboard → `pandoraglass` → **Deployments** → roll back to version
`cae372f5-97df-46c7-b9da-1a0e58c530d8` (the Lovable build). This is instant, and it works only
while the old Lovable Supabase project still exists, because that build talks to it. Then
revert the merge on `main` so the next build doesn't redeploy the new code.

## After cutover (once it's been stable for a few days)

9. **Delete the test Worker:** `npx wrangler delete --name pandoraglass-v2`. Then remove
   `pandoraglass-v2.ryan406.workers.dev` from `PROD_HOSTS` in
   `supabase/functions/_shared/cors.ts`, redeploy both functions, and remove that hostname
   from the Turnstile widget.
10. **Old `RESEND_API_KEY` secret on the `pandoraglass` Worker:** the new site code never reads
    it (emails are sent by the Supabase edge functions, which have their own copy). Check first:
    `npx wrangler secret list --name pandoraglass`, and search the code for
    `RESEND_API_KEY` outside `supabase/functions/`. If there are no hits, run
    `npx wrangler secret delete RESEND_API_KEY --name pandoraglass`. If that key is the same one the
    edge functions use, keep it in Resend; deleting the Worker secret doesn't revoke it.
11. **Retire the old data:** once you're sure nothing is missing, stop using the Lovable project
    and delete `backup/` from your machine when you no longer need it. It holds customer
    contact details.

## Notes

- Wrangler needs Node ≥ 22.12. Install Node 24 LTS locally before running any `npx wrangler` command.
- Secrets used by the edge functions live in Supabase (`RESEND_API_KEY`, `TURNSTILE_SECRET`,
  `NOTIFY_EMAIL`, `FROM_EMAIL`), not on the Worker. The Worker has no secrets.
