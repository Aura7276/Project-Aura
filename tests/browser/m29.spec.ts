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
    ).violations.map((x) => x.id),
  ).toEqual([]);
}
test("mobile report, status and keyboard appeal", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 810 });
  await p.goto("/dev/trust");
  await expect(p.locator(".tr-hero")).toBeVisible();
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(320);
  await scan(p);
  await button(p, "Report a concern").press("Enter");
  await p.getByLabel("Who’s involved?").selectOption("studio");
  await p.getByLabel("Reason").selectOption("fees");
  await p.getByLabel("Details", { exact: false }).fill("Asked for a deposit");
  await scan(p);
  await button(p, "Send report").click();
  await expect(p.getByRole("status")).toContainText("Report received");
  await p.getByText(/Received content notice/i).click();
  await button(p, "Appeal decision").click();
  await p.getByRole("textbox").fill("I have permission to use this audio.");
  await button(p, "Submit appeal").click();
  await expect(p.getByRole("status")).toContainText("independent review");
});
test("outreach blocks and private collaboration feedback", async ({
  page: p,
}) => {
  await p.goto("/dev/trust");
  await button(p, "Connections").click();
  await button(p, "Block").click();
  await button(p, "Block outreach").click();
  await expect(button(p, "Unblock")).toBeVisible();
  await button(p, "Feedback").click();
  await button(p, "Write feedback").click();
  await p.getByRole("textbox").fill("Excellent direction on the brief.");
  await p.getByRole("checkbox").check();
  await button(p, "Share feedback").click();
  await expect(p.getByText("Excellent direction on the brief.")).toBeVisible();
  await expect(button(p, "Write feedback")).toHaveCount(0);
});
test("reviewer access purpose, explicit human decision and confirmation", async ({
  page: p,
}) => {
  await p.goto("/dev/trust");
  await button(p, "Reviewer view").click();
  await p.getByText(/commercial · upfront fees/i).click();
  await p.getByLabel("Access purpose").fill("Investigate reported fee");
  await button(p, "Open and assign to me").click();
  await p
    .getByRole("combobox", { name: "Action", exact: true })
    .selectOption("warn");
  await p.getByLabel("Internal reasoning").fill("Payment requested");
  await p
    .getByLabel("Notice for the affected party")
    .fill("Remove the deposit request.");
  await scan(p);
  await button(p, "Record decision").click();
  await expect(p.getByRole("checkbox")).toBeVisible();
  await p.getByRole("checkbox").check();
  await button(p, "Record decision").click();
  await expect(p.getByText("No reviews waiting.")).toBeVisible();
});
