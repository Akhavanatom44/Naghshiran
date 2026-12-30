import { readFile } from "node:fs/promises";

const files = [
  "src/app/category/[name]/page.tsx",
  "src/app/contact/page.tsx",
  "src/components/Navbar.tsx",
];

// Detect the literal two-character sequence backslash+n where a real newline
// must separate TypeScript object properties.
const regression = /\\n[ \t]+(?:twitter:|\\{[ \t]*href:)/;

for (const file of files) {
  const source = await readFile(file, "utf8");
  if (regression.test(source)) {
    throw new Error("Invalid literal backslash-n escape found in " + file + ". Use a real newline between properties.");
  }
}

console.log("[source-check] No escaped-newline syntax regressions in SEO/navigation files.");
