import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/sections/Footer";
import { Navbar } from "@/components/sections/Navbar";

const caption = "Một buổi sáng bận rộn: lịch lắp 3 bộ cửa kéo và 1 bộ cửa cuốn khe thoáng.";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hungthanhphat.vn";

export const metadata: Metadata = {
  title: "Một buổi sáng bận rộn",
  description: caption,
  alternates: { canonical: `${siteUrl}/cong-trinh/mot-buoi-sang-ban-ron` },
};

export default function MotBuoiSangBanRonPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="container max-w-3xl py-24 md:py-32">
        <Link href="/cong-trinh" className="text-sm font-semibold text-brand hover:underline">
          Công trình tiêu biểu
        </Link>
        <h1 className="mt-4 text-balance text-2xl font-semibold tracking-tight md:text-3xl">
          {caption}
        </h1>
        <video
          controls
          playsInline
          preload="metadata"
          width={1080}
          height={1920}
          aria-label="Video một buổi sáng lắp cửa"
          className="mt-6 aspect-[9/16] w-full max-w-sm rounded-2xl bg-black"
        >
          <source src="/cong-trinh/mot-buoi-sang-ban-ron/cua-hom-nay-v11-dot.mp4" type="video/mp4" />
        </video>
      </main>
      <Footer />
    </>
  );
}
