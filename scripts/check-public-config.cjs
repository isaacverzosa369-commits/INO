// Run before release bundling: EXPO_PUBLIC values are embedded in downloadable JS.
const fs = require("node:fs");
const { parseEnv } = require("node:util");
const config = { ...process.env };
for (const file of [
  ".env.production.local",
  ".env.local",
  ".env.production",
  ".env",
]) {
  if (!fs.existsSync(file)) continue;
  for (const [key, value] of Object.entries(
    parseEnv(fs.readFileSync(file, "utf8")),
  ))
    if (config[key] === undefined) config[key] = value;
}
const url = config.EXPO_PUBLIC_SUPABASE_URL;
const key = config.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
if (!url || !key)
  fail("Release build requires the Supabase URL and public publishable key.");
let parsed;
try {
  parsed = new URL(url);
} catch {
  fail("Invalid Supabase URL.");
}
if (
  parsed.protocol !== "https:" ||
  parsed.username ||
  parsed.password ||
  parsed.search ||
  parsed.hash
)
  fail(
    "Release Supabase URL must use HTTPS and contain no credentials or query parameters.",
  );
if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))
  fail(
    "Release builds require a modern sb_publishable_ key. Never use a secret or service-role key.",
  );
const allowedPublicVariables = new Set([
  "EXPO_PUBLIC_SUPABASE_URL",
  "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "EXPO_PUBLIC_IOS_STORE_URL",
  "EXPO_PUBLIC_ANDROID_STORE_URL",
]);
for (const [name, value] of Object.entries(config)) {
  if (name.startsWith("EXPO_PUBLIC_") && !allowedPublicVariables.has(name))
    fail(
      `Unapproved public configuration variable: ${name}. Review it before bundling.`,
    );
  if (
    name.startsWith("EXPO_PUBLIC_") &&
    (/SECRET|PRIVATE|SERVICE_ROLE|PASSWORD|ACCESS_TOKEN/.test(name) ||
      /sb_secret_|-----BEGIN .*PRIVATE KEY-----|postgres(?:ql)?:\/\/[^\s]+:[^\s]+@/.test(
        value,
      ))
  )
    fail(`Sensitive configuration detected in public variable ${name}.`);
}
console.log(
  "Public release configuration validated (no credential values logged).",
);
