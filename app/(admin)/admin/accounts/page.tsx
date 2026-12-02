import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  AccountFilters,
  type AccountFilterValues,
} from "@/components/admin/account-filters";
import { Button } from "@/components/ui/button";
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
    <main className="flex flex-1 flex-col gap-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{t("accounts.title")}</h1>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/admin/accounts/new">{t("accounts.new")}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/accounts/import">{t("accounts.import")}</Link>
          </Button>
        </div>
      </div>

      <AccountFilters classes={classes} values={filters} />

      <p className="text-muted-foreground text-sm">
        {t("accounts.count", { count: shown.length })}
      </p>
      {shown.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("accountForm.fullName")}</TableHead>
              <TableHead>{t("accountForm.username")}</TableHead>
              <TableHead>{t("accountForm.role")}</TableHead>
              <TableHead>{t("accountForm.classes")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((account) => (
              <TableRow key={account.profile_id}>
                <TableCell>
                  <Link
                    href={`/admin/accounts/${account.profile_id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {account.full_name}
                  </Link>
                </TableCell>
                <TableCell>{account.username}</TableCell>
                <TableCell>{t(`roles.${account.role}`)}</TableCell>
                <TableCell className="whitespace-normal">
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
    </main>
  );
}
