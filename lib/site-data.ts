// When someone answers the phones, every day of the week (Hughie, 14/11/2026). The
// after-hours notes under the quote forms and the call bar's label read these two,
// so changing them here moves every one of those lines with them.
const PHONE_OPENS = "7:30";
const PHONE_CLOSES = "17:30";

export const SITE = {
  brand: "Hưng Thành Phát Door",
  // Registered name as it appears on the Võ Văn Kiệt storefront signage. Emitted as
  // schema legalName so Google can tell this entity apart from the unrelated
  // "Công ty Nhôm Kính Hưng Thành Phát Door" (hungthanhphatdoor.com).
  legalName: "Công ty TNHH SX - TM - DV Hưng Thành Phát",
  tagline: "Giải Pháp Cửa Cao Cấp Cho Mọi Công Trình",
  // 0974 387 181 is Hughie: he answers every online customer, calls and Zalo (7/12/2026).
  // 0963 021 639 is Dad, the second number.
  hotlines: ["0974 387 181", "0963 021 639"] as const,
  email: "hungthanhphat6688@gmail.com",
  address: "235 - 237 (281 Cũ) Võ Văn Kiệt, Bình Thủy, Cần Thơ, Vietnam",
  mapQuery:
    "Hưng Thành Phát Door, 235-237 Võ Văn Kiệt, Bình Thủy, Cần Thơ",
  mapCoords: { lat: 10.048473, lng: 105.7574147 },
  mapDirectionsUrl:
    "https://www.google.com/maps/place/H%C6%B0ng+Th%C3%A0nh+Ph%C3%A1t+Door/@10.0484783,105.7548398,17z/data=!3m1!4b1!4m6!3m5!1s0x31a08946f6a96a07:0xb1d3630ae8534a1b!8m2!3d10.048473!4d105.7574147!16s%2Fg%2F11lwgjdghy",
  workingHours: "08:00 - 17:30 (Thứ 2 - Thứ 7)",
  // When someone answers the phones (Hughie, 14/11/2026). The shop's opening hours,
  // which also feed the JSON-LD, stay in workingHours until they change too.
  phoneOpens: PHONE_OPENS,
  phoneCloses: PHONE_CLOSES,
  phoneHours: `${PHONE_OPENS}–${PHONE_CLOSES} mỗi ngày`,
  // The line under the logo on the ad pages (Hughie, 14/11/2026); 2005 → 2026 is 21 năm.
  // Non-breaking spaces keep "20 năm", "tin tưởng" and "miền Tây" on one line.
  trustLine: "Hơn 20 năm được tin tưởng khắp miền Tây",
  // Where HTP installs (Hughie, 14/11/2026), written to follow a verb ("Nhận lắp …",
  // "Phục vụ …"). Free measuring and free travel stay inside Cần Thơ; elsewhere the
  // trip is quoted.
  serviceArea: "toàn miền Tây – Đồng bằng sông Cửu Long",
  foundedYear: 2005,
} as const;

export const NAV_LINKS = [
  { id: "trang-chu", label: "Trang Chủ" },
  { id: "gioi-thieu", label: "Giới Thiệu" },
  { id: "san-pham", label: "Sản Phẩm" },
  { id: "du-an", label: "Dự Án" },
  { id: "lien-he", label: "Liên Hệ" },
] as const;

export type NavId = (typeof NAV_LINKS)[number]["id"];

// Zalo chat target — Hughie's Zalo, the same number as hotlines[0] (7/12/2026).
export const ZALO_URL = "https://zalo.me/0974387181";

// Hotlines split by what the caller wants, so they reach the right person first
// try instead of being passed around. Rendered in the Footer and the /lien-he block.
export const HOTLINE_ROLES = [
  { role: "Báo giá & tư vấn", number: SITE.hotlines[0] },
  { role: "Kỹ thuật & bảo hành", number: SITE.hotlines[1] },
] as const;

