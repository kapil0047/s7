import { test, expect } from "@playwright/test";

const widths = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const pages = ["/", "/services", "/services/weddings-events", "/services/concierge", "/enquire", "/contact", "/gallery", "/experiences/royal-rajasthan-escape"];

for (const w of widths) {
  test(`no horizontal overflow at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    for (const p of pages) {
      await page.goto(p);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${p} overflows by ${over}px at ${w}`).toBeLessThanOrEqual(0);
    }
  });
}

test("mobile menu opens and lists services", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: "Mobile" });
  await nav.getByRole("button", { name: /Services/ }).click();
  await expect(nav.getByRole("link", { name: /wellness/i }).first()).toBeVisible();
});
