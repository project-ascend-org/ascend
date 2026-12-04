import { LogOutIcon } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/logo";
import { SettingsMenu, type ThemeChoice } from "@/components/settings-menu";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { homePath } from "@/lib/auth/routes";
import { getCurrentTheme } from "@/lib/theme/current";
import { themes, themesFor } from "@/lib/theme/themes";

// Shared header for the student, teacher and admin areas.
export async function AppHeader() {
  const t = await getTranslations();
  const { id, role } = await getCurrentTheme();
  const choices: ThemeChoice[] = (role ? themesFor(role) : []).map(
    (option) => ({
      id: option,
      dark: themes[option].dark,
      background: themes[option].colors.background,
      primary: themes[option].colors.primary,
    }),
  );

  return (
    <header className="bg-card flex items-center justify-between gap-4 border-b px-4 py-3">
      <Link
        href={role ? homePath(role) : "/"}
        className="text-primary flex items-center gap-2 rounded-md"
      >
        <Logo className="h-7" />
        <span className="font-heading text-xl font-semibold tracking-tight">
          {t("Metadata.title")}
        </span>
      </Link>
      <div className="flex items-center gap-2">
        {choices.length > 1 && <SettingsMenu theme={id} themes={choices} />}
        <form action={signOut}>
          <Button type="submit" variant="outline" size="lg">
            <LogOutIcon />
            {t("Auth.signOut")}
          </Button>
        </form>
      </div>
    </header>
  );
}
