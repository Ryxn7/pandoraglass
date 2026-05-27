## 1. Internal "new quote" notification email

When a customer submits the quote form, also send a second email to **`pandoraglassinc@gmail.com`** (confirm this is the right inbox — say the word if you want a different one) with the full quote details so you're notified of every new lead.

**How it'll work:**
- Reuse the existing `sendQuoteConfirmation` Resend setup in `src/lib/email.functions.ts`.
- Add a second server function `sendQuoteNotification` that sends to your inbox with subject like `"New quote request from {customer name}"` and a body containing name, email, phone, project type, dimensions, and details — plus a `reply_to` set to the customer's email so you can hit Reply and respond directly.
- In `src/routes/quote.tsx`, after the DB insert, fire both emails in parallel (`Promise.allSettled`) — neither one blocks the success toast.
- Sender stays `noreply@pandoraglass.ca` (same verified domain — no new DNS work).

## 2. Fix admin email verification

The "Verify Email" button in the screenshot is failing because the redirect link points back at the preview URL and the auth callback isn't reliably catching it. Since admin signup is one-time and locked down (admin role is granted via the `user_roles` table, not by signing up), the simplest, safest fix is to **disable email confirmation for signups**.

**Steps:**
1. Turn off "Confirm email" in Supabase auth config (`auto_confirm_email: true`).
2. You sign up again at `/auth` with `pandoraglassinc@gmail.com` — you'll be logged in immediately, no email click needed.
3. I'll then run a one-line DB insert to grant that user the `admin` role in `user_roles`.
4. You can log in at `/auth` and reach `/admin`.

**Why this is fine here:** signups aren't exposed publicly as a feature — the `/auth` page is only used by you to access admin. The admin role itself is the real gate, and that's controlled server-side via RLS + `has_role()`.

## What I need from you to proceed
- Confirm the notification inbox (`pandoraglassinc@gmail.com` or something else).
- Confirm you're OK with disabling email confirmation (recommended).