import { supabase } from "@/integrations/supabase/client";

export type EnquiryInput = {
  customerName: string;
  businessName?: string;
  phone: string;
  email?: string;
  productId?: string;
  quantity?: string;
  requirement?: string;
};

/** Inserts a public enquiry with the database default status of New. */
export async function submitEnquiry(input: EnquiryInput): Promise<void> {
  const { error } = await supabase.from("enquiries").insert({
    customer_name: input.customerName.trim(),
    business_name: input.businessName?.trim() || null,
    phone: input.phone.trim(),
    email: input.email?.trim() || null,
    product_id: input.productId || null,
    quantity: input.quantity?.trim() || null,
    requirement: input.requirement?.trim() || null,
  });

  if (error) throw error;
}
