import { test } from "node:test";
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
function check(changes: Record<string, string>) {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !name.startsWith("EXPO_PUBLIC_"),
    ),
  );
  return spawnSync(process.execPath, ["scripts/check-public-config.cjs"], {
    cwd: root,
    env: {
      ...env,
      NODE_ENV: process.env.NODE_ENV ?? "test",
      EXPO_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_value",
      ...changes,
    },
    encoding: "utf8",
  });
}
test("release allows only the expected public client configuration", () => {
  assert.equal(check({}).status, 0);
  assert.notEqual(
    check({ EXPO_PUBLIC_INTERNAL_DATA: "private-value" }).status,
    0,
  );
});
test("release rejects secret keys without printing their values", () => {
  const value = "sb_" + "secret_" + "test_only_do_not_use";
  const result = check({ EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: value });
  assert.notEqual(result.status, 0);
  assert.ok(!result.stdout.includes(value));
  assert.ok(!result.stderr.includes(value));
});
test("release rejects credential-bearing or unencrypted backend URLs", () => {
  assert.notEqual(
    check({ EXPO_PUBLIC_SUPABASE_URL: "http://example.supabase.co" }).status,
    0,
  );
  assert.notEqual(
    check({
      EXPO_PUBLIC_SUPABASE_URL: "https://user:password@example.supabase.co",
    }).status,
    0,
  );
});
