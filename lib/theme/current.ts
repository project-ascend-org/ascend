import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { getSessionUser } from "@/lib/auth/session";
import { themeCookie } from "./cookie";
import { resolveTheme, themes, themesFor } from "./themes";

// The theme for this request, and the user's role for choosing another.
export const getCurrentTheme = cache(async () => {
  const user = await getSessionUser();
  const id = resolveTheme(
    (await cookies()).get(themeCookie)?.value,
    user?.role ?? null,
  );
  return { id, theme: themes[id], role: user?.role ?? null };
});

// The current theme and the themes the user may switch to, for the theme
// menu.
export async function getThemeChoices() {
  const { id, role } = await getCurrentTheme();
  const choices = (role ? themesFor(role) : []).map((option) => ({
    id: option,
    dark: themes[option].dark,
    background: themes[option].colors.background,
    primary: themes[option].colors.primary,
  }));
  return { id, role, choices };
}
