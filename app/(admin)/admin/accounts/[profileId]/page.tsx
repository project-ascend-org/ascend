import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountForm } from "@/components/admin/account-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { PasswordForm } from "@/components/admin/password-form";
import {
  deleteAccount,
  setPassword,
  updateAccount,
} from "@/lib/admin/account-actions";
import { getAccount, listClassOptions } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/session";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function AccountPage({
  params,
}: PageProps<"/admin/accounts/[profileId]">) {
  await requireRole("admin");
  const { profileId } = await params;
  const [account, classes] = await Promise.all([
    getAccount(profileId),
    listClassOptions(),
  ]);
  if (!account || (account.role !== "student" && account.role !== "teacher")) {
    notFound();
  }
  const t = await getTranslations("Admin");
  const format = await getFormatter();

  return (
    <main className="flex flex-1 flex-col gap-8 p-4">
      <div className="flex flex-col gap-1">
        <Link
          href="/admin/accounts"
          className="text-muted-foreground text-sm underline-offset-4 hover:underline"
        >
          {t("accounts.title")}
        </Link>
        <h1 className="text-2xl font-semibold">{account.full_name}</h1>
      </div>

      <dl className="grid w-fit grid-cols-[auto_auto] gap-x-6 gap-y-1 text-sm">
        <dt className="text-muted-foreground">{t("accountForm.created")}</dt>
        <dd>
          {format.dateTime(new Date(account.created_at), {
            dateStyle: "medium",
            timeZone: "Asia/Phnom_Penh",
          })}
        </dd>
        {/* Themes arrive in the next slice, which makes this a choice. */}
        <dt className="text-muted-foreground">{t("accountForm.theme")}</dt>
        <dd>{account.theme ?? t("accountForm.defaultTheme")}</dd>
      </dl>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("account.details")}</h2>
        <AccountForm
          action={updateAccount.bind(null, account.profile_id)}
          classes={classes}
          account={{
            username: account.username,
            fullName: account.full_name,
            role: account.role,
            languageId: isLocale(account.language_id)
              ? account.language_id
              : defaultLocale,
            classIds: account.profile_classes.map(({ class_id }) => class_id),
            examplePreferences: account.example_preferences ?? "",
            deliveryPreferences: account.delivery_preferences ?? "",
          }}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("account.setPassword")}</h2>
        <PasswordForm action={setPassword.bind(null, account.profile_id)} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("account.delete")}</h2>
        <DeleteButton
          action={deleteAccount.bind(null, account.profile_id)}
          label={t("account.delete")}
          title={t("deleteTitle", { name: account.full_name })}
          description={t("account.deleteDescription")}
        />
      </section>
    </main>
  );
}
