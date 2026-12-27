import { test, expect } from "@playwright/test";
import type { Data } from "../src/domain";
for (const skip of [true, false])
  test(
    skip
      ? "new user skips and replays from Settings"
      : "new user resumes, practices and completes tutorial",
    async ({ page }) => {
      const warnings: string[] = [];
      page.on("console", (msg) => {
        if (msg.text().includes("Unexpected text node"))
          warnings.push(msg.text());
      });
      if (!skip) await page.setViewportSize({ width: 390, height: 844 });
      let metadata: Record<string, unknown> = {};
      const user = () => ({
        id: "00000000-0000-4000-8000-000000000088",
        aud: "authenticated",
        role: "authenticated",
        email: "tour@example.org",
        user_metadata: metadata,
        app_metadata: { provider: "email" },
        created_at: "2026-12-01T00:00:00Z",
      });
      let remote: { revision: number; data: Data | null } = {
        revision: 0,
        data: null,
      };
      await page.route("**/auth/v1/**", async (r) => {
        if (r.request().url().includes("/signup")) {
          metadata = r.request().postDataJSON().data;
          return r.fulfill({
            json: {
              access_token: "tour-test",
              refresh_token: "tour-refresh",
              token_type: "bearer",
              expires_in: 3600,
              user: user(),
            },
          });
        }
        await r.fulfill({ json: user() });
      });
      await page.route("**/rest/v1/rpc/**", async (r) => {
        const name = r.request().url().split("/").at(-1);
        if (name === "save_workspace") {
          remote = {
            revision: remote.revision + 1,
            data: r.request().postDataJSON().payload,
          };
          return r.fulfill({ json: remote.revision });
        }
        return r.fulfill({
          json:
            name === "read_workspace"
              ? remote
              : { schedule: null, choices: {}, holidays: [], years: [] },
        });
      });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const click = (name: string) => button(name).click();
      const fill = (name: string, value: string) =>
        page.getByRole("textbox", { name, exact: true }).fill(value);
      await page.goto("/web");
      await click("Create an account");
      await fill("Full name", "Sam Cruz");
      await fill("Email address", "tour@example.org");
      await fill("Password", "test-only-pass");
      await fill("Confirm password", "test-only-pass");
      await click("Create account");
      await expect(button("Start tutorial")).toBeVisible();
      if (skip) {
        await click("Skip tutorial");
      } else {
        await click("Start tutorial");
        await expect(
          page.getByPlaceholder("What should INO call you?"),
        ).toHaveValue("Sam Cruz");
        await click("Next");
        await click("Back");
        await click("Next");
        await fill("Required training hours", "486");
        await click("Next");
        await expect(button("Practice clock in")).toBeVisible();
        await page.reload();
        await click("Practice clock in");
        await click("Practice clock out");
        await expect(page.getByText(/No time was logged/)).toBeVisible();
        await page.screenshot({ path: "artifacts/ino-tutorial.png" });
        for (const heading of [
          "Capture a lesson",
          "Map your spending",
          "Revisit any day",
          "Share your progress",
        ]) {
          const target = page.getByTestId("tutorial-target");
          await expect(target).toBeInViewport();
          await target.click({ force: true });
          await expect(page.getByText(heading, { exact: true })).toBeVisible();
        }
        await click("Finish tutorial");
      }
      await expect
        .poll(() => remote.data?.settings.tutorialStep)
        .toBe(skip ? "skipped" : "complete");
      expect(remote.data?.attendance).toEqual([]);
      if (!skip) expect(remote.data?.settings.requiredHours).toBe(486);
      const read = page.waitForResponse("**/rest/v1/rpc/read_workspace");
      await page.reload();
      await read;
      await expect(button(skip ? "Settings" : "Profile")).toBeVisible();
      await expect(button("Skip tutorial")).toHaveCount(0);
      if (skip) {
        await click("Settings");
        await click(
          "Replay the tutorial Practice clocking in and explore your notebook.",
        );
        await expect(button("Start tutorial")).toBeVisible();
      }
      expect(warnings).toEqual([]);
    },
  );
