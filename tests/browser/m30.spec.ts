import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function scan(p: Page) {
  expect(
    (
      await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
}
test("mobile choice withdrawal, cancellation and account confirmation", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 830 });
  await p.goto("/dev/privacy");
  const choice = p.getByRole("switch", { name: "Creator AI assistance" });
  await expect(choice).toBeChecked();
  await scan(p);
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(320);
  await choice.press("Enter");
  await p.keyboard.press("Escape");
  await expect(choice).toBeChecked();
  await choice.click();
  await button(p, "Withdraw permission").click();
  await expect(choice).not.toBeChecked();
  await button(p, "Account closure").click();
  await p.getByText("Delete my account", { exact: true }).click();
  await p.getByRole("textbox").fill("Personal account only");
  await button(p, "Submit request").click();
  await expect(p.getByRole("dialog")).toBeVisible();
  await scan(p);
  await p.getByRole("checkbox").check();
  await button(p, "Submit request").click();
  await expect(p.getByRole("status")).toContainText("Request received");
});
test("customer ticket reaches the illustrative staff desk and gets a response", async ({
  page: p,
}) => {
  await p.goto("/dev/privacy");
  await p.getByRole("button", { name: /My requests/ }).click();
  await button(p, "New ticket").click();
  await p.getByLabel("Subject").fill("Preview question");
  await p
    .getByRole("dialog")
    .locator("textarea")
    .fill("How can I change my settings?");
  await button(p, "Submit request").click();
  await button(p, "Staff view").click();
  await p.getByLabel("Access purpose").fill("Check ticket");
  await button(p, "Open desk").click();
  await p.getByText("Assign to me").first().click();
  await expect(p.getByRole("dialog")).toContainText("Preview question");
  await p
    .getByLabel("Customer-visible response")
    .fill("Open your preferences.");
  await button(p, "Send response").click();
  await button(p, "Customer view").click();
  await p.getByRole("button", { name: /My requests/ }).click();
  await p.getByText("Preview question").click();
  await expect(p.getByRole("dialog")).toContainText("Open your preferences.");
});
test("export, link revocation and versioned register", async ({ page: p }) => {
  await p.goto("/dev/privacy");
  await button(p, "Data rights").click();
  await button(p, "Download summary").click();
  const download = p.waitForEvent("download");
  await button(p, "Download JSON").click();
  expect((await download).suggestedFilename()).toBe(
    "aura-personal-summary.json",
  );
  await button(p, "Sharing & access").click();
  await button(p, "Revoke").click();
  await p.getByRole("dialog").getByText("Revoke", { exact: true }).click();
  await expect(p.getByText("Media kit")).toHaveCount(0);
  await button(p, "Staff view").click();
  await p.getByLabel("Access purpose").fill("Review controls");
  await button(p, "Open desk").click();
  await button(p, "Registers").click();
  await button(p, "Add record").click();
  await p.getByLabel("Title").fill("Example control");
  await p.getByLabel("Responsible owner").fill("Sample owner");
  await p.getByRole("dialog").locator("textarea").fill("Test control");
  await button(p, "Save version").click();
  await expect(p.getByText(/Sample owner · v1/)).toBeVisible();
});
test("help search narrows topics and handles no results", async ({
  page: p,
}) => {
  await p.goto("/support");
  await p.getByLabel("Search help").fill("deposit");
  await expect(p.locator(".care-help details")).toHaveCount(1);
  await p.getByLabel("Search help").fill("xxxxx");
  await expect(p.getByText(/No matching articles/)).toBeVisible();
});
