"use server";

import { getSessionUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { saveThemeCookie } from "./cookie";
import { isThemeFor } from "./themes";

// Switches the signed-in user's theme on this device and saves it to their
// profile, so it follows them to any device.
export async function setTheme(theme: string) {
  const user = await getSessionUser();
  if (!user || !isThemeFor(theme, user.role)) return;

  await saveThemeCookie(theme);

  const { error } = await createAdminClient()
    .from("profiles")
    .update({ theme })
    .eq("profile_id", user.id);
  if (error) {
    console.error("Saving theme failed", {
      profileId: user.id,
      code: error.code,
    });
  }
}
