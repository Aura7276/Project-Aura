import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("filter, mute and clear only matching unread alerts", async ({ page }) => {
  await page.goto("/dev/notifications");
  await page.getByLabel("Search notifications").fill("Fieldwork");
  await page.getByText(/Fieldwork invited/).click();
  await page.getByRole("button", { name: "Mute thread" }).click();
  await expect(page.getByText("Thread muted")).toBeVisible();
  await page.getByText("Mark all as read").click();
  await page.getByRole("button", { name: "Unread 2" }).click();
  await expect(page.locator(".nc-item")).toHaveCount(2);
  await page.getByLabel("Save notification").first().click();
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(page.locator(".nc-item")).toHaveCount(2);
});
test("mobile quiet hours fit and keyboard controls work", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/dev/notifications");
  await expect(page.locator(".nc-item")).toHaveCount(7);
  const scan = async () =>
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
  expect(await scan()).toEqual([]);
  await page.getByRole("button", { name: "Preferences" }).press("Enter");
  await page.getByRole("switch", { name: "Quiet hours" }).click();
  const dialog = page.getByRole("dialog");
  expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
    true,
  );
  expect(await scan()).toEqual([]);
  await page.getByText("Save preferences").click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Preferences" }).click();
  await expect(page.getByRole("switch", { name: "Quiet hours" })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
