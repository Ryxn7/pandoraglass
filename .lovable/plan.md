## Checkout emails + order ID

Mirror the quote-form email setup on `/checkout`, and include a real order ID in both the database insert response and the emails.

### Changes

**1. `src/routes/checkout.tsx`**
- Change the insert to `.insert({...}).select('id, created_at').single()` so we get the new order's UUID back.
- After a successful insert, fire two emails in parallel (fire-and-log, never block UX), then clear cart / toast / redirect — same pattern as `quote.tsx`.

**2. `src/lib/email.functions.ts` — add two server fns**

`sendOrderConfirmation` (to customer):
- Subject: `Order #<short-id> received — Pandora Glass Inc.`
- Body: thank-you, short order ID, itemized table (name × qty, line total), subtotal, fulfillment (pickup or shipping address), notes if any, "we'll invoice you to confirm" line.

`sendOrderNotification` (to `pandoraglassinc@gmail.com`):
- Subject: `New order #<short-id> — $<total> — <customer name>`
- `reply_to: customer_email`
- Body: customer contact info, fulfillment + address, itemized table, subtotal, notes.

Both validated with Zod (name, email, phone?, fulfillment, address?, notes?, items[], subtotal_cents, order_id, created_at). Same Resend sender (`noreply@pandoraglass.ca`), same API key, no new secrets.

### Order ID format
- Database keeps the full UUID (`orders.id`).
- Display ID in emails = first 8 chars of the UUID, uppercased, e.g. `#A1B2C3D4`. Short, readable, professional, no schema change needed.
- If you'd rather have sequential numbers (`#1001`, `#1002`…), say the word — that needs a small migration to add an auto-incrementing `order_number` column.

### Behavior on email failure
Order still saved, cart still cleared, user still sees success toast. Errors logged server-side only (matches quote flow).

### Out of scope
- Stripe / online payment
- Sequential numeric order numbers (UUID short-code unless you ask otherwise)
- Admin dashboard link in the internal email

Approve and I'll build it.
