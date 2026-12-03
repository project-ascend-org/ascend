import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ClassForm } from "@/components/admin/class-form";
import { DeleteButton } from "@/components/admin/delete-button";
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
    <main className="flex flex-1 flex-col gap-8 p-4">
      <div className="flex flex-col gap-1">
        <Link
          href={`/admin/schools/${schoolClass.schools.school_id}`}
          className="text-muted-foreground text-sm underline-offset-4 hover:underline"
        >
          {schoolClass.schools.name}
        </Link>
        <h1 className="text-2xl font-semibold">{schoolClass.name}</h1>
      </div>

      {groups.map(({ key, empty, members }) => (
        <section key={key} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t(`class.${key}`)}</h2>
          {members.length === 0 ? (
            <p className="text-muted-foreground">{t(`class.${empty}`)}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {members.map((member) => (
                <li key={member.profile_id}>
                  <Link
                    href={`/admin/accounts/${member.profile_id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {member.full_name}
                  </Link>{" "}
                  <span className="text-muted-foreground text-sm">
                    {member.username}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p className="text-muted-foreground text-sm">{t("class.assignHint")}</p>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("class.edit")}</h2>
        <ClassForm
          action={updateClass.bind(null, schoolClass.class_id)}
          current={{ name: schoolClass.name, grade: schoolClass.grade }}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("class.delete")}</h2>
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
      </section>
    </main>
  );
}
