# Implementation Tasks: Simplify enquiry notification email

## Active path (preserve)
Database INSERT → trigger `private.notify_new_enquiry()` → `net.http_post` → Edge Function `notify-new-enquiry` → Resend → configured recipient.

## Tasks
- [ ] Inspect current `supabase/functions/notify-new-enquiry/index.ts` email body.
- [ ] Replace designed HTML card with simple/plain notification containing customer name, phone, company, enquiry/product, quantity, and view link.
- [ ] Keep one notification per INSERT, immediate delivery, Resend API shape, error handling, recipient, sender, and secrets unchanged.
- [ ] Deploy updated Edge Function.
- [ ] Verify deployment succeeded and only the intended file changed.
