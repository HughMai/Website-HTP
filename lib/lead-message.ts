/**
 * What a lead looks like to the people who read it: the Telegram message and the flags
 * that warn them before they call (app/api/contact/route.ts). No imports, so
 * e2e/lead-pipeline.spec.ts tests it directly.
 */

// Flags. A flagged lead is still delivered: a flag only tells the family to check first.

/**
 * Turnstile was on but this lead brought no valid token: a blocked script, a slow phone,
 * or the bottom bar's form, which never draws the check (audit 18/12/2026). It used to be
 * refused with a 403, and a real customer who failed the check was a lost lead.
 */
export const UNVERIFIED_FLAG = "⚠️ Chưa xác minh chống spam — nhắn Zalo xác minh trước khi gọi";

/**
 * A 4th lead or more from one IP address within the hour. These used to be dropped
 * without a word, but a shop's wifi or a phone network's shared address can carry several
 * real customers (audit 18/12/2026).
 */
export const IP_LIMIT_FLAG = "👥 Nhiều lead cùng IP trong 1 giờ — xem kỹ trước khi gọi";

/**
 * The message is sent with parse_mode "HTML", so Telegram reads every <, > and & as
 * markup. Unescaped, a visitor who types "cửa 3m<4m" or "Nhôm & kính" gets a 400 from
 * Telegram, and the lead reaches the family only if the CRM took it (audit 2.7).
 * These three are the only characters Telegram needs escaped outside a tag.
 */
export function escapeTelegramHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export type TelegramLead = {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  source?: string;
  ip: string;
  country?: string;
  flags: string[];
};

/**
 * The Telegram text for one lead. Everything that came from the request is escaped,
 * the headers too (outside Vercel anyone can set x-forwarded-for); only the tags written
 * here stay markup. `sentAt` is the time line, already formatted for Vietnam.
 */
export function telegramLeadText(lead: TelegramLead, sentAt: string): string {
  const e = escapeTelegramHtml;
  return (
    `🔔 <b>YÊU CẦU BÁO GIÁ MỚI</b>\n\n` +
    (lead.flags.length ? lead.flags.map((f) => `<b>${e(f)}</b>`).join("\n") + "\n\n" : "") +
    `👤 <b>Khách hàng:</b> ${e(lead.name)}\n` +
    `📞 <b>Điện thoại:</b> <code>${e(lead.phone)}</code>\n` +
    (lead.email   ? `📧 <b>Email:</b> ${e(lead.email)}\n`     : "") +
    (lead.message ? `💬 <b>Nhu cầu:</b> ${e(lead.message)}\n` : "") +
    (lead.source  ? `📍 <b>Từ trang:</b> ${e(lead.source)}\n` : "") +
    `\n🕐 ${e(sentAt)}` +
    `\n<code>IP ${e(lead.ip)}${lead.country ? ` · ${e(lead.country)}` : ""}</code>`
  );
}
