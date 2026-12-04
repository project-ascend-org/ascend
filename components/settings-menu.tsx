"use client";

import { SettingsIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Flag } from "@/components/flags";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setLocale } from "@/lib/i18n/actions";
import { localeNames, locales } from "@/lib/i18n/config";
import { setTheme } from "@/lib/theme/actions";

export type ThemeChoice = {
  id: string;
  dark: boolean;
  background: string;
  primary: string;
};

// A small circle in the theme's background and main colors.
function Swatch({ background, primary }: ThemeChoice) {
  return (
    <span
      aria-hidden
      className="ring-foreground/20 size-4 shrink-0 rounded-full ring-1"
      style={{
        background: `linear-gradient(135deg, ${background} 50%, ${primary} 50%)`,
      }}
    />
  );
}

// The language and theme menu in the header of every signed-in area.
export function SettingsMenu({
  theme,
  themes,
}: {
  theme: string;
  themes: ThemeChoice[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [chosenTheme, setChosenTheme] = useState(theme);
  const [isPending, startTransition] = useTransition();

  function chooseTheme(id: string) {
    const choice = themes.find((option) => option.id === id);
    if (!choice) return;
    // Show the new theme straight away, then save it.
    setChosenTheme(id);
    document.documentElement.dataset.theme = id;
    document.documentElement.classList.toggle("dark", choice.dark);
    startTransition(() => setTheme(id));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="lg" disabled={isPending}>
          <SettingsIcon />
          {t("Settings.label")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>{t("Settings.language")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => startTransition(() => setLocale(value))}
        >
          {locales.map((value) => (
            <DropdownMenuRadioItem key={value} value={value} lang={value}>
              <Flag locale={value} />
              {localeNames[value]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {themes.length > 1 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{t("Settings.theme")}</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={chosenTheme}
              onValueChange={chooseTheme}
            >
              {themes.map((choice) => (
                <DropdownMenuRadioItem key={choice.id} value={choice.id}>
                  <Swatch {...choice} />
                  {t(`Themes.${choice.id}`)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
