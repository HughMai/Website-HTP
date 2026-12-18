import { SITE } from "./site-data";

// Asia/Ho_Chi_Minh is UTC+7 all year (Vietnam has no daylight saving), so the shop's
// clock is a fixed offset from UTC and the check needs no time-zone data.
const VN_UTC_OFFSET_MINUTES = 7 * 60;
const MINUTES_PER_DAY = 24 * 60;

function clockMinutes(clock: string): number {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * True from SITE.phoneCloses until SITE.phoneOpens the next morning, Cần Thơ time,
 * whatever time zone the visitor's device is set to.
 */
export function isAfterHours(at: Date): boolean {
  const utc = at.getUTCHours() * 60 + at.getUTCMinutes();
  const local = (utc + VN_UTC_OFFSET_MINUTES) % MINUTES_PER_DAY;
  return local < clockMinutes(SITE.phoneOpens) || local >= clockMinutes(SITE.phoneCloses);
}
