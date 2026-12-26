import { test, expect } from "@playwright/test";

test("expense map is discoverable in INO and replays with a running total", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Exercise the UI without sending automated tile traffic to the public service.
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/png",
      body: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aDbcAAAAASUVORK5CYII=",
        "base64",
      ),
    }),
  );
  await page.goto("/web");
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await page.getByRole("button", { name: "Expenses", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Expense map demo" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Replay Manila demo", exact: true })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Expense map replay",
    exact: true,
  });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Pause expense replay" }).click();
  const slider = page.getByRole("slider", { name: "Expense replay timeline" });
  await slider.fill("0.5");
  await expect(dialog).toContainText("Intramuros Studio");
  await slider.fill("0");
  await expect(dialog).toContainText("₱0.00");
  await page.getByRole("button", { name: "Skip to expense summary" }).click();
  await expect(dialog).toContainText("biggest purchases marked above");
  await page
    .getByRole("button", { name: "Replay this day", exact: true })
    .click();
  await expect(slider).toBeVisible();
  await page.getByRole("button", { name: "Close expense map" }).click();
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Replay Manila demo" }),
  ).toBeAttached();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Replay Manila demo" }).click();
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= innerWidth)).toBe(
    true,
  );
  await page.getByRole("button", { name: "Close expense map" }).click();
  expect(errors).toEqual([]);
});

test("location on a saved expense replaces the demo and can be removed", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort());
  await page.route("https://tiles.openfreemap.org/**", (r) => r.abort());
  await page.goto("/web");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await button("Expenses").click();
  await button("Add transaction").click();
  await page.getByPlaceholder("0.00").fill("125.25");
  await page.getByPlaceholder("e.g. Lunch at the office").fill("Lunch");
  await context.setGeolocation({
    latitude: 14.55,
    longitude: 121.02,
    accuracy: 6,
  });
  await button("Use current location").click();
  await expect(page.getByPlaceholder("14.59950, 120.98420")).toHaveValue(
    "14.550000, 121.020000",
  );
  await button("Save").click();
  const card = page.getByRole("region", { name: "Expense map", exact: true });
  await expect(card).toContainText("₱125.25");
  await page.reload();
  await button("Replay expenses on the map").click();
  await expect(
    page.getByRole("dialog", { name: "Expense map replay" }),
  ).toContainText("₱125.25");
  await button("Close expense map").click();
  await page.getByText(/Edit location/).click();
  await button("Remove location").click();
  await button("Save location").click();
  await expect(button("Add location")).toBeVisible();
  await expect(card).toContainText("No locations saved");
});

test("expense location discards stale readings and confirms rough estimates", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let count = 0;
    Object.defineProperty(navigator, "geolocation", {
      value: {
        watchPosition(success: PositionCallback, error: PositionErrorCallback) {
          count++;
          const report = (latitude: number, accuracy: number, age = 0) =>
            success({
              coords: { latitude, longitude: 121, accuracy },
              timestamp: Date.now() - age,
            } as GeolocationPosition);
          setTimeout(() => {
            report(10, 1, 60000);
            report(11, 200);
            report(12, 45);
            report(13, 100);
            if (count === 1) error({ code: 3 } as GeolocationPositionError);
            else report(14, 5);
          }, 20);
          return count;
        },
        clearWatch() {},
      },
    });
  });
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort());
  await page.goto("/web");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await button("Expenses").click();
  await button("Add transaction").click();
  const field = page.getByPlaceholder("14.59950, 120.98420");
  await button("Use current location").click();
  await expect(page.getByText(/Estimated accuracy: 45 m/)).toBeVisible();
  await expect(field).toHaveValue("");
  await button("Use approximate location").click();
  await expect(field).toHaveValue("12.000000, 121.000000");
  await button("Use current location").click();
  await expect(field).toHaveValue("14.000000, 121.000000");
});
