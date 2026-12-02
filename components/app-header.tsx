import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";

// Shared header for the student, teacher and admin areas.
export function AppHeader() {
  const t = useTranslations();

  return (
    <header className="flex items-center justify-between gap-4 p-4">
      <span>{t("Metadata.title")}</span>
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <form action={signOut}>
          <Button type="submit" variant="outline">
            {t("Auth.signOut")}
          </Button>
        </form>
      </div>
    </header>
  );
}
