import { getTranslations } from "next-intl/server";
import { AccountForm } from "@/components/admin/account-form";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { Card, CardContent } from "@/components/ui/card";
import { createAccount } from "@/lib/admin/account-actions";
import { listClassOptions } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function NewAccountPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin");
  const classes = await listClassOptions();

  return (
    <PageMain>
      <PageHeader
        title={t("accounts.new")}
        description={t("accounts.newDescription")}
        crumbs={[{ label: t("accounts.title"), href: "/admin/accounts" }]}
      />
      <Card className="max-w-2xl">
        <CardContent>
          <AccountForm action={createAccount} classes={classes} />
        </CardContent>
      </Card>
    </PageMain>
  );
}