// Route-based navigation. `children` render as a dropdown on desktop and an
// expanded group in the mobile sheet. Every href is a real page — the old
// anchor-only nav could not reach the 21 landing pages at all.
export type NavChild = {
  href: string;
  label: string;
  /**
   * Icon key for the visual Sản Phẩm menu, mapped to a lucide component in the
   * Navbar.
   *
   * Deliberately an icon and not a photo. Real install shots were tried here
   * first and read as mush: a 64px tile of a whole shopfront has no legible
   * subject at that scale, so downscaling only made a busy photo blurry. Icons
   * stay crisp at any density and give all four categories one visual language.
   * Full-size install photos still do their job on the product pages, where
   * they are large enough to actually show the door.
   */
  icon?:
    | "cua-cuon"
    | "cua-keo"
    | "nhom-kinh"
    | "tu-kinh"
    | "lan-can"
    | "vach-kinh"
    | "cua-kinh"
    | "phong-tam"
    | "phu-kien";
  desc?: string;
};

export type NavItem = {
  href: string;
  label: string;
  children?: NavChild[];
};

export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Trang Chủ" },
  {
    href: "/san-pham",
    label: "Sản Phẩm",
    // One entry per product line, a 3×3 grid. The five glass lines (Hughie, 24/11/2026) open
    // their product grid on /san-pham (lib/nhom-kinh-gallery.ts, ids = SAN_PHAM_KINH), except
    // lan can, which opens its own page since 18/12/2026. The
    // variant pages (cửa cuốn nhôm, cửa kéo thép, nhà xưởng, the districts) stay out of the nav;
    // the footer's link groups keep them crawlable.
    children: [
      {
        href: "/cua-cuon-can-tho",
        label: "Cửa Cuốn",
        icon: "cua-cuon",
        desc: "Nhôm, thép, tấm liền, inox — từ 500.000đ/m²",
      },
      {
        href: "/cua-keo-can-tho",
        label: "Cửa Kéo",
        icon: "cua-keo",
        desc: "Mặt tiền kinh doanh, chống đột nhập — từ 540.000đ/m²",
      },
      {
        href: "/cua-nhom-kinh-can-tho",
        label: "Nhôm Kính",
        icon: "nhom-kinh",
        desc: "Cửa đi, cửa sổ, lan can, mặt dựng — từ 1.200.000đ/m²",
      },
      {
        href: "/san-pham#tu-nhom-canh-kinh",
        label: "Tủ Nhôm Kính",
        icon: "tu-kinh",
        desc: "Tủ bếp, tủ trưng bày, tủ đựng đồ",
      },
      {
        // Its own page, not the photos on /san-pham (audit 18/12/2026, approved by Sett).
        href: "/lan-can-nhom-kinh-can-tho",
        label: "Lan Can Cầu Thang Kính",
        icon: "lan-can",
        desc: "Cầu thang, lan can kính cường lực",
      },
      {
        href: "/san-pham#vach-kinh-cuong-luc",
        label: "Vách Kính",
        icon: "vach-kinh",
        desc: "Vách kính cường lực, vách văn phòng",
      },
      {
        href: "/san-pham#cua-kinh-cuong-luc",
        label: "Cửa Kính Cường Lực",
        icon: "cua-kinh",
        desc: "Cửa lùa, cửa mở quay, kính 10 ly",
      },
      {
        href: "/san-pham#phong-tam-kinh",
        label: "Phòng Tắm Kính",
        icon: "phong-tam",
        desc: "Cửa lùa, cửa quay 90 độ, góc vuông",
      },
      {
        href: "/phu-kien-cua-cuon-can-tho",
        label: "Phụ Kiện",
        icon: "phu-kien",
        desc: "Motor, bình lưu điện, remote, khóa — chính hãng",
      },
    ],
  },
  { href: "/cong-trinh", label: "Công Trình" },
  {
    href: "/bao-gia-cua-cuon-can-tho",
    label: "Bảng Giá",
    children: [
      { href: "/bao-gia-cua-cuon-can-tho", label: "Báo Giá Cửa Cuốn" },
      { href: "/bang-gia-cua-keo-can-tho", label: "Bảng Giá Cửa Kéo" },
      { href: "/bang-gia-cua-nhom-kinh-can-tho", label: "Bảng Giá Nhôm Kính" },
      { href: "/bang-gia-phu-kien-can-tho", label: "Bảng Giá Motor & Phụ Kiện" },
    ],
  },
  {
    href: "/lap-dat-cua-cuon-can-tho",
    label: "Dịch Vụ",
    children: [
      { href: "/lap-dat-cua-cuon-can-tho", label: "Lắp Đặt Cửa Cuốn" },
      { href: "/sua-chua-cua-cuon-can-tho", label: "Sửa Chữa Cửa Cuốn" },
      { href: "/blog", label: "Kinh Nghiệm & Tư Vấn" },
    ],
  },
  { href: "/#lien-he", label: "Liên Hệ" },
] as const;

