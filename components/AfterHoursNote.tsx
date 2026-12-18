"use client";

import { useAfterHours } from "@/hooks/useAfterHours";
import { cn } from "@/lib/utils";

/**
 * A quote form's after-hours line (LpForm.afterHours in lib/lp-data.ts), shown only while
 * the phones are closed, Cần Thơ time. It appears after hydration, so the server HTML
 * never carries a line that depends on when the page is read.
 */
export function AfterHoursNote({ text, className }: { text: string; className?: string }) {
  const afterHours = useAfterHours();
  if (!afterHours) return null;
  return <p className={cn("text-sm font-medium leading-snug", className)}>{text}</p>;
}
