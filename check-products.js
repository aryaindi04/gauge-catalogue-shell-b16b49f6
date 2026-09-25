import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

async function check() {
  const { data, error } = await supabase.from("products").select("*");
  if (error) console.error("Error reading products:", error);
  else
    console.log(
      "Products count:",
      data.length,
      data.map((p) => p.name),
    );
}

check();