// Districts HTP installs in — doubles as the internal-link block for the five
// district landing pages.
export const SERVICE_AREAS = [
  { href: "/cua-cuon-ninh-kieu", label: "Ninh Kiều" },
  { href: "/cua-cuon-binh-thuy", label: "Bình Thủy" },
  { href: "/cua-cuon-cai-rang", label: "Cái Răng" },
  { href: "/cua-cuon-o-mon", label: "Ô Môn" },
  { href: "/cua-cuon-thot-not", label: "Thốt Nốt" },
] as const;

// Internal-link clusters rendered in the Footer on every page. Landing pages that
// are only reachable from sitemap.xml get deprioritised by crawlers ("Discovered —
// currently not indexed"); these links are what make them crawlable.
// The 3 blog posts are reached via the /blog index, which links them itself.
export const FOOTER_LINK_GROUPS = [
  {
    title: "Sản Phẩm",
    links: [
      { href: "/cua-cuon-can-tho", label: "Cửa Cuốn" },
      { href: "/cua-cuon-nhom-can-tho", label: "Cửa Cuốn Nhôm" },
      { href: "/cua-nhom-kinh-can-tho", label: "Cửa Nhôm Kính" },
      { href: "/cua-keo-can-tho", label: "Cửa Kéo" },
      { href: "/cua-keo-thep-can-tho", label: "Cửa Kéo Thép" },
      { href: "/lan-can-nhom-kinh-can-tho", label: "Lan Can Nhôm Kính" },
    ],
  },
  {
    title: "Dịch Vụ",
    links: [
      { href: "/lap-dat-cua-cuon-can-tho", label: "Lắp Đặt Cửa Cuốn" },
      { href: "/sua-chua-cua-cuon-can-tho", label: "Sửa Chữa Cửa Cuốn" },
      { href: "/cua-cuon-nha-xuong-can-tho", label: "Cửa Cuốn Nhà Xưởng" },
      { href: "/blog", label: "Kinh Nghiệm & Tư Vấn" },
    ],
  },
  {
    title: "Bảng Giá",
    links: [
      { href: "/bao-gia-cua-cuon-can-tho", label: "Báo Giá Cửa Cuốn" },
      { href: "/bang-gia-cua-keo-can-tho", label: "Bảng Giá Cửa Kéo" },
      { href: "/bang-gia-cua-nhom-kinh-can-tho", label: "Bảng Giá Nhôm Kính" },
      { href: "/bang-gia-phu-kien-can-tho", label: "Bảng Giá Motor & Phụ Kiện" },
    ],
  },
  {
    title: "Khu Vực Phục Vụ",
    links: [
      { href: "/cua-cuon-ninh-kieu", label: "Cửa Cuốn Ninh Kiều" },
      { href: "/cua-cuon-binh-thuy", label: "Cửa Cuốn Bình Thủy" },
      { href: "/cua-cuon-cai-rang", label: "Cửa Cuốn Cái Răng" },
      { href: "/cua-cuon-o-mon", label: "Cửa Cuốn Ô Môn" },
      { href: "/cua-cuon-thot-not", label: "Cửa Cuốn Thốt Nốt" },
    ],
  },
] as const;

