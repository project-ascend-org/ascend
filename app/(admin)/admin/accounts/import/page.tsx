import { DownloadIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ImportForm } from "@/components/admin/import-form";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <PageMain>
      <PageHeader
        title={t("title")}
        description={t("description")}
        crumbs={[{ label: t("back"), href: "/admin/accounts" }]}
        actions={
          <Button asChild variant="outline" size="lg">
            <a href={templateHref} download="ascend-accounts.csv">
              <DownloadIcon />
              {t("template")}
            </a>
          </Button>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("uploadTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <ol className="text-muted-foreground ml-4 flex list-decimal flex-col gap-1.5 text-sm">
              <li>{t("steps.template")}</li>
              <li>{t("steps.save")}</li>
              <li>{t("steps.upload")}</li>
            </ol>
            <ImportForm />
          </CardContent>
        </Card>

        <Card className="gap-0 pb-0">
          <CardHeader className="pb-4">
            <CardTitle>{t("columnsTitle")}</CardTitle>
            <CardDescription>{t("oneClass")}</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">{t("column")}</TableHead>
                <TableHead className="pr-6">{t("whatToEnter")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {columns.map((column) => (
                <TableRow key={column}>
                  <TableCell className="py-3 pl-6 align-top font-mono text-xs">
                    {column}
                  </TableCell>
                  <TableCell className="py-3 pr-6 whitespace-normal">
                    {t(`columns.${column}`)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </PageMain>
  );
}
