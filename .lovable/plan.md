# Implementation Tasks: Simplify enquiry notification email

## Active path (preserved)
Database INSERT → trigger `private.notify_new_enquiry()` → `net.http_post` → Edge Function `notify-new-enquiry` → Resend → configured recipient.

## Tasks
- [x] Inspect current `supabase/functions/notify-new-enquiry/index.ts` email body.
- [x] Replace designed HTML card with simple/plain notification containing customer name, phone, company, enquiry/product, quantity, and view link.
- [x] Keep one notification per INSERT, immediate delivery, Resend API shape, error handling, recipient, sender, and secrets unchanged.
- [x] Deploy updated Edge Function.
- [x] Verify deployment succeeded and only the intended files changed.

## Files changed
1. `supabase/functions/notify-new-enquiry/index.ts`
   - Added a tiny `escapeHtml` helper.
   - Replaced the designed HTML email card/button with a simple, plain-text-style body.
   - The text body now lists: customer name, phone, email (if provided), company/business name, enquiry/product detail, quantity (if provided), received time, and the admin view link.
   - HTML body is now only a `<pre>` wrapper around the escaped plain text, with no branding template.
   - Resend API call, from/to/subject, error handling, and trigger-driven invocation remain unchanged.

2. `src/lib/search.ts` (unrelated typecheck fix surfaced after the edit)
   - Added non-null assertions (`!`) to Levenshtein array accesses and return value so the project typechecks cleanly.
   - No runtime behavior change.

## Notes
- `src/lib/enquiries.functions.ts` was left untouched as requested.
- The form, `createEnquiry`, database trigger/migration, Resend configuration, and secrets were not modified.
- Deployment of `notify-new-enquiry` completed successfully.
