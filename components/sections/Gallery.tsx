import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { photoSources } from "@/lib/image-thumbs";
import { GALLERY_IMAGES } from "@/lib/site-data";

// A server component: the strip moves by CSS alone (animate-marquee), and the photos' srcsets
// come from lib/image-thumbs.ts, whose list stays out of the browser's bundle this way.
const tiles = [...GALLERY_IMAGES, ...GALLERY_IMAGES];

export function Gallery({
  /** Passed from the server page so the count can't go stale. */
  projectCount,
}: {
  projectCount: number;
}) {
  return (
    <section
      id="du-an"
      className="relative bg-white py-14 md:py-20"
      aria-labelledby="gallery-heading"
    >
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Hoạt Động & Dự Án
          </span>
          <h2
            id="gallery-heading"
            className="mt-4 text-balance text-3xl font-semibold tracking-tight text-brand md:text-4xl"
          >
            Khoảnh khắc thi công thực tế từ đội ngũ Hưng Thành Phát.
          </h2>
          <p className="mt-4 text-base text-brand/70">
            Nhà phố, mặt bằng kinh doanh và nhà xưởng khắp Đồng Bằng Sông Cửu
            Long — chụp tại chỗ trong lúc đội thợ đang lắp.
          </p>
          <p className="mt-3 text-sm font-medium text-brand/60">
            Toàn bộ hình dưới đây là ảnh chụp thực tế tại công trình — không
            phải ảnh mẫu, không phải ảnh catalogue.
          </p>
        </div>
      </div>

      <div
        className="relative mt-12 overflow-hidden mask-fade-x pause-on-hover"
        aria-label="Bộ sưu tập hình ảnh công trình thực tế"
      >
        <div
          className="flex w-max gap-5 animate-marquee will-change-transform"
          aria-hidden
        >
          {tiles.map((t, i) => (
            <figure
              key={`${t.label}-${i}`}
              className="group relative h-56 w-80 shrink-0 overflow-hidden rounded-2xl border border-brand/10 shadow-[0_10px_40px_-22px_rgba(10,37,64,0.35)] md:h-64 md:w-96"
            >
              <ResponsiveImage
                photo={photoSources(t.image)}
                alt={t.label}
                sizes="(min-width: 768px) 384px, 320px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand/80 via-brand/40 to-transparent px-4 pb-4 pt-10 text-sm font-medium text-white">
                {t.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* The homepage's only in-body path into the project library. */}
      <div className="container mt-10 text-center">
        <Link
          href="/cong-trinh"
          className="inline-flex items-center gap-2 rounded-full border border-brand/20 px-6 py-3 text-sm font-semibold text-brand transition hover:border-amber-400 hover:bg-amber-50"
        >
          Xem tất cả {projectCount} công trình
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
