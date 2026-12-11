import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  MapPin,
  CalendarDays,
  Images,
  ChevronRight,
  ArrowLeft,
  FileText,
  MessageCircle,
} from "lucide-react";
import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";
import { CtaBand } from "@/components/sections/CtaBand";
import { Button } from "@/components/ui/button";
import { ProjectGallery } from "@/components/cong-trinh/ProjectGallery";
import { CongTrinhCard } from "@/components/cong-trinh/CongTrinhCard";
import {
  CONG_TRINH,
  getCongTrinh,
  relatedCongTrinh,
  type CongTrinh,
  type CongTrinhCategory,
} from "@/lib/cong-trinh";
import { SITE, ZALO_URL } from "@/lib/site-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hungthanhphat.vn";

export function generateStaticParams() {
  return CONG_TRINH.map((p) => ({ slug: p.slug }));
}

// The door word a job's title should carry for search. Null where the category spans several
// products ("Cổng, vách & phòng tắm", "Nhà xưởng & công trình lớn", "Khác").
const CATEGORY_WORD: Record<CongTrinhCategory, string | null> = {
  cua_cuon: "Cửa Cuốn",
  cua_keo: "Cửa Kéo",
  nhom_kinh: "Nhôm Kính",
  lan_can: "Lan Can Kính",
  cong_vach: null,
  nha_xuong: null,
  khac: null,
};

// Rendered titles stay within ~60 characters, counting the " | HTP Door" the layout adds.
const TITLE_ROOM = 60 - " | HTP Door".length;

/** "Cửa nhôm — Công Trình Nhôm Kính": the job's name plus its door word, when that fits. */
function jobTitle(p: CongTrinh): string {
  const word = CATEGORY_WORD[p.category];
  const has = (w: string) => p.title.toLowerCase().includes(w.toLowerCase());
  const candidates = [
    word && !has(word) ? `${p.title} — Công Trình ${word}` : null,
    `${p.title} — Công Trình`,
  ];
  return candidates.find((t): t is string => !!t && t.length <= TITLE_ROOM) ?? p.title;
}

// The export script fills a job with no write-up with one shared paragraph (it contains this
// sentence). As a search snippet that reads the same on 120 pages and runs past 250
// characters, so those jobs get a short line built from their own name, type, place and date.
const STOCK_TEXT = "Toàn bộ hình bên dưới được chụp thực tế";

/** Search snippet: a write-up's first paragraph, or a line built from the job's own facts. */
function jobDescription(p: CongTrinh): string {
  if (!p.description.includes(STOCK_TEXT)) return p.description.split("\n\n")[0];
  const what = p.category === "khac" ? "công trình" : p.categoryLabel.toLowerCase();
  // A few jobs carry a door note where the place should be ("cửa gỗ + cửa sổ nhôm"); that is
  // not a place, so leave it out rather than print "thi công tại cửa gỗ".
  // A job named after its address already says where it is, so the place isn't repeated.
  const place =
    p.location && !/^cửa/i.test(p.location.trim()) && !p.title.includes(p.location)
      ? ` tại ${p.location}`
      : "";
  const when = p.date ? `, xong ${p.date}` : "";
  const photos = `${p.images.length} ảnh chụp thực tế`;
  const call = `Báo giá: ${SITE.hotlines[0]}.`;
  const lead = `${p.title}: ${what} do Hưng Thành Phát thi công`;
  // Longest first; the place outlasts the date and the photo count when room runs out.
  const lines = [
    `${lead}${place}${when}. ${photos}, không phải ảnh mẫu. ${call}`,
    `${lead}${place}${when}. ${photos}. ${call}`,
    `${lead}${place}. ${photos}. ${call}`,
    `${lead}${place}. ${call}`,
    `${lead}. ${photos}. ${call}`,
    `${lead}. ${call}`,
  ];
  return lines.find((l) => l.length <= 160) ?? lines[lines.length - 1];
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getCongTrinh(params.slug);
  if (!p) return {};
  const intro = jobDescription(p);
  return {
    title: jobTitle(p),
    description: intro,
    alternates: { canonical: `${siteUrl}/cong-trinh/${p.slug}` },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      url: `${siteUrl}/cong-trinh/${p.slug}`,
      title: `${p.title} — Hưng Thành Phát Door`,
      description: intro,
      siteName: "Hưng Thành Phát Door",
      images: [{ url: `${siteUrl}${p.cover}`, alt: p.title }],
    },
  };
}

