import { fetchActiveCategories } from "./src/data/catalogue-db";

async function run() {
  try {
    const cats = await fetchActiveCategories();
    console.log("Categories:", cats.length);
  } catch (err) {
    console.error("Error fetching categories:", err);
  }
}

run();
