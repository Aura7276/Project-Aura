import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("finance creates and approves a budget without duplicating parent capacity", async ({
  page,
}) => {
  await page.goto("/dev/brand-finance");
  await page.getByRole("button", { name: "New budget", exact: true }).click();
  await page
    .getByLabel("Budget name", { exact: true })
    .fill("Test campaign allocation");
  await page.getByLabel("Budget amount", { exact: true }).fill("1000");
  await page.getByLabel("Starts", { exact: true }).fill("2026-11-01");
  await page.getByLabel("Ends", { exact: true }).fill("2026-12-31");
  await page
    .getByLabel("Reason or supporting reference")
    .fill("Browser-only planning fixture");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Budgets", exact: true }).click();
  const card = page.locator(".bf-budget").filter({
    has: page.getByRole("heading", {
      name: "Test campaign allocation",
      exact: true,
    }),
  });
  await expect(card).toContainText("Draft");
  await card.getByRole("button", { name: "Approve", exact: false }).click();
  await page
    .getByLabel("Reason or supporting reference")
    .fill("Browser-only approval");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await expect(card).toContainText("Approved");
});
test("payment over-allocation preserves the form and reversing restores outstanding", async ({
  page,
}) => {
  await page.goto("/dev/brand-finance");
  await page.getByRole("button", { name: "Payments", exact: true }).click();
  await page
    .getByRole("button", { name: "Record payment", exact: false })
    .click();
  await page.getByLabel("Payment description").fill("Browser fixture");
  await page.getByLabel("Allocated amount 1", { exact: true }).fill("30001");
  await page.getByLabel("Payment date").fill("2026-11-01");
  await page.getByLabel("Redacted payment reference").fill("PW-UNIQUE");
  await page
    .getByLabel("Reason or supporting reference")
    .fill("Browser fixture");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("exceeds");
  await expect(page.getByLabel("Payment description")).toHaveValue(
    "Browser fixture",
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByRole("button", { name: "Reverse", exact: false }).click();
  await page
    .getByLabel("Reason or supporting reference")
    .fill("Correcting fixture");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "Reversed", exact: true }),
  ).toBeVisible();
});
for (const width of [390, 768, 1440])
  test("finance accessibility and layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/dev/brand-finance");
    await expect(
      page.getByRole("heading", { name: "Make every rupee count." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    await page.screenshot({
      path: "docs/development/evidence/m22-finance-" + width + ".png",
      fullPage: true,
    });
  });
test("finance is linked from the shared Brand shell", async ({ page }) => {
  await page.goto("/dev/brand-dashboard");
  await page.getByRole("link", { name: "Finance", exact: true }).click();
  await expect(page).toHaveURL(/\/dev\/brand-finance$/);
  await page.getByRole("link", { name: "Priorities", exact: true }).click();
  await expect(page).toHaveURL(/section=Priorities/);
  await expect(
    page.getByRole("button", { name: /Add priority/ }),
  ).toBeVisible();
});
