import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AccountForm } from "@/components/admin/account-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { PasswordForm } from "@/components/admin/password-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  deleteAccount,
  setPassword,
  updateAccount,
} from "@/lib/admin/account-actions";
import { getAccount, listClassOptions } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/session";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { resolveTheme } from "@/lib/theme/themes";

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
    <PageMain>
      <PageHeader
        title={account.full_name}
        description={t("account.summary", {
          role: t(`roles.${account.role}`),
          username: account.username,
          created: format.dateTime(new Date(account.created_at), {
            dateStyle: "medium",
            timeZone: "Asia/Phnom_Penh",
          }),
        })}
        crumbs={[{ label: t("accounts.title"), href: "/admin/accounts" }]}
        actions={
          <DeleteButton
            action={deleteAccount.bind(null, account.profile_id)}
            label={t("account.delete")}
            title={t("deleteTitle", { name: account.full_name })}
            description={t("account.deleteDescription")}
          />
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>{t("account.details")}</CardTitle>
          </CardHeader>
          <CardContent>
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
                classIds: account.profile_classes.map(
                  ({ class_id }) => class_id,
                ),
                examplePreferences: account.example_preferences ?? "",
                deliveryPreferences: account.delivery_preferences ?? "",
                theme: resolveTheme(account.theme, account.role),
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("account.setPassword")}</CardTitle>
            <CardDescription>
              {t("account.passwordDescription")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordForm action={setPassword.bind(null, account.profile_id)} />
          </CardContent>
        </Card>
      </div>
    </PageMain>
  );
}
