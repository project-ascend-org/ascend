"use server";

import { getSessionUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { isLocale } from "./config";
import { saveLocaleCookie } from "./cookie";

// Switches the interface language on this device and, when signed in, saves
// it to the user's profile so it follows them to any device.
export async function setLocale(locale: string) {
  if (!isLocale(locale)) return;

  await saveLocaleCookie(locale);

  const user = await getSessionUser();
  if (!user) return;

  const { error } = await createAdminClient()
    .from("profiles")
    .update({ language_id: locale })
    .eq("profile_id", user.id);
  if (error) {
    console.error("Saving language failed", {
      profileId: user.id,
      code: error.code,
    });
  }
}
