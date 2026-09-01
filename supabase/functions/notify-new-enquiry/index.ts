import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Enquiry = {
  id: string;
  customer_name: string;
  business_name: string | null;
  requirement: string | null;
  quantity: string | null;
  submitted_at: string;
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getManagedSecretKeys() {
  const keys = new Set<string>();
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const value of Object.values(parsed)) {
        if (typeof value === "string" && value) keys.add(value);
      }
    } catch (error) {
      console.error("notify-new-enquiry: invalid SUPABASE_SECRET_KEYS", error);
    }
  }

  // Legacy fallback for projects that still expose the service-role variable.
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) keys.add(legacy);

  return [...keys];
}

function getManagedSecretKey() {
  return getManagedSecretKeys()[0];
}

/** Constant-time-ish comparison so the check does not leak the key by timing. */
function keysMatch(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * This function is intentionally reachable without a user JWT (anonymous
 * visitors submit the quote form), so it authorises the CALLER instead: only
 * the project's own server-side secret key may trigger an email.
 */
function isTrustedCaller(request: Request, acceptedKeys: string[]) {
  const bearer = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "").trim() ?? "";
  const apiKey = request.headers.get("apikey")?.trim() ?? "";
  const presented = [bearer, apiKey].filter(Boolean);
  return presented.some((candidate) => acceptedKeys.some((key) => keysMatch(candidate, key)));
}


Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ sent: false, reason: "method-not-allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const acceptedKeys = getManagedSecretKeys();
  const secretKey = getManagedSecretKey();
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("ENQUIRY_NOTIFICATION_FROM");
  const to = Deno.env.get("ENQUIRY_NOTIFICATION_TO") || Deno.env.get("NOTIFY_EMAIL");

  if (!supabaseUrl || !secretKey) {
    console.error("notify-new-enquiry: Supabase managed secret key is unavailable");
    return json({ sent: false, reason: "supabase-not-configured" }, 500);
  }

  if (!isTrustedCaller(request, acceptedKeys)) {
    console.warn("notify-new-enquiry: rejected untrusted caller");
    return json({ sent: false, reason: "unauthorized" }, 401);
  }


  if (!resendApiKey || !from || !to) {
    console.error("notify-new-enquiry: Resend configuration is incomplete");
    return json({ sent: false, reason: "email-not-configured" }, 500);
  }

  let body: { enquiryId?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ sent: false, reason: "invalid-json" }, 400);
  }

  const enquiryId = typeof body.enquiryId === "string" ? body.enquiryId : "";
  if (!/^[0-9a-f-]{36}$/i.test(enquiryId)) {
    return json({ sent: false, reason: "invalid-enquiry-id" }, 400);
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: enquiry, error } = await supabase
    .from("enquiries")
    .select("id, customer_name, business_name, requirement, quantity, submitted_at")
    .eq("id", enquiryId)
    .maybeSingle<Enquiry>();

  if (error) {
    console.error("notify-new-enquiry: enquiry lookup failed", error);
    return json({ sent: false, reason: "enquiry-lookup-failed" }, 500);
  }

  if (!enquiry) return json({ sent: false, reason: "enquiry-not-found" }, 404);

  const ageMs = Date.now() - new Date(enquiry.submitted_at).getTime();
  if (!Number.isFinite(ageMs) || ageMs < -60_000 || ageMs > 10 * 60 * 1000) {
    return json({ sent: false, reason: "enquiry-not-recent" }, 409);
  }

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
    preview ? `Requirement: ${preview}${(enquiry.requirement ?? "").length > 140 ? "…" : ""}` : null,
    `Received: ${when} IST`,
  ].filter(Boolean) as string[];

  const text = `${lines.join("\n")}\n\nGauge16 admin portal: New enquiry ${enquiry.id}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#111"><p>A new enquiry has been received.</p><p>${lines.map(escapeHtml).join("<br />")}</p><p style="color:#666;font-size:12px">Open the Gauge16 admin area to view the full enquiry.</p></div>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject: `New enquiry from ${who}`, text, html }),
  });

  if (!response.ok) {
    const providerBody = await response.text();
    console.error("notify-new-enquiry: Resend rejected email", response.status, providerBody);
    return json({ sent: false, reason: "provider-error" }, 502);
  }

  const result = await response.json().catch(() => ({}));
  console.log("notify-new-enquiry: email accepted by Resend", { enquiryId, result });
  return json({ sent: true });
});
