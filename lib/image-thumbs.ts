import manifest from "./image-thumbs.json";

/**
 * The small WebP copies of the site's photos: scripts/make-thumbs.mjs (`npm run images:thumbs`)
 * makes them and lists them in lib/image-thumbs.json. next.config.mjs serves images unoptimized,
 * so next/image sends the full-size file and drops any srcset; components/ResponsiveImage.tsx
 * gives a plain <img> these copies instead.
 *
 * Importing this puts the list (about 3 KB gzipped) in the bundle of any client component that
 * does, so the homepage's client components (About, Hero) write their few srcsets out instead.
 */

type Listed = { w: number; h: number; bytes: number; thumbs: number[] };

const LISTED: Record<string, Listed | undefined> = manifest.images;

export type PhotoSources = {
  /** The widest copy, or the original file while the photo has no copies yet. */
  src: string;
  /** The copies as srcset candidates ("<url> 400w, <url> 800w"). Absent while there are none. */
  srcSet?: string;
  /** The original as one more candidate ("<url> 1280w"), for a slot that is wide on desktop. */
  original?: string;
  /** The original's size in pixels, so the browser knows the photo's shape before it loads. */
  width?: number;
  height?: number;
};

/** A site path as a srcset can hold it: spaces and Vietnamese letters escaped, and commas. */
const toUrl = (path: string) => encodeURI(path).replace(/,/g, "%2C");

/** "/a/01.jpg", 400 → "/a/01-400.webp": the name scripts/make-thumbs.mjs gives its copies. */
export function thumbPath(src: string, width: number): string {
  return src.replace(/\.[^./]+$/, `-${width}.webp`);
}

/** The copies of a photo under public/, by its site path ("/cong-trinh/<slug>/01.jpg"). */
export function photoSources(src: string): PhotoSources {
  const listed = LISTED[src];
  if (!listed || listed.thumbs.length === 0) return { src };
  const widest = Math.max(...listed.thumbs);
  return {
    src: toUrl(thumbPath(src, widest)),
    srcSet: listed.thumbs.map((w) => `${toUrl(thumbPath(src, w))} ${w}w`).join(", "),
    original: listed.w > widest ? `${toUrl(src)} ${listed.w}w` : undefined,
    width: listed.w,
    height: listed.h,
  };
}
