"use client";

import {
  BookMarkedIcon,
  CalendarCheckIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  LibraryBigIcon,
  UsersRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/logo";
import type { ThemeChoice } from "@/components/settings-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import { UserMenu } from "@/components/user-menu";

type ClassChoice = { id: string; name: string; grade: number; school: string };

// The class being taught, and a menu to switch class when there's more than
// one.
function ClassSwitcher({
  classes,
  current,
}: {
  classes: ClassChoice[];
  current?: ClassChoice;
}) {
  const t = useTranslations("Teacher");
  const label = (
    <>
      <span
        aria-hidden
        className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg"
      >
        <UsersRoundIcon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col text-left leading-tight">
        <span className="truncate font-medium">
          {current?.name ?? t("classes.choose")}
        </span>
        {current && (
          <span className="text-muted-foreground truncate text-xs">
            {t("grade", { grade: current.grade })} · {current.school}
          </span>
        )}
      </span>
    </>
  );

  if (classes.length < 2) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" className="pointer-events-none">
            {label}
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="border"
              aria-label={t("classes.switch")}
            >
              {label}
              <ChevronsUpDownIcon className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>{t("classes.title")}</DropdownMenuLabel>
            {classes.map((choice) => (
              <DropdownMenuItem key={choice.id} asChild>
                <Link href={`/teacher/${choice.id}`}>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{choice.name}</span>
                    <span className="text-muted-foreground truncate text-xs">
                      {t("grade", { grade: choice.grade })} · {choice.school}
                    </span>
                  </span>
                  {choice.id === current?.id && <CheckIcon />}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

// The teacher area's side menu: the class, its pages, the toolkit, then the
// teacher's own menu. Pages for a class need one chosen, so without one they
// lead to the class list.
export function TeacherSidebar({
  classes,
  name,
  username,
  theme,
  themes,
}: {
  classes: ClassChoice[];
  name: string;
  username: string;
  theme: string;
  themes: ThemeChoice[];
}) {
  const t = useTranslations("Teacher");
  const appName = useTranslations("Metadata")("title");
  const pathname = usePathname();
  const { classId } = useParams<{ classId?: string }>();
  const current =
    classes.find(({ id }) => id === classId) ??
    (classes.length === 1 ? classes[0] : undefined);
  const base = current ? `/teacher/${current.id}` : "/teacher";

  const links = [
    {
      key: "today",
      href: base,
      icon: CalendarCheckIcon,
      active: pathname === base,
    },
    {
      key: "lessons",
      href: current ? `${base}/lessons` : "/teacher",
      icon: LibraryBigIcon,
      active: !!current && pathname.startsWith(`${base}/lessons`),
    },
  ];
  const toolkitActive = pathname.startsWith("/teacher/toolkit");

  return (
    <Sidebar collapsible="icon" aria-label={t("nav.label")}>
      <SidebarHeader className="gap-3 px-3 pt-4 pb-2">
        <Link
          href="/teacher"
          className="text-primary flex items-center gap-2.5 rounded-md px-1 group-data-[collapsible=icon]:px-0"
        >
          <Logo className="h-7 shrink-0" />
          <span className="font-heading text-xl font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            {appName}
          </span>
        </Link>
        {classes.length > 0 && (
          <ClassSwitcher classes={classes} current={current} />
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3">
          <SidebarMenu className="gap-1">
            {links.map(({ key, href, icon: Icon, active }) => (
              <SidebarMenuItem key={key}>
                <SidebarMenuButton
                  asChild
                  size="lg"
                  isActive={active}
                  tooltip={t(`nav.${key}`)}
                  className="text-[0.95rem]"
                >
                  <Link href={href}>
                    <Icon className="size-5!" />
                    <span>{t(`nav.${key}`)}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="mt-auto px-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                size="lg"
                isActive={toolkitActive}
                tooltip={t("nav.toolkit")}
                className="text-[0.95rem]"
              >
                <Link href="/teacher/toolkit">
                  <BookMarkedIcon className="size-5!" />
                  <span>{t("nav.toolkit")}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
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
