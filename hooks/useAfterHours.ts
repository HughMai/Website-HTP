import * as React from "react";
import { isAfterHours } from "@/lib/working-hours";

/**
 * Whether the phones are closed right now, Cần Thơ time (lib/working-hours.ts). null
 * until the page has hydrated: the server can't know when the page will be read, so
 * nothing that depends on the clock is in the HTML. Checked again every minute, so a
 * page left open across closing or opening time changes over by itself.
 */
export function useAfterHours(): boolean | null {
  const [afterHours, setAfterHours] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    const check = () => setAfterHours(isAfterHours(new Date()));
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return afterHours;
}
