import { test, expect, Page } from "@playwright/test";

// Requires a seeded test user: test@nexsolve.dev / TestPassword123!
const TEST_EMAIL = process.env.E2E_EMAIL ?? "test@nexsolve.dev";
const TEST_PASSWORD = process.env.E2E_PASSWORD ?? "TestPassword123!";

async function signIn(page: Page) {
  await page.goto("/auth/signin");
  await page.getByLabel(/email/i).fill(TEST_EMAIL);
  await page.getByLabel(/password/i).fill(TEST_PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/dashboard/, { timeout: 10_000 });
}

test.describe("Problem creation flow", () => {
  test("user can navigate to dashboard after sign-in", async ({ page }) => {
    await signIn(page);
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });

  test("new problem page is accessible", async ({ page }) => {
    await signIn(page);
    await page.goto("/dashboard/new");
    await expect(page.getByLabel(/title/i)).toBeVisible();
    await expect(page.getByLabel(/description/i)).toBeVisible();
  });
});

test.describe("Public share page", () => {
  test("invalid token returns not found", async ({ page }) => {
    await page.goto("/share/invalid-token-xyz");
    await expect(page.getByText(/not found|404|invalid/i).first()).toBeVisible({ timeout: 5000 });
  });
});
