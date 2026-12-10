import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
test("registration asks for a date of birth, not an age checkbox", async ({
  page,
}) => {
  await page.goto("/register");
  await expect(page.getByLabel("Email address")).toBeVisible();
  const dob = page.getByLabel("Date of birth");
  await expect(dob).toHaveAttribute("type", "date");
  await expect(dob).toHaveAttribute("required", "");
  await expect(dob).toHaveAttribute("max", /^\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByLabel("Country")).toHaveValue("IN");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByText(/at least\s+18/)).toHaveCount(0);
  await expect(page.locator(".identity-print")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Create account", exact: true }),
  ).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test("sign-up explains each problem and keeps what was typed", async ({
  page,
}) => {
  await page.goto("/register");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByLabel("Full name").fill("Asha Rao");
  await page.getByLabel("Country").selectOption("BR");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByLabel("Confirm password", { exact: true }).fill("other");
  await page.getByLabel("Date of birth").fill("2999-01-01");
  await page.getByRole("button", { name: "Create account" }).click();
  const summary = page.locator(".error-summary");
  await expect(summary).toBeFocused();
  await expect(summary).toContainText("Fix 4 things to continue");
  await expect(page.getByLabel("Email address")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(
    page.getByText("Enter a real date of birth that isn’t in the future.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Use at least 12 characters.", { exact: true }),
  ).toBeVisible();
  // Typed values survive; passwords never do.
  await expect(page.getByLabel("Email address")).toHaveValue("not-an-email");
  await expect(page.getByLabel("Full name")).toHaveValue("Asha Rao");
  await expect(page.getByLabel("Country")).toHaveValue("BR");
  await expect(page.getByLabel("Date of birth")).toHaveValue("2999-01-01");
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  await summary.getByRole("link", { name: /Email address/ }).click();
  await expect(page.getByLabel("Email address")).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test("anonymous workspace access returns to login", async ({ page }) => {
  await page.goto("/workspaces");
  await expect(page).toHaveURL(/\/login\?/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});
