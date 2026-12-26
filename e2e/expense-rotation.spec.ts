import { test, expect } from "@playwright/test";
test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader"] } });
test("3D rotation keeps following during right drag and two finger twist", async ({
  page,
}) => {
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort());
  await page.route("https://tiles.openfreemap.org/**", (r) =>
    r.fulfill({
      json: {
        version: 8,
        sources: {
          openmaptiles: {
            type: "vector",
            tiles: ["https://example.invalid/{z}/{x}/{y}.pbf"],
          },
        },
        layers: [],
      },
    }),
  );
  await page.route("https://example.invalid/**", (r) => r.abort());
  await page.goto("/web");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.getByRole("button", { name: /Open a local workspace/ }).click();
  await button("Expenses").click();
  await button("Replay Manila demo").click();
  const walker = page.locator(".walk-3d-person");
  await expect(walker).toBeVisible({ timeout: 10000 });
  const bearing = () =>
    page
      .locator(".maplibregl-ctrl-compass span")
      .evaluate(
        (el) =>
          (el as HTMLElement).style.transform.match(
            /rotateZ\(([-.\d]+)deg\)$/,
          )?.[1],
      )
      .then(Number);
  const slider = page.getByRole("slider", { name: "Expense replay timeline" });
  const check = async (before: number, time: number) => {
    await page.waitForTimeout(450);
    expect(Math.abs((await bearing()) - before)).toBeGreaterThan(5);
    await expect(button("Follow replay")).toHaveCount(0);
    expect(Number(await slider.inputValue())).toBeGreaterThan(time);
  };
  const canvas = page.locator(".maplibregl-canvas");
  const box = (await canvas.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  const initial = await bearing();
  await page.mouse.move(x - 120, y - 50);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(x + 80, y - 50, { steps: 10 });
  await page.mouse.up({ button: "right" });
  await check(initial, 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 2,
  });
  const touch = (await canvas.boundingBox())!;
  const before = await bearing(),
    time = Number(await slider.inputValue());
  for (let i = 0; i <= 10; i++) {
    const points = [-1, 1].map((sign, id) => ({
      id,
      x: touch.x + touch.width / 2 + sign * 70 * Math.cos(i / 10) + i,
      y: touch.y + touch.height / 2 + sign * 70 * Math.sin(i / 10),
    }));
    await session.send("Input.dispatchTouchEvent", {
      type: i ? "touchMove" : "touchStart",
      touchPoints: points,
    });
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await check(before, time);
  await page.mouse.move(touch.x + 60, touch.y + 120);
  await page.mouse.down();
  await page.mouse.move(touch.x + 150, touch.y + 120, { steps: 5 });
  await page.mouse.up();
  await expect(button("Follow replay")).toBeVisible();
  await button("Follow replay").click();
  await expect(button("Follow replay")).toHaveCount(0);
  const original = await canvas.elementHandle();
  await button("Switch to 2D map").click();
  const trail = page.locator(".walk-replay polyline[stroke-dasharray]");
  const start = await trail.getAttribute("stroke-dashoffset");
  await expect
    .poll(() => trail.getAttribute("stroke-dashoffset"))
    .not.toBe(start);
  await button("Switch to 3D map").click();
  await expect(canvas).toBeVisible();
  expect(
    await canvas.evaluate((node, previous) => node === previous, original),
  ).toBe(true);
  await expect(walker).toBeVisible();
});
