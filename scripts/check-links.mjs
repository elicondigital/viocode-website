import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");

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

function routeFromFile(file) {
  const rel = path.relative(dist, file).replaceAll("\\", "/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"index.html".length)}`;
  return `/${rel}`;
}

async function exists(target) {
  try {
    const info = await stat(target);
    return info.isFile() || info.isDirectory();
  } catch {
    return false;
  }
}

async function resolveInternal(href) {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean || clean === "/") {
    return exists(path.join(dist, "index.html"));
  }
  const decoded = decodeURIComponent(clean);
  const candidates = [];
  if (decoded.endsWith("/")) {
    candidates.push(path.join(dist, decoded, "index.html"));
  } else {
    candidates.push(path.join(dist, decoded));
    candidates.push(path.join(dist, `${decoded}.html`));
    candidates.push(path.join(dist, decoded, "index.html"));
  }
  for (const candidate of candidates) {
    if (await exists(candidate)) return true;
  }
  return false;
}

const files = (await walk(dist)).filter((file) => file.endsWith(".html"));
const broken = [];

for (const file of files) {
  const html = await readFile(file, "utf8");
  const from = routeFromFile(file);
  const matches = html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g);
  for (const match of matches) {
    const href = match[1];
    if (
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("data:") ||
      href.startsWith("#")
    ) {
      continue;
    }
    if (!href.startsWith("/")) continue;
    const ok = await resolveInternal(href);
    if (!ok) broken.push(`${from} -> ${href}`);
  }
}

if (broken.length > 0) {
  console.error(`Broken internal links (${broken.length}):`);
  for (const item of broken) console.error(`  ${item}`);
  process.exit(1);
}

console.log(`Checked ${files.length} HTML files. No broken internal links.`);
