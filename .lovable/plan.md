# Plan: Make the Gallery admin actually pleasant to use

Right now the Gallery tab is a flat grid of every photo from every collection mixed together, you have to open a modal for every single edit, and reordering means typing numbers into a "sort order" field. That's the clunkiness. Here's the fix.

## What changes (Gallery tab only)

### 1. Group photos by collection
Replace the flat grid with a **collection-grouped layout**:
- A sidebar (or top selector on mobile) lists every collection with its photo count: "Frameless Showers (12)", "Glass Railings (5)", etc. Plus an "Unassigned" bucket for photos with no collection, and "All photos" to see everything.
- Click a collection → the main panel shows only that collection's photos.
- Header of the panel shows the collection title, description, cover image, and a quick "Edit collection" / "Open on site" link.

### 2. Drag-to-reorder photos
- Photos in the main panel are draggable tiles. Drop one in a new position and `sort_order` updates automatically in the background — no more typing numbers.
- Uses `@dnd-kit/sortable` (tiny, accessible, keyboard-friendly).

### 3. Move photos between collections
- Each photo tile gets a small "Move to…" dropdown in its corner, so you can reassign a photo to another collection without opening the full edit modal.
- Also supports **multi-select**: shift-click or checkbox-select multiple photos, then "Move N photos to → [collection]" or "Delete N photos" from a sticky action bar at the bottom.

### 4. Bulk upload
- "Add photos" button accepts multiple files at once (drag-and-drop zone + file picker). All uploaded files go straight into the currently-selected collection with auto-generated titles ("Project photo 1", editable inline). No modal-per-photo.

### 5. Inline editing
- Title and description editable in-place by clicking the text on the tile (no modal). Modal still available for the full edit if you want it.

### 6. Cleaner Collections tab
While we're in here: the Collections tab gets the same drag-to-reorder treatment so you can order how collections appear on the public `/gallery` page just by dragging.

## Out of scope (say the word if you want any)
- Image cropping / editing inside the admin.
- Tagging photos with multiple collections (current model is one-collection-per-photo, which matches the public site).
- Bulk delete confirmation beyond a single "Delete N photos?" prompt.

## Technical notes
- New dep: `@dnd-kit/core` + `@dnd-kit/sortable` (~15kb, the standard for this).
- No schema changes — uses existing `sort_order` and `collection_slug` columns. Reorder writes batched updates to `gallery_items.sort_order`.
- All work stays in `src/routes/admin.tsx` (extracted into a new `src/components/admin/GalleryManager.tsx` since it's growing). No public-facing routes, no business logic, no DB migration.

Approve and I'll build it.
