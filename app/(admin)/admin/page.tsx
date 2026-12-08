import {
  BookOpenIcon,
  GraduationCapIcon,
  LibraryIcon,
  PresentationIcon,
  SchoolIcon,
  UploadIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  PageHeader,
  PageMain,
  PageSection,
} from "@/components/admin/page-layout";
import { TranslationStatus } from "@/components/admin/translation-status";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminProfile, getOverviewCounts } from "@/lib/admin/queries";
import { countStaleTranslations } from "@/lib/admin/curriculum-translation";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function AdminPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin.home");
  const [profile, counts, stale] = await Promise.all([
    getAdminProfile(),
    getOverviewCounts(),
    countStaleTranslations(),
  ]);

  const stats = [
    { key: "schools", icon: SchoolIcon, href: "/admin/schools" },
    { key: "classes", icon: PresentationIcon, href: "/admin/classes" },
    {
      key: "students",
      icon: GraduationCapIcon,
      href: "/admin/accounts?role=student",
    },
    { key: "teachers", icon: UsersIcon, href: "/admin/accounts?role=teacher" },
    { key: "subjects", icon: LibraryIcon, href: "/admin/curriculum" },
    { key: "lessons", icon: BookOpenIcon, href: "/admin/curriculum" },
  ] as const;

  const shortcuts = [
    {
      key: "importCurriculum",
      icon: UploadIcon,
      href: "/admin/curriculum/import",
    },
    { key: "importAccounts", icon: UploadIcon, href: "/admin/accounts/import" },
    { key: "newAccount", icon: UserPlusIcon, href: "/admin/accounts/new" },
    { key: "addSchool", icon: SchoolIcon, href: "/admin/schools" },
  ] as const;

  return (
    <PageMain>
      <PageHeader
        title={t("title")}
        description={
          profile ? t("welcome", { name: profile.full_name }) : undefined
        }
      />

      {stale > 0 && <TranslationStatus initialCount={stale} />}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(({ key, icon: Icon, href }) => (
          <Link key={key} href={href} className="group rounded-xl">
            <Card className="group-hover:ring-primary/40 h-full transition-shadow group-hover:shadow-md">
              <CardContent className="flex flex-col gap-3">
                <span className="bg-secondary text-primary flex size-10 items-center justify-center rounded-full">
                  <Icon className="size-5" />
                </span>
                <span className="flex flex-col">
                  <span className="font-heading text-3xl font-semibold tabular-nums">
                    {counts[key]}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {t(`stats.${key}`)}
                  </span>
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <PageSection title={t("shortcuts")}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {shortcuts.map(({ key, icon: Icon, href }) => (
            <Link key={key} href={href} className="group rounded-xl">
              <Card className="group-hover:ring-primary/40 h-full transition-shadow group-hover:shadow-md">
                <CardContent className="flex items-center gap-3">
                  <span className="bg-secondary text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
                    <Icon className="size-5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="font-medium">{t(`${key}.title`)}</span>
                    <span className="text-muted-foreground text-sm">
                      {t(`${key}.description`)}
                    </span>
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </PageSection>
    </PageMain>
  );
}
