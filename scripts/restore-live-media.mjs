import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import manifest from "./live-media.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const live = "https://albury-house.vercel.app/";
const failures = [];
let present = 0;
let recovered = 0;

for (let offset = 0; offset < manifest.length; offset += 12) {
  await Promise.all(manifest.slice(offset, offset + 12).map(async file => {
    if (!/^(?:images|documents)\/[a-zA-Z0-9][a-zA-Z0-9./ _-]*\.(?:avif|jpe?g|png|webp|pdf|svg)$/i.test(file) || file.split("/").includes("..")) {
      failures.push(`${file} (invalid path)`);
      return;
    }
    const target = join(root, file);
    try {
      const info = await stat(target).catch(error => {
        if (error.code === "ENOENT") return null;
        throw error;
      });
      if (info?.isFile() && info.size > 0) {
        present++;
        return;
      }
      const url = new URL(file.split("/").map(encodeURIComponent).join("/"), live);
      const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(12000) });
      const type = response.headers.get("content-type") ?? "";
      const expectedType = file.endsWith(".pdf") ? /^application\/pdf\b/ : /^image\//;
      if (!response.ok || !expectedType.test(type)) throw new Error(`HTTP ${response.status} ${type}`);
      const content = Buffer.from(await response.arrayBuffer());
      if (!content.length) throw new Error("empty response");
      await mkdir(dirname(target), { recursive: true });
      const temporary = target + "." + randomUUID() + ".tmp";
      try {
        await writeFile(temporary, content, { flag: "wx" });
        await rename(temporary, target);
      } finally {
        await rm(temporary, { force: true });
      }
      recovered++;
    } catch (error) {
      failures.push(`${file} (${error.message})`);
    }
  }));
}

if (failures.length) {
  console.error("Could not restore required media:\n" + failures.sort().join("\n"));
  process.exitCode = 1;
}
console.log(`Media recovery finished. ${present} already present. ${recovered} recovered. ${failures.length} unavailable.`);
