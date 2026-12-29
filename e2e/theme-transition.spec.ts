import { test, expect } from "@playwright/test";
test("theme crossfades from both controls and skips motion when requested", async ({
  page,
}) => {
  await page.goto("/web");
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Settings").click();
  await button("Dark appearance").waitFor();
  await page.evaluate(() => {
    document.addEventListener("animationstart", (e) => {
      if (
        e.animationName.includes("fade-in") &&
        e.pseudoElement === "::view-transition-new(root)"
      )
        document.body.dataset.fades = String(
          Number(document.body.dataset.fades ?? 0) + 1,
        );
    });
  });
  await button("Toggle theme").click();
  await expect(page.locator("body")).toHaveAttribute("data-fades", "1");
  await expect(page.locator("html")).not.toHaveClass(/ino-theme-switch/);
  await button("Light appearance").click();
  await expect(page.locator("body")).toHaveAttribute("data-fades", "2");
  await expect(page.locator("html")).not.toHaveClass(/ino-theme-switch/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button("Dark appearance").click();
  await expect(page.getByTestId("workspace-sidebar")).toHaveCSS(
    "background-color",
    "rgba(23, 25, 31, 0.75)",
  );
  await expect(page.locator("body")).toHaveAttribute("data-fades", "2");
});
