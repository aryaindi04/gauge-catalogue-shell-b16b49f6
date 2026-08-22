import { supabase } from "./src/integrations/supabase/client";

async function run() {
  const { data, error } = await supabase.from("products").select("*");
  if (error) throw error;
  console.log("All products in DB:");
  console.log(JSON.stringify(data, null, 2));
}

run().catch(console.error);
