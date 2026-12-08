import { PlusIcon, PresentationIcon, SchoolIcon } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { SchoolForm } from "@/components/admin/school-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listSchools } from "@/lib/admin/queries";
import { createSchool } from "@/lib/admin/school-actions";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function SchoolsPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin.schools");
  const schools = await listSchools();

  const addSchool = (
    <FormDialog
      title={t("add")}
      trigger={
        <Button size="lg">
          <PlusIcon />
          {t("add")}
        </Button>
      }
    >
      <SchoolForm action={createSchool} />
    </FormDialog>
  );

  return (
    <PageMain>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/classes">
                <PresentationIcon />
                {t("allClasses")}
              </Link>
            </Button>
            {addSchool}
          </>
        }
      />
      {schools.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SchoolIcon />
            </EmptyMedia>
            <EmptyTitle>{t("empty")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">{t("name")}</TableHead>
                <TableHead className="pr-6 text-right">
                  {t("classCount")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schools.map((school) => (
                <TableRow key={school.school_id}>
                  <TableCell className="py-3 pl-6">
                    <Link
                      href={`/admin/schools/${school.school_id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {school.name}
                    </Link>
                  </TableCell>
                  <TableCell className="py-3 pr-6 text-right tabular-nums">
                    {school.classCount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </PageMain>
  );
}
