import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
// Server-side only — reading the length here keeps the 95KB project library
// out of the Hero, About and Gallery client bundles. It is the site's only job
// count (lib/cong-trinh-count.ts): the jobs posted at /cong-trinh.
import { CONG_TRINH } from "@/lib/cong-trinh";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hungthanhphat.vn";

export const metadata: Metadata = {
  alternates: { canonical: siteUrl },
};

// Dynamically import below-fold sections to split JS bundle and speed up initial load
const About = dynamic(() => import("@/components/sections/About").then((m) => m.About));
const Products = dynamic(() => import("@/components/sections/Products").then((m) => m.Products));
const Process = dynamic(() => import("@/components/sections/Process").then((m) => m.Process));
const Testimonials = dynamic(() =>
  import("@/components/sections/Testimonials").then((m) => m.Testimonials)
);
const Gallery = dynamic(() => import("@/components/sections/Gallery").then((m) => m.Gallery));
const CtaBand = dynamic(() => import("@/components/sections/CtaBand").then((m) => m.CtaBand));
const ServiceAreas = dynamic(() =>
  import("@/components/sections/ServiceAreas").then((m) => m.ServiceAreas)
);
const QuoteAndContact = dynamic(() =>
  import("@/components/sections/QuoteAndContact").then((m) => m.QuoteAndContact)
);
const Footer = dynamic(() => import("@/components/sections/Footer").then((m) => m.Footer));
// The ad pages' shop section with the storefront sign (Hughie, 14/11/2026).
const ShopStory = dynamic(() => import("@/components/lp/ShopStory").then((m) => m.ShopStory));

export default function HomePage() {
  return (
    <>
      <div id="page-root">
      <Navbar overBrandBand />
      <main id="main">
        <Hero projectCount={CONG_TRINH.length} />
        <About projectCount={CONG_TRINH.length} />
        <Products />
        <CtaBand source="Sau mục sản phẩm" />
        <Process />
        <Gallery projectCount={CONG_TRINH.length} />
        <Testimonials />
        <ShopStory story={false} />
        <CtaBand
          title="Xem xong rồi — giờ cần con số cụ thể?"
          subtitle="Để lại số điện thoại — thợ khảo sát gọi lại và báo giá chính xác theo công trình của bạn."
          source="Trước mục báo giá"
        />
        <ServiceAreas />
        <QuoteAndContact />
      </main>
      <Footer />
      </div>
    </>
  );
}
