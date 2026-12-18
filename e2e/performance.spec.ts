import { expect, test, type Page } from "@playwright/test";

/**
 * Audit 18/12/2026, item 4: the homepage shows its content without waiting for JavaScript.
 */

const PHONE = { width: 390, height: 844 };

/** The homepage sections that used to start at opacity 0 and fade in on scroll (audit C4). */
const SECTIONS = ["#gioi-thieu", "#quy-trinh", "#danh-gia", "#lien-he"];

/**
 * Headings, copy, list items and form controls in `sections` drawn at less than full opacity,
 * their own or an ancestor's. Playwright's toBeVisible() counts opacity 0 as visible, so this
 * measures it. aria-hidden subtrees are skipped: the form's honeypot is invisible on purpose.
 */
function faded(page: Page, sections: string[]) {
  return page.evaluate((selectors) => {
    const out: string[] = [];
    for (const selector of selectors) {
      const root = document.querySelector(selector);
      if (!root) {
        out.push(`${selector} is missing`);
        continue;
      }
      for (const el of root.querySelectorAll("h2, h3, p, li, form, input, button")) {
        if (el.closest('[aria-hidden="true"]')) continue;
        let opacity = 1;
        for (let node: Element | null = el; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
        }
        if (opacity < 1) {
          const text = (el.textContent ?? "").trim().slice(0, 40);
          out.push(`${selector} <${el.tagName.toLowerCase()}> "${text}" at opacity ${opacity.toFixed(2)}`);
        }
      }
    }
    return out;
  }, sections);
}

test.describe("Homepage without JavaScript", () => {
  test.use({ viewport: PHONE, javaScriptEnabled: false });

  test("Giới thiệu, Quy trình, Đánh giá and the last quote form are visible", async ({ page }) => {
    await page.goto("/");
    for (const id of ["#about-heading", "#process-heading", "#testimonials-heading"]) {
      await expect(page.locator(id)).toBeVisible();
    }
    const form = page.locator("#lien-he form");
    await expect(form).toBeVisible();
    await expect(form.locator('input[type="tel"]')).toBeVisible();

    expect(await faded(page, SECTIONS), "server HTML hides nothing behind opacity").toEqual([]);
  });
});

test.describe("Homepage with JavaScript", () => {
  test.use({ viewport: PHONE });

  test("sections below the first screen are opaque before they are scrolled to", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    expect(await faded(page, SECTIONS), "nothing waits for a scroll to become visible").toEqual([]);
  });
});
