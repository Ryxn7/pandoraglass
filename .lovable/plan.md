## 1. Grant admin to pandoraglassinc@gmail.com

Your "Claim admin" button is failing because the `user_roles` table's insert policy only lets existing admins add roles — and there are zero admins yet, so no one can self-promote through the UI. The toast you see ("new row violates row-level security policy for table user_roles") confirms this.

I'll fix it by inserting the admin role directly for your user (`16e135df-0f87-42f2-9731-d2780739bba1`) via a privileged DB write. After that, refresh `/admin` and you'll see the full dashboard (Products, Categories, Gallery, Orders, Quotes, Messages).

The "Claim admin (first-user only)" button on the page is now dead weight given this policy — I'll leave it as-is for now since you only need to bootstrap once, but we can remove it later.

## 2. What happens at `/checkout` → "Submit order"

Currently, clicking **Submit order** does this (no admin required — it works for any visitor):

1. Inserts a row into the `orders` table with: customer name/email/phone, fulfillment (pickup or ship), shipping address, the cart items (as JSON), subtotal, and notes. Status is set to `pending`.
2. Clears the cart.
3. Shows a green toast: *"Order received. We'll be in touch shortly."*
4. Redirects you to the homepage `/`.

That's it. There is **no email sent** on checkout right now (unlike the quote form, which sends both a customer confirmation and an internal notification to you). There's also no payment — the page text says *"Online card payment is being set up — for now we'll invoice you to confirm."*

Once you're admin, every submitted order shows up under **Admin → Orders**, where you can change status (pending / confirmed / shipped / completed / cancelled).

### "Nothing happens when I click Submit order"

A few likely causes — I'd like to confirm which one before changing anything:

- **Cart is empty.** The button is wired to do nothing when `items.length === 0`. If your cart is empty you'd just see the empty-cart screen instead of the form.
- **A required field is blank.** Name, email, and (if shipping) address are required — the browser silently focuses the empty field instead of submitting.
- **An RLS / network error is being swallowed.** Possible but unlikely — the `orders` insert policy allows anyone.

## Plan

1. **Insert admin role** for `pandoraglassinc@gmail.com` directly in the database (one row in `user_roles`).
2. **Verify** by asking you to refresh `/admin` and confirm you see the dashboard.
3. **Diagnose checkout** only if it's still not working after you add an item to cart and fill all required fields — I'll check console + network in the preview to see what's actually happening.

## Optional follow-ups (not in this plan unless you want them)

- Send a customer confirmation email + internal notification email on checkout, mirroring the quote form.
- Remove the now-useless "Claim admin (first-user only)" button from `/admin`.
- Wire up real payment (Stripe) when you're ready.
