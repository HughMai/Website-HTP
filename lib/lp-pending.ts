/*
 * Facts the ad pages (/lp/*) need that Hughie has not confirmed yet. Nothing here is published
 * as fact: each entry shows on a Vercel preview (and in `npm run dev`) as a dashed amber box,
 * "Chờ Hughie xác nhận: …" (components/lp/Pending.tsx), at the spot on the page that needs it.
 * Every other build, production included, hides every box.
 *
 * FILL EVERY ENTRY BEFORE THIS IS MERGED. For each one: write the confirmed fact into the page
 * copy in lib/lp-data.ts (or drop the item if the answer is no), then delete the entry here;
 * TypeScript then points at every `pending` that still names it.
 *
 * `ask` is the question for Hughie. `draft`, where there is one, is the sentence the page would
 * print if the answer is yes. It is shown on the preview inside the box only, never as page copy.
 * No entry may hold a price figure or a warranty term: both come from lib/bang-gia-data.ts and
 * WARRANTY_TERMS once confirmed.
 */
export type LpPendingFact = { ask: string; draft?: string };

export const LP_PENDING = {
  // ── cửa cuốn ──────────────────────────────────────────────────────────────
  motorBrand: {
    ask: "Hãng motor bên em lắp cho cửa cuốn (một hay nhiều hãng), và motor cửa Úc là hãng nào.",
  },
  manualOpen: {
    ask: "Cúp điện mà bình lưu điện đã hết thì mở cửa cuốn bằng tay cách nào (dây xích, chốt giật hay cách khác). Lúc bàn giao, thợ có chỉ cả nhà cách mở không?",
    draft: "Bình hết điện thì mở cửa bằng tay: [cách mở]. Lúc bàn giao, thợ chỉ cả nhà cách mở.",
  },
  buttonHeight: {
    ask: "Thợ có gắn nút bấm trên tường cao từ 1,4 m trở lên để trẻ nhỏ không với tới không?",
    draft: "Gắn nút bấm cao từ 1,4 m, trẻ nhỏ không với tới.",
  },
  obstacleStop: {
    ask: "Motor bên em lắp có tự dừng và chạy ngược lên khi cửa chạm vật cản không? Loại nào có, có lắp thêm cảm biến không, giá ra sao? Thợ có thử trước mặt khách lúc bàn giao không? Nếu có, câu này cũng nên thành một câu hỏi đáp.",
    draft: "Cho cửa chạm vật cản trước mặt anh chị: cửa phải dừng và chạy ngược lên.",
  },
  batteryPrice: {
    ask: "Giá bình lưu điện (loại YH và SH): bảng giá đang để trống ô giá.",
  },
  batteryTest: {
    ask: "Nên dặn khách thử bình lưu điện bao lâu một lần (mỗi tháng, hay 2–3 tháng một lần)?",
    draft: "Mỗi [x] tháng, cúp cầu dao cho cửa chạy bằng bình một lần, để biết bình còn tốt.",
  },

  // ── cửa nhôm kính ─────────────────────────────────────────────────────────
  nkNhap: {
    ask: "“Nhôm Nhập” là nhôm của hãng nào, nhập từ nước nào, có giấy tờ gì đi kèm?",
  },
  maxproUse: {
    ask: "Một câu: nhôm Maxpro hệ 55, 65, 83 hợp cửa nào, công trình nào?",
  },
  nkIncluded: {
    ask: "Giá m² cửa nhôm kính đã gồm phụ kiện (bản lề, khóa, tay nắm) chưa? Vận chuyển ngoài Cần Thơ và tháo cửa cũ tính sao?",
  },
  fittingsBrand: {
    ask: "Phụ kiện cửa nhôm kính là của hãng nào, và báo giá có ghi tên hãng không?",
    draft: "Phụ kiện: bản lề, khóa, tay nắm đúng hãng ghi trên báo giá.",
  },
  caliper: {
    ask: "Lúc giao cửa, thợ có đo độ dày thanh nhôm bằng thước kẹp trước mặt khách không? Sai số cho phép bao nhiêu?",
    draft: "Độ dày nhôm: thợ đo thanh nhôm bằng thước kẹp trước mặt anh chị. Số đo phải khớp số ghi trên báo giá.",
  },
  glassLabel: {
    ask: "Tấm kính có nhãn của nhà sản xuất ở góc không (ghi loại kính, độ dày), để khách tự kiểm?",
    draft: "Kính: nhãn nhà sản xuất ở góc tấm kính ghi loại kính và độ dày, đúng như báo giá.",
  },
  waterTest: {
    ask: "Thợ có xịt nước thử cửa lùa, cửa sổ trước khi bàn giao không? Mép tường, lỗ thoát nước làm sao để mưa tạt không vào? Nếu có, câu “Mưa tạt có vào nước không?” cũng nên thành một câu hỏi đáp.",
    draft: "Nước mưa: thợ xịt nước thử cửa lùa, cửa sổ trước khi bàn giao.",
  },
  nkPhotoSpecs: {
    ask: "Thông số của từng ảnh công trình nhôm kính trên trang này (hệ nhôm, độ dày thanh, loại kính), để ghi dưới ảnh.",
  },

  // ── cửa kéo ───────────────────────────────────────────────────────────────
  keoIncluded: {
    ask: "Giá cửa kéo theo m² đã gồm ray, khóa, con lăn chưa? Có khoản nào cộng thêm không? Cần biết để hai ví dụ tính tiền ở trên đúng số tiền khách trả; trang thật chỉ hiện hai ví dụ này sau khi có câu trả lời.",
  },

  // ── chung ─────────────────────────────────────────────────────────────────
  coCq: {
    ask: "Mỗi bộ cửa có kèm giấy CO/CQ (chứng nhận xuất xứ, chất lượng) không, kể cả cửa kéo sắt và nhôm Việt? Có thì thêm lại câu “có CO/CQ để anh chị đối chiếu”.",
  },
  mitadoorPaper: {
    ask: "Có ảnh giấy ủy quyền đại lý của Mitadoor để đăng trên trang này không?",
    draft: "Giấy ủy quyền đại lý của Mitadoor: [ảnh giấy].",
  },
} satisfies Record<string, LpPendingFact>;

export type LpPendingKey = keyof typeof LP_PENDING;
