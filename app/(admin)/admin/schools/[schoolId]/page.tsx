import { PencilIcon, PlusIcon, PresentationIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ClassForm } from "@/components/admin/class-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { FormDialog } from "@/components/admin/form-dialog";
import {
  PageHeader,
  PageMain,
  PageSection,
} from "@/components/admin/page-layout";
import { SchoolForm } from "@/components/admin/school-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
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
import { getSchool } from "@/lib/admin/queries";
import {
  createClass,
  deleteSchool,
  renameSchool,
} from "@/lib/admin/school-actions";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function SchoolPage({
  params,
}: PageProps<"/admin/schools/[schoolId]">) {
  await requireRole("admin");
  const { schoolId } = await params;
  const school = await getSchool(schoolId);
  if (!school) notFound();
  const t = await getTranslations("Admin");

  return (
    <PageMain>
      <PageHeader
        title={school.name}
        crumbs={[{ label: t("schools.title"), href: "/admin/schools" }]}
        actions={
          <>
            <FormDialog
              title={t("school.rename")}
              trigger={
                <Button variant="outline" size="lg">
                  <PencilIcon />
                  {t("school.rename")}
                </Button>
              }
            >
              <SchoolForm
                action={renameSchool.bind(null, school.school_id)}
                name={school.name}
              />
            </FormDialog>
            <DeleteButton
              action={deleteSchool.bind(null, school.school_id)}
              label={t("school.delete")}
              title={t("deleteTitle", { name: school.name })}
              description={t("school.deleteDescription")}
            />
          </>
        }
      />

      <PageSection
        title={t("school.classes")}
        actions={
          <FormDialog
            title={t("school.addClass")}
            trigger={
              <Button size="lg">
                <PlusIcon />
                {t("school.addClass")}
              </Button>
            }
          >
            <ClassForm action={createClass.bind(null, school.school_id)} />
          </FormDialog>
        }
      >
        {school.classes.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PresentationIcon />
              </EmptyMedia>
              <EmptyTitle>{t("school.noClasses")}</EmptyTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">{t("classForm.name")}</TableHead>
                  <TableHead>{t("classForm.grade")}</TableHead>
                  <TableHead className="pr-6 text-right">
                    {t("school.members")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {school.classes.map((schoolClass) => (
                  <TableRow key={schoolClass.class_id}>
                    <TableCell className="py-3 pl-6">
                      <Link
                        href={`/admin/classes/${schoolClass.class_id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {schoolClass.name}
                      </Link>
                    </TableCell>
                    <TableCell className="py-3">{schoolClass.grade}</TableCell>
                    <TableCell className="py-3 pr-6 text-right tabular-nums">
                      {schoolClass.memberCount}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </PageSection>
    </PageMain>
  );
}
