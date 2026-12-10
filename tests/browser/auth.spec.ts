import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
test("sign-up starts by asking creator or brand", async ({ page }) => {
  await page.goto("/register");
  await expect(
    page.getByRole("heading", { name: "How will you use AURA?" }),
  ).toBeVisible();
  await expect(page.getByText("Step 1 of 3")).toBeVisible();
  await expect(page.locator(".identity-print")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".error-summary")).toBeFocused();
  await expect(
    page.getByText("Choose one of the two options.", { exact: true }),
  ).toBeVisible();
  await page.getByText("I represent a brand").click();
  await expect(page.locator(".error-summary")).toHaveCount(0);
  await expect(page.getByLabel("I represent a brand")).toBeChecked();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Continue as a brand" }).click();
  await expect(
    page.getByRole("heading", { name: "Set up your brand account" }),
  ).toBeFocused();
  await expect(page.getByLabel("Work email")).toBeVisible();
});

test("sign-up walks through account and profile steps", async ({ page }) => {
  await page.goto("/register?role=creator");
  await expect(
    page.getByRole("heading", { name: "Set up your creator account" }),
  ).toBeVisible();
  await expect(page.getByText("Step 2 of 3")).toBeVisible();
  // Step checks run before moving on, with the server's messages.
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByLabel("Password", { exact: true }).fill("short");
  await expect(page.getByText("7 more characters")).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator(".error-summary")).toContainText(
    "Fix 3 things to continue",
  );
  await expect(
    page.getByText("Re-enter your password.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page.getByLabel("Email address").fill("asha@example.com");
  await page
    .getByLabel("Password", { exact: true })
    .fill("sunrise over goa beach");
  await expect(page.getByText("Strong password")).toBeVisible();
  await page
    .getByLabel("Confirm password", { exact: true })
    .fill("sunrise over goa beach");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "A little about you" }),
  ).toBeFocused();
  await expect(page.locator(".register-recap")).toContainText(
    "asha@example.com",
  );
  const dob = page.getByLabel("Date of birth");
  await expect(dob).toHaveAttribute("type", "date");
  await expect(dob).toHaveAttribute("max", /^\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByLabel("Country")).toHaveValue("IN");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByText(/at least\s+18/)).toHaveCount(0);
  await page.getByLabel("Country").selectOption("BR");
  await page.getByLabel("Date of birth").fill("2999-01-01");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByText("Enter a real date of birth that isn’t in the future.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Enter your name.", { exact: true }),
  ).toBeVisible();
  // Going back keeps everything typed, passwords included.
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Email address")).toHaveValue(
    "asha@example.com",
  );
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue(
    "sunrise over goa beach",
  );
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByLabel("Country")).toHaveValue("BR");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test("anonymous workspace access returns to login", async ({ page }) => {
  await page.goto("/workspaces");
  await expect(page).toHaveURL(/\/login\?/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});
