import {
  APPLIED_FROM,
  CUA_KEO,
  MOTOR,
  NAN_DUC,
  NHOM_KINH,
  PHU_KIEN,
  SONG_NGANG,
  TAM_LIEN,
  TOLE_THEM,
  type Gia,
} from "@/lib/bang-gia-data";
import { KEO_NHOM_DAY, NAN_SPECS, NHOM_DAY_GOI_Y, PHU_KIEN_DUNG_CHO, formatGia } from "@/lib/bang-gia-specs";
import { CONG_TRINH, type CongTrinhCategory } from "@/lib/cong-trinh-data";
import type { LpPendingKey } from "@/lib/lp-pending";
import { CUSTOMER_REVIEWS, type Review } from "@/lib/reviews";
import { SITE, WARRANTY_TERMS } from "@/lib/site-data";

/*
 * Google Ads landing pages: one per ad group, served at /lp/<slug>, noindex (the SEO
 * pages own organic search). Plan and sources: Enki/htp/ads/conversion-plan-2026-11-11.md.
 *
 * Every entry follows four rules:
 *  - The H1 starts with the ad group's search term, so the search, the ad and the page
 *    say the same thing (also the "landing page relevance" part of Quality Score).
 *  - Every promise is one the live site already makes, or one Hughie signed off for these
 *    pages, dated in a comment (the offer pass of 14/11/2026: Enki/htp/ads/lp-offer-2026-11-14.md).
 *    Nothing else commits the family to something new (Enki/htp/copy-rubric.md). Warranty
 *    text follows the CLAUDE.md rule.
 *  - Prices are computed from bang-gia-data.ts, so a catalog update reaches these pages.
 *  - Reviews are real Google reviews. The family's own ("Mai Hugh") never runs on a page
 *    that paid traffic lands on.
 *
 * The ten sitelink pages (Enki/htp/ads/sitelink-landing-plan-2026-11-12.md) add one rule:
 * the H1 is the sitelink text the visitor tapped, and `lead` puts the section that
 * sitelink promised (prices or job photos) directly under the hero.
 *
 * The 13/11/2026 rebuild (Enki/htp/ads/lp-hormozi-rebuild-2026-11-13.md) maps Hormozi's
 * Value Equation onto every page: the H1's second half is the outcome with its time
 * (dream outcome, time delay), `sub` says what the visitor no longer has to do (effort),
 * `checks` sit under every ask (risk reversal), and the rating, job count and every real
 * review are stacked on the page instead of rationed (perceived likelihood).
 */

export type LpSlug =
  | "cua-cuon-can-tho"
  | "cua-keo-can-tho"
  | "cua-nhom-kinh-can-tho"
  | "sua-cua-cuon-can-tho"
  // Keyword pages (a keyword's own final URL inside an ad group)
  | "cua-cuon-mitadoor-can-tho"
  // Sitelink pages
  | "bang-gia-cua-cuon-can-tho"
  | "cua-cuon-nhom-khe-thoang-can-tho"
  | "cua-cuon-nha-xuong-can-tho"
  | "bang-gia-cua-keo-can-tho"
  | "cua-keo-thep-can-tho"
  | "lan-can-cau-thang-kinh-can-tho"
  | "bang-gia-nhom-kinh-can-tho"
  | "sua-cua-keo-can-tho"
  | "remote-binh-luu-dien-cua-cuon-can-tho"
  | "sua-motor-cua-cuon-can-tho";

export type LpPhoto = { src: string; alt: string; caption: string };

/** `note`: one short line under the title (what the promise depends on). */
export type LpForm = { title: string; submitLabel: string; note?: string };

/** One sentence from a real Google review, shown right under the ask. */
export type LpProof = { quote: string; name: string };

/**
 * One FAQ entry. `pending`: a fact Hughie hasn't confirmed (lib/lp-pending.ts), shown as a box
 * under the answer on the preview. An entry without `a` is a question still waiting for its whole
 * answer: it shows on the preview only, never on the production site.
 */
export type LpFaq = { q: string; a: string; pending?: LpPendingKey } | { q: string; a?: undefined; pending: LpPendingKey };

// The three optional blocks below are the 17/12/2026 draft of the landing-page report
// (report.md §6; Sett asked for the designs). They sit after the shop section, before 3 ĐÚNG.
// `options` and `rows` print one "từ" price per option, size or thickness: that is the report's
// Phương án B, a departure from Hughie's 13/11/2026 rule of one "từ" price per family and no price
// table on the ad pages. Sett and Hughie decide; leaving a page's field out restores the rule there.

/** "Chọn loại": named options, each with what it is for and its "từ" prices, then what the price includes. */
export type LpOptions = {
  title: string;
  lead: string;
  items: { name: string; use?: string; prices: string[]; pending?: LpPendingKey }[];
  note: string;
  pending?: LpPendingKey;
};

/**
 * Prices by size or thickness, three short columns. Every figure is written "từ …", and the rows
 * are list items, not a <table>, so they fit a 360px phone.
 */
export type LpPriceRows = {
  title: string;
  lead: string;
  columns: [string, string, string];
  rows: [string, string, string][];
  /** Under the rows: what the price includes, VAT, warranty. */
  notes: string[];
  /** Worked examples, set larger than the rows: the figure a visitor remembers. A total depends
   *  on what the rate includes, so production hides them while `pending` has entries. */
  examples?: string[];
  pending?: LpPendingKey[];
};

/**
 * The worry this door raises, answered with what the visitor can check or should know. Only
 * confirmed items print; each unconfirmed one is a `pending` box until Hughie answers.
 */
export type LpAssurance = {
  title: string;
  lead: string;
  items: { title: string; body: string }[];
  pending?: LpPendingKey[];
  /** The consequence, one line under the items. */
  closer?: string;
};

export type AdLandingPage = {
  slug: LpSlug;
  /** The ad group's search term. Opens the H1 and the <title>. */
  keyword: string;
  /** Second half of the H1, after the keyword: the outcome, with its time where the site states one. */
  promise: string;
  description: string;
  /** One or two spoken sentences under the H1: why its promise holds (the xưởng, a price that
   *  doesn't move, who comes to the house). Never a repeat of the H1, the price line or the ticks. */
  sub: string;
  priceTeaser: string;
  /** Risk reversals, shown as ticks directly under every ask. */
  checks: string[];
  zaloLabel: string;
  hero: LpPhoto;
  promises: { title: string; lead: string; items: { title: string; body: string }[] };
  /** Proof at the moment of commitment: the rating plus this quote sit under the form. */
  proof: LpProof;
  /** The proof wall's headline: what a customer actually said, not "khách nói gì". */
  wallQuote: LpProof;
  reviews: Review[];
  /** The job count beside the Google score, counted for the page's door type (jobsShown). */
  jobs: string;
  /** `title` labels the job photos (the proof wall's eyebrow). `pending`: a box under the photos. */
  photos: { title: string; items: LpPhoto[]; pending?: LpPendingKey };
  /** The Zalo-number form, top of the page and again at the end. Left off the repair
   *  page: a broken door is an emergency, and an emergency calls. */
  form?: LpForm;
  stepsTitle: string;
  /** Three steps: past four, the job starts to look like work. */
  steps: { title: string; body: string }[];
  /** States the answer the visitor most wants, rather than "Câu hỏi khách hay hỏi". */
  faqTitle: string;
  faq: LpFaq[];
  closing: string;
  /** The 17/12/2026 draft blocks (see above LpOptions), shown in this order after the shop section. */
  options?: LpOptions;
  rows?: LpPriceRows;
  assurance?: LpAssurance;
};

// ── helpers ──────────────────────────────────────────────────────────────────

const perM2 = (n: number) => `${formatGia(n)}đ/m²`;
const lowerFirst = (s: string) => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;

/** Lowest listed price. Throws at build time if a group lost all its prices. */
function lowest(xs: Gia[], what: string): number {
  const v = xs.filter((x): x is number => x !== null);
  if (!v.length) throw new Error(`lp-data: no listed price for ${what}`);
  return Math.min(...v);
}

/** A customer's review. The family's own (lib/reviews.ts FAMILY_REVIEWERS) is not in the list, so it can't be picked. */
function review(name: string): Review {
  const r = CUSTOMER_REVIEWS.find((x) => x.name === name);
  if (!r) throw new Error(`lp-data: no review by "${name}"`);
  return r;
}

/**
 * The start of a real review, cut after `upTo` and marked "…" (the whole review stays on Google
 * Maps, one tap away under the wall). Throws at build time if the review no longer says it.
 */
function reviewUpTo(name: string, upTo: string): Review {
  const r = review(name);
  const at = r.body.indexOf(upTo);
  if (at < 0) throw new Error(`lp-data: review by "${name}" does not contain "${upTo}"`);
  return { ...r, body: `${r.body.slice(0, at + upTo.length)}…` };
}

/** A sentence lifted from a real review. Throws at build time if the review no longer says it. */
function quote(name: string, sentence: string): LpProof {
  if (!review(name).body.toLowerCase().includes(sentence.toLowerCase())) {
    throw new Error(`lp-data: review by "${name}" does not contain "${sentence}"`);
  }
  return { quote: sentence, name };
}

/**
 * "72 công trình cửa cuốn đã đăng ảnh": the jobs of one door type in the công trình library
 * (/cong-trinh), counted at build time, so the number grows with every job posted. Falls back to
 * the library's total if the type has none.
 */
function jobsShown(name: string, category: CongTrinhCategory): string {
  const n = CONG_TRINH.filter((p) => p.category === category).length;
  return n > 0 ? `${n} công trình ${name} đã đăng ảnh` : `${CONG_TRINH.length} công trình đã đăng ảnh`;
}

