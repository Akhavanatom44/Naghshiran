#!/usr/bin/env node
/**
 * Safely refresh only the SEO descriptions of the nine priority catalog items.
 *
 * This deliberately does NOT run the full catalog seed. It updates a row only
 * when its current description still matches the original seeded text exactly.
 * If an administrator has edited a description, that row is left untouched.
 *
 * Usage:
 *   node scripts/update-seo-product-copy.mjs --remote
 *   node scripts/update-seo-product-copy.mjs --local
 */
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const remote = args.includes("--remote");
const local = args.includes("--local");
if (remote === local) {
  console.error("Pass exactly one of --remote or --local.");
  process.exit(1);
}

const catalog = JSON.parse(readFileSync(path.join(rootDir, "src/data/catalog.json"), "utf8"));
const oldDescriptions = {
  "NQ-001": "ساخت 2014 میلادی | اوریجینال اصلی، همراه با تجهیزات استاندارد داخل جعبه | شماره سریال: 1373523",
  "NQ-002": "ساخت 2010 میلادی | اوریجینال اصلی، همراه با تجهیزات استاندارد داخل جعبه | شماره سریال: 1324988",
  "NQ-003": "ساخت 2013 میلادی | همراه با تجهیزات استاندارد داخل جعبه | شماره سریال: 1364913",
  "NQ-004": "ساخت 2007 میلادی | اوریجینال، همراه با تجهیزات استاندارد داخل جعبه، کارکرده | شماره سریال: در برگه خالی است",
  "NQ-005": "نو، مجهز به EGL، همراه با تجهیزات استاندارد داخل جعبه و گارانتی یک‌ساله | شماره سریال: SD71014",
  "NQ-006": "در حد نو، همراه با تجهیزات استاندارد، کارکرده | شماره سریال: SD66783",
  "NQ-007": "مجهز به لیزر با برد تا ۳۰۰ متر، همراه با تجهیزات استاندارد داخل جعبه، کارکرده | شماره سریال: 050861",
  "NQ-008": "برد لیزر تا ۳۰۰ متر (نامی)، همراه با تجهیزات استاندارد داخل جعبه، کارکرده | شماره سریال: در برگه خالی است",
  "NQ-086": "همراه با کنترلر و تجهیزات استاندارد داخل جعبه | یک عدد جالون کربنی با کیف حمل"
};
const escapeSql = (value) => String(value).replaceAll("'", "''");
const faNum = (value) => String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const statements = [];

for (const [sku, oldDescription] of Object.entries(oldDescriptions)) {
  const item = catalog.find((product) => product.sku === sku);
  if (!item) throw new Error("Catalog item missing: " + sku);
  const codeLabel = sku;
  const newDescription = "کد محصول: " + codeLabel + " — " + String(item.description ?? "").trim();
  const expected = [
    "کد محصول: " + faNum(item.code) + " — " + oldDescription,
    "کد محصول: " + codeLabel + " — " + oldDescription,
    oldDescription
  ];
  statements.push(
    "UPDATE products SET description = '" + escapeSql(newDescription) + "' " +
    "WHERE code = " + Number(item.code) + " AND description IN (" +
    expected.map((value) => "'" + escapeSql(value) + "'").join(", ") + ")"
  );
}

const tempDir = mkdtempSync(path.join(tmpdir(), "naghshiran-seo-copy-"));
const sqlFile = path.join(tempDir, "update-seo-copy.sql");
writeFileSync(sqlFile, statements.join(";\n") + ";\n", "utf8");
console.log("Updating only unchanged seeded descriptions for " + statements.length + " priority products (" + (remote ? "remote" : "local") + ").");
console.log("Descriptions changed in the admin panel will be skipped automatically.");
const result = spawnSync(
  "npx",
  ["wrangler", "d1", "execute", "d1_naghshiran", remote ? "--remote" : "--local", "--file", sqlFile],
  { stdio: "inherit", cwd: rootDir, shell: process.platform === "win32" }
);
rmSync(tempDir, { recursive: true, force: true });
if (result.status !== 0) {
  console.error("Targeted SEO description update failed.");
  process.exit(result.status ?? 1);
}
console.log("Targeted SEO description update completed. Review rows_written in the D1 output; rows skipped by the exact-match guard were not overwritten.");
