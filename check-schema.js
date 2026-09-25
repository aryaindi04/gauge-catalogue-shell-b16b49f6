import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://xiemglfrcskioawlssuy.supabase.co",
  "sb_publishable_l8OQb5j7fVhCMz0oYi1ajg_TsZb3iVY",
);

async function check() {
  console.log("Checking testimonials schema...");
  const { data, error } = await supabase.from("testimonials").select("active").limit(1);
  if (error) {
    console.error("Error:", error);
  } else {
    console.log("Success. The active column still exists. Data:", data);
  }
}

check();
