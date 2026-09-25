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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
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
    payload = (await req.json()) as WebhookPayload;
  } catch {
    return new Response("Bad Request: invalid JSON", { status: 400 });
  }

  // Guard: only act on INSERT events to the enquiries table
  if (payload.type !== "INSERT" || payload.table !== "enquiries") {
    return new Response("Ignored", { status: 200 });
  }

  const row = payload.record;
  const displayName = row.business_name?.trim() ? row.business_name.trim() : row.customer_name;

  const viewUrl = `${SITE_URL}/admin?enquiry=${encodeURIComponent(row.id)}`;
  const submittedAt = new Date(row.submitted_at).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `New enquiry from ${displayName}`;

  const requirement = (row.requirement ?? "").trim();
  const enquiryLine = requirement
    ? requirement.replace(/\s+/g, " ").slice(0, 200) + (requirement.length > 200 ? "…" : "")
    : row.product_id
      ? `Product ID: ${row.product_id}`
      : "General enquiry";

  const textBody = [
    `New enquiry received — ${submittedAt} IST`,
    ``,
    `Customer name: ${row.customer_name}`,
    `Phone: ${row.phone}`,
    row.email ? `Email: ${row.email}` : null,
    `Company: ${row.business_name?.trim() || "—"}`,
    `Enquiry / Product: ${enquiryLine}`,
    row.quantity ? `Quantity: ${row.quantity}` : null,
    ``,
    `View enquiry: ${viewUrl}`,
    ``,
    `--`,
    `Gauge16 Hotelwares notification`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  const htmlBody = `<pre style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 14px; line-height: 1.6; color: #111;">${escapeHtml(textBody)}</pre>`;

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

  const result = (await resendResponse.json()) as { id?: string };
  console.log(`[notify-new-enquiry] Email sent. Resend message id: ${result.id}`);
  return new Response(JSON.stringify({ ok: true, messageId: result.id }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
