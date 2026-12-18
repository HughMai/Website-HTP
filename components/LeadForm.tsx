"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";

import { AfterHoursNote } from "@/components/AfterHoursNote";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LeadError,
  LeadHoneypot,
  LeadTurnstile,
  useLeadSubmit,
} from "@/hooks/useLeadSubmit";
import { SITE, ZALO_URL } from "@/lib/site-data";
import { cn } from "@/lib/utils";

const VN_PHONE_RE = /^0(3|5|7|8|9)\d{8}$/;

/** "0901 234 567", "0901.234.567", "+84 901 234 567" → "0901234567". */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("84") && digits.length === 11 ? `0${digits.slice(2)}` : digits;
}

// One field. Every extra field costs conversions, and the Zalo number is the
// whole job: the CRM's Zalo bot sends the catalog to it straight away, and the
// customer's name comes from their Zalo profile. Also used by ZaloStickyBar.
export const leadSchema = z.object({
  phone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(VN_PHONE_RE, "Nhập đúng số Zalo 10 chữ số (ví dụ: 0901 234 567).")),
});

export type LeadInput = z.input<typeof leadSchema>;
export type LeadValues = z.output<typeof leadSchema>;

/**
 * The one-field Zalo form: the visitor leaves a Zalo number, the CRM's Zalo bot sends
 * the catalog to it (product/htp-crm app.py _deliver_catalog), and the family is pinged
 * to call. What the form promises (title, button, after-hours line) comes from
 * lib/lp-data.ts: LP_FORM or PRICE_FORM. Transport, error copy and Turnstile live in
 * `useLeadSubmit`, shared with Contact and QuoteAndContact.
 */
