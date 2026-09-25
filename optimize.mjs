import { promises as fs } from "fs";
import { execSync } from "child_process";

async function optimizeImages() {
  const images = [
    "cat-hotelware.jpg",
    "cat-dinnerware.jpg",
    "cat-serveware.jpg",
    "cat-kitchenware.jpg",
  ];

  for (const img of images) {
    const inputPath = `src/assets/${img}`;
    const outputPath = `src/assets/${img.replace(".jpg", ".webp")}`;
    console.log(`Optimizing ${img}...`);
    try {
      execSync(`npx --yes sharp-cli@3 -i ${inputPath} -o ${outputPath} resize 500`);
      console.log(`Optimized ${img} to ${outputPath}`);
    } catch (e) {
      console.error(`Failed to optimize ${img}:`, e.message);
    }
  }
}

optimizeImages();
