import { test, expect, devices } from "@playwright/test";

for (const device of ["iPhone 13", "iPad Pro 11 landscape", "Desktop Chrome"]) {
  test(
    device + " uses the appropriate workspace navigation",
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...devices[device], baseURL });
      await page.goto("/web");
      await page
        .getByRole("button", { name: /Open a local workspace/ })
        .click();
      if (device === "Desktop Chrome") {
        await expect(page.getByTestId("workspace-sidebar")).toBeVisible();
        await page.setViewportSize({ width: 800, height: 850 });
        await expect(page.getByTestId("fixed-navigation")).toHaveCSS(
          "position",
          "relative",
        );
        await expect(page.getByTestId("floating-navigation")).toHaveCount(0);
      } else {
        await expect(page.getByTestId("floating-navigation")).toHaveCSS(
          "position",
          "absolute",
        );
      }
      await page
        .getByRole("button", { name: "Quick add", exact: true })
        .click();
      await expect(
        page.getByRole("button", { name: "Close quick add" }),
      ).toBeVisible();
      await page.close();
    },
  );
}
