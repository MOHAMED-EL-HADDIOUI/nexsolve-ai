import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("signup page renders and validates", async ({ page }) => {
    await page.goto("/auth/signup");
    await expect(page.getByRole("heading", { name: /sign up|create account/i })).toBeVisible();

    // Submit empty form
    await page.getByRole("button", { name: /sign up|create/i }).click();
    await expect(page.getByText(/required|email/i)).toBeVisible();
  });

  test("signin page renders", async ({ page }) => {
    await page.goto("/auth/signin");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  test("invalid credentials shows error", async ({ page }) => {
    await page.goto("/auth/signin");
    await page.getByLabel(/email/i).fill("notexist@example.com");
    await page.getByLabel(/password/i).fill("wrongpassword");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText(/invalid|error|incorrect/i).first()).toBeVisible({ timeout: 5000 });
  });
});
