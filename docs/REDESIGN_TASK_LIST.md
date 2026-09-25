# Gauge16 Hotelwares LLP — Redesign Task List

> Status key: `[ ]` Not started · `[~]` In progress · `[x]` Completed · `[!]` Blocked

---

## PHASE 0 — Protection & Preparation

- [x] Inspect existing repository and document baseline
- [x] Save supplied Gauge16 logo to `public/assets/gauge16-logo.png`
- [x] Create this task list (`docs/REDESIGN_TASK_LIST.md`)
- [x] Identify all protected files (see implementation plan)

---

## PHASE 1 — Global Design System

- [~] Update `src/styles.css` with Gauge16 colour palette (#000814, #FFC300, #FFF8E0)
- [ ] Update CSS custom properties / design tokens
- [ ] Update heading typography (scale, weight, line-height, spacing)
- [ ] Add scroll-reveal and animation utilities
- [ ] Update `button.tsx` variants with new palette

---

## PHASE 2 — Header & Navigation

- [ ] Replace text-based wordmark with exact Gauge16 logo image
- [ ] Redesign desktop navigation layout and active states
- [ ] Style "Request a Quote" CTA with accent
- [ ] Redesign mobile menu (Sheet) visual appearance
- [ ] Verify all nav links still route correctly

---

## PHASE 3 — Homepage

- [ ] Redesign hero section (full-viewport, editorial, large type)
- [ ] Add brand statement section
- [ ] Enhance categories section presentation
- [ ] Enhance featured products section (surrounding only, not ProductCard)
- [ ] Add hospitality applications section
- [ ] Enhance testimonials section styling
- [ ] Enhance Instagram/Reels section styling
- [ ] Redesign final CTA section
- [ ] Add About/brand section

---

## PHASE 4 — Products Page

- [ ] Redesign page header
- [ ] Enhance search input styling
- [ ] Redesign category filter pills
- [ ] Improve grid spacing and empty states
- [ ] Verify search functionality works correctly

---

## PHASE 5 — Product Detail Page

- [ ] Improve image gallery composition
- [ ] Update product info hierarchy and typography
- [ ] Enhance specifications presentation
- [ ] Improve CTA button styling
- [ ] Update related products section

---

## PHASE 6 — About Page

- [ ] Redesign page hero
- [ ] Add brand statement block
- [ ] Enhance content sections visually
- [ ] Preserve AboutGallery functionality

---

## PHASE 7 — Contact & Request Quote

- [ ] Redesign Contact page layout and cards
- [ ] Improve Contact CTA section
- [ ] Redesign Request a Quote form visually
- [ ] Improve form input/label/button styling
- [ ] Improve success state visual
- [ ] CONFIRM: form submission → Supabase still works

---

## PHASE 8 — Footer

- [ ] Apply #000814 background
- [ ] Add Gauge16 logo
- [ ] Update text/link colours
- [ ] Add yellow accent hover states
- [ ] Improve layout and spacing

---

## PHASE 9 — Mobile Responsiveness

- [ ] Test and tune at 390 × 844
- [ ] Test and tune at 768 × 1024
- [ ] Test and tune at 1440 × 900
- [ ] Verify touch targets (min 44×44px)
- [ ] Verify mobile menu works correctly

---

## PHASE 10 — Final QA

- [ ] Navigate all public pages without errors
- [ ] Test product search and category filtering
- [ ] Test product detail page with gallery
- [ ] Test Request a Quote form end-to-end
- [ ] Verify WhatsApp links
- [ ] Verify phone/email links
- [ ] Verify Instagram links
- [ ] Verify admin/auth access unaffected
- [ ] Build succeeds (`npm run build`)
- [ ] No console errors

---

## Change Log

| Date       | Phase | Change                                                            |
| ---------- | ----- | ----------------------------------------------------------------- |
| 2026-09-16 | 0     | Initial setup: logo placed, task list created, baseline inspected |
