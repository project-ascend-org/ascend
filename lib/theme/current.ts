import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getSessionUser } from "@/lib/auth/session";
import { themeCookie } from "./cookie";
import { resolveTheme, themes } from "./themes";

// The theme for this request, and the user's role for choosing another.
export const getCurrentTheme = cache(async () => {
  const user = await getSessionUser();
  const id = resolveTheme(
    (await cookies()).get(themeCookie)?.value,
    user?.role ?? null,
  );
  return { id, theme: themes[id], role: user?.role ?? null };
});
