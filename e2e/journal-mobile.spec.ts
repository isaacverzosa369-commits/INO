import { test, expect } from "@playwright/test";
test.use({ hasTouch: true });
test("mobile tools stay reachable and journal drafts survive editing and reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && m.text().includes("Unexpected text node"))
      errors.push(m.text());
  });
  await page.addLocatorHandler(
    page.getByRole("button", {
      name: /Open a local workspace|Continue on this device/,
    }),
    async (b) => {
      await b.click();
    },
  );
  await page.goto("/web");
  await expect(
    page.getByRole("button", { name: /Open settings|Leave local workspace/ }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await expect(
    page.getByText("A place for every day.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Profile", exact: true }).click();
  await expect(page).toHaveURL(/\/web\/profile$/);
  await expect(
    page.getByRole("button", { name: "Edit profile" }),
  ).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: "artifacts/profile-mobile.png" });
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "artifacts/profile-dark.png" });
  await page.getByRole("button", { name: "View attendance progress" }).click();
  await expect(page).toHaveURL(/\/attendance$/);
  await page.getByRole("button", { name: "Profile", exact: true }).click();
  await page.getByRole("button", { name: "Edit profile", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Full name" })).toBeVisible();
  for (const [name, value] of [
    ["Full name", "Sam Andrea Dela Cruz"],
    ["About me (optional)", "Learning to build accessible apps."],
    ["Course or program (optional)", "BS Computer Science"],
    ["School or university", "Sample University"],
    ["Company", "Studio"],
    ["Internship position", "Full stack application development intern"],
  ])
    await page.getByRole("textbox", { name, exact: true }).fill(value);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("BS Computer Science")).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Learning to build accessible apps."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Leave local workspace" }),
  ).toBeInViewport();
  await page.screenshot({ path: "artifacts/profile-details.png" });
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(
    page.getByText("Full stack application development intern"),
  ).toBeVisible();
  const replay = page.getByRole("button", { name: "Replay tutorial" });
  await replay.scrollIntoViewIfNeeded();
  await replay.click({ trial: true, timeout: 3500 });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const label of ["Expenses", "Reports", "Journal"])
    await expect(
      page.getByRole("button", { name: label, exact: true }),
    ).toHaveCount(0);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page).toHaveURL(/settings$/);
  await expect(
    page.getByRole("button", { name: "Leave local workspace" }),
  ).toHaveCount(0);
  for (const name of ["Expenses", "Reports"]) {
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page
      .getByRole("button", {
        name: name === "Expenses" ? "View allowance and expenses" : name,
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(new RegExp("/web/" + name.toLowerCase()));
  }
  await page.getByRole("button", { name: "Quick add", exact: true }).click();
  await page
    .getByRole("button", { name: "Add transaction", exact: true })
    .click();
  await expect(
    page.getByText("Add a transaction", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page
    .getByRole("button", { name: "View all journal entries", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Write an entry", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Notes & reflections", exact: true })
    .fill("Built the first prototype.\nA useful first day.");
  await page.getByRole("button", { name: "Save entry", exact: true }).click();
  const card = page.getByRole("button", {
    name: "Read journal: Built the first prototype.",
    exact: true,
  });
  await expect(card).toBeVisible();
  await card.click();
  const body = page.getByRole("textbox", {
    name: "Notes & reflections",
    exact: true,
  });
  await page
    .getByRole("button", { name: "Use prompt: For tomorrow", exact: true })
    .click();
  await expect(body).toHaveValue(
    /Built the first prototype\.[\s\S]*The next thing I want to try/,
  );
  await page.getByRole("button", { name: "Close editor", exact: true }).click();
  await page.reload();
  await card.click();
  await expect(body).toHaveValue(/The next thing I want to try/);
  const recovered = await body.inputValue();
  await body.fill("");
  await page.getByRole("button", { name: "Close editor", exact: true }).click();
  await card.click();
  await expect(body).toHaveValue("");
  await body.fill(recovered);
  await expect
    .poll(
      async () =>
        (
          await page
            .getByRole("button", { name: "Close editor", exact: true })
            .boundingBox()
        )?.y ?? 999,
    )
    .toBeLessThan(100);
  await page.screenshot({ path: "artifacts/journal-writing-mobile.png" });
  await page.getByRole("button", { name: "Save entry", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search journal", exact: true })
    .fill("prototype");
  await expect(card).toBeVisible();
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForFunction(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
  }
  await page.screenshot({ path: "artifacts/journal-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: "artifacts/journal-mobile.png" });
  expect(errors).toEqual([]);
});
