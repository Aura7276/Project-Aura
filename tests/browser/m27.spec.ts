import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("a plan preference never starts a subscription", async ({ page }) => {
  await page.goto("/dev/billing");
  await page.getByLabel("Preview workspace").selectOption("brand");
  await page.getByText("Compare plans").click();
  await page.getByText("Annual", { exact: true }).click();
  await page.getByText("Save preference", { exact: true }).first().click();
  await expect(page.getByRole("dialog")).toContainText("won’t be charged");
  await page.getByText("Confirm preference").click();
  await expect(page.getByText("Brand Growth · annual")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Brand Free" })).toBeVisible();
  await page.getByText("Remove", { exact: true }).click();
  await page.getByText("Confirm removal").click();
  await expect(page.getByText("Brand Growth · annual")).toHaveCount(0);
});
test("mobile trial confirmation, cancellation and history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("/dev/billing");
  await expect(page.getByText("Creator Free", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320);
  const scan = async () =>
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations.map((v) => v.id);
  expect(await scan()).toEqual([]);
  await page.getByText("Compare plans").press("Enter");
  await page.getByText(/Try for/).click();
  expect(await scan()).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByText(/Try for/).click();
  await page.getByText("Start trial", { exact: true }).click();
  await page.getByText("End trial", { exact: true }).click();
  await page.getByText("End now", { exact: true }).click();
  await page.getByText("Billing history").click();
  await expect(page.getByText("Trial ended · Creator Pro")).toBeVisible();
  await expect(page.getByText("No statements yet")).toBeVisible();
});
test("agency plans stay separate from creator and brand offerings", async ({
  page,
}) => {
  await page.goto("/dev/billing");
  await page.getByLabel("Preview workspace").selectOption("agency");
  await page.getByText("Compare plans").click();
  await expect(page.getByText("Agency Pro", { exact: true })).toBeVisible();
  await expect(page.getByText("Brand Pro", { exact: true })).toHaveCount(0);
});
