// Makes the small WebP copies the site serves in place of its full-size photos.
//
// next.config.mjs serves images unoptimized (Vercel Hobby ran out of image transformations), so
// next/image always sends the original file: a 960×1280 job photo of 100–400 KB for a card about
// 176px wide on a phone. This script writes copies 400 and 800 px wide next to each source, as
// `<name>-400.webp` and `<name>-800.webp`, never wider than the source (a 720px photo gets
// `-400` and `-720`). It records what it made in lib/image-thumbs.json, which lib/image-thumbs.ts
// reads to build each <img>'s srcset. A photo without copies keeps its original file, so a job
// added before the next run still shows, only heavier.
//
//   npm run images:thumbs                     every job cover (lib/cong-trinh-data.ts), every
//                                             homepage gallery photo (GALLERY_IMAGES in
//                                             lib/site-data.ts) and every photo already listed
//   npm run images:thumbs -- <file|folder>…   also these, under public/; listed from then on
//   npm run images:thumbs -- --force          remake every copy
//
// A photo is skipped while its listed size in bytes and pixels still matches the file and its
// copies exist, so a re-run after adding jobs only makes the new ones. Run it after adding or
// replacing a photo, and commit the copies with lib/image-thumbs.json.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "lib", "image-thumbs.json");

const WIDTHS = [400, 800];
// Quality 75 (photos usually sit at 75–80) with the slowest, tightest encoding: smaller than sharp's
// default (80, effort 4), and the difference doesn't show at the sizes a phone draws these.
const WEBP = { quality: 75, effort: 6 };
const SETTINGS = { widths: WIDTHS, quality: WEBP.quality, effort: WEBP.effort };

const IMAGE_RE = /\.(jpe?g|png|webp)$/i;
// A copy this script made: never a source itself.
const COPY_RE = /-\d{3,4}\.webp$/i;
const CONCURRENCY = 4;

// CommonJS resolution, so NODE_PATH can point at a sharp installed outside the repo.
const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require("sharp");
} catch {
  console.error("sharp is not installed. It is a devDependency: run `npm install` first.");
  process.exit(1);
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const inputs = args.filter((a) => a !== "--force");

/** "/cong-trinh/a/01.jpg" → "<repo>/public/cong-trinh/a/01.jpg" */
const toFile = (src) => path.join(PUBLIC, ...src.split("/").filter(Boolean));
/** "<repo>/public/cong-trinh/a/01.jpg" → "/cong-trinh/a/01.jpg" */
const toSrc = (file) => `/${path.relative(PUBLIC, file).split(path.sep).join("/")}`;
/** The copy of `file` that is `width` px wide. lib/image-thumbs.ts names them the same way. */
const copyFile = (file, width) => file.replace(/\.[^./\\]+$/, `-${width}.webp`);

function readManifest() {
  try {
    const m = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    return { settings: m.settings ?? null, images: m.images ?? {} };
  } catch {
    return { settings: null, images: {} };
  }
}

/** The photos the site's grids show, read from the data files the pages use. */
function defaultSources() {
  const out = [];
  const data = fs.readFileSync(path.join(ROOT, "lib", "cong-trinh-data.ts"), "utf8");
  for (const m of data.matchAll(/"cover":\s*"([^"]+)"/g)) out.push(m[1]);

  const site = fs.readFileSync(path.join(ROOT, "lib", "site-data.ts"), "utf8");
  const start = site.indexOf("export const GALLERY_IMAGES");
  const block = start === -1 ? "" : site.slice(start, site.indexOf("] as const", start));
  const gallery = [...block.matchAll(/image:\s*"([^"]+)"/g)].map((m) => m[1]);
  if (gallery.length === 0) console.warn("! no GALLERY_IMAGES found in lib/site-data.ts");
  return [...out, ...gallery];
}

/** Files named on the command line, folders expanded (copies skipped), as site paths. */
function sourcesFromArgs() {
  const out = [];
  const walk = (file) => {
    const stat = fs.statSync(file);
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(file).sort()) walk(path.join(file, name));
    } else if (IMAGE_RE.test(file) && !COPY_RE.test(file)) {
      out.push(toSrc(file));
    }
  };
  for (const input of inputs) {
    const file = path.resolve(input);
    if (!fs.existsSync(file)) throw new Error(`not found: ${input}`);
    if (path.relative(PUBLIC, file).startsWith("..")) throw new Error(`not under public/: ${input}`);
    walk(file);
  }
  return out;
}

