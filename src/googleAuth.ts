import { Platform } from "react-native";
import { projectUrl, publicKey, supabase } from "./cloud";

let completedCode = "";
const pendingCodes = new Map<string, Promise<void>>();

// Native auth may deliver the same callback through both Linking and the browser
// session. Exchange it once; Supabase also verifies the stored PKCE verifier.
export async function completeNativeAuthCallback(url: string) {
  const parsed = new URL(url);
  if (parsed.searchParams.has("error"))
    throw new Error("Google sign-in was not completed. Please try again.");
  const code = parsed.searchParams.get("code");
  if (!code || code === completedCode || !supabase) return;
  const existing = pendingCodes.get(code);
  if (existing) return existing;
  const exchange = (async () => {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    completedCode = code;
  })();
  pendingCodes.set(code, exchange);
  try {
    await exchange;
  } finally {
    pendingCodes.delete(code);
  }
}

async function ensureGoogleEnabled() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`${projectUrl}/auth/v1/settings`, {
      headers: { apikey: publicKey! },
      signal: controller.signal,
    });
    if (!response.ok)
      throw new Error("Could not start Google sign-in. Please try again.");
    const settings = await response.json();
    if (!settings.external?.google)
      throw new Error(
        "Google sign-in is currently unavailable. You can still use email or continue on this device.",
      );
  } finally {
    clearTimeout(timeout);
  }
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error("Cloud sign-in is unavailable.");
  await ensureGoogleEnabled();
  const redirectTo =
    Platform.OS === "web"
      ? `${window.location.origin}/settings`
      : "ino://settings";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw error;
  if (!data.url)
    throw new Error("Could not start Google sign-in. Please try again.");
  if (Platform.OS === "web") {
    window.location.assign(data.url);
    return;
  }
  const browser = await import("expo-web-browser");
  const result = await browser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type === "success") {
    const returned = new URL(result.url);
    if (returned.protocol !== "ino:" || returned.hostname !== "settings")
      throw new Error("Google returned an unexpected sign-in address.");
    if (
      !returned.searchParams.has("code") &&
      !returned.searchParams.has("error")
    )
      throw new Error("Google sign-in did not return an authorization code.");
    await completeNativeAuthCallback(result.url);
  }
  // Dismiss/cancel simply return the user to the form.
}

export function readOAuthRedirectError(): string {
  if (Platform.OS !== "web") return "";
  const url = new URL(window.location.href);
  if (!url.searchParams.has("error")) return "";
  for (const key of ["error", "error_code", "error_description"])
    url.searchParams.delete(key);
  window.history.replaceState(
    window.history.state,
    "",
    url.pathname + url.search + url.hash,
  );
  return "Google sign-in was not completed. Please try again or use email.";
}