/** "Long Hòa, Bình Thủy · 10/2025": a job's place and month, from its công trình record. Throws if either is missing. */
function jobWhere(slug: string): string {
  const p = CONG_TRINH.find((x) => x.slug === slug);
  const place = (p?.location ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const month = (p?.date ?? "").match(/^\d{1,2}\/(\d{1,2}\/\d{4})$/)?.[1];
  if (place.length < 2 || !month) throw new Error(`lp-data: no place or date for công trình "${slug}"`);
  return `${place.slice(-2).join(", ")} · ${month}`;
}

/** A photo from the công trình library. Throws at build time if the folder was renamed. */
function job(slug: string, caption: string, alt?: string): LpPhoto {
  const p = CONG_TRINH.find((x) => x.slug === slug);
  if (!p) throw new Error(`lp-data: no công trình "${slug}"`);
  return { src: p.cover, caption, alt: alt ?? caption };
}

/** A specific photo of a công trình, when its cover isn't the sharpest shot. */
function jobImage(slug: string, file: string, caption: string, alt?: string): LpPhoto {
  const p = CONG_TRINH.find((x) => x.slug === slug);
  const src = `/cong-trinh/${slug}/${file}`;
  if (!p?.images.includes(src)) throw new Error(`lp-data: no photo ${src}`);
  return { src, caption, alt: alt ?? caption };
}

function tamLien(key: "dai_loan" | "uc" | "inox") {
  const g = TAM_LIEN.find((x) => x.key === key);
  if (!g) throw new Error(`lp-data: no TAM_LIEN group "${key}"`);
  return g.rows.map((r) => r.gia);
}

/** Rows of a hand-mirrored table, by label. Throws at build time if a label is gone. */
function pick(table: string[][], ...labels: string[]): string[][] {
  return labels.map((label) => {
    const row = table.find((r) => r[0] === label);
    if (!row) throw new Error(`lp-data: no row "${label}"`);
    return row;
  });
}

/** "100.000 – 300.000 đ" → "100.000đ", the low end of a repair range. */
const rangeFrom = (row: string[]) => `${row[1].split(" – ")[0]}đ`;

function nhomKinh(group: string, prefix?: string): number {
  const g = NHOM_KINH.find((x) => x.group === group);
  if (!g) throw new Error(`lp-data: no NHOM_KINH group "${group}"`);
  const rows = prefix ? g.rows.filter((r) => r.mau.startsWith(prefix)) : g.rows;
  return lowest(rows.map((r) => r.gia), `${group} ${prefix ?? ""}`);
}

/** One row's price ("Nhôm Nhập", "Cửa đi 2.0ly"). Throws at build time if the row is gone or unpriced. */
function nkRow(group: string, mau: string): number {
  const gia = NHOM_KINH.find((x) => x.group === group)?.rows.find((r) => r.mau === mau)?.gia;
  if (gia == null) throw new Error(`lp-data: no price for NHOM_KINH "${group}" "${mau}"`);
  return gia;
}

/** "1.2, 1.4 và 2.0 ly": the bar thicknesses a group lists, with a price, for one kind of door. */
function thicknesses(group: string, prefix: string): string {
  const ly = (NHOM_KINH.find((x) => x.group === group)?.rows ?? [])
    .filter((r) => r.mau.startsWith(prefix) && r.gia !== null)
    .map((r) => r.mau.slice(prefix.length).trim().replace(/ly$/, ""));
  if (!ly.length) throw new Error(`lp-data: no "${prefix}" rows in NHOM_KINH "${group}"`);
  return ly.length === 1 ? `${ly[0]} ly` : `${ly.slice(0, -1).join(", ")} và ${ly[ly.length - 1]} ly`;
}

/** What a bar thickness suits, in the nhôm kính price page's words, first letter lowered. */
function nhomDay(day: string): string {
  const g = NHOM_DAY_GOI_Y.find((x) => x.day === day);
  if (!g) throw new Error(`lp-data: no NHOM_DAY_GOI_Y "${day}"`);
  return lowerFirst(g.goiY);
}

// ── shared copy ──────────────────────────────────────────────────────────────

// The three fears the customer research names (.agents/product-marketing.md): being
// overcharged, having materials swapped, the install running late. One guarantee per
// fear, each with a consequence ($100M Offers, Guarantees: "If you don't achieve X in Y
// time we will…"), named as one offer, and given its reason why: HTP owns the xưởng,
// so it controls its own price, materials and schedule.
// ĐÚNG HẸN (1%/day late, capped at 10%) was decided by Hughie on 11/11/2026 — the
// hợp đồng template must carry the same clause before these pages go live.
const THREE_DUNG = {
  title: "3 ĐÚNG — đúng giá, đúng vật tư, đúng hẹn",
  lead: "Ba nỗi lo khi làm cửa: bị đội giá, bị tráo vật tư, bị trễ hẹn. Cửa do chính xưởng bên em ở Bình Thủy làm, nên bên em dám cam kết cả ba: sai điều nào, bên em chịu.",
  items: [
    {
      title: "Đúng giá",
      body: "Thợ đo tận nơi, báo giá rõ từng mục trước khi làm. Giá đã chốt thì không phát sinh. Đặt cọc 30%, lắp xong nghiệm thu mới thanh toán phần còn lại.",
    },
    {
      // 17/12/2026: "Mỗi bộ cửa có CO/CQ chứng nhận xuất xứ" left until Hughie confirms a paper
      // comes with every door, cửa kéo sắt and nhôm Việt included (report R5; LP_PENDING.coCq).
      title: "Đúng vật tư",
      body: "Vật tư nào ghi trên báo giá thì lắp đúng vật tư đó. Sai vật tư đã cam kết, Hưng Thành Phát bồi thường 100% giá trị hợp đồng.",
    },
    {
      title: "Đúng hẹn",
      body: "Ngày lắp ghi trong hợp đồng. Trễ hẹn, Hưng Thành Phát giảm 1% giá trị hợp đồng cho mỗi ngày trễ, tối đa 10% (trừ ngày mưa bão, thiên tai).",
    },
  ],
};

const FAQ_LATE = {
  q: "Lỡ lắp trễ ngày đã hẹn thì sao?",
  a: "Ngày lắp được ghi trong hợp đồng. Nếu bên em lắp trễ so với ngày đó, Hưng Thành Phát giảm 1% giá trị hợp đồng cho mỗi ngày trễ, tối đa 10%. Không tính những ngày mưa bão, thiên tai.",
};

// Every form on the site is now the one-field Zalo form (components/LeadForm.tsx):
// the CRM's Zalo bot sends the catalog the moment the number arrives. Title and button
// only (Hughie, 12/11/2026): the card is the first thing under the headline, and the
// headline already says what happens. Also used by components/ZaloQuoteCard.tsx.
export const INSTALL_FORM: LpForm = {
  title: "Ghi số Zalo để nhận báo giá ngay lập tức",
  submitLabel: "Nhận báo giá ngay",
};

// Under the form the fear is "leave my number and they'll hound me", so the quote
// answers that, from a real customer. (A "we won't spam you" line was not used:
// Aagaard's tests found that word lowered sign-ups even as a reassurance.)
export const INSTALL_PROOF = quote("Cương Trương Kim", "Chủ cửa hàng tư vấn thật tâm, không ép mua.");

// The shop section on every ad page (AdLanding's ShopStory): that HTP is known in Cần Thơ and
// that customers come through people who already used it, said by a customer instead of
// claimed by the page. The review goes on after "nhôm kính", so the page ends the quote "…".
export const SHOP_QUOTE = quote(
  "Thắng Võ Minh",
  "Biết đến Hưng Thành Phát Door qua người quen giới thiệu. Cửa hàng có tiếng ở Cần Thơ về cửa cuốn và cửa nhôm kính"
);

// The ad pages' form names the time the catalog takes to arrive (the Value Equation's
// time delay: "trong 1–2 phút", from the success message the visitor sees next), where the
// site-wide INSTALL_FORM above says "ngay lập tức". Both say why the number is wanted.
// 14/11/2026: the form promises a price for the visitor's own door, not the catalog. Hughie
// sends that total himself within 30 minutes in working hours (his sign-off, 14/11). The
// catalog still arrives in 1–2 minutes; the 3 steps say so.
// Exported for the /san-pham hero (16/11/2026), which uses this exact wording.
export const LP_FORM: LpForm = {
  title: "Ghi số Zalo, 30 phút có giá trọn gói cho cửa nhà mình",
  submitLabel: "Nhận giá trọn gói",
  note: `Trong giờ làm việc, ${SITE.phoneHours}`,
};

// The ad pages only (Hughie, 26/11/2026): an evening visitor learns when the price comes, not
// just that it's after hours; 2 of the first 6 ad form leads came after 17:30. The organic
// pages and /san-pham keep LP_FORM's working-hours line.
// shortcut: "17:30" repeats the end of SITE.phoneHours by hand; change both if the hours change.
const AD_FORM: LpForm = { ...LP_FORM, note: "Gửi sau 17:30, 9 giờ sáng mai có giá" };

// Risk reversal directly under every ask ("put the guarantee under the button"): the three
// ĐÚNG, each a promise the site already makes. "Cọc 30%, lắp xong mới trả" moved up into
// the H1 and the sub-line; "đo miễn phí" (the weakest lane) moved down into the steps.
// One line each inside the form card on a 360px phone (34 characters at most).
const INSTALL_CHECKS = [
  "Giá chốt không phát sinh",
  "Sai vật tư, đền 100% hợp đồng",
  "Trễ hẹn lắp, giảm 1% mỗi ngày",
];
// Repair ticks (offer doc §3, Hughie 14/11/2026): "sửa xong mới trả tiền" moved up into the H1
// of sửa cửa cuốn and sửa cửa kéo, and the 30-day re-fix of the same fault (no labour charge)
// takes its place. The remote and motor pages keep the pay-after tick: their H1s make a
// different promise.
const REPAIR_CHECKS = ["Báo giá trước khi sửa", "Không tính phí đi lại trong Cần Thơ", "Hư lại trong 30 ngày: sửa lại miễn công"];
const REPAIR_CHECKS_PAY = [
  "Báo giá trước khi sửa",
  "Sửa xong mới thanh toán",
  "Không tính phí đi lại trong Cần Thơ",
  "Hư lại trong 30 ngày: sửa lại miễn công",
];

// Every real review, on every page: stacked proof, nothing rationed or hidden in a
// carousel. Phan Thị Hồng Nhung's stays off, as before: it repeats Cương Trương Kim's
// sentences nearly word for word, and a sharp-eyed visitor would read both as one.
// 17/12/2026 (report R6): reviews about the work, the crew and the schedule come first. Nhiên
// Nguyễn's goes last and stops before "rẻ hơn chỗ khác gần 1 triệu": a customer's comparison
// with other shops, which an ad may not make (copy-skill, "No comparison with other businesses").
const NHIEN_CUT = reviewUpTo("Nhiên Nguyễn", "giá lại rẻ nữa");
const INSTALL_REVIEWS: Review[] = [review("Cương Trương Kim"), review("Thắng Võ Minh"), review("Tien My Vo"), NHIEN_CUT];
const REPAIR_REVIEWS: Review[] = [review("Tien My Vo"), review("Thắng Võ Minh"), review("Cương Trương Kim"), NHIEN_CUT];

// "Đúng tiến độ" is ĐÚNG HẸN in a customer's own words.
const INSTALL_WALL = quote("Cương Trương Kim", "Đúng tiến độ, dọn dẹp sạch sẽ sau khi hoàn thành");
const REPAIR_WALL = quote("Tien My Vo", "Cần sửa chữa cũng nhanh chóng");

// The job count beside the Google score (17/12/2026, report R1): the jobs of the page's door
// type posted at /cong-trinh, in place of "500+ công trình" (STATS), which the repo can't show.
// A repair page counts the door type it repairs; the nhà xưởng page counts cửa cuốn, the
// door its photos show (the nha_xuong category holds two empty factory shells).
const JOBS_CUON = jobsShown("cửa cuốn", "cua_cuon");
const JOBS_KEO = jobsShown("cửa kéo", "cua_keo");
const JOBS_NK = jobsShown("nhôm kính", "nhom_kinh");
const JOBS_LAN_CAN = jobsShown("lan can", "lan_can");

/** Step 1 on the install pages is the same ask as the form at the top. */
const stepOne = (detail: string) => ({
  title: "Ghi số Zalo hoặc gọi",
  body: `Catalog và bảng giá đến Zalo trong 1–2 phút. ${detail}`,
});

const FAQ_DEPOSIT = {
  q: "Có phải trả hết tiền trước không?",
  a: "Không. Anh/chị đặt cọc 30% khi chốt hợp đồng. Phần còn lại thanh toán sau khi lắp xong, chạy thử và nghiệm thu.",
};

// 17/12/2026: the CO/CQ sentence waits for Hughie (report R5), as in THREE_DUNG.
const FAQ_MATERIALS: LpFaq = {
  q: "Làm sao biết bên em dùng đúng vật tư như báo giá?",
  a: "Báo giá ghi rõ từng mục trước khi làm. Lắp xong, anh chị đối chiếu cửa với báo giá rồi mới trả phần còn lại. Sai vật tư đã cam kết, Hưng Thành Phát bồi thường 100% giá trị hợp đồng.",
  pending: "coCq",
};

const faqWarranty = (what: string) => ({
  q: "Bảo hành thế nào?",
  a: `Hưng Thành Phát Door bảo hành ${what} theo kỳ hạn tiêu chuẩn của nhà sản xuất. Trong thời gian bảo hành, bên em sửa chữa hoặc thay thế miễn phí tại nơi lắp đặt.`,
});

// Cửa cuốn terms set by Hughie, 14/11/2026: nan cửa 5 năm, motor 1 năm, phụ kiện 1 năm.
// Cửa kéo and nhôm kính keep faqWarranty() until their own terms are confirmed.
const FAQ_WARRANTY_CUON = {
  q: "Bảo hành thế nào?",
  a: `${WARRANTY_TERMS.cuaCuon}. Trong thời gian bảo hành, bên em sửa chữa hoặc thay thế miễn phí tại nơi lắp đặt.`,
};

// Where HTP installs (Hughie, 14/11/2026), on every install page. Measuring and travel are
// free inside Cần Thơ only, so the answer says how the rest of the delta works.
const FAQ_MIEN_TAY = {
  q: "Có lắp ở các tỉnh miền Tây không?",
  a: `Có. Bên em nhận lắp ${SITE.serviceArea}, đã làm công trình ở Hậu Giang, Vĩnh Long. Trong Cần Thơ đo, báo giá miễn phí; ở tỉnh khác, anh/chị gọi để hỏi lịch đo và chi phí đi lại.`,
};

/** Step 1's second sentence on the install pages: the 30-minute total Hughie sends himself in
 *  working hours (his sign-off, 14/11/2026). */
const in30 = (what: string) => `Gửi thêm ${what}: trong 30 phút (giờ làm việc) có giá trọn gói.`;

// The price sitelink pages (bảng giá cửa cuốn, cửa kéo, nhôm kính). The catalog the Zalo
// bot sends (Enki/htp/catalog/catalog-htp.pdf via zalo-bot /send-catalog) carries the
// retail price tables for cửa cuốn, motor, cửa kéo, nhôm kính and lan can, so "bảng giá
// đầy đủ" is what arrives. The button is "Nhận bảng giá", not the plan's "Nhận bảng giá qua
// Zalo": the longer label squeezed the field on desktop until its placeholder was cut off,
// and the title above it already says Zalo.
// Also the /phu-kien-cua-cuon-can-tho hero (16/11/2026): a motor is priced after the door is
// weighed, so that page promises the price list, not a 30-minute total.
export const PRICE_FORM: LpForm = {
  title: "Ghi số Zalo, nhận bảng giá đầy đủ trong 1–2 phút",
  submitLabel: "Nhận bảng giá",
  // No second line for the 30-minute total here: it pushed the button off a 360×740 screen.
  // Step 1 carries it, with "(giờ làm việc)" (14/11/2026).
};

const STEP_QUOTE = {
  title: "Thợ đến đo, báo giá",
  body: "Đo tận nơi, báo giá rõ từng mục, miễn phí nội thành Cần Thơ. Đồng ý thì đặt cọc 30%.",
};

/** Step 3 of an install: made at the xưởng, fitted, and only then paid for. */
const stepPaid = (how: string) => ({
  title: "Lắp xong mới trả tiền",
  body: `${how} Chạy thử, nghiệm thu xong mới thanh toán phần còn lại.`,
});

const cuonSteps = (detail: string) => [
  stepOne(detail),
  STEP_QUOTE,
  stepPaid("Cửa cắt đúng kích thước tại xưởng Bình Thủy, lắp tại nhà khoảng 3–5 giờ."),
];

const keoSteps = (detail: string) => [
  stepOne(detail),
  STEP_QUOTE,
  stepPaid("Cửa gia công tại xưởng Bình Thủy, lắp tiêu chuẩn mất 3–5 giờ."),
];

const nkSteps = (detail: string) => [
  stepOne(detail),
  STEP_QUOTE,
  stepPaid("Gia công tại xưởng khoảng 3–5 ngày làm việc; cửa đi, cửa sổ tiêu chuẩn lắp trong 1–2 ngày."),
];

/** What every install page shares: the guarantees, the proof and the frame around the steps. */
const INSTALL = {
  promises: THREE_DUNG,
  proof: INSTALL_PROOF,
  wallQuote: INSTALL_WALL,
  reviews: INSTALL_REVIEWS,
  checks: INSTALL_CHECKS,
  stepsTitle: "3 bước, phần của anh/chị chỉ là ghi số Zalo",
  faqTitle: "Không phải trả hết tiền trước, và những câu khách hay hỏi",
};

// Repair: the promises, steps and shared FAQ of /lp/sua-cua-cuon-can-tho, used by every
// repair page (sửa cửa cuốn, sửa cửa kéo, remote & bình lưu điện, sửa motor).
const REPAIR_PROMISES = {
  title: "Biết giá trước khi thợ đụng vào cửa",
  lead: "Ba điều bên em giữ với mọi lần sửa.",
  items: [
    {
      title: "Báo giá trước",
      body: "Kỹ thuật viên kiểm tra, báo giá từng hạng mục rồi mới sửa. Không phát sinh ẩn.",
    },
    {
      title: "Sửa xong mới thanh toán",
      body: "Cửa chạy lại bình thường rồi anh/chị mới trả tiền. Đúng lỗi đó hư lại trong 30 ngày, bên em sửa lại không lấy tiền công.",
    },
    {
      title: "Không tính phí đi lại",
      body: "Ở tất cả quận, huyện Cần Thơ. Chỉ tính tiền theo hạng mục sửa thực tế.",
    },
  ],
};

const REPAIR_STEPS_TITLE = "3 bước, từ cuộc gọi đến khi cửa chạy lại";
const REPAIR_STEPS = [
  { title: "Gọi hoặc nhắn Zalo", body: "Tả lỗi, gửi video cửa nếu được để kỹ thuật viên mang đúng phụ tùng." },
  { title: "Thợ đến, báo giá trước", body: "Có mặt trong ngày, kiểm tra và báo giá từng hạng mục rồi mới sửa." },
  {
    title: "Cửa chạy rồi mới trả tiền",
    body: "Mang theo phụ tùng phổ biến, phần lớn sự cố xử lý xong ngay lần đến. Cửa chạy bình thường rồi anh/chị mới thanh toán.",
  },
];

const REPAIR_PROOF = quote("Tien My Vo", "Nhân viên hỗ trợ nhiệt tình, cần sửa chữa cũng nhanh chóng.");


const FAQ_MOTOR_REPAIR = {
  q: "Sửa motor cửa cuốn hết bao nhiêu?",
  a: "Sửa motor từ 300.000 đồng, tùy loại motor và mức độ hỏng. Nếu phải thay motor mới (kèm remote), từ 3.300.000 đồng. Báo giá miễn phí trước khi sửa, không phát sinh thêm.",
};

const FAQ_WONT_OPEN = {
  q: "Cửa cuốn không lên được — do đâu?",
  a: "Thường do 4 nguyên nhân: (1) motor cháy hoặc kẹt — nhấn nút không phản hồi; (2) remote mất lập trình — nhấn remote đèn không nháy; (3) lò xo gãy — cửa nặng bất thường dù motor còn chạy; (4) mất điện và bình lưu điện hết. Gọi để kỹ thuật viên chẩn đoán trong ngày.",
};

const REPAIR_FAQ = [
  {
    q: "Có sửa cửa không do Hưng Thành Phát lắp không?",
    a: "Có. Bên em sửa tất cả loại cửa cuốn, cửa kéo, cửa nhôm kính — bất kể thương hiệu hay nơi mua.",
  },
  {
    q: "Có tính phí đi lại không?",
    a: "Không. Bên em phục vụ toàn bộ quận, huyện Cần Thơ — Bình Thủy, Ninh Kiều, Cái Răng, Ô Môn, Thốt Nốt và các huyện ngoại thành — không tính phí đi lại. Chi phí chỉ tính theo hạng mục sửa thực tế.",
  },
  {
    q: "Linh kiện thay mới có bảo hành không?",
    a: "Có. Linh kiện thay mới được bảo hành theo kỳ hạn tiêu chuẩn của nhà sản xuất. Sửa xong mà hư lại đúng lỗi đó trong 30 ngày, bên em sửa lại không lấy tiền công.",
  },
];

// ── prices, all from bang-gia-data.ts ────────────────────────────────────────

const CUON = {
  daiLoan: lowest(tamLien("dai_loan"), "tole Đài Loan"),
  uc: lowest(tamLien("uc"), "cửa cuốn Úc"),
  sieuTruong: lowest(
    TOLE_THEM.find((x) => x.key === "tole_sieu_truong")?.rows.map((r) => r.gia) ?? [],
    "tole siêu trường"
  ),
  songNgang: lowest(SONG_NGANG.flatMap((g) => g.rows.map((r) => r.gia)), "song ngang"),
  nhomDuc: lowest(
    NAN_DUC.map((n) => n.gia),
    "nhôm công nghệ Đức"
  ),
  inox: lowest(tamLien("inox"), "inox"),
};

const KEO_TU = lowest(
  CUA_KEO.map((r) => r.khongLa),
  "cửa kéo"
);

const NK = {
  vach: nhomKinh("Nhôm Việt", "Vách kính"),
  so: nhomKinh("Nhôm Việt", "Cửa sổ"),
  di: nhomKinh("Nhôm Việt", "Cửa đi"),
  nhapDi: nhomKinh("Nhôm Nhập", "Cửa đi"),
};

// The repair rows of /sua-chua-cua-cuon-can-tho. Only their lower bounds are printed (the
// repair pages' "từ" teaser); keep them in step with that page.
const SUA_CUON: string[][] = [
  ["Sửa / lập trình lại remote", "100.000 – 300.000 đ"],
  ["Chỉnh ray, con lăn lệch", "200.000 – 500.000 đ"],
  ["Thay lò xo cân bằng", "300.000 – 700.000 đ"],
  ["Sửa motor (cuộn dây, tụ, bo mạch)", "300.000 – 1.500.000 đ"],
  ["Thay motor mới (kèm remote)", "3.300.000 – 5.500.000 đ"],
  ["Thay bình lưu điện", "Liên hệ"],
  ["Thay dây cuốn", "200.000 – 600.000 đ"],
];
const SUA_KEO: string[][] = [
  ["Chỉnh / nắn ray lệch", "150.000 – 400.000 đ"],
  ["Thay con lăn (1 bộ)", "100.000 – 300.000 đ"],
  ["Sửa / thay khóa ngang", "200.000 – 500.000 đ"],
  ["Hàn / gia cố khung kéo", "300.000 – 800.000 đ"],
  ["Thay phụ kiện rỉ sét", "200.000 – 600.000 đ"],
];

// ── starting prices and FAQ shared by more than one page ─────────────────────

const MOTOR_FROM = Math.min(...MOTOR.map((m) => m.gia));

/** "cửa dưới 12m² dùng motor 300kg, …" — the CRM's rule, as on /phu-kien-cua-cuon-can-tho. */
const MOTOR_TIERS = MOTOR.filter((m) => m.sucNang !== null)
  .map((m) => `${m.dienTich.charAt(0).toLowerCase()}${m.dienTich.slice(1)} dùng motor ${m.sucNang}`)
  .join(", ");

const KEO_NOTE = "Cửa nhỏ dưới 8 m² có phụ phí theo m², ghi rõ trên báo giá. Cửa kéo nhôm và inox báo giá theo mẫu.";

/** Lan can styles of the catalog, named as on /bang-gia-cua-nhom-kinh-can-tho ("Tay nhôm 3D 2 × 2"). */
const LAN_CAN = (NHOM_KINH.find((g) => g.group === "Lan can cầu thang")?.rows ?? []).map((r) =>
  r.mau.replace(/\*/g, " × ")
);
const LAN_CAN_TU = lowest(
  NHOM_KINH.find((g) => g.group === "Lan can cầu thang")?.rows.map((r) => r.gia) ?? [],
  "lan can cầu thang"
);

// Cửa cuốn nhôm khe thoáng: every nan in the catalog except the closed ones (OT70, AL70),
// grouped by brand. The slot type comes from NAN_SPECS (printed on the nan or the maker's page).
const KHE_THOANG = NAN_DUC.filter((n) => {
  const s = NAN_SPECS[n.code];
  if (!s) throw new Error(`lp-data: no NAN_SPECS for ${n.code}`);
  return !/kín/i.test(s.kieu);
});
const KHE_THOANG_TU = lowest(KHE_THOANG.map((n) => n.gia), "nan khe thoáng");

const FAQ_NAN_DAY = {
  q: "Nên chọn nan dày bao nhiêu?",
  a: "Nhà ở, garage: nan dày 1.0–1.5mm là đủ cho cửa đến khoảng 16m² (rộng 4m × cao 4m). Nhà sát đường lớn chọn mẫu có lông nheo hoặc gioong chống ồn. Cửa rộng trên 6m chọn nan dày, chân dày để thân cửa không võng.",
};

// Cửa cuốn Mitadoor: the catalog's Mitadoor nan, plus Kovidoor, which the site already names as
// Mitadoor's công nghệ Đức line (/bao-gia-cua-cuon-can-tho). "MT5222R (High class)": the line
// name is the one printed on the nan, where it has one.
const nanOf = (brand: string) => NAN_DUC.filter((n) => n.brand === brand);
const mauList = (brand: string) => nanOf(brand).map((n) => (n.line ? `${n.code} (${n.line})` : n.code)).join(", ");
const MITA = [...nanOf("Mitadoor"), ...nanOf("Kovidoor")];
const MITA_TU = lowest(nanOf("Mitadoor").map((n) => n.gia), "nan Mitadoor");
const KOVI_TU = lowest(nanOf("Kovidoor").map((n) => n.gia), "nan Kovidoor");
const MITA_ALL_TU = Math.min(MITA_TU, KOVI_TU);

// The price answers below are computed from the catalog data, so the product pages
// (/cua-cuon-can-tho, /cua-keo-can-tho, /cua-nhom-kinh-can-tho) reuse them too (16/11/2026).
export const FAQ_CUON_PRICE = {
  q: "Cửa cuốn giá bao nhiêu một mét vuông?",
  a: `Theo bảng giá áp dụng từ ${APPLIED_FROM}: tole Đài Loan từ ${perM2(CUON.daiLoan)}, nhôm công nghệ Đức từ ${perM2(CUON.nhomDuc)}, inox SUS 304 từ ${perM2(CUON.inox)}. Giá đã gồm vật tư và công lắp đặt, chưa VAT; motor và bình tích điện tính riêng. Thợ đo tận nơi và báo giá đúng kích thước, miễn phí nội thành Cần Thơ.`,
};

const FAQ_MOTOR_TIER = {
  q: "Cửa nhà tôi dùng motor loại nào?",
  a: `Tải motor chọn theo diện tích cửa, vì cửa càng rộng, càng cao thì cánh càng nặng: ${MOTOR_TIERS}. Cửa cuốn công nghệ Úc dùng motor riêng. Motor kèm remote, tính theo bộ, chưa VAT.`,
};

export const FAQ_KEO_PRICE = {
  q: "Cửa kéo giá bao nhiêu?",
  a: `Cửa kéo thép tính theo m² diện tích cửa (rộng × cao), từ ${perM2(KEO_TU)}; giá tăng theo độ dày và loại có lá hay không lá, đã gồm vật tư và công lắp đặt, chưa VAT. Bảng giá từng độ dày gửi qua Zalo. Cửa kéo nhôm và inox báo giá theo mẫu.`,
};

// 17/12/2026 draft: where KEO_ROWS is on the page, the price of each thickness is already on
// screen above the FAQ. If the rows go (Phương án A), put FAQ_KEO_PRICE back.
const FAQ_KEO_PRICE_ROWS = {
  q: FAQ_KEO_PRICE.q,
  a: `Cửa kéo thép tính theo m² diện tích cửa (rộng × cao), từ ${perM2(KEO_TU)}; giá theo độ dày thanh U và loại có lá hay không lá, ghi ở bảng giá phía trên. Đã gồm vật tư và công lắp đặt, chưa VAT. Cửa kéo nhôm và inox báo giá theo mẫu.`,
};

// 17/12/2026 (report R5): "Đội kỹ thuật có mặt trong ngày tại tất cả quận, huyện Cần Thơ" left: a
// promise of capacity nothing on the site backs, in the district names abolished in 2025.
const FAQ_KEO_TIME = {
  q: "Lắp cửa kéo mất bao lâu?",
  a: "Lắp đặt cửa kéo tiêu chuẩn mất 3–5 giờ. Ngày lắp ghi trong hợp đồng.",
};

const FAQ_KEO_LA = {
  q: "Cửa kéo có lá và không lá khác nhau thế nào?",
  a: "Cửa có lá có thêm lá tole phủ kín giữa các thanh U: cửa đóng là che được tầm nhìn, chặn chuột và bụi. Cửa không lá chỉ có khung U và nhíp, nên khóa cửa rồi gió và ánh sáng vẫn vào nhà; giá thấp hơn cửa có lá.",
};

const FAQ_KEO_DAY = {
  q: "Nên chọn thanh U dày bao nhiêu?",
  a: KEO_NHOM_DAY.map((b) => `${b.tieuDe}: ${b.goiY.charAt(0).toLowerCase()}${b.goiY.slice(1)}.`).join(" "),
};

export const FAQ_NK_PRICE = {
  q: "Cửa nhôm kính giá bao nhiêu?",
  a: `Theo bảng giá áp dụng từ ${APPLIED_FROM}, nhôm Việt: vách kính từ ${perM2(NK.vach)}, cửa sổ từ ${perM2(NK.so)}, cửa đi từ ${perM2(NK.di)}. Nhôm nhập và Maxpro cao hơn; bảng giá đầy đủ gửi qua Zalo. Giá đã gồm công lắp đặt, cửa nhôm đã gồm kính trắng 8 ly, chưa VAT.`,
};

// 17/12/2026 (report R5): what the catalog shows, in place of "Nhôm nhập có bề mặt xử lý tốt hơn,
// ít cong vênh hơn", which had no source. "Cứng, chịu va đập, ít cong vênh" belongs to the 2.0 ly
// bar (NHOM_DAY_GOI_Y), not to where the aluminium comes from: nhôm Việt comes in 2.0 ly too.
// Also the answer on the product page /cua-nhom-kinh-can-tho.
export const FAQ_NK_VIET_NHAP = {
  q: "Nhôm Việt và nhôm nhập khác nhau thế nào?",
  a: `Theo bảng giá, cửa đi nhôm Việt có thanh ${thicknesses("Nhôm Việt", "Cửa đi")}, từ ${perM2(NK.di)}; cửa đi nhôm nhập có thanh ${thicknesses("Nhôm Nhập", "Cửa đi")}, từ ${perM2(NK.nhapDi)}. Thanh 2.0 ly hợp ${nhomDay("Nhôm 2.0 ly")}. Thợ tư vấn loại hợp ngân sách khi đến đo.`,
};

const FAQ_NK_TIME = {
  q: "Bao lâu thì lắp xong?",
  a: "Gia công tại xưởng khoảng 3–5 ngày làm việc sau khi chốt đơn. Cửa đi và cửa sổ tiêu chuẩn lắp trong 1–2 ngày; mặt dựng lớn hoặc lan can nhiều tầng 3–7 ngày.",
};

const FAQ_CUON_EXTRA = {
  q: "Ngoài giá theo m², còn tính thêm gì?",
  a: "Đơn giá đã gồm vật tư và công lắp đặt. Tính thêm: VAT 10%; motor, bình tích điện, khóa ngang nếu anh/chị chọn. Khảo sát, đo đạc nội thành Cần Thơ miễn phí.",
};

const FAQ_KEO_CALC = {
  q: "Giá cửa kéo tính như thế nào?",
  a: `Giá tính theo m² diện tích cửa (chiều rộng × chiều cao), đã gồm vật tư và công lắp đặt, chưa VAT 10%. ${KEO_NOTE}`,
};

const MOTOR_500 = MOTOR.find((m) => m.sucNang === "500kg");
if (!MOTOR_500) throw new Error("lp-data: no 500kg motor");

const REMOTE_ROWS = pick(SUA_CUON, "Sửa / lập trình lại remote", "Thay bình lưu điện");
const MOTOR_REPAIR_ROWS = pick(SUA_CUON, "Sửa motor (cuộn dây, tụ, bo mạch)", "Thay motor mới (kèm remote)");
const KEO_REPAIR_ROWS = pick(SUA_KEO, "Chỉnh / nắn ray lệch", "Thay con lăn (1 bộ)");

/** What every repair page shares: one call button, the repair promises, proof and steps. */
const REPAIR = {
  promises: REPAIR_PROMISES,
  proof: REPAIR_PROOF,
  wallQuote: REPAIR_WALL,
  reviews: REPAIR_REVIEWS,
  checks: REPAIR_CHECKS,
  stepsTitle: REPAIR_STEPS_TITLE,
  steps: REPAIR_STEPS,
  faqTitle: "Sửa cả cửa nơi khác lắp, và những câu khách hay hỏi",
};

// ── the 17/12/2026 draft blocks (report.md §6; Phương án B, see LpOptions) ─────
// Every figure comes from bang-gia-data.ts and is written "từ …", as on the rest of the site.
// What Hughie hasn't confirmed is a `pending` box, never page copy (lib/lp-pending.ts).

/** Nhôm kính: the catalog's three systems, each at the bar thickness the price page suggests for a door. */
const NK_OPTIONS: LpOptions = {
  title: "Nhôm Việt, nhôm nhập hay Maxpro: giá theo m²",
  lead: `Theo bảng giá áp dụng từ ${APPLIED_FROM}. Thợ tư vấn hệ nhôm hợp ngân sách khi đến đo.`,
  items: [
    {
      name: "Nhôm Việt 1.4 ly",
      use: `Thanh 1.4 ly: ${nhomDay("Nhôm 1.4 ly")}.`,
      prices: [
        `Cửa đi từ ${perM2(nkRow("Nhôm Việt", "Cửa đi 1.4ly"))}`,
        `Cửa sổ từ ${perM2(nkRow("Nhôm Việt", "Cửa sổ 1.4ly"))}`,
        `Vách kính từ ${perM2(nkRow("Nhôm Việt", "Vách kính 1.4ly"))}`,
      ],
    },
    {
      // "Cứng, chịu va đập, ít cong vênh" is what NHOM_DAY_GOI_Y says of the 2.0 ly bar, so the
      // line names the bar. The catalog lists nhôm nhập cửa sổ and vách kính in 1.4 ly only.
      name: "Nhôm Nhập 2.0 ly",
      use: `Thanh 2.0 ly: ${nhomDay("Nhôm 2.0 ly")}.`,
      prices: [
        `Cửa đi từ ${perM2(nkRow("Nhôm Nhập", "Cửa đi 2.0ly"))}`,
        `Cửa sổ (thanh 1.4 ly) từ ${perM2(nkRow("Nhôm Nhập", "Cửa sổ 1.4ly"))}`,
        `Vách kính (thanh 1.4 ly) từ ${perM2(nkRow("Nhôm Nhập", "Vách kính 1.4ly"))}`,
      ],
      pending: "nkNhap",
    },
    {
      name: "Nhôm Maxpro hệ 55, 65, 83",
      prices: ["Hệ 55", "Hệ 65", "Hệ 83"].map((he) => `${he} từ ${perM2(nkRow("Nhôm Maxpro", he))}`),
      pending: "maxproUse",
    },
  ],
  // FAQ_NK_PRICE and the bảng giá nhôm kính price page, in one line; the kính mờ surcharge
  // stays unprinted (one "từ" figure per line, as everywhere below the hero).
  note: "Giá đã gồm công lắp đặt; cửa nhôm đã gồm kính trắng 8 ly; chưa VAT. Kính mờ (nhôm Việt) tính thêm theo m²; kính cường lực, kính hộp báo giá riêng, ghi rõ trước khi làm.",
  pending: "nkIncluded",
};

// Nhôm kính's fear is materials swapped where they can't be seen (report §5.2). Only what the
// customer can do without a tool prints; the caliper, the glass label, the fittings' brand and
// the water test wait for Hughie.
const NK_ASSURANCE: LpAssurance = {
  title: "Lúc nhận cửa, anh chị kiểm rồi mới trả phần còn lại",
  lead: "Cọc 30% khi chốt hợp đồng. Phần còn lại trả sau khi lắp xong, chạy thử và nghiệm thu.",
  items: [
    {
      title: "Đối chiếu với báo giá",
      body: "Báo giá ghi rõ từng mục: hệ nhôm, độ dày thanh, loại kính. Cửa lắp phải đúng từng mục đó.",
    },
    {
      title: "Chạy thử từng cánh",
      body: "Đóng mở từng cánh, khóa thử từng ổ khóa trước khi nghiệm thu.",
    },
  ],
  pending: ["caliper", "fittingsBrand", "glassLabel", "waterTest"],
  closer: "Sai vật tư so với báo giá, Hưng Thành Phát bồi thường 100% giá trị hợp đồng.",
};

/** The khóa ngang price for tole or Úc doors. Throws at build time if the row is gone. */
function khoa(key: "khoa_tole" | "khoa_uc"): number {
  const k = PHU_KIEN.find((x) => x.key === key);
  if (!k) throw new Error(`lp-data: no PHU_KIEN "${key}"`);
  return k.gia;
}

/** Cửa cuốn: motor by door area, from the catalog (the CRM's rule, as in FAQ_MOTOR_TIER). */
const MOTOR_ROWS: LpPriceRows = {
  title: "Motor chọn theo diện tích cửa",
  lead: "Cửa càng rộng, càng cao thì cánh càng nặng, nên tải motor chọn theo diện tích cửa. Motor kèm remote, tính theo bộ, ngoài giá cửa theo m².",
  columns: ["Diện tích cửa", "Motor", "Giá (đ/bộ)"],
  rows: MOTOR.map((m): [string, string, string] => [
    m.sucNang ? m.dienTich.replace(/^Cửa\s+(\S)/, (_, c: string) => c.toUpperCase()) : m.dienTich,
    m.sucNang ?? "Motor riêng",
    `từ ${formatGia(m.gia)}`,
  ]),
  notes: [
    `Khóa ngang từ ${formatGia(khoa("khoa_tole"))}đ/cái (cửa Úc từ ${formatGia(khoa("khoa_uc"))}đ/cái). Bình lưu điện tính riêng. Giá chưa VAT 10%.`,
    `${WARRANTY_TERMS.cuaCuon}.`,
  ],
  pending: ["motorBrand", "batteryPrice"],
};

/** The catalog's bình line after its dash: "cúp điện cửa vẫn đóng mở được (thường 5–10 lần, …)". */
const BINH_KHI_CUP_DIEN = (() => {
  const after = PHU_KIEN_DUNG_CHO.binh.split(" — ")[1];
  if (!after) throw new Error('lp-data: PHU_KIEN_DUNG_CHO.binh has no " — "');
  return after;
})();

// Cửa cuốn's two fears with nothing on the page until now (report §5.3): a power cut, and a child
// under a closing door. Written as a fitter's advice, without alarm (report §6.2 d). The bình line
// is the catalog's own; what the fitters do at handover waits for Hughie.
const CUON_ASSURANCE: LpAssurance = {
  title: "Khi cúp điện, khi nhà có trẻ nhỏ",
  lead: "Hai điều nên biết trước khi lắp cửa cuốn có motor.",
  items: [
    {
      title: "Cúp điện: lắp thêm bình lưu điện",
      body: `Có bình lưu điện, ${BINH_KHI_CUP_DIEN}. Bình tính riêng, ngoài giá cửa.`,
    },
    {
      // F1 (CafeF, 17/11/2026, report §5.3): watch the door down, keep the remote away from children.
      title: "Nhà có trẻ nhỏ",
      body: "Khi bấm đóng, nhìn cửa cho đến khi cửa xuống hết. Để remote ở chỗ trẻ không với tới.",
    },
  ],
  pending: ["manualOpen", "buttonHeight", "obstacleStop", "batteryTest"],
};

/** A CUA_KEO row with both prices listed. Throws at build time if it is gone or unpriced. */
function keoRow(mau: string) {
  const r = CUA_KEO.find((x) => x.mau === mau);
  if (!r || r.coLa === null || r.khongLa === null) throw new Error(`lp-data: no priced CUA_KEO row "${mau}"`);
  return { label: r.label, coLa: r.coLa, khongLa: r.khongLa };
}
const KEO_8ZEM = keoRow("8zem");
const KEO_1LY = keoRow("1ly");

/**
 * Cửa kéo: the catalog's rows by U-bar thickness, and two doors worked out from them (report
 * §6.3, where the report suggests trying Phương án B first). The examples multiply the listed
 * rate by the area and nothing else, so they wait on keoIncluded.
 */
const KEO_ROWS: LpPriceRows = {
  title: "Giá cửa kéo theo độ dày thanh U",
  lead: "Tính theo m² diện tích cửa (rộng × cao), đã gồm vật tư và công lắp đặt.",
  columns: ["Thanh U", "Có lá (đ/m²)", "Không lá (đ/m²)"],
  rows: CUA_KEO.map((r): [string, string, string] => [
    r.label,
    r.coLa === null ? "Liên hệ" : `từ ${formatGia(r.coLa)}`,
    r.khongLa === null ? "Liên hệ" : `từ ${formatGia(r.khongLa)}`,
  ]),
  notes: [`Theo bảng giá áp dụng từ ${APPLIED_FROM}, chưa VAT 10%. ${KEO_NOTE}`],
  examples: [
    `Cửa rộng 3 m, cao 3 m (9 m²), thanh ${KEO_8ZEM.label} có lá: từ ${formatGia(9 * KEO_8ZEM.coLa)}đ, chưa VAT. Không lá: từ ${formatGia(9 * KEO_8ZEM.khongLa)}đ.`,
    `Mặt tiền cửa hàng rộng 5 m, cao 3 m (15 m²), đóng mở hằng ngày, thanh ${KEO_1LY.label} có lá: từ ${formatGia(15 * KEO_1LY.coLa)}đ, chưa VAT.`,
  ],
  pending: ["keoIncluded"],
};

// ── the ten sitelink pages ───────────────────────────────────────────────────
// H1 = the sitelink text + its description line. No price table (13/11): the hero's "từ"
// price and the form ("nhận bảng giá đầy đủ") answer a "Bảng giá" sitelink. Bảng giá cửa kéo
// carries the 17/12/2026 draft rows (KEO_ROWS).

const SITELINK_PAGES: AdLandingPage[] = [
  {
    slug: "bang-gia-cua-cuon-can-tho",
    keyword: "Bảng Giá Cửa Cuốn Cần Thơ",
    promise: "Biết Giá Cuối Trước Khi Làm",
    description: `Giá cửa cuốn niêm yết theo m², áp dụng từ ${APPLIED_FROM}: tole Đài Loan từ ${perM2(CUON.daiLoan)}, nhôm công nghệ Đức từ ${perM2(CUON.nhomDuc)}. Đã gồm vật tư và công lắp, chưa VAT. Motor + remote tính riêng, từ ${formatGia(MOTOR_FROM)}đ/bộ.`,
    sub: "Giá/m² chưa gồm motor, bình lưu điện, khóa và VAT. Báo giá bên em ghi đủ từng khoản, chốt rồi không phát sinh.",
    priceTeaser: `Từ ${perM2(CUON.daiLoan)} · motor + remote từ ${formatGia(MOTOR_FROM)}đ/bộ`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    hero: jobImage(
      "project-01-cua-cuon-kem-so-534",
      "03.jpg",
      "Cửa cuốn kem mặt tiền",
      "Cửa cuốn màu kem lắp cho mặt tiền nhà phố"
    ),
    ...INSTALL,
    jobs: JOBS_CUON,
    photos: {
      title: "Cửa cuốn bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p29-shop-vang-khai-truong-28-1", "Cửa cuốn shop — ngày khai trương 28/1/2026"),
        job("p01-cc-nan-bac", "Cửa cuốn nan nhôm bạc"),
        job("p59-service-cc-xanh", "Cửa cuốn tấm liền xanh"),
        job("p31-xuong-cc-xanh", "Cửa cuốn nhà xưởng khổ lớn"),
      ],
    },
    form: PRICE_FORM,
    steps: cuonSteps(in30("ảnh mặt tiền và kích thước")),
    faq: [FAQ_CUON_PRICE, FAQ_CUON_EXTRA, FAQ_MOTOR_TIER, FAQ_DEPOSIT, FAQ_MATERIALS, FAQ_LATE, FAQ_WARRANTY_CUON, FAQ_MIEN_TAY],
    closing: "Bảng giá cửa cuốn Cần Thơ — biết giá trước khi làm",
  },
  {
    slug: "cua-cuon-nhom-khe-thoang-can-tho",
    keyword: "Cửa Cuốn Nhôm Khe Thoáng Cần Thơ",
    promise: "Đóng Cửa Vẫn Thoáng Gió, Chạy Êm",
    description: `${KHE_THOANG.length} mẫu nan nhôm công nghệ Đức có khe thoáng — Kovidoor, Mitadoor, Alumdoor, OneDoor — giá từ ${perM2(KHE_THOANG_TU)}, đã gồm vật tư và công lắp. Thợ đo tận nơi, báo giá miễn phí nội thành Cần Thơ.`,
    sub: "Lỗ thoáng dập sẵn trên nan nhôm công nghệ Đức. Chọn mẫu có gioong hoặc lông nheo giữa các nan thì cửa chạy êm, bớt ồn.",
    priceTeaser: `${KHE_THOANG.length} mẫu nan khe thoáng · từ ${perM2(KHE_THOANG_TU)}`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    hero: job("p01-cc-nan-bac", "Cửa cuốn nan nhôm khe thoáng", "Cửa cuốn nan nhôm màu bạc có khe thoáng oval"),
    ...INSTALL,
    jobs: JOBS_CUON,
    photos: {
      title: "Cửa cuốn khe thoáng bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p24-cc-xam-duc-lo", "Nan khe thoáng màu xám"),
        job("p28-cc-kem-duc-lo-nt", "Nan khe thoáng màu kem"),
        job("p60-garage-cc-tan", "Cửa garage — thợ đang lắp"),
        job("p02-cc-kem-tiled", "Shophouse — thợ đang lắp"),
      ],
    },
    form: AD_FORM,
    steps: cuonSteps(in30("ảnh mặt tiền và kích thước")),
    faq: [
      {
        q: "Khe thoáng, gioong, lông nheo là gì?",
        a: "Khe thoáng là lỗ dập trên nan để gió và ánh sáng vào khi cửa đóng; mẫu kín không có lỗ nên riêng tư hơn. Gioong (ron) và lông nheo là dải cao su hoặc lông nằm giữa các nan, giúp cửa chạy êm và bớt ồn; mẫu có chữ R cuối mã thường có.",
      },
      FAQ_NAN_DAY,
      FAQ_DEPOSIT,
      FAQ_MATERIALS,
      FAQ_LATE,
      FAQ_WARRANTY_CUON,
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa cuốn nhôm khe thoáng Cần Thơ — biết giá trước khi làm",
  },
  {
    slug: "cua-cuon-nha-xuong-can-tho",
    keyword: "Cửa Cuốn Nhà Xưởng Cần Thơ",
    // "Khổ 3–12m": the range /cua-cuon-nha-xuong-can-tho states.
    promise: "Khổ 3–12m, Lắp Ngoài Giờ Sản Xuất",
    description: `Cửa cuốn khổ lớn cho nhà xưởng, kho hàng, làm tại xưởng Bình Thủy từ 2005. Tole siêu trường từ ${perM2(CUON.sieuTruong)}, tole Đài Loan từ ${perM2(CUON.daiLoan)}, đã gồm vật tư và công lắp. Thợ đo tận nơi, báo giá miễn phí nội thành Cần Thơ.`,
    sub: "Chỉ cọc 30%. Cửa cắt tại xưởng Bình Thủy cho nhà xưởng, kho hàng, garage xe tải; lắp 1–2 ngày, bên anh/chị không phải dừng việc.",
    priceTeaser: `Tole siêu trường từ ${perM2(CUON.sieuTruong)} · tole Đài Loan từ ${perM2(CUON.daiLoan)}`,
    zaloLabel: "Nhắn Zalo — gửi ảnh, kích thước cửa",
    hero: job("p31-xuong-cc-xanh", "Cửa cuốn xanh nhà xưởng", "Cửa cuốn tole xanh khổ lớn lắp cho nhà xưởng"),
    ...INSTALL,
    jobs: JOBS_CUON,
    photos: {
      title: "Cửa cuốn nhà xưởng bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        jobImage("p31-xuong-cc-xanh", "03.jpg", "Cửa cuốn nhà xưởng khổ lớn — nhìn từ trong"),
        job("p12-xuong-cc-trang-gach", "Nhà xưởng cửa cuốn trắng"),
        jobImage("p14-xuong-cc-trang-xe452", "02.jpg", "Nhà xưởng — thợ đang lắp"),
        job("p40-xuong-cc-xanh-toys", "Nhà xưởng cửa cuốn xanh"),
      ],
    },
    form: AD_FORM,
    steps: [
      stepOne(in30("ảnh và kích thước ô cửa")),
      STEP_QUOTE,
      stepPaid("Gia công tại xưởng Bình Thủy khoảng 3–5 ngày; cửa dưới 6m lắp trong 1 ngày, cửa khổ lớn 1–2 ngày."),
    ],
    faq: [
      {
        q: "Cửa cuốn nhà xưởng giá bao nhiêu?",
        a: `Theo bảng giá áp dụng từ ${APPLIED_FROM}: tole Đài Loan từ ${perM2(CUON.daiLoan)}, tole siêu trường từ ${perM2(CUON.sieuTruong)}, đã gồm vật tư và công lắp đặt, chưa VAT. Motor + remote tính riêng theo bộ (${MOTOR_500.dienTich.toLowerCase()} dùng motor ${MOTOR_500.sucNang}); giá từng loại trong bảng giá gửi qua Zalo. Thợ đo tận nơi và báo giá trọn gói, miễn phí nội thành Cần Thơ.`,
      },
      FAQ_MOTOR_TIER,
      {
        q: "Mất điện thì cửa có mở được không?",
        a: `Có, nếu lắp bình tích điện: ${PHU_KIEN_DUNG_CHO.binh.charAt(0).toLowerCase()}${PHU_KIEN_DUNG_CHO.binh.slice(1)}. Bên em khuyên lắp bình cho nhà xưởng sản xuất liên tục.`,
      },
      {
        q: "Bao lâu thì lắp xong?",
        a: "Gia công tại xưởng khoảng 3–5 ngày. Cửa dưới 6m thi công 1 ngày, cửa khổ lớn 1–2 ngày. Có thể thi công ngoài giờ sản xuất theo yêu cầu.",
      },
      FAQ_DEPOSIT,
      FAQ_MATERIALS,
      FAQ_LATE,
      FAQ_WARRANTY_CUON,
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa cuốn nhà xưởng Cần Thơ — biết giá trước khi làm",
  },
  {
    slug: "bang-gia-cua-keo-can-tho",
    keyword: "Bảng Giá Cửa Kéo Cần Thơ",
    // Non-breaking spaces keep the two-syllable words whole on a 360px phone.
    promise: "Đã Gồm Vật Tư Và Lắp Đặt",
    description: `Giá cửa kéo thép niêm yết theo m², từ ${perM2(KEO_TU)}, đã gồm vật tư và công lắp đặt, chưa VAT. Báo giá rõ từng mục trước khi làm; đặt cọc 30%, lắp xong mới thanh toán.`,
    sub: "Tính theo m² (rộng × cao), chưa VAT. Bảng giá ghi rõ từng độ dày, có lá và không lá; đã chốt giá thì không phát sinh thêm.",
    priceTeaser: `Từ ${perM2(KEO_TU)} — đã gồm vật tư và công lắp`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    hero: job("p23-keo-xanh-vlxd-linh", "Cửa kéo xanh mặt tiền", "Cửa kéo thép màu xanh lắp cho mặt tiền cửa hàng"),
    ...INSTALL,
    jobs: JOBS_KEO,
    photos: {
      title: "Cửa kéo bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p55-keo-trang-chau-cay", "Cửa kéo trắng nhà phố"),
        job("p39-shop-keo-kem-oto", "Cửa kéo kem mặt tiền shop"),
        job("p69-day-keo-xanh-xuong", "Dãy cửa kéo nhà xưởng"),
        job("p50-vinh-long-binh-minh-keo-vang", "Cửa kéo vàng — Bình Minh, Vĩnh Long"),
      ],
    },
    form: PRICE_FORM,
    steps: keoSteps(in30("ảnh mặt tiền và kích thước")),
    faq: [FAQ_KEO_CALC, FAQ_KEO_LA, FAQ_KEO_DAY, FAQ_KEO_TIME, FAQ_DEPOSIT, FAQ_LATE, faqWarranty("cửa kéo"), FAQ_MIEN_TAY],
    closing: "Bảng giá cửa kéo Cần Thơ — biết giá trước khi làm",
    rows: KEO_ROWS,
  },
  {
    // The sitelink says "Cửa kéo thép Đài Loan"; nothing the site shows calls its cửa kéo
    // "Đài Loan" (only a code comment in bang-gia-specs.ts), so the H1 leaves the word out.
    slug: "cua-keo-thep-can-tho",
    keyword: "Cửa Kéo Thép Cần Thơ",
    promise: "Không Cần Motor, Mất Điện Vẫn Mở",
    description: `Cửa kéo thép cho mặt tiền nhà phố và tiệm, đóng mở bằng tay, không cần motor. Giá từ ${perM2(KEO_TU)}, đã gồm vật tư và công lắp; lắp tiêu chuẩn 3–5 giờ.`,
    sub: "Không có remote để mất, không có bình lưu điện để chai. Gia công tại xưởng Bình Thủy, lắp tại nhà trong 3–5 giờ.",
    priceTeaser: `Từ ${perM2(KEO_TU)} — đã gồm vật tư và công lắp`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    hero: job("p56-keo-xanh-via-he", "Cửa kéo thép mặt tiền", "Hai bộ cửa kéo thép lắp cho mặt tiền nhà phố"),
    ...INSTALL,
    jobs: JOBS_KEO,
    photos: {
      title: "Cửa kéo thép bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p06-shop-vang-0966653334", "Cửa kéo vàng — mặt tiền tiệm"),
        job("p54-nha-xanh-keo-xanh", "Cửa kéo xanh — nhà phố"),
        job("p66-nha-keo-xanh-soi", "Dãy cửa kéo xanh"),
        job("p57-keo-kem-cong-do", "Cửa kéo kem — thợ đang lắp"),
      ],
    },
    form: AD_FORM,
    steps: keoSteps(in30("ảnh mặt tiền và kích thước")),
    faq: [
      {
        q: "Cửa kéo thép có cần motor không?",
        a: "Không. Cửa kéo thép thường vận hành bằng tay: không motor, không mạch điện, nên mất điện vẫn đóng mở bình thường.",
      },
      FAQ_KEO_PRICE,
      FAQ_KEO_LA,
      FAQ_KEO_DAY,
      FAQ_KEO_TIME,
      FAQ_DEPOSIT,
      FAQ_LATE,
      faqWarranty("cửa kéo"),
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa kéo thép Cần Thơ — biết giá trước khi làm",
  },
  {
    slug: "lan-can-cau-thang-kinh-can-tho",
    keyword: "Lan Can, Cầu Thang Kính Cần Thơ",
    promise: "Kính Cường Lực, Trọn Gói 3–5 Ngày",
    description: `Lan can kính cầu thang, ban công: kính cường lực 8–12mm, gia công theo số đo thực tế, lắp trọn gói tại Cần Thơ. Từ ${formatGia(LAN_CAN_TU)}đ/m² mặt lan can. Đặt cọc 30%, lắp xong mới thanh toán.`,
    sub: "Kính 8–12mm, lỡ có vỡ cũng chỉ thành hạt nhỏ, không thành mảnh sắc. Gia công theo số đo thực tế, lắp xong trong 1 ngày.",
    priceTeaser: `Từ ${formatGia(LAN_CAN_TU)}đ/m² mặt lan can · kính cường lực 8–12mm`,
    zaloLabel: "Nhắn Zalo — gửi ảnh cầu thang",
    hero: jobImage(
      "nk10-369-nguyen-van-cu-thang-kinh",
      "03.jpg",
      "Cầu thang kính cong — An Hòa, Ninh Kiều · 29/11/2024",
      "Cầu thang xoắn lan can kính tay vịn gỗ do Hưng Thành Phát lắp"
    ),
    ...INSTALL,
    jobs: JOBS_LAN_CAN,
    photos: {
      title: "Lan can kính bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        jobImage("nk03-lan-can-cmt8-binh-thuy", "02.jpg", "Cầu thang kính — Bùi Hữu Nghĩa, Bình Thủy · 13/01/2026"),
        job("nk47-lan-can-thang-kinh", "Lan can kính cầu thang, tay vịn gỗ"),
        job("nk21-lan-can-cong-decor-vang", "Lan can kính cong"),
        job("nk36-lan-can-ban-cong-go", "Lan can kính ban công"),
      ],
    },
    form: AD_FORM,
    steps: [
      stepOne(in30("ảnh cầu thang hoặc ban công và kích thước")),
      STEP_QUOTE,
      stepPaid("Gia công 2–3 ngày theo số đo thực tế, lắp tại công trình trong 1 ngày."),
    ],
    faq: [
      {
        q: "Lan can kính giá bao nhiêu?",
        a: `Theo bảng giá áp dụng từ ${APPLIED_FROM}, lan can cầu thang tính theo m² mặt lan can, từ ${formatGia(LAN_CAN_TU)}đ/m² tùy kiểu tay vịn (${LAN_CAN.map((k) => `${k.charAt(0).toLowerCase()}${k.slice(1)}`).join(", ")}); giá từng kiểu trong bảng giá gửi qua Zalo. Đã gồm công lắp đặt, chưa VAT. Thợ đo tận nơi và báo giá đúng kích thước, miễn phí nội thành Cần Thơ.`,
      },
      {
        q: "Kính lan can có an toàn không?",
        a: "Bên em dùng kính cường lực 8–12mm. Khi vỡ, kính cường lực vỡ thành hạt nhỏ, không thành mảnh sắc.",
      },
      {
        q: "Bao lâu thì làm xong?",
        a: "Thường 3–5 ngày làm việc từ khi đo đến khi lắp xong: 1 ngày khảo sát và đo, 2–3 ngày gia công tại xưởng, 1 ngày lắp tại công trình.",
      },
      {
        q: "Có làm lan can theo thiết kế riêng không?",
        a: "Có. Bên em gia công theo bản vẽ hoặc yêu cầu riêng: tay vịn đơn, có thanh đứng, kính ốp toàn phần, hoặc kết hợp nhôm và kính.",
      },
      FAQ_DEPOSIT,
      FAQ_MATERIALS,
      FAQ_LATE,
      faqWarranty("lan can kính"),
      FAQ_MIEN_TAY,
    ],
    closing: "Lan can, cầu thang kính Cần Thơ — biết giá trước khi làm",
  },
  {
    slug: "bang-gia-nhom-kinh-can-tho",
    keyword: "Bảng Giá Nhôm Kính Cần Thơ",
    promise: "Đã Gồm Kính 8 Ly Và Công Lắp",
    description: `Giá cửa nhôm kính niêm yết theo m², áp dụng từ ${APPLIED_FROM}: vách kính từ ${perM2(NK.vach)}, cửa sổ từ ${perM2(NK.so)}, cửa đi từ ${perM2(NK.di)}. Đã gồm công lắp và kính trắng 8 ly, chưa VAT. Thợ đo và báo giá tận nơi, miễn phí nội thành Cần Thơ.`,
    sub: "Chưa VAT. Kính mờ, kính hộp báo giá riêng, ghi rõ trước khi làm; đã chốt giá thì không phát sinh thêm.",
    priceTeaser: `Vách kính từ ${perM2(NK.vach)} · cửa sổ từ ${perM2(NK.so)}`,
    zaloLabel: "Nhắn Zalo — gửi ảnh, kích thước",
    hero: job("nk23-cua-nhom-kinh-doi-xam", "Cửa đi nhôm kính 2 cánh", "Cửa đi nhôm kính 2 cánh khung xám, tay nắm vàng"),
    ...INSTALL,
    jobs: JOBS_NK,
    photos: {
      title: "Cửa nhôm kính bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("nk30-cua-4-canh-kinh", "Cửa đi nhôm kính 4 cánh"),
        job("nk42-cua-so-nhom-can", "Cửa sổ nhôm kính"),
        job("nk18-shopfront-kinh-ladder", "Vách kính mặt tiền cửa hàng"),
        job("nk13-lap-cua-nha-gach", "Thợ đang lắp cửa nhôm kính"),
      ],
    },
    form: PRICE_FORM,
    steps: nkSteps(in30("ảnh và kích thước ô cửa")),
    faq: [
      FAQ_NK_PRICE,
      {
        q: "Muốn dùng loại kính khác thì tính sao?",
        a: "Giá cửa nhôm đã gồm kính trắng 8 ly. Kính mờ cộng 70.000đ/m² (nhôm Việt). Kính cường lực, kính hộp, kính phản quang báo giá riêng theo công trình.",
      },
      FAQ_NK_VIET_NHAP,
      FAQ_NK_TIME,
      FAQ_DEPOSIT,
      FAQ_MATERIALS,
      FAQ_LATE,
      faqWarranty("cửa nhôm kính"),
      FAQ_MIEN_TAY,
    ],
    closing: "Bảng giá nhôm kính Cần Thơ — biết giá trước khi làm",
  },
  {
    ...REPAIR,
    slug: "sua-cua-keo-can-tho",
    keyword: "Sửa Cửa Kéo Cần Thơ",
    promise: "Sửa Tại Chỗ, Xong Mới Trả Tiền",
    description:
      "Cửa kéo kẹt ray, lệch bánh xe, khóa ngang lỏng — kỹ thuật viên chỉnh ray, thay con lăn tại chỗ, thường xong trong 30–60 phút. Báo giá trước khi sửa, sửa xong mới thanh toán.",
    sub: "Kẹt ray, nặng tay, lệch bánh xe, khóa ngang không chốt được: thường xong trong 30–60 phút.",
    priceTeaser: `Chỉnh ray từ ${rangeFrom(KEO_REPAIR_ROWS[0])} · thay con lăn từ ${rangeFrom(KEO_REPAIR_ROWS[1])}`,
    zaloLabel: "Nhắn Zalo — gửi video cửa",
    hero: job("p57-keo-kem-cong-do", "Cửa kéo kem — thợ Hưng Thành Phát tại công trình", "Thợ Hưng Thành Phát bên bộ cửa kéo màu kem"),
    jobs: JOBS_KEO,
    photos: {
      title: "Thợ và cửa kéo của Hưng Thành Phát",
      items: [
        job("p23-keo-xanh-vlxd-linh", "Cửa kéo xanh mặt tiền"),
        job("p55-keo-trang-chau-cay", "Cửa kéo trắng nhà phố"),
        job("p39-shop-keo-kem-oto", "Cửa kéo kem mặt tiền shop"),
        job("p53-keo-xanh-kinh", "Cửa kéo xanh cạnh cửa kính"),
      ],
    },
    faq: [
      {
        q: "Sửa cửa kéo kẹt ray mất bao lâu?",
        a: "Ray lệch hoặc con lăn kẹt thường xử lý trong 30–60 phút. Kỹ thuật viên chỉnh ray tại chỗ, thay con lăn nếu cần. Nếu phải hàn gia cố khung thì thêm 1–2 giờ tùy mức độ.",
      },
      {
        q: "Cửa kéo kẹt, nặng tay — do đâu?",
        a: "Thường do ray cong vì va đập hoặc mối hàn yếu, con lăn mòn hoặc bụi bẩn tích tụ, hoặc thanh U bị uốn cong làm cửa không đóng thẳng. Kỹ thuật viên kiểm tra và báo giá từng hạng mục trước khi sửa.",
      },
      ...REPAIR_FAQ,
    ],
    closing: "Sửa cửa kéo Cần Thơ — báo giá trước, sửa xong mới trả tiền",
  },
  {
    ...REPAIR,
    slug: "remote-binh-luu-dien-cua-cuon-can-tho",
    keyword: "Remote, Bình Lưu Điện Cửa Cuốn Cần Thơ",
    promise: "Cúp Điện Vẫn Mở Được Cửa",
    checks: REPAIR_CHECKS_PAY,
    description:
      "Remote không ăn, mất điện là cửa đứng im — bên em cài lại remote và thay bình lưu điện tận nhà, kể cả cửa nơi khác lắp. Báo giá trước, sửa xong mới thanh toán.",
    sub: "Remote bấm không ăn, cúp điện là cửa đứng im vì bình đã chai: thợ đến tận nhà, kể cả cửa nơi khác lắp.",
    priceTeaser: `Cài lại remote từ ${rangeFrom(REMOTE_ROWS[0])} · bình lưu điện báo giá theo loại`,
    zaloLabel: "Nhắn Zalo — gửi ảnh remote",
    hero: jobImage(
      "p19-cc-trang-san-da",
      "02.jpg",
      "Cửa cuốn kem lắp trong nhà",
      "Cửa cuốn màu kem lắp trong nhà, motor gắn ở đầu trục cuốn"
    ),
    jobs: JOBS_CUON,
    photos: {
      title: "Thợ và công trình của Hưng Thành Phát",
      items: [
        job("p05-cc-kem-tuong-xam", "Thợ Hưng Thành Phát tại công trình"),
        jobImage("p20-cc-kem-dap-pha", "04.jpg", "Thợ lắp cửa cuốn mặt tiền"),
        job("p60-garage-cc-tan", "Cửa cuốn garage — thợ đang lắp"),
        job("p28-cc-kem-duc-lo-nt", "Cửa cuốn khe thoáng kem"),
      ],
    },
    faq: [
      {
        q: "Mất remote cửa cuốn thì làm sao?",
        a: "Bên em cài mã remote mới cho phần lớn dòng motor phổ biến tại Cần Thơ. Nếu remote cũ bị mất chứ không phải hỏng, nên xóa mã cũ khi cài remote mới để người nhặt được không mở được cửa.",
      },
      {
        q: "Sao biết bình lưu điện đã chai?",
        a: "Bình còn tốt cho cửa đóng mở được nhiều lượt khi cúp điện (thường 5–10 lần, tùy dung lượng bình). Bình đã chai thường chỉ còn một hai lượt, hoặc mất điện là cửa đứng im — đó là lúc cần thay.",
      },
      FAQ_WONT_OPEN,
      ...REPAIR_FAQ,
    ],
    closing: "Remote, bình lưu điện cửa cuốn Cần Thơ — báo giá trước khi làm",
  },
  {
    ...REPAIR,
    slug: "sua-motor-cua-cuon-can-tho",
    keyword: "Sửa Motor Cửa Cuốn Cần Thơ",
    // The fear behind this search: a 3.3-million motor sold where a 300k repair would do.
    promise: "Sửa Được Thì Sửa, Không Ép Thay Mới",
    checks: REPAIR_CHECKS_PAY,
    description:
      "Motor cháy, yếu, kêu to hoặc cửa chạy khựng — kỹ thuật viên đến tận nơi trong ngày, kiểm tra cuộn dây, tụ, bo mạch và báo giá trước khi sửa. Sửa xong mới thanh toán.",
    sub: "Motor cháy, nóng, kêu to, cửa chạy khựng: thợ kiểm tra cuộn dây, tụ, bo mạch ngay tại nhà, kể cả cửa nơi khác lắp.",
    priceTeaser: `Sửa motor từ ${rangeFrom(MOTOR_REPAIR_ROWS[0])} · thay motor mới từ ${rangeFrom(MOTOR_REPAIR_ROWS[1])}`,
    zaloLabel: "Nhắn Zalo — gửi video cửa",
    hero: jobImage(
      "p19-cc-trang-san-da",
      "03.jpg",
      "Thợ Hưng Thành Phát hoàn thiện cửa cuốn",
      "Hai thợ Hưng Thành Phát trên thang, hoàn thiện cửa cuốn màu kem trong nhà"
    ),
    jobs: JOBS_CUON,
    photos: {
      title: "Thợ và công trình của Hưng Thành Phát",
      items: [
        job("p05-cc-kem-tuong-xam", "Thợ Hưng Thành Phát tại công trình"),
        jobImage("p20-cc-kem-dap-pha", "04.jpg", "Thợ lắp cửa cuốn mặt tiền"),
        jobImage("p14-xuong-cc-trang-xe452", "02.jpg", "Nhà xưởng — thợ đang lắp"),
        job("p01-cc-nan-bac", "Cửa cuốn nan nhôm bạc"),
      ],
    },
    faq: [
      FAQ_MOTOR_REPAIR,
      {
        q: "Motor kêu to, nóng, cửa chạy chậm — do đâu?",
        a: "Thường do motor thiếu tải so với cánh cửa (chạy nóng, mòn nhông, hỏng sớm), hoặc lò xo cân bằng đã yếu làm cửa nặng bất thường, motor quá tải. Kỹ thuật viên kiểm tra cuộn dây, tụ điện, bo mạch và báo giá trước khi sửa.",
      },
      FAQ_WONT_OPEN,
      ...REPAIR_FAQ,
    ],
    closing: "Sửa motor cửa cuốn Cần Thơ — báo giá trước khi sửa",
  },
];

