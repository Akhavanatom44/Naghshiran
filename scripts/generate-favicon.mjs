import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const source = resolve("public/images/nq/login-totalstation.png");
const target = resolve("public/favicon.ico");
const icon192 = resolve("public/icon-192.png");
const icon512 = resolve("public/icon-512.png");

// Use the actual transparent total-station product illustration already in
// the project. Fit into a square and resize to a crisp, lightweight 64px icon.
const input = await readFile(source);
const background = { r: 11, g: 23, b: 48, alpha: 1 };
await sharp(input).resize(192, 192, { fit: "contain", background }).png().toFile(icon192);
await sharp(input).resize(512, 512, { fit: "contain", background }).png().toFile(icon512);
const png = await sharp(input).resize(64, 64, { fit: "contain", background }).png().toBuffer();

// ICO header + one 64x64 PNG-backed image entry.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // icon type
header.writeUInt16LE(1, 4); // image count
const entry = Buffer.alloc(16);
entry.writeUInt8(64, 0);
entry.writeUInt8(64, 1);
entry.writeUInt8(0, 2); // palette
entry.writeUInt8(0, 3); // reserved
entry.writeUInt16LE(1, 4); // planes
entry.writeUInt16LE(32, 6); // bits per pixel
entry.writeUInt32LE(png.length, 8);
entry.writeUInt32LE(22, 12); // image data offset
await mkdir(dirname(target), { recursive: true });
await writeFile(target, Buffer.concat([header, entry, png]));
console.log("Generated public/favicon.ico from the project's total-station image (64x64).");
