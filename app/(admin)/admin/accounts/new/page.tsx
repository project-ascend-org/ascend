import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AccountForm } from "@/components/admin/account-form";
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
    <main className="flex flex-1 flex-col gap-6 p-4">
      <div className="flex flex-col gap-1">
        <Link
          href="/admin/accounts"
          className="text-muted-foreground text-sm underline-offset-4 hover:underline"
        >
          {t("accounts.title")}
        </Link>
        <h1 className="text-2xl font-semibold">{t("accounts.new")}</h1>
      </div>
      <AccountForm action={createAccount} classes={classes} />
    </main>
  );
}
