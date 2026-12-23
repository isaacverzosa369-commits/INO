import { test, expect } from "@playwright/test";

test("welcome form fits mobile and supports password visibility, signup and recovery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await expect(page.getByText("Welcome back.", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const password = page.getByRole("textbox", { name: "Password", exact: true });
  await password.fill("test-only-password");
  await expect(password).toHaveJSProperty("type", "password");
  await page
    .getByRole("button", { name: "Show password", exact: true })
    .click();
  await expect(password).toHaveJSProperty("type", "text");
  await page
    .getByRole("button", { name: "Hide password", exact: true })
    .click();
  await expect(password).toHaveJSProperty("type", "password");
  await page
    .getByRole("button", { name: "Create an account", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Create account", exact: true }),
  ).toBeVisible();
  await expect(password).toHaveValue("");
  await page
    .getByRole("button", { name: "Back to sign in", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Forgot password?", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Send reset link", exact: true }),
  ).toBeVisible();
  await expect(password).toBeHidden();
  await page
    .getByRole("button", { name: "Back to sign in", exact: true })
    .click();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByText("Enter a valid email address.", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Continue on this device", exact: true })
    .click();
  await expect(
    page.getByText("Your internship, in focus.", { exact: true }),
  ).toBeVisible();
});
