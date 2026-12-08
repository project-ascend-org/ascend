import { LogOutIcon } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/logo";
import { SettingsMenu } from "@/components/settings-menu";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { homePath } from "@/lib/auth/routes";
import { getThemeChoices } from "@/lib/theme/current";

// Shared header for the student and teacher areas.
export async function AppHeader() {
  const t = await getTranslations();
  const { id, role, choices } = await getThemeChoices();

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
