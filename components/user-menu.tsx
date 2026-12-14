"use client";

import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { ThemeRadioItems, type ThemeChoice } from "@/components/settings-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { signOut } from "@/lib/auth/actions";

// The signed-in user's menu at the foot of a sidebar, with the theme and
// sign-out.
export function UserMenu({
  name,
  username,
  theme,
  themes,
}: {
  name: string;
  username: string;
  theme: string;
  themes: ThemeChoice[];
}) {
  const t = useTranslations();
  const [signingOut, startSignOut] = useTransition();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" disabled={signingOut}>
              <span
                aria-hidden
                className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
              >
                {name.slice(0, 1).toUpperCase()}
              </span>
              <span className="flex min-w-0 flex-col text-left leading-tight">
                <span className="truncate font-medium">{name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {username}
                </span>
              </span>
              <ChevronsUpDownIcon className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            {themes.length > 1 && (
              <>
                <DropdownMenuLabel>{t("Settings.theme")}</DropdownMenuLabel>
                <ThemeRadioItems theme={theme} themes={themes} />
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onSelect={() => startSignOut(signOut)}>
              <LogOutIcon />
              {t("Auth.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
