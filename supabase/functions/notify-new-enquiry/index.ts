// Supabase Edge Function: notify-new-enquiry
// Triggered by a Database Webhook on INSERT into the public.enquiries table.
//
// Required Supabase Secrets (set via `supabase secrets set ...`):
//   RESEND_API_KEY   — your Resend API key (re_...)
//   NOTIFY_EMAIL     — admin notification recipient (e.g. aryaindi04@gmail.com)
//   SITE_URL         — production URL (e.g. https://gauge16.in), used for the View link
//
// The sender address defaults to Resend's onboarding sandbox address which only
// delivers to the account-owner email. Once you verify a custom domain in Resend,
// update RESEND_FROM below to "Gauge16 Enquiries <notify@yourdomain.com>".

const RESEND_FROM = "Gauge16 Enquiries <onboarding@resend.dev>";

interface EnquiryRow {
  id: string;
  customer_name: string;
  business_name?: string | null;
  phone: string;
  email: string;
  product_id?: string | null;
  quantity?: string | null;
  requirement?: string | null;
  status: string;
  submitted_at: string;
}

interface WebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  record: EnquiryRow;
  schema: string;
}

Deno.serve(async (req: Request): Promise<Response> => {
  // Supabase Database Webhooks always send POST
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  // Read secrets
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const NOTIFY_EMAIL = Deno.env.get("NOTIFY_EMAIL");
  const SITE_URL = Deno.env.get("SITE_URL") ?? "https://gauge16.in";

  if (!RESEND_API_KEY || !NOTIFY_EMAIL) {
    console.error("[notify-new-enquiry] Missing RESEND_API_KEY or NOTIFY_EMAIL secret");
    return new Response("Misconfigured: missing secrets", { status: 500 });
  }

  // Parse the webhook payload
  let payload: WebhookPayload;
  try {
    payload = await req.json() as WebhookPayload;
  } catch {
    return new Response("Bad Request: invalid JSON", { status: 400 });
  }

  // Guard: only act on INSERT events to the enquiries table
  if (payload.type !== "INSERT" || payload.table !== "enquiries") {
    return new Response("Ignored", { status: 200 });
  }

  const row = payload.record;
  const displayName = row.business_name?.trim()
    ? row.business_name.trim()
    : row.customer_name;

  const viewUrl = `${SITE_URL}/admin?enquiry=${encodeURIComponent(row.id)}`;
  const submittedAt = new Date(row.submitted_at).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `New enquiry from ${displayName}`;

  const textBody = [
    `New enquiry received — ${submittedAt} IST`,
    ``,
    `From: ${row.customer_name}${row.business_name ? ` (${row.business_name})` : ""}`,
    ``,
    `View enquiry: ${viewUrl}`,
    ``,
    `--`,
    `Gauge16 Hotelwares notification`,
  ].join("\n");

  const htmlBody = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:#0f172a;padding:24px 32px;">
            <p style="margin:0;font-size:13px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#94a3b8;">Gauge16 Hotelwares</p>
            <h1 style="margin:8px 0 0;font-size:20px;font-weight:700;color:#ffffff;">New enquiry received</h1>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 24px;font-size:14px;color:#64748b;">${submittedAt} IST</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;">
              <tr style="background:#f8fafc;">
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:0.08em;width:90px;">From</td>
                <td style="padding:12px 16px;font-size:14px;color:#0f172a;font-weight:600;">${row.customer_name}${row.business_name ? ` &mdash; ${row.business_name}` : ""}</td>
              </tr>
              <tr style="border-top:1px solid #e2e8f0;">
                <td style="padding:12px 16px;font-size:12px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:0.08em;">Received</td>
                <td style="padding:12px 16px;font-size:14px;color:#334155;">${submittedAt} IST</td>
              </tr>
            </table>
            <div style="margin-top:28px;">
              <a href="${viewUrl}"
                 style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:6px;">
                View enquiry &rarr;
              </a>
            </div>
            <p style="margin:24px 0 0;font-size:12px;color:#94a3b8;">
              Full contact details and enquiry message are in the admin panel.
            </p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 32px;">
            <p style="margin:0;font-size:11px;color:#94a3b8;">Gauge16 Hotelwares LLP &bull; Automated notification</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  // Send via Resend REST API
  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: RESEND_FROM,
      to: [NOTIFY_EMAIL],
      subject,
      text: textBody,
      html: htmlBody,
    }),
  });

  if (!resendResponse.ok) {
    const detail = await resendResponse.text();
    console.error(`[notify-new-enquiry] Resend error ${resendResponse.status}: ${detail}`);
    return new Response("Email send failed", { status: 500 });
  }

  const result = await resendResponse.json() as { id?: string };
  console.log(`[notify-new-enquiry] Email sent. Resend message id: ${result.id}`);
  return new Response(JSON.stringify({ ok: true, messageId: result.id }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
