# Product Image Upload & Management

## What I found (current state)

- `products.images` is a `text[]`, NOT NULL, default `{}` — one or more images per product already supported, and array order gives deterministic ordering (index 0 = primary). No schema change needed.
- Admin (`src/routes/_authenticated/admin.tsx`) currently manages images as a plain "Image URLs" textarea (one URL per line). No file upload exists.
- There are **no storage buckets** in the backend yet — persistent image storage must be created.
- `ProductCard` already falls back to `product.images[0]` then a category image, then the "Product image coming soon" placeholder. So the card needs no redesign — it just needs real image URLs to exist.
- Product Detail (`src/routes/products.$slug.tsx`) still reads the **static prototype catalogue** (`getProductBySlug`), not the database. It already renders `images[0]` large plus a thumbnail row, but it will never show admin-uploaded images (and DB-only products 404 there) until it reads from the database.
- RLS: products are admin-write / public-read by admin email. Storage will follow the same rule.

## Plan

### 1. Storage
- Create a public storage bucket `product-images`.
- RLS on `storage.objects`: public read for that bucket; insert/update/delete limited to the single admin email (same condition already used on `products`).
- Files stored under `products/<product-slug-or-uuid>/<timestamp>-<random>.<ext>`; saved values are public URLs, persisted in `products.images`.

### 2. Admin image manager (in the existing add/edit form, replacing the URL textarea)
- Multi-file picker (`accept="image/*"`, multiple).
- Client validation: type must be jpeg/png/webp/avif; max ~5 MB per file; clear inline error listing rejected files, and submission is blocked while uploads are in flight.
- Responsive thumbnail grid (2 cols mobile → 4 desktop, no fixed widths) showing existing + newly uploaded images, with per-item:
  - "Make cover" (moves that image to index 0; the current cover is badged "Primary")
  - "Remove"
- Upload progress/error state per file; failed uploads are dropped, not saved.
- Existing products with no images keep working (empty array is valid; the picker just shows an empty state).

### 3. Cleanup of abandoned files
- On removing an image that lives in our bucket, delete the object from storage when the product is saved (removals are staged so cancelling an edit doesn't destroy files).
- On product delete, delete that product's stored objects.
- Externally hosted URLs (not in our bucket) are kept as-is and never deleted.

### 4. Public surfaces
- `ProductCard`: no visual change; it already uses `images[0]` with the category-image and placeholder fallbacks — verified end to end once uploads land.
- Product Detail: switch its loader to the existing DB fetcher (`fetchProductBySlug` in `src/data/catalogue-db.ts`) with category and related products from the DB, keeping the current markup. Primary image large, remaining images as a simple responsive thumbnail row that swaps the main image on tap/click (no carousel library). With one image, the thumbnail row is hidden; with none, a restrained placeholder in the same style as the card.

### 5. Verification
- Add a product with multiple images, set a non-first image as cover, save, reload — order and primary persist.
- Edit: remove one image, add another, save; confirm the removed object is gone from storage.
- Public products list shows the primary image; a product with no images still shows the fallback.
- Product detail: multi-image gallery, single-image, and no-image cases.
- Mobile viewport (375px) check on the admin image grid and the detail gallery.

## Notes / constraints
- No new admin modules, no changes to categories/testimonials/enquiries, no visual redesign elsewhere.
- Image uploads go through the browser Supabase client under the admin session (RLS-enforced), consistent with the rest of the admin screen.
- If the workspace blocks public storage buckets, I'll report it and fall back to signed URLs rather than silently changing approach.

## Pre-existing build errors to fix in the same step
`src/routes/products.index.tsx` currently fails typecheck under `exactOptionalPropertyTypes`:
- `mapProduct` assigns `detailedDescription`/`specifications` as `string | undefined` (fix with conditional spreads, as already done in `catalogue-db.ts`).
- `<ProductCard categoryName={...} fallbackImage={...}>` passes possibly-`undefined` props (widen the `ProductCard` prop types to `?: string | undefined`).
These are blocking the build, so they get fixed first — no code changes while in plan mode.
