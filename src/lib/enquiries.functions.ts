import { createServerFn } from "@tanstack/react-start";

/**
 * Sends the admin notification for a newly created enquiry.
 *
 * The enquiry remains the source of truth in Supabase. Email delivery is
 * handled by a Supabase Edge Function so privileged database credentials and
 * the Resend API key never need to exist in the browser.
 *
 * The Edge Function only accepts calls that present the project's server-side
 * secret key, so this server function performs the call with the service-role
 * credential read from the server environment. The browser never sees it.
 */
export const notifyNewEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: { enquiryId: string }) => {
    if (!/^[0-9a-f-]{36}$/i.test(input.enquiryId)) {
      throw new Error("Invalid enquiry id");
    }
    return { enquiryId: input.enquiryId };
  })
  .handler(async ({ data }) => {
    const supabaseUrl = process.env["SUPABASE_URL"];
    const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

    if (!supabaseUrl || !serviceKey) {
      console.error("Enquiry notification skipped: server Supabase credentials unavailable");
      return { sent: false, reason: "server-not-configured" as const };
    }

    let response: Response;
    try {
      response = await fetch(`${supabaseUrl}/functions/v1/notify-new-enquiry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({ enquiryId: data.enquiryId }),
      });
    } catch (error) {
      console.error("Enquiry notification invocation failed", error);
      return { sent: false, reason: "invocation-error" as const };
    }

    const result = (await response.json().catch(() => null)) as
      | { sent?: boolean; reason?: unknown }
      | null;

    if (!response.ok || !result?.sent) {
      console.error("Enquiry notification was not sent", response.status, result);
      return {
        sent: false,
        reason: typeof result?.reason === "string" ? result.reason : "notification-failed",
      } as const;
    }

    return { sent: true as const };
  });
