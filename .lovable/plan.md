## What's actually happening

Your live site (custom domain → published deployment) is throwing this server error when someone submits the quote form:

> Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.

It works in the Lovable preview because the preview has the backend env vars wired in. The **published** deployment was last built before the current server-function setup was in place, so its Worker doesn't have those variables injected — every quote / order / contact submission on the live site will fail the same way.

## Fix

This is a deployment issue, not a code bug. There's nothing to edit in the codebase. The fix is to **re-publish** so the production Worker gets the current env vars baked in:

1. Click **Publish → Update** (top right).
2. Wait for the deploy to finish.
3. Submit a test quote on `pandoraglass.ca` — you should get the success toast and a confirmation email.

## Why the code itself is fine

- `src/lib/email.functions.ts` → `submitQuoteRequest` validates input, inserts into `quote_requests` with the service-role client, then sends both emails.
- `src/routes/quote.tsx` calls it via `useServerFn` and only shows "Could not submit. Try again." if the server fn throws or returns `ok:false`.
- The most recent preview submission in your network log returned `ok:true` — proof the code path works when the env vars are present.

## If republishing doesn't fix it

Tell me and I'll check the published deployment's server logs directly. The same fix also restores `/checkout` and `/contact`, which use the same server-function pattern.
