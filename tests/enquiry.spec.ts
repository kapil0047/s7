import { test, expect } from "@playwright/test";

const valid = {
  services: [{ slug: "concierge", subServices: [], details: {}, notes: "" }],
  destination: "", dateFrom: "", dateTo: "", timeSlot: "", budget: "", adults: 2, children: 0,
  requirements: "Automated test enquiry — please ignore.",
  name: "Playwright Test", phone: "+91 90000 00000", email: "e2e@example.test",
  contactMethod: "Email", consent: true, sourcePage: "e2e",
};

test.describe("enquiry API", () => {
  test("rejects invalid payloads with 422", async ({ request }) => {
    const res = await request.post("/api/enquiries", { data: { name: "x" } });
    expect(res.status()).toBe(422);
  });

  test("rejects unknown services", async ({ request }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid, services: [{ ...valid.services[0], slug: "made-up" }] } });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test("stores a valid enquiry and returns an ID", async ({ request }) => {
    const res = await request.post("/api/enquiries", { data: valid });
    const body = await res.json();
    expect(res.status(), JSON.stringify(body)).toBe(201);
    expect(body.id).toMatch(/^S7-\d{6}-[A-Z0-9]{5}$/);
    const page = await request.get(`/enquiry-success?id=${body.id}`);
    expect(await page.text()).toContain(body.id);
  });

  test("success page does not confirm unknown IDs", async ({ page }) => {
    await page.goto("/enquiry-success?id=S7-000000-AAAAA");
    await expect(page.getByText("S7-000000-AAAAA")).toHaveCount(0);
  });
});

test("My S7 Plan wizard submits a real enquiry", async ({ page }) => {
  await page.goto("/enquire");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Please choose at least one service")).toBeVisible();
  await page.getByRole("button", { name: /Food & Dining/ }).click();
  await page.getByRole("button", { name: /Wellness & Spa/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Preferred destination").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Full name").fill("Playwright Wizard");
  await page.getByLabel("Mobile number").fill("+91 90000 00001");
  await page.getByLabel("Email address").fill("wizard@example.test");
  await page.locator("label.chip", { hasText: "Email" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Review your plan" })).toBeVisible();
  await expect(page.getByText("not a booking")).toBeVisible();
  await page.getByRole("button", { name: "Submit Enquiry" }).click();
  await page.waitForURL(/enquiry-success\?id=S7-/);
  const id = new URL(page.url()).searchParams.get("id")!;
  await expect(page.getByText(id).first()).toBeVisible();
  await expect(page.getByText(/not yet confirmed/i).first()).toBeVisible();
  // No personal data should remain in localStorage.
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain("wizard@example.test");
  expect(stored).not.toContain("Playwright Wizard");
});
