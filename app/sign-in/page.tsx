import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { Doodles } from "@/components/sign-in/doodles";
import { SignInForm } from "@/components/sign-in-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function SignInPage() {
  const t = useTranslations();

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-4 py-20">
      <Doodles />
      <LanguageSwitcher className="bg-card absolute top-4 right-4 h-10 shadow-sm data-[size=default]:h-10" />
      <Card className="shadow-primary/25 relative w-full max-w-md gap-6 py-8 shadow-[0_24px_60px_-20px]">
        <CardHeader className="justify-items-center gap-3 px-8 text-center">
          <div className="text-primary flex items-center gap-2.5">
            <Logo className="h-11" />
            <span className="font-heading text-3xl font-semibold tracking-tight">
              {t("Metadata.title")}
            </span>
          </div>
          <h1 className="font-heading mt-3 text-xl font-semibold">
            {t("Auth.welcome")}
          </h1>
          <p className="text-muted-foreground text-balance">{t("Auth.hint")}</p>
        </CardHeader>
        <CardContent className="px-8">
          <SignInForm />
        </CardContent>
      </Card>
    </main>
  );
}
