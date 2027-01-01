import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const source = resolve("public/images/nq/login-totalstation.png");
const publicDir = resolve("public");
const favicon = resolve(publicDir, "favicon.ico");
const icon192 = resolve(publicDir, "icon-192.png");
const icon512 = resolve(publicDir, "icon-512.png");

const input = await readFile(source);
const metadata = await sharp(input).metadata();
if (!metadata.width || !metadata.height) {
  throw new Error("Could not read the total-station source image dimensions.");
}

// Preserve any genuine alpha channel on browser-tab icons. PWA icons use a
// white square stage so the user's preferred white-background brand mark stays clear.
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
const white = { r: 255, g: 255, b: 255, alpha: 1 };

await sharp(input)
  .resize(192, 192, { fit: "contain", background: white })
  .png()
  .toFile(icon192);
await sharp(input)
  .resize(512, 512, { fit: "contain", background: white })
  .png()
  .toFile(icon512);

const sizes = [16, 24, 32, 48, 64, 128, 256];
const pngFrames = await Promise.all(
  sizes.map((size) =>
    sharp(input)
      .resize(size, size, { fit: "contain", background: transparent })
      .png()
      .toBuffer(),
  ),
);

// ICO directory entries followed by PNG-backed icon frames.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);

const directory = Buffer.alloc(16 * sizes.length);
let offset = 6 + directory.length;
const frames = [];
for (let index = 0; index < sizes.length; index += 1) {
  const size = sizes[index];
  const png = pngFrames[index];
  const entryOffset = index * 16;
  directory.writeUInt8(size === 256 ? 0 : size, entryOffset);
  directory.writeUInt8(size === 256 ? 0 : size, entryOffset + 1);
  directory.writeUInt8(0, entryOffset + 2);
  directory.writeUInt8(0, entryOffset + 3);
  directory.writeUInt16LE(1, entryOffset + 4);
  directory.writeUInt16LE(32, entryOffset + 6);
  directory.writeUInt32LE(png.length, entryOffset + 8);
  directory.writeUInt32LE(offset, entryOffset + 12);
  frames.push(png);
  offset += png.length;
}

await mkdir(dirname(favicon), { recursive: true });
await writeFile(favicon, Buffer.concat([header, directory, ...frames]));
console.log("Generated white-square PWA icons and a transparent 7-size favicon from login-totalstation.png.");
