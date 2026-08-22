import { supabase } from "./src/integrations/supabase/client";

async function run() {
  const { data: all, error: allErr } = await supabase.from("products").select("*");
  if (allErr) throw allErr;
  console.log("Found", all.length, "products. Updating to featured...");

  for (const p of all) {
    const { error } = await supabase.from("products").update({ featured: true }).eq("id", p.id);
    if (error) {
      console.error("Failed to update product:", p.id, error);
    } else {
      console.log("Updated product:", p.id);
    }
  }

  const { data: updated, error: updatedErr } = await supabase.from("products").select("*");
  if (updatedErr) throw updatedErr;
  console.log("After update:");
  console.log(updated.map(u => ({ id: u.id, featured: u.featured })));
}

run().catch(console.error);