export const STATS = [
  {
    value: "21+",
    label: "Năm Kinh Nghiệm",
    description: "Tích lũy chuyên môn vững vàng trong ngành cửa kỹ thuật cao.",
  },
  {
    value: "500+",
    label: "Dự Án Hoàn Thành",
    description:
      "Từ nhà phố, biệt thự đến cao ốc văn phòng và nhà xưởng công nghiệp.",
  },
  {
    value: "1000+",
    label: "Khách Hàng Tin Dùng",
    description:
      "Đối tác lâu dài cùng chủ đầu tư, nhà thầu và gia chủ trên toàn quốc.",
  },
  {
    value: "24/7",
    label: "Bảo Hành & Bảo Trì",
    description:
      "Bảo hành theo kỳ hạn tiêu chuẩn của nhà sản xuất, bảo trì tận nơi khi cần.",
  },
] as const;

// Warranty terms Hughie set on 14/11/2026 (CLAUDE.md locked decision #1), for cửa cuốn and
// its motor and phụ kiện only. Every other part (khung nhôm, kính, thân cửa kéo…) keeps
// "Bảo hành theo kỳ hạn tiêu chuẩn của nhà sản xuất". These two sentences, word for word,
// are the only year counts e2e/seo-metadata.spec.ts allows in app/, components/ or lib/.
export const WARRANTY_TERMS = {
  cuaCuon: "Nan cửa bảo hành 5 năm; motor và phụ kiện bảo hành 1 năm, tính từ ngày bàn giao",
  motorPhuKien: "Motor và phụ kiện bảo hành 1 năm, tính từ ngày bàn giao",
} as const;

