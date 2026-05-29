# Plan: Grander homepage, scroll animations, clickable gallery collections

Three things, one pass.

## 1. Grander homepage hero

Replace the current split hero (text left / image right) with a **full-bleed cinematic hero**:
- Large image fills the viewport (~85vh on desktop, ~70vh on mobile), edge-to-edge.
- Dark gradient overlay (bottom → top) so headline reads cleanly on the photo.
- Headline + eyebrow + CTAs sit over the bottom-left of the image.
- Subtle slow zoom-in ("Ken Burns" effect) on the hero image — gentle, ~20s loop.
- Down-arrow scroll indicator at the bottom that gently bobs.

The rest of the page (Capabilities, Recent Projects, CTA) stays but gains scroll-reveal motion (see #2).

## 2. Scroll animations across the site

Add a lightweight reusable `<Reveal>` component using IntersectionObserver (no new libraries — pure React + CSS keyframes already defined in our system):
- Fades + slides elements in as they enter the viewport.
- Variants: `fade-up`, `fade-in`, `scale-in`, with staggered delays for grids.
- Applied to: capabilities cards, gallery thumbnails (staggered), CTA section, gallery page items.

Also add a **parallax effect** on the homepage hero image (image translates slower than the page on scroll) for that "grand" feel.

All animations respect `prefers-reduced-motion`.

## 3. Clickable gallery collections

Right now `gallery_items` is a flat list of one image per category. We need **collections** — clicking "Frameless Showers" opens a page showing many shower project photos.

### Schema change (one migration)

New table `gallery_collections`:
- `slug` (e.g. `frameless-showers`, `glass-railings`, `mirrors`, `storefronts`)
- `title`, `description`, `cover_image_url`, `sort_order`

Add `collection_slug` (nullable text) to existing `gallery_items` so each photo belongs to a collection.

Seed 4 starter collections matching the current categories, and reassign the existing fallback images as their covers.

### Routes

- `/gallery` — grid of **collections** (cover image + title). Clicking a card goes to…
- `/gallery/$slug` — collection detail page: hero header (collection title + description) + grid of all `gallery_items` in that collection. Click an image → lightbox modal (full-size view, arrow keys / swipe to navigate).

### Homepage link-through

The "Recent projects" strip on the homepage currently shows 3 hardcoded images. Make each one a `<Link to="/gallery/$slug">` pointing at its matching collection (Railings, Mirrors, Storefronts), so clicking goes straight into that collection's full photo set — exactly like you described.

### Admin (out of scope for now, but flagged)

You don't have a way to upload new photos to collections yet. Two options when you're ready:
- **Simple:** I add a small "Gallery" panel to `/admin` where you can create collections and upload photos directly (uses Lovable Cloud storage).
- **Manual:** for now you can add rows via the database, but that's clunky.

Say the word and I'll add the admin upload UI in a follow-up.

## Files touched

- **Migration**: create `gallery_collections`, alter `gallery_items` to add `collection_slug`, seed 4 collections with the existing fallback images as covers.
- **New** `src/components/Reveal.tsx` — scroll-reveal wrapper.
- **New** `src/components/Lightbox.tsx` — image modal for collection pages.
- **New** `src/routes/gallery.$slug.tsx` — collection detail page.
- **Edit** `src/routes/index.tsx` — full-bleed cinematic hero, parallax, reveal animations, link gallery strip to collection routes.
- **Edit** `src/routes/gallery.tsx` — show collections instead of flat items, reveal animations.
- **Edit** `src/styles.css` — keyframes for ken-burns, parallax helpers, reveal transitions, respect `prefers-reduced-motion`.

## Out of scope (say the word)
- Stock photography sourcing — I'll reuse your existing 4 images as collection covers and as the only items in each collection until you upload more.
- Admin upload UI (see above).
- Replacing the hero image — I'll use your existing `hero-shower.jpg`. If you want a different / higher-res hero photo, upload it and I'll swap.

Approve and I'll build it.
