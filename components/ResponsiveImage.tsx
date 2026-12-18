import type { PhotoSources } from "@/lib/image-thumbs";
import { cn } from "@/lib/utils";

/**
 * A photo served from its pre-made WebP copies (lib/image-thumbs.ts) with a srcset, so a phone
 * downloads a copy sized for its screen instead of the full-size file next/image would send
 * (next.config.mjs serves images unoptimized). Fills its parent like next/image's `fill`: the
 * parent needs `position: relative` and a size of its own (an aspect ratio or a height), so
 * nothing moves when the photo arrives. Loads when scrolled near unless `eager`.
 */
export function ResponsiveImage({
  photo,
  alt,
  sizes,
  className,
  eager = false,
  wide,
}: {
  photo: PhotoSources;
  alt: string;
  /** How wide the slot is drawn, as for next/image: the browser picks a copy from it. */
  sizes: string;
  className?: string;
  /** Above the fold: load at once, not when scrolled near. */
  eager?: boolean;
  /**
   * For a slot that is wide from `media` on (tablet and desktop): there the original file is a
   * candidate too, so a sharp large screen keeps its detail, while phones stay on the copies.
   */
  wide?: { media: string; sizes: string };
}) {
  // src goes last: React sets attributes in order, and Safari starts fetching `src` the moment it
  // is set, before srcset and sizes (the same order next/image uses).
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- pre-made copies; see note above
    <img
      alt={alt}
      width={photo.width}
      height={photo.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("absolute inset-0 h-full w-full text-transparent", className)}
      sizes={photo.srcSet ? sizes : undefined}
      srcSet={photo.srcSet}
      src={photo.src}
    />
  );
  if (!wide || !photo.srcSet || !photo.original) return img;
  return (
    <picture>
      <source media={wide.media} sizes={wide.sizes} srcSet={`${photo.srcSet}, ${photo.original}`} />
      {img}
    </picture>
  );
}
