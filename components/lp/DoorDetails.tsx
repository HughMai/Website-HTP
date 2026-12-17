import { Check } from "lucide-react";
import { H2 } from "@/components/bang-gia/parts";
import { Pending, SHOW_PENDING } from "@/components/lp/Pending";
import type { AdLandingPage, LpAssurance, LpOptions, LpPriceRows } from "@/lib/lp-data";
import { cn } from "@/lib/utils";

/*
 * The 17/12/2026 draft blocks of the ad pages (landing-page report §6, asked for by Sett): the
 * options with their "từ" prices, prices by size or thickness, and the worry this door raises.
 * Data: `options`, `rows`, `assurance` in lib/lp-data.ts. AdLanding renders them after the shop
 * section: e2e/ads-landing.spec.ts fixes hero → proof wall → shop as the first three sections.
 *
 * Prices here are the report's Phương án B, not yet chosen: Hughie's 13/11/2026 rule is one "từ"
 * price per family and no price table on an ad page. The "Gated prices" test still passes, but
 * only by its letter (no <table>, no #lp-bang-gia, every figure reads "từ …"). If Sett and Hughie
 * choose B, rewrite that test for it; if A, delete the page's `options`/`rows`.
 */

type Tone = "bg-white" | "bg-slate-50";

/** Same columns for the header and every row, so they line up without a <table>. Fits 360px at 14px. */
const ROW = "grid grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)] gap-x-3";

function OptionCards({ data, tone }: { data: LpOptions; tone: Tone }) {
  return (
    <section className={cn(tone, "py-12 md:py-16")} aria-labelledby="lp-chon-loai">
      <div className="container">
        <h2 id="lp-chon-loai" className={cn(H2, "max-w-3xl text-balance text-brand")}>
          {data.title}
        </h2>
        <p className="mt-3 max-w-2xl text-base text-slate-600">{data.lead}</p>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {data.items.map((item) => (
            <li
              key={item.name}
              className={cn(
                "flex flex-col rounded-2xl border border-brand/10 p-5 md:p-6",
                tone === "bg-white" ? "bg-brand-50/60" : "bg-white"
              )}
            >
              <h3 className="text-xl font-semibold tracking-tight text-brand">{item.name}</h3>
              {item.use && <p className="mt-2 text-base leading-relaxed text-slate-700">{item.use}</p>}
              <ul className="mt-4 space-y-1.5 border-t border-brand/10 pt-4 text-base font-semibold tabular-nums text-brand">
                {item.prices.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {item.pending && <Pending id={item.pending} className="mt-4" />}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-600">{data.note}</p>
        {data.pending && <Pending id={data.pending} className="mt-3 max-w-3xl" />}
      </div>
    </section>
  );
}

/**
 * A three-column price list as a list of rows: the header is for the eye; each cell carries its
 * column name for a screen reader. Worked examples follow, larger: they are the figure a visitor
 * remembers (report §6.3 d). A worked total is only as true as what the rate includes, so while
 * any question on these rows is open, the examples show on the preview only, above its box.
 */
function PriceRows({ data, tone }: { data: LpPriceRows; tone: Tone }) {
  const open = data.pending ?? [];
  const examples = data.examples && (SHOW_PENDING || open.length === 0) ? data.examples : [];
  return (
    <section className={cn(tone, "py-12 md:py-16")} aria-labelledby="lp-gia-tung-loai">
      <div className="container max-w-3xl">
        <h2 id="lp-gia-tung-loai" className={cn(H2, "text-balance text-brand")}>
          {data.title}
        </h2>
        <p className="mt-3 text-base text-slate-600">{data.lead}</p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-brand/10 bg-white">
          <div className={cn(ROW, "bg-brand px-4 py-3 text-sm font-semibold text-white")} aria-hidden>
            {data.columns.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          <ul className="divide-y divide-brand/10">
            {data.rows.map((row) => (
              <li key={row[0]} className={cn(ROW, "px-4 py-3 text-sm text-brand sm:text-base")}>
                {row.map((cell, i) => (
                  <span key={i} className={i === 0 ? "font-semibold" : "tabular-nums"}>
                    <span className="sr-only">{data.columns[i]}: </span>
                    {cell}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4 space-y-1.5 text-sm leading-relaxed text-slate-600">
          {data.notes.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
        {examples.length > 0 && (
          <>
            <p className="mt-8 text-sm font-semibold uppercase tracking-wide text-amber-700">Ví dụ tính tiền</p>
            <ul className="mt-3 space-y-3">
              {examples.map((e) => (
                <li key={e} className="border-l-4 border-amber-400 pl-4 text-base font-semibold leading-snug text-brand md:text-xl">
                  {e}
                </li>
              ))}
            </ul>
          </>
        )}
        {SHOW_PENDING && open.length > 0 && (
          <div className="mt-5 grid gap-3">
            {open.map((id) => (
              <Pending key={id} id={id} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** What the visitor can check or should know, as ticks. Unconfirmed items are pending boxes, never ticks. */
function Assurance({ data, tone }: { data: LpAssurance; tone: Tone }) {
  return (
    <section className={cn(tone, "py-12 md:py-16")} aria-labelledby="lp-nen-biet">
      <div className="container max-w-3xl">
        <h2 id="lp-nen-biet" className={cn(H2, "text-balance text-brand")}>
          {data.title}
        </h2>
        <p className="mt-3 text-base text-slate-600">{data.lead}</p>
        <ul className="mt-6 grid gap-5">
          {data.items.map((item) => (
            <li key={item.title} className="flex gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand">
                <Check className="h-4 w-4 text-amber-400" strokeWidth={3} aria-hidden />
              </span>
              <div>
                <h3 className="text-base font-semibold text-brand">{item.title}</h3>
                <p className="mt-1 text-base leading-relaxed text-slate-700">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
        {SHOW_PENDING && data.pending && data.pending.length > 0 && (
          <div className="mt-5 grid gap-3">
            {data.pending.map((id) => (
              <Pending key={id} id={id} />
            ))}
          </div>
        )}
        {data.closer && <p className="mt-6 text-base font-semibold text-brand">{data.closer}</p>}
      </div>
    </section>
  );
}

/**
 * Whichever draft blocks a page has, in this order, as direct children of <main>. The bands
 * alternate and the last one is tinted, because 3 ĐÚNG, the section after it, is white.
 */
export function DoorDetails({ page }: { page: AdLandingPage }) {
  const { options, rows, assurance } = page;
  const blocks: ((tone: Tone) => JSX.Element)[] = [];
  if (options) blocks.push((tone) => <OptionCards key="lp-chon-loai" data={options} tone={tone} />);
  if (rows) blocks.push((tone) => <PriceRows key="lp-gia-tung-loai" data={rows} tone={tone} />);
  if (assurance) blocks.push((tone) => <Assurance key="lp-nen-biet" data={assurance} tone={tone} />);
  return <>{blocks.map((block, i) => block((blocks.length - 1 - i) % 2 === 0 ? "bg-slate-50" : "bg-white"))}</>;
}
