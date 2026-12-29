import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const roots = ["src", "public", "scripts", ".github"];
const extra = ["README.md", "astro.config.mjs"];
const banned = [
  { name: "em dash", char: "\u2014" },
  { name: "en dash", char: "\u2013" },
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const files = [...extra];
for (const root of roots) {
  try {
    files.push(...(await walk(root)));
  } catch {
    // Optional directory.
  }
}

const hits = [];
for (const file of files) {
  if (/\.(png|webp|jpg|jpeg|gif|woff2?|ico)$/i.test(file)) continue;
  let text;
  try {
    text = await readFile(file, "utf8");
  } catch {
    continue;
  }
  for (const item of banned) {
    if (text.includes(item.char)) hits.push(`${file}: ${item.name}`);
  }
}

if (hits.length > 0) {
  console.error("Disallowed dash characters found:");
  for (const hit of hits) console.error(`  ${hit}`);
  process.exit(1);
}

console.log("Copy check passed.");
