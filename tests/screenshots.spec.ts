import { test } from "@playwright/test";
import { serviceSlugs } from "./routes";

// Generates the review screenshots in docs/screenshots. Run with: npx playwright test screenshots
const shots = [
  ["home", "/"], ...serviceSlugs.map((s) => [s, `/services/${s}`]),
  ["about", "/about"], ["services", "/services"], ["experiences", "/experiences"], ["gallery", "/gallery"],
  ["enquire", "/enquire"], ["contact", "/contact"], ["admin-login", "/admin/login"],
] as const;

for (const [name, path] of shots) {
  for (const [label, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]] as const) {
    test(`screenshot ${name} ${label}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      // Scroll through once so lazy images load.
      await page.evaluate(async () => {
        document.querySelectorAll("img[loading=lazy]").forEach((i) => ((i as HTMLImageElement).loading = "eager"));
        for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)); }
        window.scrollTo(0, 0);
      });
      await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 30_000 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `docs/screenshots/${label}/${name}.jpg`, fullPage: label === "desktop", type: "jpeg", quality: 72 });
    });
  }
}
