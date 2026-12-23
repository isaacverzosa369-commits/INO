import { test, expect } from "@playwright/test";

test("production headers block inline scripts and framing without breaking sign-in", async ({
  page,
}) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      message.text().includes("Content Security Policy")
    )
      violations.push(message.text());
  });
  const response = await page.goto("/");
  const headers = response!.headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["content-security-policy"]).toContain("script-src 'self'");
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeVisible();
  expect(violations).toEqual([]);
  const ran = await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.__inoInlineRan = true";
    document.body.appendChild(script);
    return Boolean((window as any).__inoInlineRan);
  });
  expect(ran).toBe(false);
});

test("malformed URLs do not crash the preview server", async ({ request }) => {
  const malformed = await request.get("/%E0%A4%A");
  expect(malformed.status()).toBe(400);
  expect((await request.get("/")).ok()).toBe(true);
});
