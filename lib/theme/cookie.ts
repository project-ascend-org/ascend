import "server-only";
import { cookies } from "next/headers";

export const themeCookie = "theme";

// Remembers the signed-in user's theme on this device, so pages don't read
// the profile on every request.
export async function saveThemeCookie(theme: string) {
  (await cookies()).set(themeCookie, theme, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  });
}

export async function clearThemeCookie() {
  (await cookies()).delete(themeCookie);
}
