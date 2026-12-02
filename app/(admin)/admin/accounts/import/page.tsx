import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ImportForm } from "@/components/admin/import-form";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { importTemplate, requiredImportColumns } from "@/lib/admin/import";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

const columns = [...requiredImportColumns, "language"] as const;

// Excel needs the byte order mark to read the file as UTF-8.
const templateHref = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${importTemplate}`)}`;

export default async function ImportPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin.import");

  return (
    <main className="flex flex-1 flex-col gap-6 p-4">
      <div className="flex flex-col gap-1">
        <Link
          href="/admin/accounts"
          className="text-muted-foreground text-sm underline-offset-4 hover:underline"
        >
          {t("back")}
        </Link>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
      </div>

      <section className="flex max-w-2xl flex-col gap-4">
        <ol className="ml-4 flex list-decimal flex-col gap-1">
          <li>{t("steps.template")}</li>
          <li>{t("steps.save")}</li>
          <li>{t("steps.upload")}</li>
        </ol>
        <Button asChild variant="outline" className="w-fit">
          <a href={templateHref} download="ascend-accounts.csv">
            {t("template")}
          </a>
        </Button>

        <h2 className="text-lg font-semibold">{t("columnsTitle")}</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("column")}</TableHead>
              <TableHead>{t("whatToEnter")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {columns.map((column) => (
              <TableRow key={column}>
                <TableCell className="font-mono">{column}</TableCell>
                <TableCell className="whitespace-normal">
                  {t(`columns.${column}`)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p>{t("oneClass")}</p>
      </section>

      <ImportForm />
    </main>
  );
}
