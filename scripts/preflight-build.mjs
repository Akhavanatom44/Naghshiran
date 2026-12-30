import { readFile } from "node:fs/promises";

const sourceFiles = [
  "src/app/category/[name]/page.tsx",
  "src/app/contact/page.tsx",
  "src/components/Navbar.tsx",
];

// Matches a literal backslash followed by n before an object property.
const escapedNewlineBeforeProperty = /\\n[ \t]+(?:twitter:|\{[ \t]*href:)/;

for (const file of sourceFiles) {
  const source = await readFile(file, "utf8");
  if (escapedNewlineBeforeProperty.test(source)) {
    throw new Error("Literal backslash-n found before an object property in " + file + "; use a real line break.");
  }
}

const pkg = JSON.parse(await readFile("package.json", "utf8"));
const wrangler = await readFile("wrangler.jsonc", "utf8");
if (!pkg.scripts?.build?.includes("opennextjs-cloudflare build")) {
  throw new Error("The production build script must invoke OpenNext for Cloudflare.");
}
if (!wrangler.includes('"workers_dev": false') || !wrangler.includes('"preview_urls": false')) {
  throw new Error("Public workers.dev and preview URLs must remain disabled for canonical-host indexing.");
}
if (!wrangler.includes("https://naghshiran.kdns.fr")) {
  throw new Error("Canonical production site URL is missing from Wrangler configuration.");
}

console.log("[preflight] SEO source syntax guard and Cloudflare production configuration passed.");
