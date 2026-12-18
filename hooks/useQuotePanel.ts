import * as React from "react";

/**
 * "Nhận giá" in the phone's bottom bar. The site-wide call bar (StickyCallBar, in the
 * layout) holds the button; the Zalo field it opens (ZaloStickyBar) comes with the page's
 * ZaloQuoteCard. The two sit in different trees, so they share this small store.
 *
 *   ready  the page has a Zalo field and no lead has gone through on it yet, so the
 *          call bar shows "Nhận giá" next to Gọi, Zalo and Bản đồ
 *   open   the visitor tapped it: the field is up, just above the call bar
 */
export type QuotePanel = { ready: boolean; open: boolean };

const CLOSED: QuotePanel = { ready: false, open: false };
let current: QuotePanel = CLOSED;
const listeners = new Set<() => void>();

export function setQuotePanel(next: Partial<QuotePanel>): void {
  const merged = { ...current, ...next };
  if (merged.ready === current.ready && merged.open === current.open) return;
  current = merged;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const read = () => current;
const readOnServer = () => CLOSED;

export function useQuotePanel(): QuotePanel {
  return React.useSyncExternalStore(subscribe, read, readOnServer);
}

/** Ties the button to the field it opens (aria-controls), and focus back to the button. */
export const QUOTE_PANEL_ID = "zalo-bao-gia";
export const QUOTE_OPENER_ID = "mo-zalo-bao-gia";

/**
 * Where the site-wide call bar shows. The Google Ads pages (/lp/*) render their own bars,
 * so there the Zalo field keeps showing itself once the hero card has scrolled away.
 */
export function hasCallBar(pathname: string | null): boolean {
  return !pathname?.startsWith("/lp/");
}
