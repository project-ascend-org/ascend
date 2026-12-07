import { DownloadIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CurriculumImportForm } from "@/components/admin/curriculum-import-form";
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
import { sourceLanguage } from "@/lib/admin/curriculum";
import {
  curriculumColumns,
  requiredCurriculumColumns,
} from "@/lib/admin/curriculum-import";
import {
  listModuleOptions,
  listSubjects,
} from "@/lib/admin/curriculum-queries";
import template from "@/lib/admin/curriculum-template.csv?raw";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

// Excel needs the byte order mark to read the file as UTF-8.
const templateHref = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${template}`)}`;

export default async function CurriculumImportPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  await requireRole("admin");
  const t = await getTranslations("Admin.curriculumImport");
  const [{ scope }, subjects, modules] = await Promise.all([
    searchParams,
    listSubjects(),
    listModuleOptions(),
  ]);

  const scopes = {
    subjects: subjects.map((subject) => ({
      id: subject.id,
      name: subject.names[sourceLanguage]?.name ?? "",
    })),
    modules: modules.map(({ id, subject, grade, name }) => ({
      id,
      subject,
      grade,
      name,
    })),
  };
  const known =
    scope &&
    [
      ...scopes.subjects.map(({ id }) => `subject:${id}`),
      ...scopes.modules.map(({ id }) => `module:${id}`),
    ].includes(scope);

  return (
    <PageMain>
      <PageHeader
        title={t("title")}
        description={t("description")}
        crumbs={[{ label: t("back"), href: "/admin/curriculum" }]}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("uploadTitle")}</CardTitle>
            <CardDescription>
              <ol className="ml-4 flex list-decimal flex-col gap-1.5">
                <li className="flex flex-col items-start gap-2">
                  {t("steps.template")}
                  <Button asChild variant="outline">
                    <a href={templateHref} download="ascend-curriculum.csv">
                      <DownloadIcon />
                      {t("template")}
                    </a>
                  </Button>
                </li>
                <li>{t("steps.rows")}</li>
                <li>{t("steps.save")}</li>
                <li>{t("steps.check")}</li>
              </ol>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CurriculumImportForm
              scopes={scopes}
              initialScope={known ? scope : undefined}
            />
          </CardContent>
        </Card>

        <Card className="gap-0 pb-0">
          <CardHeader className="pb-4">
            <CardTitle>{t("columnsTitle")}</CardTitle>
            <CardDescription>{t("columnsDescription")}</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">{t("column")}</TableHead>
                <TableHead className="pr-6">{t("whatToEnter")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {curriculumColumns.map((column) => (
                <TableRow key={column}>
                  <TableCell className="py-3 pl-6 align-top font-mono text-xs">
                    {column}
                  </TableCell>
                  <TableCell className="py-3 pr-6 whitespace-normal">
                    {(requiredCurriculumColumns as readonly string[]).includes(
                      column,
                    )
                      ? t(`columns.${column}`)
                      : t("optional", { text: t(`columns.${column}`) })}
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
