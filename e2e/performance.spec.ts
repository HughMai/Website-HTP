import { expect, test, type Page } from "@playwright/test";

/**
 * Audit 18/12/2026, item 4: the homepage shows its content without waiting for JavaScript, and a
 * phone downloads photos sized for its screen.
 */

const PHONE = { width: 390, height: 844 };
/** iPhone 13 metrics, as in mobile.spec.ts: a 3× screen asks for the widest copies. */
const IPHONE = { viewport: PHONE, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
/** The most a phone may download for one photo. Some originals run past 1 MB. */
const MAX_PHOTO_BYTES = 300 * 1024;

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

/** Scroll the whole page, so every lazy photo gets its turn to load. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  await page.waitForTimeout(300);
}

/** Every image the page downloads, by URL, with its size in bytes (NaN if unreadable). */
function recordImages(page: Page) {
  const bytes = new Map<string, Promise<number>>();
  page.on("response", (res) => {
    if (res.request().resourceType() !== "image" || bytes.has(res.url())) return;
    bytes.set(
      res.url(),
      res.body().then(
        (b) => b.length,
        () => Number.NaN
      )
    );
  });
  return bytes;
}

test.describe("Homepage photos on a phone", () => {
  test.use(IPHONE);

  test("product cards load one of their own copies, none over 300 KB", async ({ page }) => {
    const downloaded = recordImages(page);
    await page.goto("/");

    const photos = page.locator("#san-pham ul img");
    const count = await photos.count();
    expect(count, "the product rows show job photos").toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const img = photos.nth(i);
      // Scrolls the page and the row, which slides sideways on a phone.
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBe(true);
      const { srcset, current } = await img.evaluate((el: HTMLImageElement) => ({
        srcset: el.srcset,
        current: el.currentSrc,
      }));
      expect(srcset, `photo ${i + 1} lists its copies by width`).toMatch(/\.webp \d+w/);
      const copies = srcset
        .split(",")
        .map((candidate) => new URL(candidate.trim().split(/\s+/)[0], page.url()).href);
      expect(copies.every((url) => url.endsWith(".webp")), srcset).toBe(true);
      expect(copies, "the photo shown is one of its copies").toContain(current);
      const size = await downloaded.get(current);
      expect(size, `${current} was downloaded`).toBeDefined();
      expect(size!, current).toBeLessThanOrEqual(MAX_PHOTO_BYTES);
    }
  });

  test("the hero's desktop-only shots download nothing", async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (req) => {
      if (req.resourceType() === "image") requested.push(req.url());
    });
    await page.goto("/");
    await scrollThrough(page);

    const shots = page.locator("#trang-chu picture img");
    expect(await shots.count(), "the hero has its shots").toBeGreaterThan(0);
    for (const src of await shots.evaluateAll((els: HTMLImageElement[]) => els.map((el) => el.currentSrc))) {
      expect(src, "below 1024px a shot keeps its blank inline image").toMatch(/^(data:|$)/);
    }
    // A preload, or a shot that picked a copy, fetches a job photo that no <img> on the page shows.
    const shown = new Set(
      await page.locator("img").evaluateAll((els: HTMLImageElement[]) => els.map((el) => el.currentSrc))
    );
    const unshown = requested.filter((url) => new URL(url).pathname.startsWith("/cong-trinh/") && !shown.has(url));
    expect(unshown, "job photos downloaded but shown nowhere").toEqual([]);
  });
});

test.describe("Homepage hero on a desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("both shots show a WebP copy, the first at high priority", async ({ page }) => {
    await page.goto("/");
    const shots = page.locator("#trang-chu picture img");
    await expect(shots.first()).toHaveAttribute("fetchpriority", "high");
    const count = await shots.count();
    expect(count, "the hero has its shots").toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const shot = shots.nth(i);
      // Wider than 1px: a copy, not the blank image phones keep.
      await expect
        .poll(() => shot.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 1))
        .toBe(true);
      expect(await shot.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/-\d+\.webp$/);
    }
  });
});