// Product categories with subtypes — each subtype has its own photo + label.
// pageLink: the pillar page this category links to from the homepage — a body-level
// keyword-anchored link from the homepage to each money page (SEO Rules: topic clusters).
export const PRODUCT_CATEGORIES = [
  {
    id: "cua-cuon",
    name: "Cửa Cuốn",
    tagline: "Vận hành êm – Bảo mật cao – Tiết kiệm không gian",
    // Lowest per-m² rate, shown so a visitor can self-qualify before calling.
    priceFrom: "từ 500.000đ/m²",
    // "Xem Cửa Cuốn Cần Thơ" is head-term anchor text, so it has to point at the
    // head-term hub. It used to point at the nhôm variant, which taught Google
    // that the variant was the cửa cuốn page and left the hub with no links.
    pageLink: { href: "/cua-cuon-can-tho", label: "Xem Cửa Cuốn Cần Thơ" },
    // Real installs from the công trình library, hand-picked per category.
    // `label` describes only what the photo actually shows — colour, form and
    // setting. It never claims a material or brand that can't be seen, so the
    // "ảnh thực tế, không phải ảnh mẫu" promise holds everywhere on the site.
    showcase: [
      { slug: "p01-cc-nan-bac", label: "Cửa cuốn nan nhôm bạc" },
      { slug: "p24-cc-xam-duc-lo", label: "Cửa cuốn khe thoáng xám" },
      { slug: "p07-cc-kem-san-gach", label: "Cửa cuốn kem nhà phố" },
      { slug: "p31-xuong-cc-xanh", label: "Cửa cuốn nhà xưởng khổ lớn" },
    ],
    // `image: ""` = render as a text chip, not a card. The supplier catalogue
    // photos that used to sit here carried a competitor's watermark; the cards
    // above come from `showcase` (real HTP installs) instead.
    subtypes: [
      { name: "Cửa Cuốn Nhôm Công Nghệ Đức", image: "" },
      { name: "Cửa Cuốn Thép Sơn Tĩnh Điện", image: "" },
      { name: "Cửa Cuốn Tấm Liền", image: "" },
      { name: "Cửa Cuốn Song Ngang, Mắt Võng", image: "" },
      { name: "Cửa Cuốn Inox SUS 304", image: "" },
      { name: "Cửa Cuốn Tole Công Nghệ Đài Loan", image: "" },
      // Both priced in the 10/11/2026 catalog (p.3) and on /bao-gia-cua-cuon-can-tho.
      { name: "Cửa Cuốn Công Nghệ Úc", image: "" },
      { name: "Cửa Cuốn Tole Siêu Trường", image: "" },
      { name: "Cửa Trượt Trần", image: "" },
      { name: "Cửa Cuốn Đóng Đặc Biệt", image: "" },
    ],
  },
  {
    id: "cua-nhom-kinh",
    name: "Cửa Nhôm Kính",
    tagline: "Sang trọng – Cách âm – Cách nhiệt",
    priceFrom: "từ 1.200.000đ/m²",
    pageLink: { href: "/cua-nhom-kinh-can-tho", label: "Xem Cửa Nhôm Kính Cần Thơ" },
    showcase: [
      { slug: "nk23-cua-nhom-kinh-doi-xam", label: "Cửa đi nhôm kính 2 cánh" },
      { slug: "nk38-cua-nhom-4-canh-xam", label: "Cửa đi nhôm kính 4 cánh" },
      { slug: "nk42-cua-so-nhom-can", label: "Cửa sổ nhôm kính" },
      { slug: "nk27-nha-kinh-be-nuoc", label: "Mặt dựng kính nhà phố" },
    ],
    subtypes: [
      { name: "Hệ Cửa Đi", image: "" },
      { name: "Hệ Cửa Sổ", image: "" },
      { name: "Hệ Mặt Dựng", image: "" },
    ],
  },
  {
    id: "lan-can-cau-thang",
    name: "Lan Can – Cầu Thang Kính",
    tagline: "Kính cường lực – Tay vịn gỗ hoặc nhôm – Thoáng và an toàn",
    priceFrom: "từ 1.950.000đ/m²",
    // Hughie, 24/11/2026: a lan can click opens the old site's lan can photos on /san-pham.
    // /lan-can-nhom-kinh-can-tho stays live, linked from the footer and, since 18/12/2026,
    // from the Sản Phẩm menu.
    pageLink: {
      href: "/san-pham#lan-can-cau-thang",
      label: "Xem Lan Can – Cầu Thang Kính",
    },
    showcase: [
      { slug: "nk36-lan-can-ban-cong-go", label: "Lan can kính ban công" },
      { slug: "nk47-lan-can-thang-kinh", label: "Lan can kính cầu thang" },
      { slug: "nk10-369-nguyen-van-cu-thang-kinh", label: "Cầu thang kính cong" },
      { slug: "nk21-lan-can-cong-decor-vang", label: "Lan can kính cong" },
    ],
    subtypes: [
      { name: "Lan Can Kính Ban Công", image: "" },
      { name: "Lan Can – Cầu Thang Kính", image: "" },
      { name: "Tay Vịn Gỗ / Nhôm 3D", image: "" },
      { name: "Vách Kính Cường Lực", image: "" },
    ],
  },
  {
    id: "cua-keo",
    name: "Cửa Kéo",
    tagline: "Bền bỉ – Chống đột nhập – Phù hợp mặt tiền kinh doanh",
    priceFrom: "từ 540.000đ/m²",
    pageLink: { href: "/cua-keo-can-tho", label: "Xem Cửa Kéo Cần Thơ" },
    showcase: [
      { slug: "p23-keo-xanh-vlxd-linh", label: "Cửa kéo xanh mặt tiền" },
      { slug: "p55-keo-trang-chau-cay", label: "Cửa kéo trắng nhà phố" },
      { slug: "p39-shop-keo-kem-oto", label: "Cửa kéo kem mặt tiền shop" },
      { slug: "p69-day-keo-xanh-xuong", label: "Dãy cửa kéo nhà xưởng" },
    ],
    subtypes: [
      { name: "Cửa Kéo Thép Công Nghệ Đức", image: "" },
      { name: "Cửa Kéo Nhôm Công Nghệ Đức", image: "" },
      { name: "Cửa Kéo Hoa Văn Cổ S9", image: "" },
      { name: "Cửa Kéo Inox", image: "" },
    ],
  },
  {
    id: "motor-binh-luu-dien",
    name: "Motor – Bình Lưu Điện",
    tagline: "Vận hành ổn định – Dự phòng điện – Phụ kiện chính hãng",
    priceFrom: "từ 3.300.000đ/bộ",
    pageLink: { href: "/phu-kien-cua-cuon-can-tho", label: "Xem Phụ Kiện Cửa Cuốn" },
    // No photos: there is no "công trình" for a remote control, and the supplier
    // shots that used to sit here were a competitor's catalogue images. Renders
    // as tiles until the xưởng photographs the units it actually stocks.
    subtypes: [
      { name: "Motor Cửa Cuốn Nhập Khẩu Chính Hãng", image: "" },
      { name: "Bình Lưu Điện Cửa Cuốn", image: "" },
      { name: "Remote Cửa Cuốn", image: "" },
      { name: "Hệ Thống Dừng & Còi Báo Động", image: "" },
    ],
  },
] as const;