export function LeadForm({
  source,
  tone = "dark",
  className,
  submitLabel = "Nhận báo giá",
  belowButton,
  afterHoursNote,
  message = "Nhận catalog & báo giá qua Zalo",
}: {
  source: string;
  tone?: "dark" | "light";
  className?: string;
  submitLabel?: string;
  /** The CRM's "need": what the customer asked for. The nhôm kính gallery names the photo. */
  message?: string;
  /** Directly under the button, before the consent line: the guarantee ticks on the ad
   *  pages, so the risk reversal sits next to the ask and the small print comes last. */
  belowButton?: React.ReactNode;
  /** LpForm.afterHours: under the button while the phones are closed, and in the
   *  thank-you that replaces the form, so an evening visitor knows when the price comes. */
  afterHoursNote?: string;
}) {
  const { status, errorMessage, isSubmitting, submit, dismissError, honeypotRef, turnstile } =
    useLeadSubmit(source);
  const [sentTo, setSentTo] = React.useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadInput, unknown, LeadValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: { phone: "" },
    mode: "onTouched",
  });

  const dark = tone === "dark";

  // Success REPLACES the form. A blank form after a successful submit reads as
  // "nothing happened" and invites the same customer to send twice.
  if (status === "success") {
    return (
      <ZaloCatalogSent phone={sentTo} tone={tone} afterHoursNote={afterHoursNote} className={className} />
    );
  }

  const onSubmit = (values: LeadValues) => {
    setSentTo(values.phone);
    return submit({ phone: values.phone, message, catalog: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={cn("relative w-full", className)} noValidate>
      <LeadHoneypot honeypotRef={honeypotRef} />

      {status === "error" && errorMessage && (
        <LeadError message={errorMessage} onRetry={dismissError} tone={tone} className="mb-3" />
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MessageCircle
            className={cn(
              "pointer-events-none absolute left-3.5 top-3.5 h-5 w-5",
              dark ? "text-sky-300" : "text-[#0068FF]"
            )}
            aria-hidden
          />
          <Input
            {...register("phone")}
            type="tel"
            inputMode="tel"
            enterKeyHint="send"
            autoComplete="tel"
            placeholder="Số Zalo của anh/chị"
            aria-label="Số Zalo"
            aria-invalid={!!errors.phone}
            className={cn(
              "h-12 pl-11 text-base",
              dark &&
                "border-white/25 bg-white/10 text-white placeholder:text-white/55 focus-visible:ring-amber-400"
            )}
          />
          {errors.phone && (
            <p className={cn("mt-1 text-xs", dark ? "text-amber-300" : "text-red-600")}>
              {errors.phone.message}
            </p>
          )}
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 shrink-0 bg-amber-400 px-6 text-sm font-bold text-brand hover:bg-amber-300"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Send className="h-4 w-4" aria-hidden />
          )}
          {submitLabel}
        </Button>
      </div>
      {afterHoursNote && (
        <AfterHoursNote
          text={afterHoursNote}
          className={cn("mt-2", dark ? "text-amber-200" : "text-amber-800")}
        />
      )}
      {belowButton}
      {/* Consent and the privacy policy, back in one short line (Hughie, 14/11/2026; the
          longer sentence was removed on 12/11). A phone number is personal data, so the form
          says what it is for. New tab, so an ad page stays open. 14px like all running copy on a
          phone (e2e/mobile.spec.ts). */}
      <p className={cn("mt-2 text-sm leading-snug", dark ? "text-white/60" : "text-slate-500")}>
        Gửi số là đồng ý nhận báo giá qua Zalo ·{" "}
        <a
          href="/chinh-sach-bao-mat"
          target="_blank"
          rel="noopener"
          className={cn("underline underline-offset-2", dark ? "hover:text-white" : "hover:text-brand")}
        >
          Chính sách bảo mật
        </a>
      </p>
      <LeadTurnstile turnstile={turnstile} className="mt-2" />
    </form>
  );
}

/**
 * What happens next. The bot finds the customer's Zalo by phone number, and about
 * half of the numbers can't be found (the account is hidden from phone search;
 * 3 of the first 6 ad leads, 11/2026). So the main action is the customer opening
 * the chat themselves, which always works. The CRM still retries once ~90s later
 * and tells the family to call when the bot fails.
 */
function ZaloCatalogSent({
  phone,
  tone,
  afterHoursNote,
  className,
}: {
  phone: string;
  tone: "dark" | "light";
  afterHoursNote?: string;
  className?: string;
}) {
  const dark = tone === "dark";
  const hotline = SITE.hotlines[0];
  const shown = phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");

  return (
    <div
      role="status"
      className={cn(
        "rounded-xl border p-4",
        dark ? "border-amber-400/40 bg-amber-400/10 text-white" : "border-green-600/30 bg-green-50 text-slate-900",
        className
      )}
    >
      <p className="flex items-start gap-2 font-semibold">
        <CheckCircle2
          className={cn("mt-0.5 h-5 w-5 shrink-0", dark ? "text-amber-300" : "text-green-600")}
          aria-hidden
        />
        <span>
          Đã nhận số <span className="whitespace-nowrap">{shown}</span>. Catalog và bảng giá đến Zalo trong
          1–2 phút.
        </span>
      </p>
      <a
        href={ZALO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0068FF] px-5 py-2 text-base font-bold text-white transition-colors hover:bg-[#0057D6]"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
        Nhắn Zalo cho bên em
      </a>
      <p className={cn("mt-2 text-center text-sm", dark ? "text-white/80" : "text-slate-700")}>
        Gửi kèm ảnh mặt tiền và kích thước cửa: trong giờ làm việc có giá trong 30 phút.
      </p>
      {afterHoursNote && (
        <AfterHoursNote
          text={afterHoursNote}
          className={cn("mt-1 text-center", dark ? "text-amber-200" : "text-amber-800")}
        />
      )}
      <p className={cn("mt-3 text-sm", dark ? "text-white/80" : "text-slate-600")}>
        Sau 2 phút chưa thấy tin nhắn? Có thể Zalo của anh/chị đang tắt tìm kiếm qua số điện thoại. Bấm
        nút trên để nhắn trước, hoặc gọi{" "}
        <a href={`tel:${hotline.replace(/\s/g, "")}`} className="font-semibold underline">
          {hotline}
        </a>
        .
      </p>
    </div>
  );
}
