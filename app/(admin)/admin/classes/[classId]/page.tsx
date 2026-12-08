import { PencilIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ClassForm } from "@/components/admin/class-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getClass } from "@/lib/admin/queries";
import { deleteClass, updateClass } from "@/lib/admin/school-actions";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function ClassPage({
  params,
}: PageProps<"/admin/classes/[classId]">) {
  await requireRole("admin");
  const { classId } = await params;
  const schoolClass = await getClass(classId);
  if (!schoolClass) notFound();
  const t = await getTranslations("Admin");

  const groups = [
    { key: "teachers", empty: "noTeachers", members: schoolClass.teachers },
    { key: "students", empty: "noStudents", members: schoolClass.students },
  ] as const;

  return (
    <PageMain>
      <PageHeader
        title={schoolClass.name}
        description={t("classForm.gradeValue", { grade: schoolClass.grade })}
        crumbs={[
          { label: t("schools.title"), href: "/admin/schools" },
          {
            label: schoolClass.schools.name,
            href: `/admin/schools/${schoolClass.schools.school_id}`,
          },
        ]}
        actions={
          <>
            <FormDialog
              title={t("class.edit")}
              trigger={
                <Button variant="outline" size="lg">
                  <PencilIcon />
                  {t("class.edit")}
                </Button>
              }
            >
              <ClassForm
                action={updateClass.bind(null, schoolClass.class_id)}
                current={{ name: schoolClass.name, grade: schoolClass.grade }}
              />
            </FormDialog>
            <DeleteButton
              action={deleteClass.bind(
                null,
                schoolClass.class_id,
                schoolClass.schools.school_id,
              )}
              label={t("class.delete")}
              title={t("deleteTitle", { name: schoolClass.name })}
              description={t("class.deleteDescription")}
            />
          </>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        {groups.map(({ key, empty, members }) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle>{t(`class.${key}`)}</CardTitle>
              <CardDescription>
                {t("class.memberCount", { count: members.length })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {members.length === 0 ? (
                <p className="text-muted-foreground">{t(`class.${empty}`)}</p>
              ) : (
                <ul className="flex flex-col divide-y">
                  {members.map((member) => (
                    <li key={member.profile_id} className="py-2.5">
                      <Link
                        href={`/admin/accounts/${member.profile_id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {member.full_name}
                      </Link>
                      <span className="text-muted-foreground ml-2 text-sm">
                        {member.username}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-muted-foreground text-sm">{t("class.assignHint")}</p>
    </PageMain>
  );
}
