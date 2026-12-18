"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, MessageCircle, Phone, Send, X } from "lucide-react";

import { AfterHoursNote } from "@/components/AfterHoursNote";
import { leadSchema, type LeadInput, type LeadValues } from "@/components/LeadForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LEAD_SENT_EVENT, LeadHoneypot, useLeadSubmit } from "@/hooks/useLeadSubmit";
import {
  QUOTE_OPENER_ID,
  QUOTE_PANEL_ID,
  hasCallBar,
  setQuotePanel,
  useQuotePanel,
} from "@/hooks/useQuotePanel";
import { SITE, ZALO_URL } from "@/lib/site-data";
import { cn } from "@/lib/utils";

// Focus has to move inside the tap that opens the field, or iOS keeps the keyboard down.
const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * The hero card's Zalo-number field, again at the bottom of the screen once the card has
 * scrolled away (Hughie, 12/11/2026): same field, same checks, same CRM path as the card
 * (useLeadSubmit → /api/contact → the Zalo bot sends the catalog). Rendered by
 * ZaloQuoteCard, so every page with the card gets it.
 *
 * On a phone, on the site's own pages, it opens only when the visitor taps "Nhận giá" in
 * the call bar (StickyCallBar), and sits just above that bar, which stays: Gọi, Zalo and
 * Bản đồ are one tap away at every scroll depth (audit 18/12/2026). It closes with its X,
 * before or after sending. It used to replace the call bar, and the Zalo and map buttons
 * went with it.
 *
 * On a wider screen, and on the Google Ads pages (/lp/*), which have no call bar, it shows
 * itself when it is the one ask on screen: the hero card is above the viewport, no other
 * form is visible, and no lead has gone through on this page yet. On a wider screen it
 * floats as a card with the same title and X; the ad pages keep their compact bar, with
 * its own call button, as it was.
 *
 * While typing it rides above the phone keyboard (visualViewport). It never draws the
 * Turnstile check: its leads arrive flagged as unverified (lib/lead-message.ts).
 */
export function ZaloStickyBar({
  source,
  watch,
  title,
  note,
  afterHoursNote,
}: {
  source: string;
  watch: string;
  /** The card's title and note, repeated at the top of the field. */
  title?: string;
  note?: string;
  /** The card's after-hours line, under the field while the phones are closed. */
  afterHoursNote?: string;
}) {
  const hotline = SITE.hotlines[0];
  const tel = `tel:${hotline.replace(/\s/g, "")}`;
  const { status, errorMessage, isSubmitting, submit, dismissError, honeypotRef } =
    useLeadSubmit(source);

  const pathname = usePathname();
  const adPage = !hasCallBar(pathname);
  const { open } = useQuotePanel();

  const barRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const mine = React.useRef(false);
  const [heroPassed, setHeroPassed] = React.useState(false);
  const [formsOnScreen, setFormsOnScreen] = React.useState(0);
  const [sentElsewhere, setSentElsewhere] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [lift, setLift] = React.useState(0);
  const [sentTo, setSentTo] = React.useState("");
  // md: and up, where the call bar is hidden and this floats as a card. Unknown until mounted.
  const [wide, setWide] = React.useState<boolean | null>(null);
  // Rendered into <body> after mount: the card sits inside heroes with centred text, and
  // a transformed ancestor would trap a position:fixed bar. Hidden at first paint anyway.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadInput, unknown, LeadValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: { phone: "" },
    mode: "onSubmit",
  });
  const phone = register("phone");

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // The hero card: the bar waits until it has scrolled up and out of view.
  React.useEffect(() => {
    const card = document.querySelector(watch);
    if (!card || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) =>
      setHeroPassed(!e.isIntersecting && e.boundingClientRect.bottom <= 0)
    );
    io.observe(card);
    return () => io.disconnect();
  }, [watch]);

  // Any other form on screen (the closing form, a CTA band): step aside for it.
  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setFormsOnScreen(visible.size);
    });
    document.querySelectorAll("form").forEach((f) => {
      if (!barRef.current?.contains(f)) io.observe(f);
    });
    return () => io.disconnect();
  }, []);

  // A lead sent from another form on this page: stop asking.
  React.useEffect(() => {
    const onSent = () => {
      if (!mine.current) setSentElsewhere(true);
    };
    window.addEventListener(LEAD_SENT_EVENT, onSent);
    return () => window.removeEventListener(LEAD_SENT_EVENT, onSent);
  }, []);

  // Keep the bar above the on-screen keyboard while its field has focus.
  React.useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setLift(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  const done = status === "success";
  // A phone on the site's own pages: the call bar's "Nhận giá" opens the field.
  const tap = !adPage && wide === false;
  const show = tap
    ? open
    : !dismissed &&
      (done || status === "error" || focused || (heroPassed && formsOnScreen === 0 && !sentElsewhere));

  // Offer "Nhận giá" in the call bar until a lead is in, from here or from any other form.
  const ready = tap && !done && !sentElsewhere;
  React.useEffect(() => {
    setQuotePanel({ ready });
  }, [ready]);
  React.useEffect(() => () => setQuotePanel({ ready: false, open: false }), []);

  // Opened by a tap: straight into the field, so the keyboard comes up.
  useIsoLayoutEffect(() => {
    if (tap && open && !done) inputRef.current?.focus({ preventScroll: true });
  }, [tap, open, done]);

  // Its height, added to the room the call bar keeps under the page (StickyCallBar's
  // spacer), so while it is open it never covers the end of the footer either.
  React.useEffect(() => {
    const el = barRef.current;
    const root = document.documentElement;
    if (!tap || !show || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() =>
      root.style.setProperty("--quote-panel-h", `${Math.ceil(el.offsetHeight)}px`)
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--quote-panel-h");
    };
  }, [tap, show]);

  const close = () => {
    const hadFocus = !!barRef.current?.contains(document.activeElement);
    if (tap) setQuotePanel({ open: false });
    else setDismissed(true);
    // Back to the button that opened it, if it is still there.
    if (hadFocus) document.getElementById(QUOTE_OPENER_ID)?.focus({ preventScroll: true });
  };

  const onSubmit = (values: LeadValues) => {
    mine.current = true;
    setSentTo(values.phone);
    return submit({ phone: values.phone, message: "Nhận catalog & báo giá qua Zalo", catalog: true });
  };

  const tab = show ? undefined : -1;
  const problem = errors.phone?.message ?? (status === "error" ? errorMessage : null);

  const closeButton = (
    <button
      type="button"
      onClick={close}
      tabIndex={tab}
      className="-m-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
      aria-label="Đóng"
    >
      <X className="h-5 w-5" aria-hidden />
    </button>
  );

  const field = (
    <Input
      {...phone}
      ref={(el) => {
        phone.ref(el);
        inputRef.current = el;
      }}
      onChange={(e) => {
        if (status === "error") dismissError();
        return phone.onChange(e);
      }}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        setFocused(false);
        return phone.onBlur(e);
      }}
      tabIndex={tab}
      type="tel"
      inputMode="tel"
      enterKeyHint="send"
      autoComplete="tel"
      placeholder="Số Zalo anh/chị"
      aria-label="Số Zalo để nhận báo giá"
      aria-invalid={!!problem}
      className="h-12 min-w-0 flex-1 px-3 text-base"
    />
  );

  const sendButton = (
    <Button
      type="submit"
      tabIndex={tab}
      disabled={isSubmitting}
      className="h-12 shrink-0 gap-1.5 bg-amber-400 px-4 text-base font-bold text-brand hover:bg-amber-300"
    >
      {isSubmitting ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        <Send className="h-4 w-4" aria-hidden />
      )}
      Nhận giá
    </Button>
  );

  const problemLine = problem && (
    <p role="alert" className="mb-1.5 px-1 text-sm leading-snug text-red-600">
      {problem}
    </p>
  );

  if (!mounted) return null;
  return createPortal(
    <div
      ref={barRef}
      id={QUOTE_PANEL_ID}
      className={cn(
        "fixed z-40 text-left text-brand",
        tap
          ? // Just above the call bar, which keeps its three buttons. Fades rather than
            // slides, so it never passes over that bar; visibility waits for the fade out.
            cn(
              "inset-x-0 border-t border-brand/10 bg-white p-3 shadow-[0_-4px_20px_rgba(10,37,64,0.08)] duration-200",
              show
                ? "visible translate-y-0 opacity-100 transition-[opacity,transform]"
                : "invisible translate-y-3 opacity-0 transition-[opacity,transform,visibility]"
            )
          : cn(
              "inset-x-0 bottom-0 border-t border-brand/10 bg-white/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(10,37,64,0.08)] backdrop-blur transition-transform duration-300",
              "md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[30rem] md:-translate-x-1/2 md:rounded-2xl md:border md:p-3 md:shadow-xl",
              show ? "translate-y-0" : "translate-y-[calc(100%+2rem)]"
            )
      )}
      style={
        tap
          ? { bottom: focused && lift ? lift : "var(--call-bar-h, 4rem)" }
          : focused && lift
            ? { bottom: lift }
            : undefined
      }
      aria-hidden={!show}
      role={adPage ? undefined : "region"}
      aria-label={adPage ? undefined : title}
      onKeyDown={(e) => {
        if (e.key === "Escape" && show && !adPage) close();
      }}
      data-track="sticky_zalo"
    >
      {done ? (
        <div role="status" className="flex items-start gap-2 text-sm">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden />
          <div className="flex-1">
            <p className="leading-snug text-slate-700">
              <span className="font-semibold text-brand">
                Đã nhận số{" "}
                <span className="whitespace-nowrap">{sentTo.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")}</span>.
              </span>{" "}
              Catalog đến Zalo trong 1–2 phút. Chưa thấy thì nhắn trước cho bên em, hoặc gọi{" "}
              <a href={tel} className="font-semibold underline">
                {hotline}
              </a>
              .
            </p>
            {afterHoursNote && <AfterHoursNote text={afterHoursNote} className="mt-1 text-amber-800" />}
            {/* The bot can't find about half of the numbers on Zalo; the customer opening the chat always works. */}
            <a
              href={ZALO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0068FF] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0057D6]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden />
              Nhắn Zalo cho bên em
            </a>
          </div>
          {closeButton}
        </div>
      ) : adPage ? (
        // The ad pages' compact bar, unchanged: call, field, button.
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative">
          <LeadHoneypot honeypotRef={honeypotRef} />
          {problemLine}
          <div className="flex items-center gap-2">
            <a
              href={tel}
              tabIndex={tab}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand/20 text-brand active:bg-brand-50"
              aria-label={`Gọi ${hotline}`}
            >
              <Phone className="h-5 w-5" aria-hidden />
            </a>
            {field}
            {sendButton}
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative">
          <LeadHoneypot honeypotRef={honeypotRef} />
          <div className="mb-2 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              {title && (
                <p className="text-sm font-semibold leading-snug">
                  {title}
                </p>
              )}
              {note && <p className="text-sm leading-snug text-slate-600">{note}</p>}
            </div>
            {closeButton}
          </div>
          {problemLine}
          <div className="flex items-center gap-2">
            {field}
            {sendButton}
          </div>
          {afterHoursNote && <AfterHoursNote text={afterHoursNote} className="mt-2 text-amber-800" />}
          {/* The one-line privacy notice that sits under every Zalo form (Hughie, 14/11/2026). */}
          <p className="mt-2 text-sm leading-snug text-slate-500">
            Gửi số là đồng ý nhận báo giá qua Zalo ·{" "}
            <a
              href="/chinh-sach-bao-mat"
              target="_blank"
              rel="noopener"
              tabIndex={tab}
              className="underline underline-offset-2 hover:text-brand"
            >
              Chính sách bảo mật
            </a>
          </p>
        </form>
      )}
    </div>,
    document.body
  );
}
