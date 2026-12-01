import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";

export default function Home() {
  const t = useTranslations();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-semibold tracking-tight">
        {t("Home.title")}
      </h1>
      <ul className="text-center">
        <li>{t("Auth.username")}</li>
        <li>{t("Auth.password")}</li>
      </ul>
      <LanguageSwitcher />
    </main>
  );
}