export const GALLERY_IMAGES = [
  {
    label: "Lắp đặt cửa cuốn tôle tại mặt tiền thương mại ở Cần Thơ",
    image: "/products/Real cases/Cửa cuốn/3-1765895951.webp",
  },
  {
    label: "Hoàn thiện cửa kéo thép tại mặt tiền kinh doanh Cần Thơ",
    image: "/products/Real cases/Cửa kéo/473695893_122139902930383303_6257649342661743951_n.webp",
  },
  {
    label: "Cửa nhôm kính vân gỗ cao cấp hoàn thiện tại biệt thự Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/5-1765895974.webp",
  },
  {
    label: "Hệ cửa đi nhôm kính 4 cánh lắp đặt tại nhà ở mới xây Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/473672719_122139902384383303_5867355544384530872_n.webp",
  },
  {
    label: "Cửa nhôm kính 4 cánh kiểu Pháp hoàn thiện tại biệt thự Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/473696933_122139902228383303_2083624855929093554_n.webp",
  },
  {
    label: "Cửa nhôm kính trang trí hoa văn vàng cổ điển tại biệt thự Bình Thủy",
    image: "/products/Real cases/Cửa nhôm kính/473709611_122139902666383303_5356222783742316859_n.webp",
  },
  {
    label: "Bàn giao nhà phố Cần Thơ — cửa cuốn & cửa nhôm kính đồng bộ",
    image: "/products/Real cases/Cửa nhôm kính/473835164_122139902996383303_2565169139323727501_n.webp",
  },
  {
    label: "Hệ cửa gấp nhôm kính đồng bộ tại nhà phố mới xây Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/473755384_122139902672383303_419115667892905033_n.webp",
  },
  {
    label: "Lan can kính cầu thang nhôm vân gỗ tại nhà ở Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/480700842_122143773704383303_3629582498489512503_n.webp",
  },
  {
    label: "Lắp đặt cửa sổ nhôm kính tại nhà xưởng công nghiệp Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/9-1765896082.webp",
  },
  {
    label: "Đội kỹ thuật lắp đặt hệ cửa trượt nhôm tại nhà phố Bình Thủy, Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/4-1765895963.webp",
  },
  {
    label: "Thi công hệ cửa nhôm kính tại nhà phố khu đô thị Cần Thơ",
    image: "/products/Real cases/Cửa nhôm kính/7-1765896007.webp",
  },
] as const;
