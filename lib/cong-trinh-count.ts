// The only job count the site prints (17/12/2026): the jobs posted with photos at /cong-trinh,
// read through lib/cong-trinh.ts at build time. It grows as jobs are posted, and a visitor can
// count it there, by door type too (/cong-trinh?loai=cua_cuon).
//
// "500+ công trình", "1000+ khách hàng", "hàng nghìn" and "hàng trăm" are gone: no record behind
// them has been shown, and the Luật Quảng cáo bars advertising that is untrue or misleading about
// a business's capacity or quantities (Điều 8 khoản 9). A total comes back only when Hughie shows
// the records for it (hợp đồng, hóa đơn, sổ sách, CRM).
//
// This reads the whole công trình library, so import it in server code only. A client component
// gets the number as a prop from its server page (Hero, About and Gallery in app/page.tsx).
// A relative import, as in lib/cong-trinh.ts, so e2e specs can load this file too.
import { CONG_TRINH, type CongTrinhCategory } from "./cong-trinh";

/** Jobs posted at /cong-trinh: all of them, or those of one door type. */
export function congTrinhCount(category?: CongTrinhCategory): number {
  return category ? CONG_TRINH.filter((p) => p.category === category).length : CONG_TRINH.length;
}
