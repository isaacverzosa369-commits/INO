import { test, expect, devices } from "@playwright/test";

for (const device of ["iPhone 13", "iPad Pro 11 landscape", "Desktop Chrome"]) {
  test(
    device + " uses the appropriate workspace navigation",
    async ({ browser, baseURL }) => {
      const page = await browser.newPage({ ...devices[device], baseURL });
      if (device === "iPad Pro 11 landscape")
        await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/web");
      await page
        .getByRole("button", {
          name: /Open a local workspace|Continue on this device/,
        })
        .click();
      const glass = device === "Desktop Chrome" ? "workspace-sidebar" : "dock-glass";
      await expect(page.getByTestId(glass)).toHaveCSS("backdrop-filter", /blur/);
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
        await expect(page.getByTestId("floating-navigation")).toHaveText("");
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
          await expect(page.getByTestId("light-theme-icon")).toBeVisible();
          const activeIcon = page
            .getByTestId("floating-navigation")
            .locator('[aria-label="Attendance"] svg')
            .first();
          await expect(activeIcon).toBeVisible();
          await expect(activeIcon.locator("..")).toHaveCSS("z-index", "1");
          await page.screenshot({
            path: "artifacts/quick-add-light.png",
            scale: "css",
          });
          await page.getByRole("button", { name: "Toggle theme" }).click();
          await expect(add).toHaveCSS("border-top-color", "rgb(25, 25, 25)");
          await page.waitForTimeout(650);
          await expect(page.getByTestId("dark-theme-icon")).toBeVisible();
          await page.screenshot({
            path: "artifacts/quick-add-dark.png",
            scale: "css",
          });
        }
      }
      await add.click();
      await expect(
        page.getByRole("button", { name: "Close quick add" }),
      ).toBeVisible();
      if (device === "iPhone 13") {
        await page.waitForTimeout(500);
        await page.screenshot({
          path: "artifacts/action-fan.png",
          scale: "css",
        });
        await page.getByRole("button", { name: "Close quick add" }).click();
        await expect(add).toBeVisible();
        await expect(
          page.getByRole("button", { name: "Close quick add" }),
        ).toHaveCount(0);
      } else if (device === "iPad Pro 11 landscape") {
        await page
          .getByRole("button", { name: "Add time manually", exact: true })
          .click();
        await expect(
          page.getByText("Manual attendance", { exact: true }),
        ).toBeVisible();
        await page.getByRole("button", { name: "Cancel", exact: true }).click();
        await add.click();
        await page.getByLabel("Write a journal entry", { exact: true }).click();
        await expect(
          page.getByRole("button", { name: "Close editor" }),
        ).toBeVisible();
      } else if (device === "Desktop Chrome") {
        await expect(page.getByTestId("fixed-navigation")).toContainText(
          "Home",
        );
      }
      await page.close();
    },
  );
}
