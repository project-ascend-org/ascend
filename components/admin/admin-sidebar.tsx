"use client";

import {
  BookOpenIcon,
  ChevronsUpDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SchoolIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Logo } from "@/components/logo";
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
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { signOut } from "@/lib/auth/actions";

const links = [
  { href: "/admin", key: "home", icon: LayoutDashboardIcon, also: [] },
  {
    href: "/admin/curriculum",
    key: "curriculum",
    icon: BookOpenIcon,
    also: [],
  },
  {
    href: "/admin/schools",
    key: "schools",
    icon: SchoolIcon,
    also: ["/admin/classes"],
  },
  { href: "/admin/accounts", key: "accounts", icon: UsersIcon, also: [] },
] as const;

function isActive(pathname: string, href: string, also: readonly string[]) {
  if (href === "/admin") return pathname === href;
  return [href, ...also].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

// The admin area's side menu: sections, then the admin's own menu with the
// theme and sign-out.
export function AdminSidebar({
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
  const pathname = usePathname();
  const [signingOut, startSignOut] = useTransition();

  return (
    <Sidebar collapsible="icon" aria-label={t("Admin.nav.label")}>
      <SidebarHeader className="px-3 pt-4 pb-2">
        <Link
          href="/admin"
          className="text-primary flex items-center gap-2.5 rounded-md px-1 group-data-[collapsible=icon]:px-0"
        >
          <Logo className="h-7 shrink-0" />
          <span className="font-heading text-xl font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            {t("Metadata.title")}
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3">
          <SidebarMenu className="gap-1">
            {links.map(({ href, key, icon: Icon, also }) => (
              <SidebarMenuItem key={key}>
                <SidebarMenuButton
                  asChild
                  size="lg"
                  isActive={isActive(pathname, href, also)}
                  tooltip={t(`Admin.nav.${key}`)}
                  className="text-[0.95rem]"
                >
                  <Link href={href}>
                    <Icon className="size-5!" />
                    <span>{t(`Admin.nav.${key}`)}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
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
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
