import { test, expect } from "@playwright/test";
test("dates and attendance times can be selected without typing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/web");
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await page
    .getByRole("button", { name: "Write an entry", exact: true })
    .click();
  const pick = async (label: string, option: string) => {
    await page.getByRole("combobox", { name: label, exact: true }).click();
    await page
      .getByRole("button", { name: "Choose " + option, exact: true })
      .click();
  };
  await pick("Entry date year", "2028");
  await pick("Entry date month", "Feb");
  await pick("Entry date day", "29");
  await pick("Entry date year", "2027");
  await expect(
    page.getByRole("combobox", { name: "Entry date day", exact: true }),
  ).toContainText("28");
  await page
    .getByRole("textbox", { name: "Notes & reflections", exact: true })
    .fill("A date selected with dropdowns.");
  await page.getByRole("button", { name: "Save entry", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Read journal: A date selected with dropdowns.",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("combobox", { name: "Entry date month", exact: true }),
  ).toContainText("Feb");
  await expect(
    page.getByRole("combobox", { name: "Entry date year", exact: true }),
  ).toContainText("2027");
  await page.getByRole("button", { name: "Close editor", exact: true }).click();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await page.getByRole("button", { name: "Manual entry", exact: true }).click();
  const yesterday = new Date(Date.now() - 86400000);
  const [y, m, d] = yesterday
    .toLocaleDateString("en-CA", { timeZone: "Asia/Manila" })
    .split("-");
  await pick("Date year", y);
  await pick(
    "Date month",
    new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", {
      month: "short",
    }),
  );
  await pick("Date day", d);
  await pick("Clock in hour", "12");
  await pick("Clock in period", "AM");
  await pick("Clock out hour", "12");
  await pick("Clock out period", "PM");
  await page.getByRole("textbox", { name: /Unpaid break/ }).fill("0");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("12h 0m", { exact: true }).first()).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await expect(page.getByText("12h 0m", { exact: true }).first()).toBeVisible();
});
test("workspace skeleton appears while fonts load and respects reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.ttf", async (route) => {
    await held;
    await route.continue();
  });
  try {
    await page.goto("/web", { waitUntil: "domcontentloaded" });
    const loader = page.getByRole("progressbar", {
      name: "Loading your INO workspace",
    });
    await expect(loader).toBeVisible();
    await expect(loader).toHaveAttribute("aria-busy", "true");
    await page.waitForTimeout(250);
    await expect(loader.locator("[aria-hidden='true']").first()).toHaveCSS(
      "opacity",
      "1",
    );
    release();
    await expect(loader).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /Open a local workspace/ }),
    ).toBeVisible();
  } finally {
    release();
  }
});
