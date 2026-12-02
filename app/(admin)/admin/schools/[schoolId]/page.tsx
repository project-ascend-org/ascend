import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ClassForm } from "@/components/admin/class-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { SchoolForm } from "@/components/admin/school-form";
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
    <main className="flex flex-1 flex-col gap-8 p-4">
      <div className="flex flex-col gap-1">
        <Link
          href="/admin/schools"
          className="text-muted-foreground text-sm underline-offset-4 hover:underline"
        >
          {t("schools.title")}
        </Link>
        <h1 className="text-2xl font-semibold">{school.name}</h1>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("school.classes")}</h2>
        {school.classes.length === 0 ? (
          <p className="text-muted-foreground">{t("school.noClasses")}</p>
        ) : (
          <Table className="max-w-2xl">
            <TableHeader>
              <TableRow>
                <TableHead>{t("classForm.name")}</TableHead>
                <TableHead>{t("classForm.grade")}</TableHead>
                <TableHead>{t("school.members")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {school.classes.map((schoolClass) => (
                <TableRow key={schoolClass.class_id}>
                  <TableCell>
                    <Link
                      href={`/admin/classes/${schoolClass.class_id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {schoolClass.name}
                    </Link>
                  </TableCell>
                  <TableCell>{schoolClass.grade}</TableCell>
                  <TableCell>{schoolClass.memberCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("school.addClass")}</h2>
        <ClassForm action={createClass.bind(null, school.school_id)} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("school.rename")}</h2>
        <SchoolForm
          action={renameSchool.bind(null, school.school_id)}
          name={school.name}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("school.delete")}</h2>
        <DeleteButton
          action={deleteSchool.bind(null, school.school_id)}
          label={t("school.delete")}
          title={t("deleteTitle", { name: school.name })}
          description={t("school.deleteDescription")}
        />
      </section>
    </main>
  );
}
