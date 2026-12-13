import { test, expect } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";

function localEnv(): Record<string, string> {
  if (!existsSync(".env.local")) return {};
  return Object.fromEntries(
    readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1).trim()];
    }),
  );
}
const env = { ...localEnv(), ...process.env } as Record<string, string | undefined>;

test("admin routes require sign-in", async ({ page, request }) => {
  await page.goto("/admin/enquiries");
  await expect(page).toHaveURL(/\/admin\/login/);
  const csv = await request.get("/admin/enquiries-export", { maxRedirects: 0 });
  expect([302, 303, 307, 401, 403]).toContain(csv.status());
});

test("rejects wrong credentials", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("nobody@example.test");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});

test("local admin can sign in and open enquiries", async ({ page }) => {
  test.skip(!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD, "Local admin credentials not configured");
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(env.ADMIN_EMAIL!);
  await page.getByLabel("Password").fill(env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/admin(\/)?$/);
  await page.goto("/admin/enquiries");
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.getByText(/S7-\d{6}-/).first()).toBeVisible();
});

test("screenshot admin enquiries", async ({ page }) => {
  test.skip(!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD, "Local admin credentials not configured");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(env.ADMIN_EMAIL!);
  await page.getByLabel("Password").fill(env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/admin(\/)?$/);
  await page.screenshot({ path: "docs/screenshots/desktop/admin-overview.jpg", type: "jpeg", quality: 72 });
  await page.goto("/admin/enquiries");
  await page.screenshot({ path: "docs/screenshots/desktop/admin-enquiries.jpg", type: "jpeg", quality: 72 });
  await page.getByText(/S7-\d{6}-/).first().click();
  await page.waitForURL(/\/admin\/enquiries\/S7-/);
  await page.screenshot({ path: "docs/screenshots/desktop/admin-enquiry-detail.jpg", type: "jpeg", quality: 72, fullPage: true });
});
