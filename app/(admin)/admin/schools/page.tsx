import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SchoolForm } from "@/components/admin/school-form";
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

  return (
    <main className="flex flex-1 flex-col gap-6 p-4">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      {schools.length === 0 ? (
        <p className="text-muted-foreground">{t("empty")}</p>
      ) : (
        <Table className="max-w-2xl">
          <TableHeader>
            <TableRow>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("classCount")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schools.map((school) => (
              <TableRow key={school.school_id}>
                <TableCell>
                  <Link
                    href={`/admin/schools/${school.school_id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {school.name}
                  </Link>
                </TableCell>
                <TableCell>{school.classCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("add")}</h2>
        <SchoolForm action={createSchool} />
      </section>
    </main>
  );
}
