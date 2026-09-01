# Security investigation (diagnosis only — no changes made)

No code, SQL, RLS, secret, auth, or configuration change was made in this turn. Nothing was auto-fixed.

## Evidence gathered

Current scan result (just run): **1 active warning** — "Signed-In Users Can Execute SECURITY DEFINER Function". The "Unauthenticated enquiry-notification function" item did **not** reappear in this scan (it is a non-persisted advisory from the app-level scanner), but the underlying configuration it describes is real and is documented below.

Relevant implementation:

- `supabase/config.toml` — `[functions.notify-new-enquiry] verify_jwt = false`, so the function accepts unauthenticated HTTP calls.
- `supabase/functions/notify-new-enquiry/index.ts` — validates the body is JSON, requires `enquiryId` to match a 36-char UUID shape, looks the row up with the managed secret key, rejects anything whose `submitted_at` is older than 10 minutes (or more than 60s in the future), then posts a fixed-recipient email to Resend. It returns only `{ sent: true }` / `{ sent: false, reason }` — no enquiry content is ever returned to the caller.
- `src/lib/enquiries.functions.ts` → `notifyNewEnquiry` (TanStack server fn, no auth middleware) invokes the Edge Function; called from `src/routes/request-a-quote.tsx:170` as a best-effort background call after the anonymous insert.
- Database functions (`pg_proc`): `public.has_role(uuid, app_role)` — `SECURITY DEFINER`, owner `postgres`, EXECUTE granted to `authenticated` and `service_role` only (**anon is not granted**). `public.set_updated_at` is `SECURITY INVOKER` (not flagged).
- RLS policies: `enquiries` — INSERT `to anon, authenticated` (`with check true`), SELECT/UPDATE `to authenticated` gated by `has_role(auth.uid(),'admin')`; no anon read/update/delete. `site_settings` — public SELECT, admin ALL via `has_role`. `user_roles` — SELECT own rows only.

## Warning 1 — "Unauthenticated enquiry-notification function"

- **Why flagged:** `verify_jwt = false` makes the function a public endpoint; the scanner flags any unauthenticated function that touches data or an external provider.
- **Real vulnerability?** Not a data-exposure vulnerability. It is intentional by architecture (anonymous visitors submit the quote form and must be able to trigger the notification), and it leaks nothing: no enquiry fields are returned, the recipient is server-side configuration, and lookup requires the exact enquiry UUID.
- **Residual risk (low, real):** anyone holding a *recent* enquiry UUID could re-trigger a duplicate admin email within the 10-minute window — an email-noise/abuse vector, not a data breach. UUID guessing is not feasible.
- **First security boundary:** the Edge Function's HTTP entry point (`verify_jwt = false`), backed immediately by the UUID-shape check and the 10-minute freshness gate. The database boundary (anon has INSERT-only on `enquiries`) is behind it and intact.
- **Necessary to fix for production?** No. Optional hardening only.
- **Smallest safe fix (if desired):** require a shared secret header inside the function and send it from the TanStack server function (which runs server-side, so the value never reaches the browser). This needs one new secret — explicitly out of scope unless you ask. A no-new-secret alternative is a small per-enquiry rate limit (one notification per enquiry id) inside the function.

## Warning 2 — "Signed-In Users Can Execute SECURITY DEFINER Function"

- **Why flagged:** the linter reports every `SECURITY DEFINER` function in the exposed `public` schema that `authenticated` can EXECUTE. Here that is `public.has_role`.
- **Real vulnerability?** No — advisory, and the grant is required. Every admin RLS policy on `enquiries` and `site_settings` calls `has_role(auth.uid(), 'admin')`; RLS evaluates it as the calling role, so revoking EXECUTE from `authenticated` would break all admin reads/writes. The function is safe by construction: `STABLE`, `search_path = public`, only returns a boolean, and cannot be used to grant a role. `anon` already has no EXECUTE.
- **First security boundary:** the `user_roles` table + `has_role` gate that separates admin from ordinary signed-in users. It is currently correct (`user_roles` is readable only for your own rows; role is not stored on any profile table).
- **Necessary to fix?** No. The correct disposition is to mark this finding as intentional/ignored in the scanner, not to change SQL.
- **Smallest safe fix:** none. Any "fix" (revoking EXECUTE or switching to SECURITY INVOKER) would break admin access.

## Verification plan (for whenever a change is actually approved)

1. Re-read `pg_policies` and `pg_proc` ACLs before and after — diff must contain only the intended line.
2. Anonymous insert into `enquiries` must still return 201; anonymous SELECT must still be denied (42501).
3. Signed-in admin must still list enquiries and update status/notes.
4. Notification path: call the Edge Function once with a genuinely fresh enquiry id and confirm `{"sent": true}` plus a Resend acceptance line in the function logs. If a shared secret were added, also confirm a call *without* the header returns 401 and the real form submission still succeeds.
5. Re-run the security scan and confirm no new findings.

## Statement

No changes were made. No migration was run, no file edited, no secret created, no automatic fix applied. The enquiry submission path, `notify-new-enquiry`, Resend configuration, and secrets are untouched.
