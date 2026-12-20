import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import manifest from "./live-media.json" with { type: "json" };
import config from "../vercel.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const references = new Map();
const literalRewrites = new Map(
  (config.rewrites ?? [])
    .filter(({ source, destination }) => /^\/(?:images|site)\/[\w./%-]+$/.test(source)
      && /^\/(?:images|site)\/[\w./%-]+$/.test(destination))
    .map(({ source, destination }) => [source.slice(1), destination.slice(1)]),
);
const imagePath = /(?:images\/(?:albury|life)[^\s"'<>),}\\#?]+|site\/(?:diagrams|identity)\/[^\s"'<>),}\\#?]+)\.(?:avif|gif|jpe?g|png|svg|webp)(?=[\s"'<>),}\\#?]|$)/gi;
const managedImage = /^images\/(?:albury|life)\/managed\/[a-f0-9]{64}\.webp$/;

function addReference(path, source) {
  if (!references.has(path)) references.set(path, new Set());
  references.get(path).add(source);
}

async function filesIn(directory, pattern) {
  const entries = await readdir(join(root, directory), { withFileTypes: true });
  return entries.filter(entry => entry.isFile() && pattern.test(entry.name))
    .map(entry => join(directory, entry.name));
}

for (const file of manifest) addReference(file, "scripts/live-media.json");
const sources = (await Promise.all([
  filesIn(".", /\.html$/),
  filesIn("site", /\.js$/),
  filesIn("site/data/public", /\.json$/),
])).flat();
await Promise.all(sources.map(async source => {
  const text = await readFile(join(root, source), "utf8");
  for (const [path] of text.matchAll(imagePath)) {
    if (!managedImage.test(path)) addReference(decodeURIComponent(path), source);
  }
}));

async function hasFile(path) {
  try {
    const info = await stat(join(root, path));
    return info.isFile() && info.size > 0;
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return false;
    throw error;
  }
}

const missing = (await Promise.all([...references].sort(([a], [b]) => a.localeCompare(b))
  .map(async ([path, from]) => {
    if (await hasFile(path)) return null;
    const target = literalRewrites.get(path);
    if (target && await hasFile(target)) return null;
    return `${path} (${[...from].sort().join(", ")})`;
  }))).filter(Boolean);

if (missing.length) {
  console.error(`Media check failed. ${missing.length} of ${references.size} required files are missing or empty.\n${missing.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${references.size} local media references.`);
}
