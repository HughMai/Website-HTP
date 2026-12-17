import { LP_PENDING, type LpPendingFact, type LpPendingKey } from "@/lib/lp-pending";
import { cn } from "@/lib/utils";

/**
 * Facts Hughie hasn't confirmed (lib/lp-pending.ts) show on a Vercel preview (VERCEL_ENV, as in
 * lib/env.ts) and in `npm run dev` only. Anything else renders nothing in their place: the
 * production site, and also a build that can't tell where it runs (the CI e2e build, or a
 * deployment without Vercel's system variables), so a box left in by mistake never reaches a
 * customer. Copy around a box stands on facts the site already publishes; copy that needs the
 * answer (a FAQ entry without `a`, worked examples beside open price rows) shows with the boxes
 * only. Server components only: the variables are not readable in the browser.
 */
export const SHOW_PENDING = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

/** A dashed amber box at the spot that needs the fact: the question, and the sentence it would unlock. */
export function Pending({ id, className }: { id: LpPendingKey; className?: string }) {
  if (!SHOW_PENDING) return null;
  const fact: LpPendingFact = LP_PENDING[id];
  return (
    <div
      data-pending={id}
      className={cn(
        "rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-left text-sm leading-snug text-amber-900",
        className
      )}
    >
      <p>
        <span className="font-semibold">Chờ Hughie xác nhận:</span> {fact.ask}
      </p>
      {fact.draft && (
        <p className="mt-1.5 text-amber-800">
          Câu đề xuất, chỉ đăng khi đúng: &ldquo;{fact.draft}&rdquo;
        </p>
      )}
    </div>
  );
}

/** Where a box would crowd the line (a FAQ question): a small dashed tag. */
export function PendingTag({ className }: { className?: string }) {
  if (!SHOW_PENDING) return null;
  return (
    <span
      className={cn(
        "ml-2 inline-block whitespace-nowrap rounded-full border border-dashed border-amber-500 bg-amber-50 px-2 py-0.5 align-middle text-xs font-semibold text-amber-900",
        className
      )}
    >
      Chờ xác nhận
    </span>
  );
}
