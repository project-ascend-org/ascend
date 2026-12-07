import { UploadIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  AccountFilters,
  type AccountFilterValues,
} from "@/components/admin/account-filters";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listAccounts, listClassOptions } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function AccountsPage({
  searchParams,
}: PageProps<"/admin/accounts">) {
  await requireRole("admin");
  const params = await searchParams;
  const param = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const filters: AccountFilterValues = {
    q: param("q"),
    school: param("school"),
    class: param("class"),
    role: param("role"),
  };

  const t = await getTranslations("Admin");
  const [accounts, classes] = await Promise.all([
    listAccounts(),
    listClassOptions(),
  ]);
  const classById = new Map(classes.map((option) => [option.classId, option]));
  const search = filters.q.trim().toLowerCase();

  const shown = accounts
    .map((account) => ({
      ...account,
      classes: account.profile_classes
        .map(({ class_id }) => classById.get(class_id))
        .filter((option) => option !== undefined),
    }))
    .filter(
      (account) =>
        (!filters.role || account.role === filters.role) &&
        (!filters.class ||
          account.classes.some(({ classId }) => classId === filters.class)) &&
        (!filters.school ||
          account.classes.some(
            ({ schoolId }) => schoolId === filters.school,
          )) &&
        (!search ||
          account.username.includes(search) ||
          account.full_name.toLowerCase().includes(search)),
    );

  return (
    <PageMain>
      <PageHeader
        title={t("accounts.title")}
        description={t("accounts.description")}
        actions={
          <>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/accounts/import">
                <UploadIcon />
                {t("accounts.import")}
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/admin/accounts/new">
                <UserPlusIcon />
                {t("accounts.new")}
              </Link>
            </Button>
          </>
        }
      />

      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
          <AccountFilters classes={classes} values={filters} />
          <p className="text-muted-foreground text-sm">
            {t("accounts.count", { count: shown.length })}
          </p>
        </div>
        {shown.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">
                  {t("accountForm.fullName")}
                </TableHead>
                <TableHead>{t("accountForm.username")}</TableHead>
                <TableHead>{t("accountForm.role")}</TableHead>
                <TableHead className="pr-6">
                  {t("accountForm.classes")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((account) => (
                <TableRow key={account.profile_id}>
                  <TableCell className="py-3 pl-6">
                    <Link
                      href={`/admin/accounts/${account.profile_id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {account.full_name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground py-3">
                    {account.username}
                  </TableCell>
                  <TableCell className="py-3">
                    <Badge variant="secondary">
                      {t(`roles.${account.role}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 pr-6 whitespace-normal">
                    {account.classes
                      .map(
                        ({ schoolName, className }) =>
                          `${schoolName} · ${className}`,
                      )
                      .join(", ")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </PageMain>
  );
}
