## Goal
Send a confirmation email to the customer via Resend when they submit the Request a Quote form, including a summary of their submission.

## Steps

1. **Add `RESEND_API_KEY` secret** to the project (secure prompt — you paste the value from your Resend dashboard).

2. **Create a server function** `src/lib/email.functions.ts` with `sendQuoteConfirmation`:
   - Uses `createServerFn` (POST), validates input with Zod (name, email, project_type, dimensions, details).
   - Calls Resend's REST API directly (`https://api.resend.com/emails`) with `Authorization: Bearer ${process.env.RESEND_API_KEY}`.
   - `from: "Pandora Glass <noreply@pandoraglass.ca>"`, `to: [customer email]`, subject `"We received your quote request"`, branded HTML body summarizing their submission.
   - Returns `{ ok: true }` or `{ ok: false, error }` — never throws to the client, so a Resend failure doesn't break the form.

3. **Wire it into `src/routes/quote.tsx`**:
   - After the successful `supabase.from("quote_requests").insert(...)`, call `sendQuoteConfirmation` via `useServerFn`.
   - Email failure is logged but does not block the success toast (quote is still saved).

4. **(Optional) Internal notification** — also send a copy to `your email` so you know a quote came in. Tell me yes/no.

## Prerequisite you handle
- Verify `pandoraglass.ca` (or a subdomain like `send.pandoraglass.ca`) in your Resend dashboard and add the DNS records they give you. Until that's verified, Resend will reject sends from `noreply@pandoraglass.ca`. For testing before DNS is done, we can temporarily use `onboarding@resend.dev` as the sender.

## Not included
- Auth/order confirmation emails (only the quote form for now).
- Switching to Lovable's built-in email system (you explicitly chose Resend).
