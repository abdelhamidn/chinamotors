// Copies the Wikimedia Commons photos into public/cars as AVIF files in three
// sizes, so the site no longer depends on another server. Run: npm run photos
// Safe to stop and run again: photos already copied are skipped.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const listFile = new URL("src/data/photos.json", root);
const out = fileURLToPath(new URL("public/cars/", root));
const SIZES = [480, 960, 1600]; // same list as LOCAL in src/lib/photo.ts
const photos = JSON.parse(await readFile(listFile, "utf8"));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function download(url) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": "car-showcase-photo-script/1.0" } });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
    await wait(attempt * 5000);
  }
  throw new Error("the server is busy, try again later");
}

await mkdir(out, { recursive: true });
let failed = 0;
for (const [id, photo] of Object.entries(photos)) {
  if (photo.u.startsWith("/")) continue;
  const stem = id.replace("/", "-");
  try {
    const widest = [1920, 1280, 960].find((w) => w < photo.w);
    const image = await download(widest ? photo.u.replace("/960px-", `/${widest}px-`) : photo.u);
    for (const [i, width] of SIZES.entries()) {
      if (i > 0 && width > photo.w) continue;
      await sharp(image).resize({ width }).avif({ quality: 55 }).toFile(`${out}${stem}-${width}.avif`);
    }
    photo.u = `/cars/${stem}`;
    await writeFile(listFile, JSON.stringify(photos, null, 1) + "\n");
    console.log("ok     ", id);
  } catch (error) {
    failed++;
    console.log("failed ", id, error.message);
  }
  await wait(1000);
}
console.log(failed ? `${failed} photos failed. Run the command again to retry them.` : "All photos are now in public/cars.");
