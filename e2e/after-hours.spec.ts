import { expect, test } from "@playwright/test";
import { SITE } from "../lib/site-data";
import { isAfterHours } from "../lib/working-hours";

/*
 * One set of promises that matches the hours (audit 18/12/2026): the phones are answered
 * SITE.phoneOpens–SITE.phoneCloses, Cần Thơ time, and the site says so after closing instead
 * of "Gọi ngay". page.clock.setFixedTime fakes Date in the browser only; these tests send no
 * lead, so the server's own clock never matters.
 */

// Today in Cần Thơ (UTC+7, no daylight saving). Only the time of day is faked, so the page
// never lands in another year than the one it was built in (the footer prints the year).
const TODAY = new Date(Date.now() + 7 * 60 * 60_000).toISOString().slice(0, 10);
// hh:mm today, Cần Thơ time.
const vn = (hh: number, mm: number) =>
  new Date(`${TODAY}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+07:00`);
const MINUTE = 60_000;
const NIGHT = vn(20, 0);
const DAY = vn(10, 0);
// LP_FORM.afterHours and the ad pages' fixed line (lib/lp-data.ts AFTER_HOURS_NOTE).
const NOTE = `Gửi sau ${SITE.phoneCloses}, 9 giờ sáng mai có giá`;

test.describe("isAfterHours (lib/working-hours.ts)", () => {
  test("closed from SITE.phoneCloses until SITE.phoneOpens, Cần Thơ time", () => {
    const [openH, openM] = SITE.phoneOpens.split(":").map(Number);
    const [closeH, closeM] = SITE.phoneCloses.split(":").map(Number);
    const opens = vn(openH, openM);
    const closes = vn(closeH, closeM);

    expect(isAfterHours(new Date(opens.getTime() - MINUTE))).toBe(true);
    expect(isAfterHours(opens)).toBe(false);
    expect(isAfterHours(DAY)).toBe(false);
    expect(isAfterHours(new Date(closes.getTime() - MINUTE))).toBe(false);
    expect(isAfterHours(closes)).toBe(true);
    expect(isAfterHours(NIGHT)).toBe(true);
    expect(isAfterHours(vn(0, 0))).toBe(true);
    expect(isAfterHours(vn(23, 59))).toBe(true);
  });
});

test.describe("After hours on a 390×844 phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("in the evening the call button names the opening time, and the forms say when the price comes", async ({
    page,
  }) => {
    await page.clock.setFixedTime(NIGHT);
    await page.goto("/cua-cuon-ninh-kieu");
    const callBar = page.locator('[data-track="sticky_bar"]');
    const call = callBar.locator('a[href^="tel:"]');
    await expect(call).toContainText(`Gọi từ ${SITE.phoneOpens}`);
    await expect(callBar).not.toContainText("Gọi ngay");
    // Zalo, which takes a message at any hour, is still in the bar.
    await expect(callBar.locator('a[href*="zalo.me"]')).toBeVisible();

    // Under the hero card's button.
    await expect(page.locator("[data-zalo-card]").getByText(NOTE)).toBeVisible();
    // Under the field that "Nhận giá" opens above the bar.
    await page.evaluate(() => {
      const card = document.querySelector("[data-zalo-card]")!;
      window.scrollTo(0, card.getBoundingClientRect().bottom + window.scrollY + 200);
    });
    await callBar.getByRole("button", { name: "Nhận giá" }).click();
    await expect(page.locator('[data-track="sticky_zalo"]').getByText(NOTE)).toBeVisible();
  });

  test("in working hours the bar says Gọi ngay and no after-hours line shows", async ({ page }) => {
    await page.clock.setFixedTime(DAY);
    await page.goto("/cua-cuon-ninh-kieu");
    // "Gọi ngay" appears only once the page has read the clock, so the check below is not
    // made before the after-hours line could have appeared.
    await expect(page.locator('[data-track="sticky_bar"] a[href^="tel:"]')).toContainText("Gọi ngay");
    await expect(page.getByText(NOTE)).toHaveCount(0);
  });

  test("the price list needs no after-hours line: the Zalo bot sends it at any hour", async ({ page }) => {
    await page.clock.setFixedTime(NIGHT);
    await page.goto("/bang-gia-cua-keo-can-tho");
    await expect(page.locator('[data-track="sticky_bar"] a[href^="tel:"]')).toContainText(
      `Gọi từ ${SITE.phoneOpens}`
    );
    await expect(page.getByText(NOTE)).toHaveCount(0);
  });

  test("the homepage's forms say when the price comes", async ({ page }) => {
    await page.clock.setFixedTime(NIGHT);
    await page.goto("/");
    await expect(page.locator("#trang-chu").getByText(NOTE)).toBeVisible();
  });

  test("an ad page keeps its one fixed line under the title, and adds nothing after hours", async ({ page }) => {
    await page.clock.setFixedTime(NIGHT);
    await page.goto("/lp/cua-keo-can-tho");
    // The bottom field is drawn only after hydration, so the page has read the clock by now.
    await expect(page.locator('[data-track="sticky_zalo"]')).toHaveCount(1);
    await expect(page.locator("#nhan-bao-gia").getByText(NOTE)).toHaveCount(1);
    await expect(page.locator('[data-track="sticky_zalo"]').getByText(NOTE)).toHaveCount(0);
  });
});
