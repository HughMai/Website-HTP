import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdLanding } from "@/components/lp/AdLanding";
import { AD_LANDING_PAGES, getAdLanding } from "@/lib/lp-data";
import { SITE } from "@/lib/site-data";

// Google Ads landing pages: one per ad group, plus one per sitelink. Content: lib/lp-data.ts.
// Only the slugs listed there exist; anything else under /lp is a 404.
export const dynamicParams = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hungthanhphat.vn";

export function generateStaticParams() {
  return AD_LANDING_PAGES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = getAdLanding(params.slug);
  if (!page) return {};
  const title = `${page.keyword} — ${page.promise}`;
  return {
    title,
    description: page.description,
    // Paid traffic only. The SEO pages own organic search for these keywords, so these
    // stay out of the index (and out of sitemap.ts) rather than competing with them.
    robots: { index: false, follow: false },
    // A link to an ad page shared on Zalo or Facebook shows this page's own words, not the
    // site-wide preview from app/layout.tsx (report R2). Next merges metadata shallowly, so
    // `openGraph` and `twitter` are given whole here, or the layout's would show.
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${siteUrl}/lp/${page.slug}`,
      title,
      description: page.description,
      siteName: SITE.brand,
      images: [{ url: `${siteUrl}/opengraph-image`, width: 1200, height: 630, alt: SITE.brand }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
      images: [`${siteUrl}/opengraph-image`],
    },
  };
}

export default function AdLandingRoute({ params }: { params: { slug: string } }) {
  const page = getAdLanding(params.slug);
  if (!page) notFound();
  return <AdLanding page={page} />;
}
