import { test, expect } from "@playwright/test";
test("finance preview is unavailable in production", async ({ request }) => {
  const r = await request.get("/dev/brand-finance");
  expect(r.status()).toBe(404);
  expect(await r.text()).not.toContain("Sample production studio");
});
test("finance requires real authentication", async ({ page }) => {
  await page.goto(
    "/brand/workspaces/15000000-0000-4000-8000-000000000001/finance",
  );
  await expect(page).toHaveURL(/\/login/);
});
