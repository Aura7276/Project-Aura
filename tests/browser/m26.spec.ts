import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("scope an invitation, cancel and review activity", async ({ page }) => {
  await page.goto("/dev/team");
  await page.getByRole("button", { name: "Invite people" }).click();
  await page.getByLabel("Work email").fill("test@example.test");
  await page.getByRole("combobox", { name: "Assignment" }).selectOption("2");
  await page
    .getByRole("combobox", { name: "Role", exact: true })
    .selectOption("content");
  await page.getByText("Create invitation", { exact: true }).click();
  await page
    .locator(".tm-row")
    .filter({ hasText: "test@example.test" })
    .click();
  await page.getByText("Cancel invitation", { exact: true }).click();
  await page.getByLabel("Reason").fill("Test cancellation");
  await page.getByText("Confirm · Cancel invitation").click();
  await page.getByRole("button", { name: "Activity" }).click();
  await page.getByText(/Ira Shah · Cancel invitation/).click();
  await expect(page.getByText(/Test cancellation/)).toBeVisible();
});
test("mobile permissions drawer supports keyboard and scoped access controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/dev/team");
  const scan = async () =>
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations.map((v) => v.id);
  await expect(page.locator(".tm-row")).toHaveCount(6);
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320);
  expect(await scan()).toEqual([]);
  await page.getByLabel("Search team").fill("Anaya");
  await page.locator(".tm-row").press("Enter");
  await page.getByText("Suspend", { exact: true }).click();
  await page.getByLabel("Reason").fill("Test");
  expect(await scan()).toEqual([]);
  await page.getByText("Confirm · Suspend").click();
  await expect(page.getByText("suspended", { exact: true })).toBeVisible();
});
