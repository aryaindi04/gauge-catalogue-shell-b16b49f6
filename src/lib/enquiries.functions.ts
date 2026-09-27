import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/**
 * Sends the concise admin notification for a newly created enquiry.
 *
 * The full enquiry always stays in the database (source of truth). This email
 * only carries enough context to decide whether to act now, plus a link to the
 * admin enquiry detail page.
 *
 * Configuration required for actual delivery:
 *  - RESEND_API_KEY            (email provider API key)
 *  - ENQUIRY_NOTIFICATION_FROM (verified sender, e.g. "Velora <no-reply@domain>")
 *  - ENQUIRY_NOTIFICATION_TO   (admin recipient; falls back to site_settings.email)
 *
 * When the provider is not configured the function returns
 * `{ sent: false, reason: "not-configured" }` — it never fakes delivery.
 */
export const notifyNewEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: { enquiryId: string }) => {
    if (!/^[0-9a-f-]{36}$/i.test(input.enquiryId)) throw new Error("Invalid enquiry id");
    return { enquiryId: input.enquiryId };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env["RESEND_API_KEY"];
    const from = process.env["ENQUIRY_NOTIFICATION_FROM"];

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: enquiry, error } = await supabaseAdmin
      .from("enquiries")
      .select("id, customer_name, business_name, requirement, quantity, submitted_at, product_id")
      .eq("id", data.enquiryId)
      .maybeSingle();

    if (error) {
      console.error("[notifyNewEnquiry] Supabase fetch error:", error);
      return { sent: false, reason: "enquiry-fetch-failed" as const };
    }
    if (!enquiry) {
      return { sent: false, reason: "enquiry-not-found" as const };
    }

    // Only notify for genuinely fresh submissions so this endpoint cannot be
    // replayed to re-send mail for historic enquiries.
    const ageMs = Date.now() - new Date(enquiry.submitted_at).getTime();
    if (ageMs > 5 * 60 * 1000) return { sent: false, reason: "enquiry-not-recent" as const };

    let to = process.env["ENQUIRY_NOTIFICATION_TO"];
    if (!to) {
      const { data: settings } = await supabaseAdmin
        .from("site_settings")
        .select("email")
        .limit(1)
        .maybeSingle();
      to = settings?.email ?? undefined;
    }

    if (!apiKey || !from || !to) {
      return { sent: false, reason: "not-configured" as const };
    }

    const origin = new URL(getRequest().url).origin;
    const link = `${origin}/enquiries/${enquiry.id}`;
    const who = enquiry.business_name?.trim() || enquiry.customer_name;
    const preview = (enquiry.requirement ?? "").trim().replace(/\s+/g, " ").slice(0, 140);
    const when = new Date(enquiry.submitted_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const lines = [
      `Business: ${enquiry.business_name?.trim() || "—"}`,
      `Contact: ${enquiry.customer_name}`,
      enquiry.quantity ? `Quantity: ${enquiry.quantity}` : null,
      preview
        ? `Requirement: ${preview}${(enquiry.requirement ?? "").length > 140 ? "…" : ""}`
        : null,
      `Received: ${when} IST`,
    ].filter(Boolean) as string[];

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#111">
<p>A new enquiry has been received.</p>
<p>${lines.map((l) => l.replace(/&/g, "&amp;").replace(/</g, "&lt;")).join("<br />")}</p>
<p><a href="${link}" style="display:inline-block;padding:10px 16px;background:#12303f;color:#fff;text-decoration:none;border-radius:6px">View Enquiry</a></p>
<p style="color:#666;font-size:12px">Full enquiry details are available in the admin area.</p>
</div>`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New enquiry from ${who}`,
        text: `${lines.join("\n")}\n\nView enquiry: ${link}`,
        html,
      }),
    });

    if (!response.ok) {
      console.error("Enquiry notification failed", response.status, await response.text());
      return { sent: false, reason: "provider-error" as const };
    }

    return { sent: true as const };
  });
