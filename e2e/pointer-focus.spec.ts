import { test, expect } from "@playwright/test";
test.use({ hasTouch: true });
test("login and journal keep keyboard focus rings off tapped fields", async ({
  page,
}) => {
  await page.goto("/web");
  const password = page.getByRole("textbox", { name: "Password", exact: true });
  await password.tap();
  await expect(password).toBeFocused();
  await expect(password).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(password).toBeFocused();
  await expect(password).toHaveCSS("outline-style", "solid");
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await page
    .getByRole("button", { name: "Write an entry", exact: true })
    .click();
  const body = page.getByRole("textbox", {
    name: "Notes & reflections",
    exact: true,
  });
  await body.click();
  await page.keyboard.type("First day");
  await expect(body).toHaveCSS("outline-style", "none");
  await expect(body).toHaveValue("First day");
});
