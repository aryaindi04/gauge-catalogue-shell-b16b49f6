import { fetchFeaturedProducts } from "./src/data/catalogue-db";
import { fetchActiveProducts } from "./src/data/catalogue-db";

async function run() {
  const all = await fetchActiveProducts();
  console.log("All active products count:", all.length);
  console.log("All active featured count:", all.filter(p => p.featured).length);

  const featured = await fetchFeaturedProducts();
  console.log("fetchFeaturedProducts count:", featured.length);
  console.log("featured data:", JSON.stringify(featured, null, 2));
}

run().catch(console.error);
