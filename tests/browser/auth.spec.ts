import { test, expect } from "@playwright/test";
test("registration requires a date of birth with no age checkbox", async ({
  page,
}) => {
  await page.goto("/register");
  await expect(page.getByLabel("Email address")).toBeVisible();
  const dob = page.getByLabel("Date of birth");
  await expect(dob).toHaveAttribute("type", "date");
  await expect(dob).toHaveAttribute("required", "");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByText(/at least\s+18/)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Create account", exact: true }),
  ).toBeVisible();
});
test("anonymous workspace access returns to login", async ({ page }) => {
  await page.goto("/workspaces");
  await expect(page).toHaveURL(/\/login\?/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});
