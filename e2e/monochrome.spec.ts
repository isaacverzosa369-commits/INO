import { test, expect } from "@playwright/test";

test("welcome and workspace use neutral colors in both themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const nonNeutral = () =>
    page.evaluate(() => {
      const findings: string[] = [];
      for (const element of document.querySelectorAll("body *")) {
        const style = getComputedStyle(element);
        for (const property of [
          "color",
          "backgroundColor",
          "borderTopColor",
          "fill",
          "stroke",
        ] as const) {
          const value = style[property];
          const match = value.match(
            /^rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/,
          );
          if (match && (match[1] !== match[2] || match[2] !== match[3]))
            findings.push(`${element.tagName} ${property}: ${value}`);
        }
      }
      return [...new Set(findings)];
    });
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in", exact: true });
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveCSS("background-color", "rgb(255, 255, 255)");
  expect(await nonNeutral()).toEqual([]);
  await page
    .getByRole("button", { name: "Continue on this device", exact: true })
    .click();
  await expect(
    page.getByText("Your internship, in focus.", { exact: true }),
  ).toBeVisible();
  expect(await nonNeutral()).toEqual([]);
  await page.getByRole("button", { name: "Toggle theme", exact: true }).click();
  await expect(
    page.getByText("Your internship, in focus.", { exact: true }),
  ).toHaveCSS("color", "rgb(17, 17, 17)");
  expect(await nonNeutral()).toEqual([]);
  await page.reload();
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveCSS("background-color", "rgb(17, 17, 17)");
  expect(await nonNeutral()).toEqual([]);
});
