import { calculateRelevanceScore, SEARCH_THRESHOLD } from "./src/lib/search.ts";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || "https://xiemglfrcskioawlssuy.supabase.co",
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_l8OQb5j7fVhCMz0oYi1ajg_TsZb3iVY",
);

async function testSearch() {
  const [{ data: dbProducts }, { data: dbCategories }] = await Promise.all([
    supabase.from("products").select("*").eq("active", true),
    supabase.from("categories").select("*").eq("active", true),
  ]);

  const runQuery = (query) => {
    console.log(`\n--- Searching: "${query}" ---`);
    const scored = dbProducts
      .map((product) => {
        const productCategory = dbCategories.find((item) => item.id === product.category_id);
        const score = calculateRelevanceScore(query, [
          { value: product.name, weight: 1.5 },
          { value: productCategory?.name ?? "", weight: 1.2 },
          { value: product.short_description || "", weight: 1.0 },
          { value: product.detailed_description || "", weight: 0.7 },
        ]);
        return { name: product.name, category: productCategory?.name, score };
      })
      .filter((entry) => entry.score >= SEARCH_THRESHOLD)
      .sort((a, b) => b.score - a.score);

    if (scored.length === 0) {
      console.log("No results.");
    } else {
      scored.forEach((res) => {
        console.log(`Score ${res.score.toFixed(1)}: ${res.name} (${res.category})`);
      });
    }
  };

  runQuery("hotelware");
  runQuery("ware");
  runQuery("where");
  runQuery("bone china");
}

testSearch();
