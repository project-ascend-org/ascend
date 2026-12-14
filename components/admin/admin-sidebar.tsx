"use client";

import {
  BookOpenIcon,
  LayoutDashboardIcon,
  SchoolIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/logo";
import type { ThemeChoice } from "@/components/settings-menu";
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
import { UserMenu } from "@/components/user-menu";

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
        <UserMenu
          name={name}
          username={username}
          theme={theme}
          themes={themes}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
