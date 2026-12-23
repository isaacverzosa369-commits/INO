import { test, expect } from "@playwright/test";

test("INO branding and supplied mascot poses are consistent", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("INO — Internship Notebook & Organizer");
  await expect(
    page.getByRole("link", { name: "Download INO", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".brand-full-name")).toHaveText(
    "Internship Notebook & Organizer",
  );
  await expect(page.locator(".site-header .brand")).toHaveText("INO");
  await expect(page.locator(".hero-mascot")).toHaveAttribute(
    "src",
    /ino-mascot-clipboard/,
  );
  await expect(page.locator(".guide-mascot")).toHaveAttribute(
    "src",
    /ino-mascot-notebook/,
  );
  await expect(page.locator(".preview-greeting img")).toHaveAttribute(
    "src",
    /ino-mascot-wave/,
  );
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.images].every(
          (image) => image.complete && image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
  await page.getByRole("link", { name: "Web app" }).click();
  await expect(page.getByText("INO FOR WEB", { exact: true })).toBeVisible();
  await expect(page.locator(".welcome-art img")).toHaveAttribute(
    "src",
    /ino-mascot-wave/,
  );
  await expect(page.locator(".welcome-art h1")).toHaveText("INO");
});
