import { test, expect, devices } from "@playwright/test";

for (const device of ["iPhone 13", "iPad Pro 11 landscape", "Desktop Chrome"]) {
  test(
    device + " uses the appropriate workspace navigation",
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...devices[device], baseURL });
      await page.goto("/web");
      await page
        .getByRole("button", {
          name: /Open a local workspace|Continue on this device/,
        })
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
      const add = page.getByRole("button", { name: "Quick add", exact: true });
      if (device !== "Desktop Chrome") {
        await expect(add).toHaveCSS("border-top-width", "3px");
        if (device === "iPhone 13") {
          await page
            .getByRole("button", { name: "Attendance", exact: true })
            .click();
          await page.setViewportSize({ width: 390, height: 490 });
          await expect(
            page.getByText("Time tracker", { exact: true }),
          ).toBeVisible();
          await expect(add).toHaveCSS("border-top-color", "rgb(255, 255, 255)");
          await page.screenshot({ path: "artifacts/quick-add-light.png" });
          await page.getByRole("button", { name: "Toggle theme" }).click();
          await expect(add).toHaveCSS("border-top-color", "rgb(25, 25, 25)");
          await page.waitForTimeout(650);
          await page.screenshot({ path: "artifacts/quick-add-dark.png" });
        }
      }
      await add.click();
      await expect(
        page.getByRole("button", { name: "Close quick add" }),
      ).toBeVisible();
      await page.close();
    },
  );
}
