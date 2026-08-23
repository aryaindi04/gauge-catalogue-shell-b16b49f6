import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

/**
 * Sends the admin notification for a newly created enquiry.
 *
 * The enquiry remains the source of truth in Supabase. Email delivery is
 * handled by a Supabase Edge Function so privileged database credentials and
 * the Resend API key never need to exist in the Lovable/TanStack server runtime.
 */
export const notifyNewEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: { enquiryId: string }) => {
    if (!/^[0-9a-f-]{36}$/i.test(input.enquiryId)) {
      throw new Error("Invalid enquiry id");
    }
    return { enquiryId: input.enquiryId };
  })
  .handler(async ({ data }) => {
    const { data: result, error } = await supabase.functions.invoke("notify-new-enquiry", {
      body: { enquiryId: data.enquiryId },
    });

    if (error) {
      console.error("Enquiry notification invocation failed", error);
      return { sent: false, reason: "invocation-error" as const };
    }

    if (!result?.sent) {
      console.error("Enquiry notification was not sent", result);
      return {
        sent: false,
        reason: typeof result?.reason === "string" ? result.reason : "notification-failed",
      } as const;
    }

    return { sent: true as const };
  });
