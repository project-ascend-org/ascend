import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function AdminPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin.home");

  return (
    <main className="flex flex-1 flex-col gap-6 p-4">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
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
