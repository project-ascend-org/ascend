"use client";

import { SettingsIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

// The theme choices in a dropdown menu, shown straight away and then saved.
export function ThemeRadioItems({
  theme,
  themes,
  onPendingChange,
}: {
  theme: string;
  themes: ThemeChoice[];
  onPendingChange?: (pending: boolean) => void;
}) {
  const t = useTranslations();
  const [chosenTheme, setChosenTheme] = useState(theme);

  function chooseTheme(id: string) {
    const choice = themes.find((option) => option.id === id);
    if (!choice) return;
    setChosenTheme(id);
    document.documentElement.dataset.theme = id;
    document.documentElement.classList.toggle("dark", choice.dark);
    onPendingChange?.(true);
    setTheme(id).finally(() => onPendingChange?.(false));
  }

  return (
    <DropdownMenuRadioGroup value={chosenTheme} onValueChange={chooseTheme}>
      {themes.map((choice) => (
        <DropdownMenuRadioItem key={choice.id} value={choice.id}>
          <Swatch {...choice} />
          {t(`Themes.${choice.id}`)}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}

// The settings menu in the header of the student and teacher areas. The
// language is set by the admin on each account, so it isn't here.
export function SettingsMenu({
  theme,
  themes,
}: {
  theme: string;
  themes: ThemeChoice[];
}) {
  const t = useTranslations();
  const [isPending, setIsPending] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="lg" disabled={isPending}>
          <SettingsIcon />
          {t("Settings.label")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>{t("Settings.theme")}</DropdownMenuLabel>
        <ThemeRadioItems
          theme={theme}
          themes={themes}
          onPendingChange={setIsPending}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
