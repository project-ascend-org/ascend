import "server-only";
import { cookies } from "next/headers";
import { localeCookie, type Locale } from "./config";

// Remembers the language on this device.
export async function saveLocaleCookie(locale: Locale) {
  (await cookies()).set(localeCookie, locale, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  });
}
