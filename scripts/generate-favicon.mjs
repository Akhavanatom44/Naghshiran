import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const assetDir = resolve("scripts/assets");
const publicDir = resolve("public");
const brandDir = resolve("public/images/nq");

async function readCategoryParts() {
  const chunks = [];
  for (let index = 0; index < 8; index += 1) {
    const prefix = "category-sheet-" + String(index).padStart(2, "0");
    if (index === 5) {
      const subparts = await Promise.all(
        Array.from({ length: 8 }, (_, part) =>
          readFile(resolve(assetDir, prefix + "-" + part + ".b64"), "utf8"),
        ),
      );
      chunks.push(subparts.join(""));
    } else {
      chunks.push(await readFile(resolve(assetDir, prefix + ".b64"), "utf8"));
    }
  }
  return chunks.join("").replace(/\\s+/g, "");
}

await mkdir(brandDir, { recursive: true });
await mkdir(publicDir, { recursive: true });

/*
 * The circular Leica-style category photographs are supplied by the store
 * owner. Keep the optimized 4×3 sprite in the repository as text-safe chunks
 * and reconstruct it here during prebuild. Each tile remains a real raster
 * photograph; no SVG illustrations or remote image services are involved.
 */
const categoryBase64 = await readCategoryParts();
if (categoryBase64.length !== 30432) {
  throw new Error(`Category photo data is incomplete: expected 30432 base64 chars, got ${categoryBase64.length}.`);
}
const categorySheet = Buffer.from(categoryBase64, "base64");
const categoryInfo = await sharp(categorySheet).metadata();
if (categoryInfo.width !== 400 || categoryInfo.height !== 300) {
  throw new Error(`Category photo sheet must be 400×300; received ${categoryInfo.width}×${categoryInfo.height}.`);
}
await writeFile(resolve(brandDir, "category-sheet.webp"), categorySheet);

/*
 * The brand profile and site icon are derived from the first circular photo
 * in that exact sheet. A circular alpha mask removes the square corners, so
 * browser tabs receive a transparent raster ICO instead of the old SVG.
 */
const circleMask = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><circle cx="256" cy="256" r="252" fill="#fff"/></svg>',
);
const profile = await sharp(categorySheet)
  .extract({ left: 0, top: 0, width: 100, height: 100 })
  .resize(512, 512, { fit: "fill" })
  .composite([{ input: circleMask, blend: "dest-in" }])
  .webp({ quality: 88, alphaQuality: 100 })
  .toBuffer();
await writeFile(resolve(brandDir, "profile.webp"), profile);

const faviconPng = await sharp(profile)
  .resize(64, 64, { fit: "contain" })
  .png()
  .toBuffer();
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
const icoEntry = Buffer.alloc(16);
icoEntry.writeUInt8(64, 0);
icoEntry.writeUInt8(64, 1);
icoEntry.writeUInt8(0, 2);
icoEntry.writeUInt8(0, 3);
icoEntry.writeUInt16LE(1, 4);
icoEntry.writeUInt16LE(32, 6);
icoEntry.writeUInt32LE(faviconPng.length, 8);
icoEntry.writeUInt32LE(22, 12);
await writeFile(resolve(publicDir, "favicon.ico"), Buffer.concat([icoHeader, icoEntry, faviconPng]));

async function writeAppIcon(size, padding, output) {
  const scaled = await sharp(profile)
    .resize(size - padding * 2, size - padding * 2, { fit: "contain" })
    .png()
    .toBuffer();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 7, g: 23, b: 46, alpha: 1 },
    },
  })
    .composite([{ input: scaled, left: padding, top: padding }])
    .png()
    .toFile(resolve(publicDir, output));
}

await Promise.all([
  writeAppIcon(192, 6, "icon-192.png"),
  writeAppIcon(512, 20, "icon-512.png"),
  writeAppIcon(180, 6, "apple-touch-icon.png"),
]);

console.log("Generated photo-based circular category art, transparent ICO, brand profile and PWA icons.");
