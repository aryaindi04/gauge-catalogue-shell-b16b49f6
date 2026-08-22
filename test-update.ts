import { supabase } from "./src/integrations/supabase/client";

async function run() {
  const { data, error } = await supabase
    .from("products")
    .update({ featured: true })
    .eq("id", "d56e519e-556b-4449-bd43-9fe37722f389")
    .select();
  
  if (error) throw error;
  console.log("Updated products:", JSON.stringify(data, null, 2));
}

run().catch(console.error);