export default function CongTrinhDetail({ params }: { params: { slug: string } }) {
  const p = getCongTrinh(params.slug);
  if (!p) notFound();
  const related = relatedCongTrinh(p.slug);
  const primary = SITE.hotlines[0];
  const zaloQuoteUrl = `${ZALO_URL}?text=${encodeURIComponent(
    `Chào Hưng Thành Phát, tôi muốn hỏi giá làm bộ cửa giống công trình: ${p.title} (${siteUrl}/cong-trinh/${p.slug})`
  )}`;

  const info: [string, string][] = [
    ["Loại cửa / hạng mục", p.categoryLabel],
    ...(p.location ? ([["Địa điểm", p.location]] as [string, string][]) : []),
    ...(p.date ? ([["Thời gian", p.date]] as [string, string][]) : []),
    ["Số hình thực tế", `${p.images.length} ảnh`],
    ["Đơn vị thi công", "Hưng Thành Phát"],
  ];

  return (
    <>
      <Navbar />
      <main id="main">
        {/* breadcrumb (pt-20 clears the fixed navbar) */}
        <nav className="border-b border-brand/10 bg-white pt-20" aria-label="Breadcrumb">
          <ol className="container flex flex-wrap items-center gap-1.5 py-3 text-sm text-brand/70">
            <li>
              <Link href="/" className="hover:text-brand">
                Trang chủ
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li>
              <Link href="/cong-trinh" className="hover:text-brand">
                Công trình
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li>
              <Link href={`/cong-trinh?loai=${p.category}`} className="hover:text-brand">
                {p.categoryLabel}
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li className="line-clamp-1 text-brand/80">{p.title}</li>
          </ol>
        </nav>

        {/* cover hero */}
        <section className="relative flex min-h-[280px] items-end overflow-hidden bg-brand md:min-h-[360px]">
          <Image
            src={p.cover}
            alt={p.title}
            fill
            sizes="100vw"
            priority
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand/40 to-transparent" />
          <div className="container relative py-8 text-white md:py-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/85">
              {p.categoryLabel}
            </span>
            <h1 className="mt-3 max-w-3xl text-balance text-2xl font-semibold tracking-tight md:text-4xl">
              {p.title}
            </h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-white/85">
              {p.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" aria-hidden /> {p.location}
                </span>
              )}
              {p.date && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" aria-hidden /> {p.date}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Images className="h-4 w-4" aria-hidden /> {p.images.length} ảnh thực tế
              </span>
            </div>
          </div>
        </section>

        {/* body */}
        <section className="bg-white py-10 md:py-14">
          <div className="container grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
            <div className="min-w-0">
              <div className="space-y-3 text-base leading-relaxed text-brand/75">
                {p.description.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              {/* Quick actions for mobile & tablet before gallery */}
              <div className="mt-4 flex flex-wrap gap-2.5 lg:hidden">
                <a
                  href={zaloQuoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0068FF] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#0055d4] active:scale-95"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  Hỏi giá mẫu này qua Zalo
                </a>
                <a
                  href={`tel:${primary.replace(/\s/g, "")}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand/20 bg-brand/5 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand/10 active:scale-95"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  Gọi {primary}
                </a>
              </div>
              <h2 className="mb-4 mt-8 text-xs font-bold uppercase tracking-[0.12em] text-brand">
                Hình thực tế tại công trình
              </h2>
              <ProjectGallery images={p.images} title={p.title} />
            </div>

            <aside className="grid gap-5 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-brand/10 bg-white p-5 shadow-[0_10px_40px_-26px_rgba(10,37,64,0.4)]">
                <h2 className="mb-3 text-base font-semibold text-brand">Thông tin công trình</h2>
                <dl className="divide-y divide-brand/10">
                  {info.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                      <dt className="text-brand/70">{k}</dt>
                      <dd className="text-right font-semibold text-brand">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="rounded-2xl bg-brand p-5 text-white shadow-lg">
                <h2 className="text-base font-semibold">Cần công trình tương tự?</h2>
                <p className="mt-1 text-sm text-white/75">
                  Nhận tư vấn &amp; báo giá nhanh theo kích thước công trình của bạn.
                </p>
                <div className="mt-4 grid gap-2.5">
                  <Button asChild className="bg-[#0068FF] font-bold text-white hover:bg-[#0055d4]">
                    <a href={zaloQuoteUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" aria-hidden />
                      Nhắn Zalo hỏi giá mẫu này
                    </a>
                  </Button>
                  <Button asChild className="bg-white font-semibold text-brand hover:bg-white/90">
                    <a href={`tel:${primary.replace(/\s/g, "")}`}>
                      <Phone className="h-4 w-4" aria-hidden /> Gọi {primary}
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-white/30 bg-white/5 text-white hover:bg-white hover:text-brand"
                  >
                    <Link href="#nhan-bao-gia">
                      <FileText className="h-4 w-4" aria-hidden /> Nhận báo giá qua web
                    </Link>
                  </Button>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* related */}
        <section className="bg-brand-50/60 py-12 md:py-16">
          <div className="container">
            <Link
              href="/cong-trinh"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> Xem tất cả công trình
            </Link>
            <h2 className="mb-6 mt-2 text-xl font-semibold tracking-tight text-brand md:text-2xl">
              Công trình liên quan
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <CongTrinhCard key={r.slug} p={r} />
              ))}
            </div>
          </div>
        </section>

        <CtaBand
          id="nhan-bao-gia"
          source={`Công trình: ${p.title}`}
          title="Muốn một công trình như thế này?"
          subtitle="Ghi số Zalo để nhận báo giá và tư vấn kỹ thuật chính xác theo kích thước mặt tiền của bạn."
        />
      </main>
      <Footer />
    </>
  );
}
