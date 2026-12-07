import { PresentationIcon } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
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
import { listClasses } from "@/lib/admin/queries";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function ClassesPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin");
  const classes = await listClasses();

  return (
    <PageMain>
      <PageHeader
        title={t("classes.title")}
        description={t("classes.description")}
        crumbs={[{ label: t("schools.title"), href: "/admin/schools" }]}
      />
      {classes.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PresentationIcon />
            </EmptyMedia>
            <EmptyTitle>{t("classes.empty")}</EmptyTitle>
            <EmptyDescription>{t("classes.emptyDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">{t("classForm.name")}</TableHead>
                <TableHead>{t("classes.school")}</TableHead>
                <TableHead>{t("classForm.grade")}</TableHead>
                <TableHead className="text-right">
                  {t("class.teachers")}
                </TableHead>
                <TableHead className="pr-6 text-right">
                  {t("class.students")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classes.map((schoolClass) => (
                <TableRow key={schoolClass.classId}>
                  <TableCell className="py-3 pl-6">
                    <Link
                      href={`/admin/classes/${schoolClass.classId}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {schoolClass.name}
                    </Link>
                  </TableCell>
                  <TableCell className="py-3">
                    <Link
                      href={`/admin/schools/${schoolClass.schoolId}`}
                      className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                    >
                      {schoolClass.schoolName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-3">{schoolClass.grade}</TableCell>
                  <TableCell className="py-3 text-right tabular-nums">
                    {schoolClass.teacherCount}
                  </TableCell>
                  <TableCell className="py-3 pr-6 text-right tabular-nums">
                    {schoolClass.studentCount}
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
