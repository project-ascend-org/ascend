import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCounts } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function AdminPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin.home");
  const counts = await getCounts();

  const tiles = [
    { key: "schools", count: counts.schools, href: "/admin/schools" },
    { key: "classes", count: counts.classes, href: "/admin/schools" },
    {
      key: "students",
      count: counts.students,
      href: "/admin/accounts?role=student",
    },
    {
      key: "teachers",
      count: counts.teachers,
      href: "/admin/accounts?role=teacher",
    },
  ] as const;

  return (
    <main className="flex flex-1 flex-col gap-6 p-4">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map(({ key, count, href }) => (
          <Link key={key} href={href}>
            <Card className="hover:bg-muted/50 h-full">
              <CardHeader>
                <CardTitle>{t(key)}</CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-semibold">
                {count}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/admin/accounts/new">{t("newAccount")}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/accounts/import">{t("importAccounts")}</Link>
        </Button>
      </div>
    </main>
  );
}
