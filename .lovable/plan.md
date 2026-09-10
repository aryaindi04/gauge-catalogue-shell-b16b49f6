# Read-only code audit — Gauge16 (no changes made)

No files were edited, no commands changed state, no database/secret/deploy actions were taken.

## OVERALL CODE HEALTH

Reasonable and mostly coherent. Public pages read from the live database; there is no runtime fallback to mock data on any public page. The main issues are *layered leftovers*: four different ways to put products into the database, two parallel product-loading implementations, and one orphaned server-side email function that is no longer called by anything. None of these run simultaneously, so they are not currently corrupting behaviour — but they are exactly the kind of duplication that produced the earlier confusion.

## DUPLICATE / CONFLICTING CODE FOUND

1. **Two product/category loading implementations** — VERIFIED.
   - `src/data/catalogue-db.ts` (`fetchActiveProducts`, `fetchActiveCategories`) — used by `src/routes/index.tsx` and `src/routes/products.$slug.tsx`. Orders products by `name`, adds a hardcoded category display order, and resolves storage-path images to signed URLs.
   - `src/routes/products.index.tsx` — its own inline `supabase.from("products").select("*")` plus local `mapProduct`/`mapCategory`. Orders by `created_at desc`, duplicates the same category order array, and does **not** signed-URL-resolve category images (`image_url ?? ""`).
   - Runtime impact: real but cosmetic — product ordering on the catalogue page differs from the homepage, and a category image stored as a storage path renders empty there. Same row set either way.
2. **Two search implementations** — VERIFIED, one is dead. `searchProducts()` in `src/data/catalogue.ts` (scores the hardcoded prototype array) and the inline scoring block in `src/routes/products.index.tsx`. Identical field weights. `searchProducts` has **zero importers**; only the inline one runs. Harmless but misleading.
3. **Duplicate testimonial fetchers** — EVIDENCE. `fetchAllTestimonials`, `fetchActiveTestimonials`, `fetchFeaturedTestimonials` all exist in `catalogue-db.ts`; only `fetchAllTestimonials` is imported (by the homepage). Note the homepage therefore shows testimonials **regardless of the active flag** — that is a behaviour question, not a duplication bug.
4. **Duplicate category display-order constant** — EVIDENCE, harmless. `CATEGORY_ORDER` in `catalogue-db.ts` and the identical `order` array in `products.index.tsx`.
5. **Duplicate hardcoded category images** — EVIDENCE. `categoryImageBySlug` in `catalogue-db.ts` maps slugs to bundled images and silently substitutes them when the DB has no image. Only applies on the homepage/detail path, not the catalogue page.

## EMAIL NOTIFICATION PATH

Protected baseline respected — nothing inspected here was modified.

- **Active path (single, VERIFIED):** insert into `public.enquiries` → trigger `notify_new_enquiry` → `private.notify_new_enquiry()` (`supabase/migrations/20260908045836_*.sql`) → `net.http_post` → Edge Function `supabase/functions/notify-new-enquiry/index.ts` → Resend.
- **Orphaned duplicate (VERIFIED):** `src/lib/enquiries.functions.ts` — `notifyNewEnquiry`, a TanStack server function with its own Resend call, its own subject/HTML template, its own `ENQUIRY_NOTIFICATION_FROM`/`_TO` env names, and a 5-minute freshness gate. **No file imports it** (`useServerFn` appears nowhere in `src/`). It is fully dead code, but it is a second, divergent email template and a second config contract for the same job.
- **Conflicting configuration assumptions (VERIFIED):** the live Edge Function reads `RESEND_API_KEY`, `NOTIFY_EMAIL`, `SITE_URL` and hardcodes the sender `onboarding@resend.dev` (line 13). The dead server function reads `RESEND_API_KEY`, `ENQUIRY_NOTIFICATION_FROM`, `ENQUIRY_NOTIFICATION_TO` and falls back to `site_settings.email`. Two different recipient/sender resolution rules for one feature.
- **Two migrations define `private.notify_new_enquiry()`** (`20260908045712` then `20260908045836`) — the later one wins; the earlier is superseded history. Expected, not a conflict.
- **Silent-failure points (VERIFIED):**
  - the trigger function wraps its HTTP call in `exception when others then raise warning` — a failure never blocks or surfaces on the insert (this is what masked the earlier `extensions.net` bug);
  - `net.http_post` is fire-and-forget: a non-2xx Edge response is only visible in `net._http_response`, never in the app;
  - the Edge Function returns 500 on a Resend error but nothing reads that response;
  - the public form (`src/routes/request-a-quote.tsx`) shows "Thank you" purely on insert success — by design now, but it means the visitor-facing signal says nothing about email.
  - Also: hardcoding `onboarding@resend.dev` is exactly the class of issue that can be "accepted by Resend" yet not delivered. Reported as-is; no change made.

## PRODUCT / DATA PATH

