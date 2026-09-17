# Tablet Responsiveness Fix

## Scope
Adjust only the existing tablet presentation from 768px through 1023px. Mobile and desktop remain unchanged.

## Changes
- Header: use tablet-specific logo dimensions, tighter navigation spacing, and a compact quote button so all three areas stay balanced.
- Hero: constrain tablet spacing and carousel sizing so the existing stacked presentation fits without clipping or horizontal overflow.
- Testimonials: constrain the carousel and card width to the available tablet column.
- Footer: use a tablet-only four-column arrangement with a wider company summary and aligned Explore, Contact, and Visit groups.

## Verification
- Check the homepage at 768×1024, including horizontal overflow, header alignment, hero, full testimonial card, and footer.
- Confirm representative mobile and 1024px desktop views retain their current behavior.
- Run the normal project checks.

## Technical details
Use only responsive utility changes in the existing header, homepage, and footer files. Tablet overrides will start at `md` and desktop values will be explicitly restored at `lg`.
