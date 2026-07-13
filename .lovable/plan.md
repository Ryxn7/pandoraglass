# Restructure: remove shop, add Products, expand Services

## 1. Remove the shop entirely

- Delete routes: `src/routes/shop.tsx`, `src/routes/cart.tsx`, `src/routes/checkout.tsx`
- Delete `src/lib/cart.tsx` and the `CartProvider` wrapper in `src/router.tsx` (or wherever it wraps the tree)
- Delete edge function `supabase/functions/submit-order/` (no longer needed)
- Remove all "hardware / shop / cart" references from:
  - `SiteLayout.tsx` — drop the Shop nav link, cart icon/counter, `useCart` import, footer "Shop" link
  - `index.tsx` — remove "Shop hardware" CTA, remove "Hardware" capability tile, reword hero subhead ("paired with a curated catalog of premium hardware…") and footer tagline
  - `services.tsx` — remove "Hardware Supply" entry and the "Browse hardware" link
  - Anywhere else copy mentions "hardware you can order / shop / catalog"
- Leave the `products` / `categories` / `orders` DB tables in place (removing is destructive; not needed for the UI change). Note: admin.tsx may reference them — I'll check and either leave the admin controls dormant or hide the hardware-admin tabs.

## 2. New Products section (verrage.com-style)

Add a `Products` nav link in the header, positioned **left of Services**.

Route structure (flat dot-file convention):

- `src/routes/products.tsx` → `/products` — index page listing all glass/mirror product types as a grid of cards, each linking to its detail page
- `src/routes/products_.$slug.tsx` → `/products/<slug>` — detail page (underscore keeps it out of the products layout, matches the existing `gallery_.$slug.tsx` pattern)

Initial product list (editable — please confirm or amend):

1. Optiwhite™ Glass
2. Tinted Glass
3. Patterned Glass
4. Laminated Glass
5. Tempered Glass
6. GPW Glass
7. Clear Mirror
8. Optiwhite™ Mirror
9. Acid Etch Mirror
10. Optiwhite™ Acid Etch Mirror
11. Tinted Mirror
12. Antique Mirror

Each detail page: hero image + eyebrow + title + long-form description (what it is, how it's made, typical uses, finish options), and a CTA to `/quote`. Content stored as a typed record in `src/content/products.ts` so it's easy to edit — no CMS or DB.

## 3. Restructure Services the same way

- `src/routes/services.tsx` becomes an index listing service categories as cards linking to detail pages
- `src/routes/services_.$slug.tsx` — detail page describing that service / process

Initial services (editable):

1. Production Machine Cutting
2. Polishing & Beveling
3. Mitering
4. Water-Jet Cutting
5. CNC Cutting
6. CNC Drilling
7. Sandblasting
8. Custom Laminating
9. Tempering
10. UV Bonding
11. Custom Bending

Each detail page: what it is, our process (measure → fabricate → install), typical timelines, and a Quote CTA. Content in `src/content/services.ts`.

## 4. Header + SEO

- New nav order: Home · **Products** · Services · Gallery · Quote · About · Contact
- Each new route sets its own `head()` with unique title + description + og:title/description
- Products index and Services index both link to `/quote` as primary CTA

## Technical notes

- File naming: `products_.$slug.tsx` (underscore-suffix segment) so the detail page is a sibling route, not nested under a `/products` layout. Same pattern already used by `gallery_.$slug.tsx`.
- Content files (`src/content/products.ts`, `src/content/services.ts`) export a typed array; detail routes use `Route.useParams()` + a lookup, throwing `notFound()` on unknown slugs.
- Product/service images: reuse existing assets in `src/assets/` where they fit; generate placeholders (or leave a neutral tinted panel) for anything without a matching photo. Please confirm if you want new photos generated per product.
- Cart provider removal: after deleting `src/lib/cart.tsx`, the `CartProvider` import in the router bootstrap gets removed to keep the build green.

## Open questions

1. **Product list above** — keep all 8, or trim / add any? (e.g., add Insulated Glass Units, drop Patterned Glass, etc.) *Edited
2. **Service list above** — same question. *Edited
3. **Detail-page copy** — okay for me to write first-draft descriptions for each product and service that you can edit later, or do you want to supply the copy? *You can write a first draft for now