- **Four separate definitions of the same 8 products** — VERIFIED:
  1. `src/data/catalogue.ts` → `products` array (prototype/demo, exported but unused by routes) and `prototypeProducts` (8 entries, fixed UUIDs);
  2. `supabase/migrations/20260909130000_seed_products.sql` — inserts the 8 by category **name**;
  3. `supabase/migrations/20260910000000_reseed_products.sql` — re-inserts the same 8 UUIDs by category **slug** ("since the previous migration may not have been applied");
  4. the admin **Seed Database** button, `handleSeed()` in `src/routes/_authenticated/admin.tsx:233`, which upserts `prototypeProducts` and hardcodes which four are featured.
  This is the most likely explanation of past 8-product oddities: the same fixed UUIDs written by three mechanisms with different category lookups and different featured flags, plus `UPDATE ... SET active = false WHERE name = 'Test Product'` repeated in each.
- **No runtime mock fallback on public product pages** — VERIFIED. On error, `products.index.tsx` shows an error message and an empty list; it never falls back to `catalogue.ts`. Good.
- `handleSeed` also writes a hardcoded Instagram URL into `site_settings` with `.neq("company_name", "impossible")` — an all-rows update disguised as a filter. EVIDENCE; only reachable via the admin button.
- Image paths in the seeds point at `/assets/products/*.jpg`; all 8 files exist in `public/assets/products/`. VERIFIED.
- **Only genuine mock fallback still live:** `src/lib/site-settings-context.tsx` falls back to `siteSettings` hardcoded in `catalogue.ts` on any error or empty row — so wrong phone/WhatsApp/address could display silently instead of failing visibly. EVIDENCE.

## DEAD / OBSOLETE CODE

- `src/lib/enquiries.functions.ts` — entire file, no importers. VERIFIED.
- `src/data/catalogue.ts`: `products`, `categories`, `activeProducts`, `activeCategories`, `featuredProducts`, `getProductBySlug`, `getCategoryById`, `searchProducts` — no route imports them. Only `activeReels`, `siteSettings` and `prototypeProducts` are still used. VERIFIED.
- `catalogue-db.ts`: `fetchFeaturedProducts`, `fetchActiveTestimonials`, `fetchFeaturedTestimonials` — unused. VERIFIED.
- Duplicated image assets in both `src/assets/` and `public/assets/` (hero, reels, category images). EVIDENCE; harmless except bundle size.
- `src/assets/cat-tableware.jpg`, `cat-buffet.jpg`, `cat-linen.jpg`, `cat-amenities.jpg` appear to be from the earlier category naming. UNKNOWN whether still referenced anywhere.
- `supabase/migrations/20260909130000_seed_products.sql` is superseded by the 2026-09-10 reseed. EVIDENCE.

## RISKS / INCONSISTENCIES

- HIGH (process, not runtime): three seeding mechanisms sharing fixed product UUIDs — any future re-run can overwrite admin-edited product copy, images or featured flags.
- MEDIUM: two product-loading paths drifting (ordering, signed image URLs) — the catalogue page will keep diverging from the homepage as one is edited.
- MEDIUM: notification failures are invisible from the app by design; the only evidence channel is `net._http_response`.
- MEDIUM: `verify_jwt = false` on the Edge Function in `supabase/config.toml` — previously reviewed and accepted; noted for completeness only.
- LOW: hardcoded sender/recipient/site-URL assumptions live in the Edge Function while a second, contradictory set lives in the dead server function.
- LOW: homepage testimonials ignore the `active` flag; the admin toggle therefore has no effect on the homepage.
- LOW: `catch (err: any)` and `alert()` in the admin seed/CRUD paths.

## WHAT IS CLEAN / WORKING

- One and only one live enquiry-insert path: `createEnquiry` in `catalogue-db.ts`, called from `request-a-quote.tsx`. No duplicate.
- One live notification path end-to-end; the direct client call was correctly removed and left no residue in the route.
- No public page falls back to mock product/category data.
- Search scoring (`src/lib/search.ts`) is a single, dependency-free module used by exactly one caller.
- Auth structure is clean: single guard at `src/routes/_authenticated/route.tsx`, single admin route, no duplicate auth hooks.
- Admin components (`product-image-manager`, `site-settings-manager`, `testimonial-manager`) each have exactly one implementation.
- Types are centralised in `src/lib/types.ts`; no competing shape definitions.

## RECOMMENDED NEXT ACTIONS

Recommendations only — nothing was changed. In rough priority order:

1. Retire the seeding duplication: keep the database as the single source of truth, and remove `prototypeProducts`, the admin "Seed Database" button, and the two seed migrations from future use (products already exist).
2. Delete `src/lib/enquiries.functions.ts` so there is one and only one email implementation.
3. Make `products.index.tsx` use `fetchActiveProducts`/`fetchActiveCategories` from `catalogue-db.ts` instead of its own inline queries, so ordering and image resolution match the rest of the site.
4. Remove the unused exports from `catalogue.ts` and `catalogue-db.ts`.
5. Decide deliberately whether homepage testimonials should honour the `active` flag.
6. Keep the notification path untouched; if you ever want visibility, add monitoring around `net._http_response` rather than changing the working flow.
