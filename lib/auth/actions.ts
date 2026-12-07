"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { saveLocaleCookie } from "@/lib/i18n/cookie";
import { createClient } from "@/lib/supabase/server";
import { clearThemeCookie, saveThemeCookie } from "@/lib/theme/cookie";
import { resolveTheme } from "@/lib/theme/themes";
import { credentialsSchema, usernameToEmail } from "./credentials";
import { homePath, isRole, signInPath } from "./routes";

export type SignInError = "invalid" | "busy" | "unavailable";

// The username is sent back so the form keeps it after a failed attempt.
export type SignInState = { error?: SignInError; username?: string };

export async function signIn(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const username = String(formData.get("username") ?? "");
  const credentials = credentialsSchema.safeParse({
    username,
    password: formData.get("password"),
  });
  if (!credentials.success) return { error: "invalid", username };

  const supabase = await createClient();
  const { data: signedIn, error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(credentials.data.username),
    password: credentials.data.password,
  });
  if (error) {
    if (error.code === "invalid_credentials") {
      return { error: "invalid", username };
    }
    if (error.status === 429) return { error: "busy", username };
    return { error: "unavailable", username };
  }

  const { data } = await supabase.auth.getClaims(signedIn.session.access_token);
  const role = data?.claims.user_role;

  // An account without a profile has no area to go to.
  if (!data || !isRole(role)) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "invalid", username };
  }

  // The profile's language and theme replace the device's, since laptops
  // are shared.
  const { data: profile } = await supabase
    .from("profiles")
    .select("language_id, theme")
    .eq("profile_id", data.claims.sub)
    .single();
  if (isLocale(profile?.language_id)) {
    await saveLocaleCookie(profile.language_id);
  }
  await saveThemeCookie(resolveTheme(profile?.theme, role));

  redirect(homePath(role));
}

export async function signOut() {
  const supabase = await createClient();
  // Only this device. The user may be signed in elsewhere.
  await supabase.auth.signOut({ scope: "local" });
  await clearThemeCookie();
  redirect(signInPath);
}
