import { test, expect } from "@playwright/test";
import { publicRoutes } from "./routes";

for (const path of publicRoutes) {
  test(`renders ${path} without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("header").first()).toBeVisible();
    await expect(page.locator("footer").first()).toBeVisible();
    expect(await page.locator("link[rel=canonical]").count()).toBe(1);
    await page.waitForLoadState("networkidle");
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("unknown routes return 404", async ({ page }) => {
  expect((await page.goto("/services/not-a-service"))?.status()).toBe(404);
  expect((await page.goto("/nope"))?.status()).toBe(404);
});

test("sitemap and robots", async ({ request }) => {
  const sm = await (await request.get("/sitemap.xml")).text();
  for (const p of publicRoutes) expect(sm).toContain(p === "/" ? "<loc>" : p);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
});

test("service page includes structured data", async ({ page }) => {
  await page.goto("/services/wellness-spa");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((t) => t.includes('"FAQPage"'))).toBe(true);
  expect(ld.some((t) => t.includes('"Service"'))).toBe(true);
});
