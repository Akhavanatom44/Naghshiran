/**
 * Runs automatically before every build (npm "prebuild").
 * Creates lightweight copies of the product photos you uploaded to public/images/products/:
 *   t/  → 420px wide  (product cards on the home page)
 *   m/  → 1100px wide (product page)
 * The originals are never changed. If anything goes wrong the script only logs and the build continues;
 * the site then simply falls back to the original photos.
 */
import fs from "node:fs/promises";
import path from "node:path";

const SRC = "public/images/products";
const SIZES = [
  { dir: "t", width: 420, quality: 70 },
  { dir: "m", width: 1100, quality: 78 },
];

async function main() {
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.log("[thumbs] sharp is not available; skipping thumbnail generation.");
    return;
  }
  let names = [];
  try {
    names = (await fs.readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  } catch {
    console.log("[thumbs] no public/images/products folder yet; nothing to do.");
    return;
  }
  for (const { dir } of SIZES) await fs.mkdir(path.join(SRC, dir), { recursive: true });

  const started = Date.now();
  let made = 0;
  let failed = 0;
  const queue = [...names];
  const worker = async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      const base = file.replace(/\.[^.]+$/, "");
      for (const { dir, width, quality } of SIZES) {
        try {
          await sharp(path.join(SRC, file))
            .rotate()
            .resize({ width, withoutEnlargement: true })
            .webp({ quality })
            .toFile(path.join(SRC, dir, `${base}.webp`));
          made += 1;
        } catch (error) {
          failed += 1;
          console.log(`[thumbs] could not convert ${file}:`, error instanceof Error ? error.message : error);
        }
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log(`[thumbs] ${made} images created from ${names.length} photos in ${((Date.now() - started) / 1000).toFixed(1)}s (${failed} failed).`);
}

main().catch((error) => console.log("[thumbs] skipped:", error instanceof Error ? error.message : error));
