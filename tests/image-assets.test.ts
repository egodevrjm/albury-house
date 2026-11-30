import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { PUBLIC_BASE_URL, searchImages } from "../lib/albury-data.js";

test("every static image in the published catalogue is packaged for deployment", () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
    rewrites: Array<{ source: string; destination: string }>;
  };
  const imageAliases = new Map(config.rewrites
    .filter(({ source, destination }) => source.startsWith("/images/") && destination.startsWith("/images/"))
    .map(({ source, destination }) => [source, destination]));

  const missing: string[] = [];
  let offset = 0;
  while (true) {
    const { items, total } = searchImages({ limit: 50, offset });
    for (const image of items) {
      const url = new URL(String(image.url), PUBLIC_BASE_URL);
      if (url.origin !== PUBLIC_BASE_URL) continue;
      // Published editor uploads live in the room media store.
      if (/^\/images\/albury\/managed\/[a-f0-9]{64}\.webp$/.test(url.pathname)) continue;

      const destination = imageAliases.get(url.pathname) ?? url.pathname;
      const file = decodeURIComponent(destination).slice(1);
      const stat = statSync(file, { throwIfNoEntry: false });
      if (!stat?.isFile() || !stat.size) missing.push(file);
    }
    offset += items.length;
    if (offset >= total) break;
    assert.ok(items.length, "Catalogue returned an empty page before its last image");
  }

  assert.deepEqual(missing, [], "Static media referenced by the catalogue must ship with the website");
});