// ── the pages ────────────────────────────────────────────────────────────────

export const AD_LANDING_PAGES: AdLandingPage[] = [
  {
    slug: "cua-cuon-can-tho",
    keyword: "Cửa Cuốn Cần Thơ",
    // The promise nobody else in the market makes (0/24 sites; Enki/htp/copy-rubric.md lane 1).
    // The deposit is the first words of `sub`, so the H1 can't mislead.   keeps
    // "Lắp Xong", "Chạy Thử" and "Trả Tiền" whole on a 360px phone.
    promise: "Lắp Xong, Chạy Thử Mới Trả Tiền",
    description: `Sản xuất và lắp đặt cửa cuốn tại Cần Thơ từ 2005. Giá niêm yết từ ${perM2(CUON.daiLoan)}, báo giá rõ từng mục trước khi làm. Đặt cọc 30%, lắp xong mới thanh toán.`,
    sub: "Chỉ cọc 30%. Cửa cắt tại xưởng Bình Thủy, thợ của xưởng mang đến lắp. Báo giá bao nhiêu, lắp xong trả đúng bấy nhiêu.",
    priceTeaser: `Giá niêm yết từ ${perM2(CUON.daiLoan)} — đã gồm vật tư và công lắp`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    // 1108×1477 and sharp; the old p07 cover was soft at hero size (Hughie, 12/11/2026).
    hero: jobImage(
      "project-01-cua-cuon-kem-so-534",
      "03.jpg",
      "Cửa cuốn kem mặt tiền",
      "Cửa cuốn màu kem lắp cho mặt tiền nhà phố"
    ),
    ...INSTALL,
    jobs: JOBS_CUON,
    photos: {
      title: "Cửa cuốn bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p29-shop-vang-khai-truong-28-1", "Cửa cuốn shop — ngày khai trương 28/1/2026"),
        job("p24-cc-xam-duc-lo", "Cửa cuốn khe thoáng xám"),
        job("p01-cc-nan-bac", "Cửa cuốn nan nhôm bạc"),
        job("p31-xuong-cc-xanh", "Cửa cuốn nhà xưởng khổ lớn"),
      ],
    },
    form: AD_FORM,
    steps: cuonSteps(in30("ảnh mặt tiền và kích thước")),
    // 17/12/2026 (report §6.2): what a motorised door adds to the price, the power cut, the
    // motor, then the rest. "Trễ hẹn" and "vật tư" left the list: 3 ĐÚNG says both on the page.
    // FAQ_MIEN_TAY stays (on every install page, Hughie 14/11/2026).
    faq: [
      FAQ_CUON_PRICE,
      {
        ...FAQ_CUON_EXTRA,
        a: `${FAQ_CUON_EXTRA.a} Motor kèm remote từ ${formatGia(MOTOR_FROM)}đ/bộ, theo diện tích cửa.`,
      },
      {
        q: "Cúp điện thì cửa có mở được không?",
        a: `Có, nếu lắp thêm bình lưu điện: ${BINH_KHI_CUP_DIEN}. Bình tính riêng, ngoài giá cửa.`,
      },
      FAQ_MOTOR_TIER,
      // 6 of 40 cửa cuốn search terms ask for "kéo tay"; facts from /bang-gia-phu-kien-can-tho
      // ("Không lắp motor được không?") and FAQ_CUON_EXTRA (khóa ngang is extra).
      {
        q: "Có làm cửa cuốn kéo tay không?",
        a: `Có. Cửa cuốn không gắn motor vẫn kéo tay được, khóa bằng khóa ngang. Tole Đài Loan từ ${perM2(CUON.daiLoan)}, đã gồm vật tư và công lắp, chưa VAT; khóa ngang tính riêng. Phần lớn khách chọn lắp motor cho tiện sử dụng.`,
      },
      // Compared by price and use (report §6.2). "Với khí hậu ẩm ở Cần Thơ, nhôm thường bền hơn
      // về lâu dài" left: nothing on the site backs it.
      {
        q: "Nên chọn cửa cuốn nhôm hay thép?",
        a: `Cửa cuốn nhôm công nghệ Đức nhẹ hơn, không gỉ sét, vận hành êm, hợp nhà phố và garage: nan nhôm từ ${perM2(CUON.nhomDuc)}. Cửa cuốn thép (tole) chịu va đập tốt, giá thấp hơn, hợp nhà kinh doanh và kho hàng: tole Đài Loan từ ${perM2(CUON.daiLoan)}.`,
      },
      FAQ_DEPOSIT,
      FAQ_WARRANTY_CUON,
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa cuốn Cần Thơ — biết giá trước khi làm",
    rows: MOTOR_ROWS,
    assurance: CUON_ASSURANCE,
  },
  {
    // Brand searches ("cửa cuốn mitadoor"), the keyword's own final URL in Werich › Cua cuon
    // (Hughie, 24/11/2026). The dealer line is the shop sign's wording, live in ShopStory and
    // confirmed by Hughie. No job record names a nan's brand, so the photo captions never say
    // Mitadoor; the sub uses only lines the site already states (mẫu thật, báo giá). CO/CQ left
    // on 17/12/2026 until Hughie confirms it (report R5, LP_PENDING.coCq); a photo of the dealer
    // paper waits too (report R9, LP_PENDING.mitadoorPaper).
    slug: "cua-cuon-mitadoor-can-tho",
    keyword: "Cửa Cuốn Mitadoor Cần Thơ",
    promise: "Đại Lý Ủy Quyền, Sai Nan Đền 100%",
    description: `Đại lý phân phối ủy quyền Mitadoor tại Cần Thơ: ${MITA.length} mẫu nan Mitadoor và Kovidoor, giá từ ${perM2(MITA_ALL_TU)}, đã gồm vật tư và công lắp. Báo giá rõ từng mục; sai vật tư, đền 100% giá trị hợp đồng.`,
    sub: "Mẫu nan thật có ở cửa hàng để xem trước khi chọn. Báo giá ghi rõ từng mục để anh chị đối chiếu lúc lắp.",
    priceTeaser: `${MITA.length} mẫu nan Mitadoor, Kovidoor · từ ${perM2(MITA_ALL_TU)}`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    hero: job("p01-cc-nan-bac", "Cửa cuốn nan nhôm khe thoáng", "Cửa cuốn nan nhôm màu bạc có khe thoáng oval"),
    ...INSTALL,
    jobs: JOBS_CUON,
    photos: {
      title: "Cửa cuốn nan nhôm bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p24-cc-xam-duc-lo", "Nan khe thoáng màu xám"),
        job("p28-cc-kem-duc-lo-nt", "Nan khe thoáng màu kem"),
        job("p60-garage-cc-tan", "Cửa garage — thợ đang lắp"),
        job("p02-cc-kem-tiled", "Shophouse — thợ đang lắp"),
      ],
    },
    form: AD_FORM,
    steps: cuonSteps(in30("ảnh mặt tiền và kích thước")),
    faq: [
      {
        q: "Bên em có những mẫu Mitadoor nào?",
        a: `Mitadoor: ${mauList("Mitadoor")}. Kovidoor, dòng cửa cuốn công nghệ Đức của Mitadoor: ${mauList("Kovidoor")}. Mẫu nan thật có ở cửa hàng để xem trước khi chọn; giá từng mẫu trong bảng giá gửi qua Zalo.`,
      },
      {
        q: "Cửa cuốn Mitadoor giá bao nhiêu?",
        a: `Theo bảng giá áp dụng từ ${APPLIED_FROM}: nan Mitadoor từ ${perM2(MITA_TU)}, Kovidoor từ ${perM2(KOVI_TU)}, tùy mẫu nan. Giá đã gồm vật tư và công lắp đặt, chưa VAT; motor và bình tích điện tính riêng. Thợ đo tận nơi và báo giá đúng kích thước, miễn phí nội thành Cần Thơ.`,
      },
      FAQ_MATERIALS,
      // Preview only until Hughie answers: a question with no answer yet never reaches the live page.
      { q: "Có giấy ủy quyền đại lý của Mitadoor không?", pending: "mitadoorPaper" },
      FAQ_NAN_DAY,
      FAQ_DEPOSIT,
      FAQ_LATE,
      FAQ_WARRANTY_CUON,
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa cuốn Mitadoor Cần Thơ — biết giá trước khi làm",
  },
  {
    slug: "cua-keo-can-tho",
    keyword: "Cửa Kéo Cần Thơ",
    promise: "Lắp Xong, Chạy Thử Mới Trả Tiền",
    description: `Cửa kéo thép, nhôm, inox làm tại xưởng Bình Thủy từ 2005. Giá niêm yết từ ${perM2(KEO_TU)}, lắp tiêu chuẩn 3–5 giờ. Đặt cọc 30%, lắp xong mới thanh toán.`,
    // "Sắt", not "thép": the searchers' word (11 of 33 cửa kéo search terms say sắt, none say
    // thép; Enki/htp/ads/lp-cro-2026-11-26.md). "Đài Loan": what buyers call this door; their
    // clicks met a page without the word (ads-review-2026-12-07.md; Hughie confirmed 7/12/2026).
    sub: "Chỉ cọc 30%. Cửa kéo Đài Loan sắt, nhôm, inox làm tại xưởng Bình Thủy, thợ của xưởng mang đến lắp. Báo giá bao nhiêu, lắp xong trả đúng bấy nhiêu.",
    priceTeaser: `Giá niêm yết từ ${perM2(KEO_TU)} — đã gồm vật tư và công lắp`,
    zaloLabel: "Nhắn Zalo — gửi ảnh mặt tiền",
    hero: job("p23-keo-xanh-vlxd-linh", "Cửa kéo xanh mặt tiền", "Cửa kéo thép màu xanh lắp cho mặt tiền cửa hàng"),
    ...INSTALL,
    jobs: JOBS_KEO,
    photos: {
      title: "Cửa kéo bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("p55-keo-trang-chau-cay", "Cửa kéo trắng nhà phố"),
        job("p39-shop-keo-kem-oto", "Cửa kéo kem mặt tiền shop"),
        job("p69-day-keo-xanh-xuong", "Dãy cửa kéo nhà xưởng"),
        job("p50-vinh-long-binh-minh-keo-vang", "Cửa kéo vàng — Bình Minh, Vĩnh Long"),
      ],
    },
    form: AD_FORM,
    steps: keoSteps(in30("ảnh mặt tiền và kích thước")),
    faq: [
      FAQ_KEO_PRICE_ROWS,
      FAQ_DEPOSIT,
      // 17/12/2026 (report R5): "giá cao hơn 20–30%" left, with the comparisons around it: the
      // catalog has no cửa kéo nhôm row to back a figure.
      {
        q: "Cửa kéo sắt hay cửa kéo nhôm?",
        a: `Bảng giá có sẵn là cửa kéo sắt theo độ dày thanh U, từ ${perM2(KEO_TU)}. Cửa kéo nhôm và inox báo giá theo mẫu.`,
      },
      FAQ_KEO_TIME,
      FAQ_MATERIALS,
      FAQ_LATE,
      faqWarranty("cửa kéo"),
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa kéo Cần Thơ — biết giá trước khi làm",
    rows: KEO_ROWS,
  },
  {
    slug: "cua-nhom-kinh-can-tho",
    keyword: "Cửa Nhôm Kính Cần Thơ",
    promise: "Lắp Xong, Chạy Thử Mới Trả Tiền",
    description: `Cửa đi, cửa sổ, vách kính, lan can — đo tận nơi, gia công tại xưởng Bình Thủy. Vách kính từ ${perM2(NK.vach)}, cửa sổ từ ${perM2(NK.so)}. Đặt cọc 30%, lắp xong mới thanh toán.`,
    sub: "Chỉ cọc 30%. Đo tận nơi, gia công tại xưởng Bình Thủy theo đúng số đo. Báo giá bao nhiêu, lắp xong trả đúng bấy nhiêu.",
    // 17/12/2026 (report §6.1): cửa đi, the door most asked about, joins the price line; the
    // cửa sổ price moved to the option cards below.
    priceTeaser: `Cửa đi từ ${perM2(NK.di)} · vách kính từ ${perM2(NK.vach)}`,
    zaloLabel: "Nhắn Zalo — gửi ảnh, kích thước",
    hero: job("nk23-cua-nhom-kinh-doi-xam", "Cửa đi nhôm kính 2 cánh", "Cửa đi nhôm kính 2 cánh khung xám, tay nắm vàng"),
    ...INSTALL,
    jobs: JOBS_NK,
    // Place and month from each job's record (jobWhere). nk38 has neither on record. Only four
    // nhôm kính jobs record both, and nk01's photo shows another business's sign and numbers.
    photos: {
      title: "Cửa nhôm kính bên em đã giao và lắp đặt khắp các tỉnh miền Tây",
      items: [
        job("nk05-nguyen-thi-tao-binh-thuy", `Cửa nhôm — ${jobWhere("nk05-nguyen-thi-tao-binh-thuy")}`),
        job("nk06-duong-1b-cai-rang", `Cửa sổ nhôm — ${jobWhere("nk06-duong-1b-cai-rang")}`),
        job("nk04-nhom-gia-go-hau-giang", `Cửa nhôm giả gỗ — ${jobWhere("nk04-nhom-gia-go-hau-giang")}`),
        job("nk38-cua-nhom-4-canh-xam", "Cửa đi nhôm kính 4 cánh"),
      ],
      pending: "nkPhotoSpecs",
    },
    form: AD_FORM,
    steps: nkSteps(in30("ảnh và kích thước ô cửa")),
    // 17/12/2026 (report §6.1): the price question moved to the option cards; "đã gồm gì" and the
    // bar thickness take its place. FAQ_MATERIALS (CO/CQ) and FAQ_LATE left: 3 ĐÚNG covers both.
    faq: [
      { q: "Giá đã gồm gì, chưa gồm gì?", a: NK_OPTIONS.note },
      {
        q: "Làm sao biết nhôm đúng độ dày?",
        a: "Báo giá ghi độ dày từng loại thanh nhôm. Sai vật tư so với báo giá, Hưng Thành Phát bồi thường 100% giá trị hợp đồng.",
        pending: "coCq",
      },
      FAQ_NK_VIET_NHAP,
      FAQ_NK_TIME,
      FAQ_DEPOSIT,
      faqWarranty("cửa nhôm kính"),
      FAQ_MIEN_TAY,
    ],
    closing: "Cửa nhôm kính Cần Thơ — biết giá trước khi làm",
    options: NK_OPTIONS,
    assurance: NK_ASSURANCE,
  },
  {
    slug: "sua-cua-cuon-can-tho",
    keyword: "Sửa Cửa Cuốn Cần Thơ",
    promise: "Thợ Đến Trong Ngày, Sửa Xong Mới Trả Tiền",
    description:
      "Motor cháy, cửa kẹt, remote không ăn — kỹ thuật viên có mặt trong ngày, báo giá trước khi sửa, sửa xong mới thanh toán. Không tính phí đi lại trong Cần Thơ.",
    sub: "Motor cháy, cửa kẹt giữa chừng, remote không ăn, lò xo yếu: phần lớn sửa xong ngay tại chỗ, kể cả cửa nơi khác lắp.",
    priceTeaser: `Sửa remote từ ${SUA_CUON[0][1].split(" – ")[0]}đ · sửa motor từ ${SUA_CUON[3][1].split(" – ")[0]}đ`,
    zaloLabel: "Nhắn Zalo — gửi video cửa đang lỗi",
    hero: job("p19-cc-trang-san-da", "Cửa cuốn trắng — thợ đang hoàn thiện", "Thợ đứng thang hoàn thiện cửa cuốn trắng trong nhà"),
    ...REPAIR,
    jobs: JOBS_CUON,
    photos: {
      title: "Thợ và công trình của Hưng Thành Phát",
      items: [
        job("p05-cc-kem-tuong-xam", "Thợ Hưng Thành Phát tại công trình"),
        job("p07-cc-kem-san-gach", "Cửa cuốn kem nhà phố"),
        job("p01-cc-nan-bac", "Cửa cuốn nan nhôm bạc"),
        job("p24-cc-xam-duc-lo", "Cửa cuốn khe thoáng xám"),
      ],
    },
    // No form: someone whose door is stuck calls. The page is one big call button.
    faq: [FAQ_MOTOR_REPAIR, FAQ_WONT_OPEN, ...REPAIR_FAQ],
    closing: "Cửa hỏng không chờ được — gọi ngay",
  },
  ...SITELINK_PAGES,
];

export function getAdLanding(slug: string): AdLandingPage | undefined {
  return AD_LANDING_PAGES.find((p) => p.slug === slug);
}
