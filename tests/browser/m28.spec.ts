import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("overview, scope and independent release approval", async ({ page }) => {
  await page.goto("/dev/control");
  await page.getByLabel("Activity period").selectOption("7");
  await expect(page.locator(".cc-chart svg")).toHaveCount(7);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Product & AI");
  await click("Pause");
  await page.getByLabel("Reason").fill("Investigate latency");
  await click("Send for review");
  await click("In review");
  await click("Withdraw");
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await click("Review");
  await page.getByLabel("Reason").fill("Reviewed incident");
  await click("Approve");
  await click("Product & AI");
  await expect(page.getByText(/Paused ·/)).toBeVisible();
});
test("mobile case management, keyboard and accessibility", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 830 });
  await page.goto("/dev/control");
  const scan = async () =>
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations.map((v) => v.id);
  await expect(page.locator(".cc-chart")).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320);
  expect(await scan()).toEqual([]);
  await page.getByRole("button", { name: "Navigation" }).click();
  await page
    .getByRole("button", { name: "Support", exact: true })
    .press("Enter");
  await page.getByText("Claim", { exact: true }).click();
  await page.getByRole("textbox").fill("Review ticket");
  await page.getByText("Assign to me").click();
  await page.getByText("Open", { exact: true }).click();
  expect(await scan()).toEqual([]);
  await page.getByRole("textbox").fill("Check prior work");
  await page.getByText("Read notes").click();
  await expect(page.getByText("Review ticket")).toBeVisible();
  await page.getByText("Resolve", { exact: true }).click();
  await page.getByLabel("Case filter").selectOption("resolved");
  await expect(page.getByText(/Creator sign-in assistance/)).toBeVisible();
});
