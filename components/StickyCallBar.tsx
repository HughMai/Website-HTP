"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useAfterHours } from "@/hooks/useAfterHours";
import {
  QUOTE_OPENER_ID,
  QUOTE_PANEL_ID,
  hasCallBar,
  setQuotePanel,
  useQuotePanel,
} from "@/hooks/useQuotePanel";
import { SITE, ZALO_URL } from "@/lib/site-data";
import { cn } from "@/lib/utils";

/**
 * Mobile-only bottom action bar. Mobile is the majority of this site's traffic
 * and a missed call is a lost job, so the three ways to reach the shop stay
 * one tap away at every scroll depth. Hidden at `md:` where the floating rail
 * (FloatingContact) already does this job.
 *
 * On a page with the Zalo card (ZaloQuoteCard), a fourth button, "Nhận giá", opens
 * the card's field just above this bar (ZaloStickyBar), until a lead is in. The bar
 * itself never steps aside (audit 18/12/2026).
 *
 * While the phones are closed (SITE.phoneCloses to SITE.phoneOpens, Cần Thơ time) the
 * call button says when someone answers instead of "Gọi ngay", and Zalo, which takes a
 * message at any hour, becomes the filled button. The clock is read in the browser after
 * hydration; until then the call label names no time.
 */
export function StickyCallBar() {
  const primaryHotline = SITE.hotlines[0];
  // Google Ads landing pages (/lp/*) render their own bar (components/lp/LpStickyBar),
  // which repeats that page's one ask and has no map button sending a paid visitor away.
  const shown = hasCallBar(usePathname());
  const { ready, open } = useQuotePanel();
  const afterHours = useAfterHours();
  const barRef = React.useRef<HTMLDivElement>(null);

  // The bar's real height, for the room kept under the page (the spacer below) and for
  // the Zalo field that opens above it. 0 at md: and up, where the bar is not shown.
  React.useEffect(() => {
    const el = barRef.current;
    const root = document.documentElement;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() =>
      root.style.setProperty("--call-bar-h", `${Math.ceil(el.offsetHeight)}px`)
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--call-bar-h");
    };
  }, [shown]);

  if (!shown) return null;

  const cell = "flex flex-col items-center gap-0.5 py-2.5 text-brand active:bg-brand-50";
  return (
    <>
      {/* Spacer so the bar, and the Zalo field while it is open, never cover the end of
          the page content. Measured; 4rem until then. */}
      <div
        className="md:hidden"
        style={{ height: "calc(var(--call-bar-h, 4rem) + var(--quote-panel-h, 0px))" }}
        aria-hidden
      />

      {/* data-track: LeadClickTracker reports the call/Zalo taps below. */}
      <div
        ref={barRef}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-brand/10 bg-white/95 backdrop-blur md:hidden"
        data-track="sticky_bar"
      >
        <div className={cn("grid divide-x divide-brand/10", ready ? "grid-cols-4" : "grid-cols-3")}>
          <a
            href={`tel:${primaryHotline.replace(/\s/g, "")}`}
            className={cell}
            aria-label={
              afterHours
                ? `Gọi hotline ${primaryHotline}, nghe máy từ ${SITE.phoneOpens}`
                : `Gọi hotline ${primaryHotline}`
            }
          >
            <Phone className="h-5 w-5 text-red-500" aria-hidden />
            <span className="text-xs font-bold">
              {afterHours === null ? "Gọi điện" : afterHours ? `Gọi từ ${SITE.phoneOpens}` : "Gọi ngay"}
            </span>
          </a>
          <a
            href={ZALO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(cell, afterHours && "bg-[#0068FF] text-white active:bg-[#0057D6]")}
            aria-label="Nhắn tin qua Zalo"
          >
            <MessageCircle className={cn("h-5 w-5", afterHours ? "text-white" : "text-[#0068FF]")} aria-hidden />
            <span className="text-xs font-bold">Chat Zalo</span>
          </a>
          {/* Google Maps listing, not a directions deep link — it opens the
              shop's place page, where the customer can tap Chỉ đường, see the
              photos, or check the reviews. Same destination and colour as the
              desktop rail's map button. */}
          <a
            href={SITE.mapDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cell}
            aria-label="Xem showroom trên Google Maps"
          >
            <MapPin className="h-5 w-5 text-emerald-500" aria-hidden />
            <span className="text-xs font-bold">Bản đồ</span>
          </a>
          {ready && (
            <button
              type="button"
              id={QUOTE_OPENER_ID}
              // Synchronous, so the field gets focus inside this tap and the keyboard comes up.
              onClick={() => flushSync(() => setQuotePanel({ open: !open }))}
              aria-expanded={open}
              aria-controls={QUOTE_PANEL_ID}
              className={cell}
            >
              <Send className="h-5 w-5 text-amber-500" aria-hidden />
              <span className="text-xs font-bold">Nhận giá</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