async function processSource(src, listed, settingsChanged) {
  const file = toFile(src);
  const bytes = fs.statSync(file).size;
  const meta = await sharp(file, { autoOrient: true }).metadata();
  const { width: w, height: h } = meta.autoOrient;
  // Never wider than the source; a source narrower than 400px gets a single copy.
  const thumbs = [...new Set(WIDTHS.map((width) => Math.min(width, w)))];
  const entry = { w, h, bytes, thumbs };

  const upToDate =
    !force &&
    !settingsChanged &&
    listed &&
    listed.bytes === bytes &&
    listed.w === w &&
    listed.h === h &&
    String(listed.thumbs) === String(thumbs) &&
    thumbs.every((width) => fs.existsSync(copyFile(file, width)));
  if (upToDate) return { src, entry, made: 0, copyBytes: 0 };

  let copyBytes = 0;
  for (const width of thumbs) {
    const info = await sharp(file, { autoOrient: true })
      .resize({ width, withoutEnlargement: true })
      .webp(WEBP)
      .toFile(copyFile(file, width));
    copyBytes += info.size;
  }
  // Copies of an earlier, wider version of this photo, which this script made.
  const base = path.basename(file).replace(/\.[^.]+$/, "");
  for (const name of fs.readdirSync(path.dirname(file))) {
    const m = name.match(/^(.*)-(\d{3,4})\.webp$/i);
    const width = m ? Number(m[2]) : 0;
    if (m && m[1] === base && width <= Math.max(...WIDTHS) && !thumbs.includes(width)) {
      fs.unlinkSync(path.join(path.dirname(file), name));
    }
  }
  return { src, entry, made: thumbs.length, copyBytes };
}

async function main() {
  const manifest = readManifest();
  const settingsChanged = JSON.stringify(manifest.settings) !== JSON.stringify(SETTINGS);

  const wanted = new Set([...defaultSources(), ...Object.keys(manifest.images), ...sourcesFromArgs()]);
  const sources = [];
  const dropped = [];
  for (const src of [...wanted].sort()) {
    if (fs.existsSync(toFile(src))) sources.push(src);
    else dropped.push(src);
  }

  const results = [];
  const failed = [];
  let next = 0;
  const worker = async () => {
    while (next < sources.length) {
      const src = sources[next++];
      try {
        results.push(await processSource(src, manifest.images[src], settingsChanged));
      } catch (err) {
        // Left off the list, so the site keeps serving the original file.
        failed.push(`${src}: ${err instanceof Error ? err.message : err}`);
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const images = {};
  for (const r of results.sort((a, b) => (a.src < b.src ? -1 : a.src > b.src ? 1 : 0))) {
    images[r.src] = r.entry;
  }
  // One photo per line, so a diff shows which photos changed.
  const lines = Object.entries(images).map(([src, e]) => `    ${JSON.stringify(src)}: ${JSON.stringify(e)}`);
  const json = `{\n  "settings": ${JSON.stringify(SETTINGS)},\n  "images": {\n${lines.join(",\n")}\n  }\n}\n`;
  const before = fs.existsSync(MANIFEST) ? fs.readFileSync(MANIFEST, "utf8") : "";
  if (json !== before) fs.writeFileSync(MANIFEST, json);

  const made = results.filter((r) => r.made > 0);
  for (const r of made) console.log(`made  ${r.src}  → ${r.entry.thumbs.map((t) => `${t}w`).join(", ")}`);
  for (const src of dropped) console.log(`gone  ${src}  (file missing: dropped from the list)`);
  for (const line of failed) console.error(`FAIL  ${line}`);
  if (failed.length > 0) process.exitCode = 1;
  const kb = (n) => `${Math.round(n / 1024)} KB`;
  console.log(
    `${sources.length} photos: ${made.length} made (${kb(made.reduce((s, r) => s + r.copyBytes, 0))} of copies), ` +
      `${sources.length - made.length} already up to date. ${path.relative(ROOT, MANIFEST)} ${json === before ? "unchanged" : "updated"}.`
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
