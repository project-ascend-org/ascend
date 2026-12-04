"use server";

import { getSessionUser } from "@/lib/auth/session";
import { isLocale } from "./config";
import { saveLocaleCookie } from "./cookie";

// Switches the interface language on the sign-in page. A signed-in user's
// language is set by the admin on their account and copied to the device
// when they sign in.
export async function setLocale(locale: string) {
  if (!isLocale(locale) || (await getSessionUser())) return;

  await saveLocaleCookie(locale);
}
